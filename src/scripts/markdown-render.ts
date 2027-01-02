import katex from 'katex';
import { marked } from 'marked';

export interface FrontmatterData {
  title: string;
  description: string;
  course: string;
  status: 'AI-draft' | 'Verified' | '';
  source: string;
  sidebarOrder: string;
  extraLines: string[];
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function unquoteYaml(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function formatYamlValue(val: string): string {
  const trimmed = val.trim();
  if (/[:#\[\]{}&*!|>'"%@`]|^\s|\s$/.test(trimmed) || trimmed === '') {
    return JSON.stringify(trimmed);
  }
  return trimmed;
}

export function parseMarkdownFile(raw: string): { fm: FrontmatterData; body: string } {
  const fm: FrontmatterData = {
    title: '',
    description: '',
    course: '',
    status: 'AI-draft',
    source: '',
    sidebarOrder: '',
    extraLines: [],
  };

  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { fm, body: raw };
  }

  const lines = match[1].split(/\r?\n/);
  const body = match[2];
  let inSidebar = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (inSidebar) {
      const orderMatch = line.match(/^\s+order:\s*(\d+)\s*$/);
      if (orderMatch) {
        fm.sidebarOrder = orderMatch[1];
        continue;
      }
      if (/^\s+/.test(line)) {
        fm.extraLines.push(line);
        continue;
      }
      inSidebar = false;
    }

    if (/^sidebar:\s*$/.test(line)) {
      inSidebar = true;
      continue;
    }

    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      if (line.trim()) fm.extraLines.push(line);
      continue;
    }

    const [, key, rawValue] = kv;
    const value = unquoteYaml(rawValue);
    if (key === 'title') fm.title = value;
    else if (key === 'description') fm.description = value;
    else if (key === 'course' && /^[1-5]$/.test(value)) fm.course = value;
    else if (key === 'status' && (value === 'AI-draft' || value === 'Verified')) fm.status = value;
    else if (key === 'source') fm.source = value;
    else fm.extraLines.push(line);
  }

  return { fm, body };
}

export function serializeMarkdownFile(fm: FrontmatterData, body: string): string {
  const lines: string[] = ['---'];
  lines.push(`title: ${formatYamlValue(fm.title)}`);
  if (fm.description.trim()) {
    lines.push(`description: ${formatYamlValue(fm.description)}`);
  }
  if (fm.course.trim() && /^[1-5]$/.test(fm.course.trim())) {
    lines.push(`course: ${fm.course.trim()}`);
  }
  if (fm.status) {
    lines.push(`status: ${fm.status}`);
  }
  if (fm.source.trim()) {
    lines.push(`source: ${formatYamlValue(fm.source)}`);
  }
  if (fm.sidebarOrder.trim() && /^\d+$/.test(fm.sidebarOrder.trim())) {
    lines.push('sidebar:');
    lines.push(`  order: ${fm.sidebarOrder.trim()}`);
  }
  for (const extra of fm.extraLines) {
    if (!/^\s+/.test(extra)) {
      lines.push(extra);
    }
  }
  lines.push('---', '', body.trimEnd(), '');
  return lines.join('\n');
}

function sanitizePreviewHtml(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

export function renderMarkdownToHtml(markdown: string): string {
  const placeholders = new Map<string, string>();
  let counter = 0;

  const stash = (html: string): string => {
    const key = `@@MD_TOKEN_${counter++}@@`;
    placeholders.set(key, html);
    return key;
  };

  let src = markdown.replace(/\r\n/g, '\n');

  // 1. Диаграммы Mermaid
  src = src.replace(/^```mermaid[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, (_m, diagram: string) => {
    return stash(
      `<div class="mermaid-wrapper"><pre class="mermaid">${escapeHtml(diagram.trim())}</pre></div>`,
    );
  });

  // 1b. Интерактивные визуализации (```viz)
  src = src.replace(/^```viz[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, (_m, rawJson: string) => {
    const attr = escapeHtml(rawJson.trim()).replaceAll('"', '&quot;');
    return stash(
      `<div class="wiki-viz-host not-content" data-viz-config="${attr}"><div class="wiki-viz-loading">Загрузка интерактивной иллюстрации…</div></div>`,
    );
  });

  // 2. Обычные fenced-блоки кода
  src = src.replace(/^```([\w-]*)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, (_m, lang: string, code: string) => {
    const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
    return stash(`<pre><code${cls}>${escapeHtml(code)}</code></pre>`);
  });

  // 3. Выноски Starlight (используем нативные классы Starlight .starlight-aside)
  src = src.replace(
    /^:::(note|tip|caution|danger)(?:\[([^\]]+)\])?[ \t]*\n([\s\S]*?)^:::[ \t]*$/gm,
    (_m, kind: string, customTitle: string | undefined, inner: string) => {
      const defaults: Record<string, string> = {
        note: 'Заметка',
        tip: 'Совет',
        caution: 'Внимание',
        danger: 'Важно',
      };
      const title = customTitle?.trim() || defaults[kind] || kind;
      const innerHtml = renderMarkdownToHtml(inner.trim());
      return stash(
        `<aside class="starlight-aside starlight-aside--${kind}"><p class="starlight-aside__title">${escapeHtml(title)}</p><div class="starlight-aside__content">${innerHtml}</div></aside>`,
      );
    },
  );

  // 4. Блочные формулы $$ ... $$
  src = src.replace(/\$\$\s*\n([\s\S]*?)\n\s*\$\$/g, (_m, tex: string) => {
    try {
      return stash(
        katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }),
      );
    } catch {
      return stash(`<pre>${escapeHtml(tex)}</pre>`);
    }
  });

  // 5. Inline-код защищаем перед строчными формулами
  src = src.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    return stash(`<code>${escapeHtml(code)}</code>`);
  });

  // 6. Строчные формулы $...$
  src = src.replace(/(?<!\\)\$([^$\n]+?)(?<!\\)\$/g, (_m, tex: string) => {
    try {
      return stash(
        katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }),
      );
    } catch {
      return stash(`<code>${escapeHtml(tex)}</code>`);
    }
  });

  let html = marked.parse(src, { async: false, gfm: true, breaks: false }) as string;

  for (const [key, value] of placeholders.entries()) {
    html = html.replaceAll(`<p>${key}</p>`, value);
    html = html.replaceAll(key, value);
  }

  return sanitizePreviewHtml(html);
}

export async function renderMermaidIn(container: HTMLElement): Promise<void> {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('pre.mermaid'));
  if (nodes.length === 0) return;

  const { default: mermaid } = await import('mermaid');
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default',
  });
  try {
    await mermaid.run({ nodes });
  } catch {
    // При неполном синтаксисе во время набора оставляем исходник
  }
}

export function buildLineDiffHtml(oldText: string, newText: string): string {
  const a = oldText.replace(/\r\n/g, '\n').split('\n');
  const b = newText.replace(/\r\n/g, '\n').split('\n');

  if (a.length * b.length > 250_000) {
    return `<span class="wiki-diff-line wiki-diff-line--ctx">Файл слишком большой для построчного diff в браузере — откройте коммит на GitHub.</span>`;
  }

  const m = a.length;
  const n = b.length;
  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
    }
  }

  const rows: Array<{ kind: 'ctx' | 'del' | 'add'; line: string }> = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      rows.push({ kind: 'ctx', line: a[i] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ kind: 'del', line: a[i] });
      i += 1;
    } else {
      rows.push({ kind: 'add', line: b[j] });
      j += 1;
    }
  }
  while (i < m) rows.push({ kind: 'del', line: a[i++] });
  while (j < n) rows.push({ kind: 'add', line: b[j++] });

  const hasChanges = rows.some((r) => r.kind !== 'ctx');
  if (!hasChanges) {
    return `<span class="wiki-diff-line wiki-diff-line--ctx">Нет отличий от текущей версии статьи.</span>`;
  }

  return rows
    .map((r) => {
      const prefix = r.kind === 'add' ? '+ ' : r.kind === 'del' ? '- ' : '  ';
      return `<span class="wiki-diff-line wiki-diff-line--${r.kind}">${prefix}${escapeHtml(r.line)}</span>`;
    })
    .join('\n');
}

export function formatDateRu(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
