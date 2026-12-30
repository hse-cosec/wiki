#!/usr/bin/env python3
"""
Индексатор Telegram-экспортов в all-materials/ (0 токенов LLM).

Сканирует все папки all-materials/ChatExport_*:
- парсит messages*.html, связывает вложенные файлы с текстом, хештегами, реплаями и joined-группами;
- отсеивает медиа-шум (фото, кружочки, голосовые, стикеры, гифки);
- дедуплицирует файлы по SHA-256 между чатами;
- снимает метаданные и превью (PDF: страницы и скан/текст; DOCX/PPTX/IPYNB/ZIP/TXT/код);
- сохраняет результат в all-materials/_index/ (в .gitignore).
"""

from __future__ import annotations

import hashlib
import html as html_lib
import json
import os
import re
import sys
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
MATERIALS_DIR = ROOT / "all-materials"
OUT_DIR = MATERIALS_DIR / "_index"

KEEP_EXTS = {
    ".pdf",
    ".docx",
    ".doc",
    ".pptx",
    ".ppt",
    ".ipynb",
    ".nb",
    ".zip",
    ".rar",
    ".7z",
    ".gz",
    ".md",
    ".txt",
    ".xlsx",
    ".csv",
    ".py",
    ".cpp",
    ".c",
    ".h",
    ".hpp",
    ".djvu",
    ".typ",
    ".pcap",
}

TEXT_PREVIEW_EXTS = {".md", ".txt", ".py", ".cpp", ".c", ".h", ".hpp", ".csv", ".typ"}

MSG_SPLIT_RE = re.compile(r'(?=<div class="message )')
MSG_HEADER_RE = re.compile(r'<div class="message ([^"]+)"(?: id="message(\d+)")?>')
DATE_RE = re.compile(r'<div class="pull_right date details" title="([^"]+)">')
FROM_RE = re.compile(r'<div class="from_name">\s*(.*?)\s*</div>', re.S)
REPLY_RE = re.compile(r'href="#go_to_message(\d+)"')
TEXT_RE = re.compile(r'<div class="text">\s*(.*?)\s*</div>', re.S)
FILE_HREF_RE = re.compile(r'<a[^>]+class="[^"]*media_file[^"]*"[^>]+href="([^"]+)"', re.S)
FILE_TITLE_RE = re.compile(r'<div class="title bold">\s*(.*?)\s*</div>', re.S)
HASHTAG_RE = re.compile(r"ShowHashtag\('([^']+)'\)")
URL_RE = re.compile(r'href="(https?://[^"]+)"')
TAG_RE = re.compile(r"<[^>]+>")


def clean_html_text(fragment: str) -> str:
    text = re.sub(r"<br\s*/?>", "\n", fragment, flags=re.I)
    text = TAG_RE.sub("", text)
    text = html_lib.unescape(text)
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.splitlines()]
    return "\n".join(lines).strip()


def message_file_sort_key(p: Path) -> int:
    m = re.match(r"messages(\d*)\.html$", p.name)
    if not m:
        return 999999
    return 1 if not m.group(1) else int(m.group(1))


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def inspect_pdf(path: Path) -> dict[str, Any]:
    """Быстрая эвристика по PDF без внешних библиотек: число страниц и скан vs текстовый слой."""
    try:
        data = path.read_bytes()
    except OSError:
        return {}

    pages = len(re.findall(rb"/Type\s*/Page\b", data))
    if pages == 0:
        counts = [int(m) for m in re.findall(rb"/Count\s+(\d+)", data)]
        pages = max(counts) if counts else 0

    fonts = len(re.findall(rb"/Font\b", data))
    to_unicode = len(re.findall(rb"/ToUnicode\b", data))
    images = len(re.findall(rb"/Subtype\s*/Image\b", data))
    text_ops = len(re.findall(rb"\bBT\b", data))

    # Эвристика: если шрифтов/ToUnicode почти нет, а картинок много (или > 0.5 на страницу) — вероятно скан
    has_text_layer = (fonts > 0 and (to_unicode > 0 or text_ops >= max(1, pages // 3)))
    likely_scan = (not has_text_layer) or (
        pages > 0 and images >= pages and to_unicode == 0 and fonts <= 2
    )

    return {
        "pages": pages or None,
        "pdf_fonts": fonts,
        "pdf_images": images,
        "has_text_layer": has_text_layer,
        "likely_scan": likely_scan,
    }


def inspect_docx(path: Path) -> dict[str, Any]:
    try:
        with zipfile.ZipFile(path) as zf:
            xml_bytes = zf.read("word/document.xml")
        root = ET.fromstring(xml_bytes)
        texts = [el.text for el in root.iter() if el.tag.endswith("}t") and el.text]
        full = re.sub(r"\s+", " ", " ".join(texts)).strip()
        return {"chars": len(full), "preview": full[:500]}
    except Exception:
        return {}


def inspect_pptx(path: Path) -> dict[str, Any]:
    try:
        with zipfile.ZipFile(path) as zf:
            slides = sorted(
                n for n in zf.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)
            )
            chunks: list[str] = []
            for s in slides[:15]:
                root = ET.fromstring(zf.read(s))
                t = " ".join(el.text for el in root.iter() if el.tag.endswith("}t") and el.text)
                if t.strip():
                    chunks.append(t.strip())
            preview = re.sub(r"\s+", " ", " | ".join(chunks)).strip()[:500]
            return {"slides": len(slides), "preview": preview}
    except Exception:
        return {}


def inspect_ipynb(path: Path) -> dict[str, Any]:
    try:
        nb = json.loads(path.read_text(encoding="utf-8", errors="replace"))
        cells = nb.get("cells", [])
        md_cells = [c for c in cells if c.get("cell_type") == "markdown"]
        code_cells = [c for c in cells if c.get("cell_type") == "code"]
        md_text = "\n".join(
            "".join(c.get("source", [])) for c in md_cells[:6]
        ).strip()
        md_text = re.sub(r"\s+", " ", md_text)[:500]
        return {
            "cells_total": len(cells),
            "cells_markdown": len(md_cells),
            "cells_code": len(code_cells),
            "preview": md_text,
        }
    except Exception:
        return {}


def inspect_zip(path: Path) -> dict[str, Any]:
    try:
        with zipfile.ZipFile(path) as zf:
            names = [
                n for n in zf.namelist()
                if not n.endswith("/") and "__MACOSX" not in n and not Path(n).name.startswith(".")
            ]
            ext_counts = Counter(Path(n).suffix.lower() or "(noext)" for n in names)
            return {
                "archive_files": len(names),
                "archive_exts": dict(ext_counts.most_common(10)),
                "archive_sample": names[:15],
            }
    except Exception:
        return {}


def inspect_text_file(path: Path) -> dict[str, Any]:
    try:
        raw = path.read_text(encoding="utf-8", errors="replace")
        preview = re.sub(r"\s+", " ", raw).strip()[:500]
        return {"chars": len(raw), "preview": preview}
    except Exception:
        return {}


def inspect_file_meta(path: Path) -> dict[str, Any]:
    ext = path.suffix.lower()
    if ext == ".pdf":
        return inspect_pdf(path)
    if ext == ".docx":
        return inspect_docx(path)
    if ext == ".pptx":
        return inspect_pptx(path)
    if ext == ".ipynb":
        return inspect_ipynb(path)
    if ext == ".zip":
        return inspect_zip(path)
    if ext in TEXT_PREVIEW_EXTS:
        return inspect_text_file(path)
    return {}


def resolve_export_file(export_dir: Path, href: str) -> Path | None:
    """Находит файл из href в папке экспорта с учётом macOS NFC/NFD нормализации Unicode."""
    decoded = html_lib.unescape(href)
    direct = export_dir / decoded
    if direct.is_file():
        return direct
    for form in ("NFD", "NFC"):
        cand = export_dir / unicodedata.normalize(form, decoded)
        if cand.is_file():
            return cand
    return None


@dataclass
class ParsedMessage:
    msg_id: str
    date: str
    author: str
    is_joined: bool
    reply_to: str | None
    text: str
    hashtags: list[str]
    urls: list[str]
    file_href: str | None
    file_title: str | None


def parse_chat_export(export_dir: Path) -> list[dict[str, Any]]:
    chat_name = export_dir.name.removeprefix("ChatExport_")
    html_files = sorted(export_dir.glob("messages*.html"), key=message_file_sort_key)

    messages: list[ParsedMessage] = []
    last_author = ""

    for hf in html_files:
        content = hf.read_text(encoding="utf-8", errors="replace")
        for chunk in MSG_SPLIT_RE.split(content):
            hm = MSG_HEADER_RE.match(chunk)
            if not hm:
                continue
            classes = hm.group(1)
            if "service" in classes:
                continue
            msg_id = hm.group(2) or ""
            is_joined = "joined" in classes
            dm = DATE_RE.search(chunk)
            date = dm.group(1) if dm else ""
            fm = FROM_RE.search(chunk)
            if fm:
                last_author = clean_html_text(fm.group(1))
            author = last_author

            rm = REPLY_RE.search(chunk)
            reply_to = rm.group(1) if rm else None

            tm = TEXT_RE.search(chunk)
            text = clean_html_text(tm.group(1)) if tm else ""

            hashtags = list(dict.fromkeys(HASHTAG_RE.findall(chunk)))
            urls = [
                u for u in dict.fromkeys(URL_RE.findall(chunk))
                if not u.startswith("#")
            ]

            fhm = FILE_HREF_RE.search(chunk)
            file_href = fhm.group(1) if fhm else None
            ftm = FILE_TITLE_RE.search(chunk)
            file_title = clean_html_text(ftm.group(1)) if ftm else None

            messages.append(
                ParsedMessage(
                    msg_id=msg_id,
                    date=date,
                    author=author,
                    is_joined=is_joined,
                    reply_to=reply_to,
                    text=text,
                    hashtags=hashtags,
                    urls=urls,
                    file_href=file_href,
                    file_title=file_title,
                )
            )

    msg_by_id = {m.msg_id: m for m in messages if m.msg_id}

    # Группируем joined-цепочки сообщений, чтобы файлы из альбомов/пачек наследовали подпись и хештеги
    groups: list[list[ParsedMessage]] = []
    for m in messages:
        if m.is_joined and groups:
            groups[-1].append(m)
        else:
            groups.append([m])

    occurrences: list[dict[str, Any]] = []
    seen_paths: set[Path] = set()

    for grp in groups:
        grp_texts = [m.text for m in grp if m.text]
        grp_hashtags = list(dict.fromkeys(tag for m in grp for tag in m.hashtags))
        grp_caption = "\n".join(grp_texts[:3])

        for m in grp:
            if not m.file_href:
                continue
            resolved = resolve_export_file(export_dir, m.file_href)
            if not resolved:
                continue
            ext = resolved.suffix.lower()
            if ext not in KEEP_EXTS:
                continue

            seen_paths.add(resolved.resolve())
            reply_text = ""
            if m.reply_to and m.reply_to in msg_by_id:
                reply_text = msg_by_id[m.reply_to].text[:300]

            occurrences.append(
                {
                    "chat": chat_name,
                    "export_dir": export_dir.name,
                    "msg_id": m.msg_id,
                    "date": m.date,
                    "author": m.author,
                    "file_title": m.file_title or resolved.name,
                    "rel_path": str(resolved.relative_to(ROOT)),
                    "abs_path": resolved,
                    "text": m.text or grp_caption,
                    "hashtags": m.hashtags or grp_hashtags,
                    "reply_text": reply_text,
                }
            )

    # Подбираем оставшиеся учебные файлы из files/, если вдруг не были связаны с HTML
    files_dir = export_dir / "files"
    if files_dir.is_dir():
        for p in sorted(files_dir.rglob("*")):
            if not p.is_file():
                continue
            if p.suffix.lower() not in KEEP_EXTS:
                continue
            if p.resolve() in seen_paths:
                continue
            occurrences.append(
                {
                    "chat": chat_name,
                    "export_dir": export_dir.name,
                    "msg_id": "",
                    "date": "",
                    "author": "",
                    "file_title": p.name,
                    "rel_path": str(p.relative_to(ROOT)),
                    "abs_path": p,
                    "text": "",
                    "hashtags": [],
                    "reply_text": "",
                }
            )

    return occurrences


def extract_course_hint(hashtags: list[str], text: str, filename: str) -> int | None:
    joined = " ".join(hashtags) + " " + text + " " + filename
    m = re.search(r"(?:#|\b)([1-6])[\s_-]*курс", joined, re.I)
    if m:
        return int(m.group(1))
    return None


def fmt_size(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.1f} MB"
    if num_bytes >= 1024:
        return f"{num_bytes / 1024:.0f} KB"
    return f"{num_bytes} B"


def main() -> None:
    if not MATERIALS_DIR.is_dir():
        print("all-materials/ не найдена", file=sys.stderr)
        sys.exit(1)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    exports = sorted(
        d for d in MATERIALS_DIR.iterdir() if d.is_dir() and d.name.startswith("ChatExport_")
    )

    all_occurrences: list[dict[str, Any]] = []
    per_chat_raw: Counter[str] = Counter()

    for exp in exports:
        occs = parse_chat_export(exp)
        all_occurrences.extend(occs)
        per_chat_raw[exp.name.removeprefix("ChatExport_")] = len(occs)

    # Дедупликация по SHA-256
    by_hash: dict[str, dict[str, Any]] = {}
    for occ in all_occurrences:
        path: Path = occ["abs_path"]
        digest = sha256_file(path)
        clean_occ = {k: v for k, v in occ.items() if k != "abs_path"}

        if digest not in by_hash:
            size = path.stat().st_size
            ext = path.suffix.lower()
            meta = inspect_file_meta(path)
            by_hash[digest] = {
                "sha256": digest[:16],
                "canonical_path": occ["rel_path"],
                "file_name": occ["file_title"],
                "ext": ext,
                "size_bytes": size,
                "size_human": fmt_size(size),
                "meta": meta,
                "chats": [occ["chat"]],
                "hashtags": list(occ["hashtags"]),
                "captions": [occ["text"]] if occ["text"] else [],
                "course_hint": extract_course_hint(occ["hashtags"], occ["text"], occ["file_title"]),
                "in_kb_channel": occ["chat"] == "КБ [Новая игра+]",
                "occurrences": [clean_occ],
            }
        else:
            rec = by_hash[digest]
            rec["occurrences"].append(clean_occ)
            if occ["chat"] not in rec["chats"]:
                rec["chats"].append(occ["chat"])
            if occ["chat"] == "КБ [Новая игра+]":
                rec["in_kb_channel"] = True
                # Предпочитаем канонический путь и название из основного канала
                rec["canonical_path"] = occ["rel_path"]
                rec["file_name"] = occ["file_title"]
            for tag in occ["hashtags"]:
                if tag not in rec["hashtags"]:
                    rec["hashtags"].append(tag)
            if occ["text"] and occ["text"] not in rec["captions"]:
                rec["captions"].append(occ["text"])
            if rec["course_hint"] is None:
                rec["course_hint"] = extract_course_hint(
                    rec["hashtags"], " ".join(rec["captions"]), rec["file_name"]
                )

    items = sorted(
        by_hash.values(),
        key=lambda x: (
            0 if x["in_kb_channel"] else 1,
            x["course_hint"] if x["course_hint"] is not None else 99,
            x["file_name"].lower(),
        ),
    )

    ext_counts = Counter(it["ext"] for it in items)
    pdf_items = [it for it in items if it["ext"] == ".pdf"]
    pdf_scans = [it for it in pdf_items if it["meta"].get("likely_scan")]
    pdf_text = [it for it in pdf_items if not it["meta"].get("likely_scan")]
    kb_items = [it for it in items if it["in_kb_channel"]]
    tag_counts = Counter(tag for it in items for tag in it["hashtags"])

    catalog = {
        "stats": {
            "exports_scanned": len(exports),
            "raw_occurrences": len(all_occurrences),
            "unique_files": len(items),
            "duplicates_merged": len(all_occurrences) - len(items),
            "kb_channel_unique_files": len(kb_items),
            "per_chat_occurrences": dict(per_chat_raw),
            "by_extension": dict(ext_counts.most_common()),
            "pdf_total": len(pdf_items),
            "pdf_with_text": len(pdf_text),
            "pdf_likely_scan": len(pdf_scans),
        },
        "items": items,
    }

    catalog_json_path = OUT_DIR / "catalog.json"
    catalog_json_path.write_text(
        json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    # Читаемый отчёт по Волне 1 (канал КБ [Новая игра+])
    kb_lines = [
        "# Волна 1: Материалы из канала «КБ [Новая игра+]»",
        "",
        f"Всего уникальных учебных файлов: **{len(kb_items)}**",
        "",
    ]
    by_course: dict[int | None, list[dict[str, Any]]] = defaultdict(list)
    for it in kb_items:
        by_course[it["course_hint"]].append(it)

    for c_key in sorted(by_course.keys(), key=lambda k: 99 if k is None else k):
        heading = f"{c_key} курс" if c_key is not None else "Без указания курса"
        kb_lines.append(f"## {heading}")
        kb_lines.append("")
        kb_lines.append("| Файл | Тип | Размер | Стр./детали | Подпись / теги |")
        kb_lines.append("| --- | --- | --- | --- | --- |")
        for it in by_course[c_key]:
            meta = it["meta"]
            detail = ""
            if it["ext"] == ".pdf":
                pages = meta.get("pages") or "?"
                kind = "скан" if meta.get("likely_scan") else "текст"
                detail = f"{pages} стр. ({kind})"
            elif it["ext"] == ".zip":
                detail = f"{meta.get('archive_files', '?')} файлов"
            elif it["ext"] == ".pptx":
                detail = f"{meta.get('slides', '?')} слайдов"
            elif it["ext"] == ".ipynb":
                detail = f"{meta.get('cells_total', '?')} ячеек"
            cap = " ".join(it["captions"][:1]).replace("\n", " ").replace("|", "\\|")[:120]
            tags = " ".join(f"#{t}" for t in it["hashtags"])
            desc = f"{cap} {tags}".strip()
            name = it["file_name"].replace("|", "\\|")
            kb_lines.append(f"| `{name}` | {it['ext']} | {it['size_human']} | {detail} | {desc} |")
        kb_lines.append("")

    (OUT_DIR / "catalog-kb-channel.md").write_text("\n".join(kb_lines), encoding="utf-8")

    # Сводный отчёт по всем 7 чатам
    sum_lines = [
        "# Сводка по all-materials/",
        "",
        f"- Просканировано экспортов: **{len(exports)}**",
        f"- Всего упоминаний учебных файлов: **{len(all_occurrences)}**",
        f"- Уникальных файлов (по SHA-256): **{len(items)}** (склеено дублей: **{len(all_occurrences) - len(items)}**)",
        f"- Из них в канале «КБ [Новая игра+]» (Волна 1): **{len(kb_items)}**",
        f"- PDF всего: **{len(pdf_items)}** (с текстовым слоем: **{len(pdf_text)}**, вероятно сканы: **{len(pdf_scans)}**)",
        "",
        "## По чатам",
        "",
    ]
    for chat, cnt in per_chat_raw.most_common():
        sum_lines.append(f"- **{chat}**: {cnt} файлов")

    sum_lines.extend(["", "## По расширениям (уникальные)", ""])
    for ext, cnt in ext_counts.most_common():
        sum_lines.append(f"- `{ext}`: {cnt}")

    if tag_counts:
        sum_lines.extend(["", "## Топ хештегов", ""])
        for tag, cnt in tag_counts.most_common(35):
            sum_lines.append(f"- `#{tag}`: {cnt}")

    (OUT_DIR / "catalog-summary.md").write_text("\n".join(sum_lines) + "\n", encoding="utf-8")

    print(json.dumps(catalog["stats"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
