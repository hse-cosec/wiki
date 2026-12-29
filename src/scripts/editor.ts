import katex from 'katex';
import { marked } from 'marked';

interface EditorConfig {
  apiUrl: string;
  baseUrl: string;
  repoOwner: string;
  repoName: string;
  repoBranch: string;
  turnstileSiteKey: string;
}

interface FrontmatterData {
  title: string;
  description: string;
  status: 'AI-draft' | 'Verified' | '';
  source: string;
  sidebarOrder: string;
  extraLines: string[];
}

interface SubjectInfo {
  slug: string;
  title: string;
}

interface AuthUser {
  id: number;
  login: string;
  name: string;
  avatarUrl: string;
}

interface CommitItem {
  sha: string;
  shortSha: string;
  message: string;
  date: string;
  authorLogin: string | null;
  authorName: string;
  authorAvatar: string | null;
  htmlUrl: string;
}

interface OpenPrItem {
  number: number;
  title: string;
  branch: string;
  headSha: string;
  author: string;
  htmlUrl: string;
  createdAt: string;
}

const SESSION_STORAGE_KEY = 'hse-wiki-gh-session';

const DEFAULT_LECTURE_BODY = `Краткое введение (1–2 предложения): о чём эта лекция.

## 1. Основные определения

:::note[Определение]
Формулировка определения с формулой $x \\in \\mathbb{R}$.
:::

## 2. Теорема и доказательство

$$
\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1
$$

<details>
<summary>Доказательство</summary>

Пошаговое доказательство. Сохраняйте пустые строки после \`</summary>\` и перед \`</details>\`.

</details>

## 3. Схема

\`\`\`mermaid
flowchart LR
  A["Входные данные"] --> B["Обработка"]
  B --> C["Результат"]
\`\`\`
`;

const DEFAULT_COURSE_BODY = `Краткое описание курса: чему посвящён предмет и что входит в программу.

## Материалы

- [Лекция 1. Введение](./lectures/01-intro/)

## Литература

1. Автор. *Название учебника*.
`;

function initTheme(): void {
  const saved = localStorage.getItem('starlight-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved === 'dark' || saved === 'light' ? saved : prefersDark ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
}

function toggleTheme(): void {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('starlight-theme', next);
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

function parseMarkdownFile(raw: string): { fm: FrontmatterData; body: string } {
  const fm: FrontmatterData = {
    title: '',
    description: '',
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
    else if (key === 'status' && (value === 'AI-draft' || value === 'Verified')) fm.status = value;
    else if (key === 'source') fm.source = value;
    else fm.extraLines.push(line);
  }

  return { fm, body };
}

function serializeMarkdownFile(fm: FrontmatterData, body: string): string {
  const lines: string[] = ['---'];
  lines.push(`title: ${formatYamlValue(fm.title)}`);
  if (fm.description.trim()) {
    lines.push(`description: ${formatYamlValue(fm.description)}`);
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

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function sanitizePreviewHtml(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

function renderMarkdownPreview(markdown: string): string {
  const placeholders = new Map<string, string>();
  let counter = 0;

  const stash = (html: string): string => {
    const key = `@@ED_TOKEN_${counter++}@@`;
    placeholders.set(key, html);
    return key;
  };

  let src = markdown.replace(/\r\n/g, '\n');

  src = src.replace(/^```mermaid[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, (_m, diagram: string) => {
    return stash(
      `<div class="mermaid-wrapper"><pre class="mermaid">${escapeHtml(diagram.trim())}</pre></div>`,
    );
  });

  src = src.replace(/^```([\w-]*)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, (_m, lang: string, code: string) => {
    const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
    return stash(`<pre><code${cls}>${escapeHtml(code)}</code></pre>`);
  });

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
      const innerHtml = renderMarkdownPreview(inner.trim());
      return stash(
        `<div class="ed-callout ed-callout--${kind}"><div class="ed-callout-title">${escapeHtml(title)}</div>${innerHtml}</div>`,
      );
    },
  );

  src = src.replace(/\$\$\s*\n([\s\S]*?)\n\s*\$\$/g, (_m, tex: string) => {
    try {
      return stash(
        katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }),
      );
    } catch {
      return stash(`<pre>${escapeHtml(tex)}</pre>`);
    }
  });

  src = src.replace(/`([^`\n]+)`/g, (_m, code: string) => {
    return stash(`<code>${escapeHtml(code)}</code>`);
  });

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

async function renderMermaidIn(container: HTMLElement): Promise<void> {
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

function buildLineDiffHtml(oldText: string, newText: string): string {
  const a = oldText.replace(/\r\n/g, '\n').split('\n');
  const b = newText.replace(/\r\n/g, '\n').split('\n');

  if (a.length * b.length > 250_000) {
    return `<span class="ed-diff-line ed-diff-line--ctx">Файл слишком большой для построчного diff в браузере — посмотрите превью или откройте коммит на GitHub.</span>`;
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
    return `<span class="ed-diff-line ed-diff-line--ctx">Нет отличий от текущей версии в main.</span>`;
  }

  return rows
    .map((r) => {
      const prefix = r.kind === 'add' ? '+ ' : r.kind === 'del' ? '- ' : '  ';
      return `<span class="ed-diff-line ed-diff-line--${r.kind}">${prefix}${escapeHtml(r.line)}</span>`;
    })
    .join('\n');
}

function formatDateRu(iso: string): string {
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

function insertAtCursor(
  textarea: HTMLTextAreaElement,
  before: string,
  after = '',
  placeholder = '',
): void {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = textarea.value.slice(start, end) || placeholder;
  const nextValue =
    textarea.value.slice(0, start) + before + selected + after + textarea.value.slice(end);
  textarea.value = nextValue;
  textarea.focus();
  const cursorStart = start + before.length;
  textarea.setSelectionRange(cursorStart, cursorStart + selected.length);
  textarea.dispatchEvent(new Event('input'));
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function captureSessionFromHash(): string | null {
  const hash = window.location.hash;
  const match = hash.match(/gh_session=([^&]+)/);
  if (match) {
    const token = decodeURIComponent(match[1]);
    localStorage.setItem(SESSION_STORAGE_KEY, token);
    const cleanUrl = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', cleanUrl);
    return token;
  }
  return localStorage.getItem(SESSION_STORAGE_KEY);
}

export async function mountEditor(config: EditorConfig): Promise<void> {
  initTheme();
  let sessionToken = captureSessionFromHash();

  const $ = <T extends HTMLElement>(id: string): T => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing element #${id}`);
    return el as T;
  };

  const bannerEl = $<HTMLDivElement>('ed-banner');
  const modeEditBtn = $<HTMLButtonElement>('mode-edit-btn');
  const modeHistoryBtn = $<HTMLButtonElement>('mode-history-btn');
  const modeNewBtn = $<HTMLButtonElement>('mode-new-btn');
  const themeBtn = $<HTMLButtonElement>('theme-toggle-btn');

  const authBoxEl = $<HTMLDivElement>('auth-box');
  const githubLoginBtn = $<HTMLButtonElement>('github-login-btn');
  const userChipEl = $<HTMLSpanElement>('user-chip');
  const userAvatarEl = $<HTMLImageElement>('user-avatar');
  const userLoginEl = $<HTMLSpanElement>('user-login');
  const githubLogoutBtn = $<HTMLButtonElement>('github-logout-btn');

  const editorSectionEl = $<HTMLDivElement>('editor-section');
  const historySectionEl = $<HTMLElement>('history-section');
  const historyListEl = $<HTMLDivElement>('history-list');
  const historyRefreshBtn = $<HTMLButtonElement>('history-refresh-btn');
  const historyViewerTitleEl = $<HTMLSpanElement>('history-viewer-title');
  const historyViewPreviewBtn = $<HTMLButtonElement>('history-view-preview-btn');
  const historyViewDiffBtn = $<HTMLButtonElement>('history-view-diff-btn');
  const historyRestoreBtn = $<HTMLButtonElement>('history-restore-btn');
  const historyGithubLink = $<HTMLAnchorElement>('history-github-link');
  const historyPreviewEl = $<HTMLDivElement>('history-preview');
  const historyDiffEl = $<HTMLPreElement>('history-diff');

  const createFieldsEl = $<HTMLDivElement>('create-fields');
  const subjectSelectEl = $<HTMLSelectElement>('subject-select');
  const newSubjectWrapEl = $<HTMLDivElement>('new-subject-wrap');
  const newSubjectInputEl = $<HTMLInputElement>('new-subject-input');
  const kindSelectEl = $<HTMLSelectElement>('kind-select');
  const filenameWrapEl = $<HTMLDivElement>('filename-wrap');
  const filenameInputEl = $<HTMLInputElement>('filename-input');
  const pathPreviewEl = $<HTMLElement>('target-path-code');

  const titleEl = $<HTMLInputElement>('fm-title');
  const descEl = $<HTMLInputElement>('fm-description');
  const statusEl = $<HTMLSelectElement>('fm-status');
  const sourceEl = $<HTMLInputElement>('fm-source');
  const orderEl = $<HTMLInputElement>('fm-order');

  const bodyEl = $<HTMLTextAreaElement>('md-body');
  const previewEl = $<HTMLDivElement>('md-preview');
  const workspaceEl = $<HTMLDivElement>('ed-workspace');
  const tabEditBtn = $<HTMLButtonElement>('tab-edit');
  const tabPreviewBtn = $<HTMLButtonElement>('tab-preview');

  const authorFieldWrapEl = $<HTMLDivElement>('author-field-wrap');
  const authorEl = $<HTMLInputElement>('submit-author');
  const summaryEl = $<HTMLInputElement>('submit-summary');
  const passphraseWrapEl = $<HTMLDivElement>('passphrase-wrap');
  const passphraseEl = $<HTMLInputElement>('submit-passphrase');
  const turnstileWrapEl = $<HTMLDivElement>('turnstile-wrap');
  const submitBtn = $<HTMLButtonElement>('submit-btn');
  const copyBtn = $<HTMLButtonElement>('copy-btn');
  const githubFallbackLink = $<HTMLAnchorElement>('github-fallback-link');

  let viewMode: 'edit' | 'history' | 'create' = 'edit';
  let currentEditPath = '';
  let currentMainRaw = '';
  let selectedRevisionRaw = '';
  let selectedRevisionLabel = '';
  let historyViewTab: 'preview' | 'diff' = 'preview';
  let extraFrontmatterLines: string[] = [];

  let turnstileToken = '';
  let turnstileRequired = false;
  let passphraseRequired = false;
  let oauthEnabled = false;
  let commitMode: 'pr' | 'direct' = 'pr';
  let currentUser: AuthUser | null = null;
  let apiReady = Boolean(config.apiUrl);

  const setBanner = (kind: 'info' | 'warn' | 'error' | 'success', html: string) => {
    bannerEl.hidden = false;
    bannerEl.className = `ed-banner ed-banner--${kind}`;
    bannerEl.innerHTML = html;
  };

  const clearBanner = () => {
    bannerEl.hidden = true;
    bannerEl.innerHTML = '';
  };

  const updateSubmitButtonState = () => {
    const defaultLabel =
      commitMode === 'direct' ? 'Сохранить новую версию' : 'Отправить правку (PR)';
    if (!apiReady) {
      submitBtn.disabled = true;
      submitBtn.textContent = defaultLabel;
      return;
    }
    if (oauthEnabled && !currentUser) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Войдите через GitHub для сохранения';
      return;
    }
    submitBtn.disabled = false;
    submitBtn.textContent = defaultLabel;
  };

  const updateAuthUI = () => {
    if (!oauthEnabled) {
      authBoxEl.hidden = true;
      authorFieldWrapEl.hidden = false;
      updateSubmitButtonState();
      return;
    }

    authBoxEl.hidden = false;
    if (currentUser) {
      githubLoginBtn.hidden = true;
      userChipEl.hidden = false;
      githubLogoutBtn.hidden = false;
      userLoginEl.textContent = `@${currentUser.login}`;
      userAvatarEl.src = currentUser.avatarUrl || '';
      userAvatarEl.hidden = !currentUser.avatarUrl;
      authorFieldWrapEl.hidden = true;
    } else {
      githubLoginBtn.hidden = false;
      userChipEl.hidden = true;
      githubLogoutBtn.hidden = true;
      authorFieldWrapEl.hidden = true;
    }
    updateSubmitButtonState();
  };

  const computeTargetPath = (): string => {
    if (viewMode !== 'create') return currentEditPath;
    const chosenSubject =
      subjectSelectEl.value === '__new__'
        ? slugify(newSubjectInputEl.value)
        : subjectSelectEl.value;
    const subj = chosenSubject || 'new-subject';
    const kind = kindSelectEl.value;
    if (kind === 'index') {
      return `src/content/docs/subjects/${subj}/index.md`;
    }
    const fileSlug = slugify(filenameInputEl.value) || '01-intro';
    return `src/content/docs/subjects/${subj}/${kind}/${fileSlug}.md`;
  };

  const updatePathUI = () => {
    const targetPath = computeTargetPath();
    pathPreviewEl.textContent = targetPath || 'не выбран';
    if (viewMode === 'edit' && targetPath) {
      githubFallbackLink.href = `https://github.com/${config.repoOwner}/${config.repoName}/edit/${config.repoBranch}/${targetPath}`;
      githubFallbackLink.hidden = false;
    } else {
      githubFallbackLink.hidden = true;
    }
    modeHistoryBtn.disabled = !currentEditPath;
  };

  let previewTimer: number | undefined;
  const schedulePreview = () => {
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(() => {
      const heading = titleEl.value.trim()
        ? `<h1>${escapeHtml(titleEl.value.trim())}</h1>`
        : '';
      previewEl.innerHTML = heading + renderMarkdownPreview(bodyEl.value);
      void renderMermaidIn(previewEl);
    }, 120);
  };

  const buildFullMarkdown = (): string => {
    const statusVal =
      statusEl.value === 'Verified' || statusEl.value === 'AI-draft' ? statusEl.value : '';
    return serializeMarkdownFile(
      {
        title: titleEl.value.trim(),
        description: descEl.value.trim(),
        status: statusVal,
        source: sourceEl.value.trim(),
        sidebarOrder: orderEl.value.trim(),
        extraLines: extraFrontmatterLines,
      },
      bodyEl.value,
    );
  };

  const applyRawToEditor = (rawContent: string) => {
    const parsed = parseMarkdownFile(rawContent);
    titleEl.value = parsed.fm.title;
    descEl.value = parsed.fm.description;
    statusEl.value = parsed.fm.status;
    sourceEl.value = parsed.fm.source;
    orderEl.value = parsed.fm.sidebarOrder;
    extraFrontmatterLines = parsed.fm.extraLines;
    bodyEl.value = parsed.body;
    schedulePreview();
  };

  const renderSelectedRevision = () => {
    if (!selectedRevisionRaw) return;
    if (historyViewTab === 'preview') {
      historyPreviewEl.hidden = false;
      historyDiffEl.hidden = true;
      const parsed = parseMarkdownFile(selectedRevisionRaw);
      const heading = parsed.fm.title ? `<h1>${escapeHtml(parsed.fm.title)}</h1>` : '';
      historyPreviewEl.innerHTML = heading + renderMarkdownPreview(parsed.body);
      void renderMermaidIn(historyPreviewEl);
    } else {
      historyPreviewEl.hidden = true;
      historyDiffEl.hidden = false;
      historyDiffEl.innerHTML = buildLineDiffHtml(selectedRevisionRaw, currentMainRaw);
    }
  };

  const fetchFileAtRef = async (filePath: string, ref?: string): Promise<string> => {
    if (config.apiUrl) {
      const qs = new URLSearchParams({ path: filePath });
      if (ref) qs.set('ref', ref);
      const res = await fetch(`${config.apiUrl}/api/file?${qs.toString()}`);
      const data = (await res.json()) as { ok?: boolean; content?: string; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      return data.content ?? '';
    }
    const targetRef = ref || config.repoBranch;
    const rawUrl = `https://raw.githubusercontent.com/${config.repoOwner}/${config.repoName}/${encodeURIComponent(targetRef)}/${filePath}`;
    const res = await fetch(rawUrl);
    if (!res.ok) throw new Error(`Не удалось загрузить файл с GitHub (${res.status}).`);
    return res.text();
  };

  const selectRevision = async (opts: {
    ref: string;
    label: string;
    htmlUrl: string;
    buttonEl: HTMLButtonElement;
  }) => {
    historyListEl
      .querySelectorAll<HTMLButtonElement>('.ed-rev-item')
      .forEach((btn) => btn.removeAttribute('aria-current'));
    opts.buttonEl.setAttribute('aria-current', 'true');

    historyViewerTitleEl.textContent = `Загрузка ${opts.label}…`;
    historyRestoreBtn.disabled = true;
    historyGithubLink.href = opts.htmlUrl;
    historyGithubLink.hidden = !opts.htmlUrl;

    try {
      selectedRevisionRaw = await fetchFileAtRef(currentEditPath, opts.ref);
      selectedRevisionLabel = opts.label;
      historyViewerTitleEl.textContent = opts.label;
      historyRestoreBtn.disabled = false;
      renderSelectedRevision();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ошибка загрузки ревизии.';
      historyViewerTitleEl.textContent = `Ошибка: ${msg}`;
    }
  };

  const loadHistory = async (): Promise<void> => {
    if (!currentEditPath) {
      historyListEl.innerHTML = `<span style="color: var(--ed-muted); font-size: 0.9rem;">Сначала откройте существующую статью из вики.</span>`;
      return;
    }

    historyListEl.innerHTML = `<span style="color: var(--ed-muted); font-size: 0.9rem;">Загрузка истории версий…</span>`;
    let commits: CommitItem[] = [];
    let openPrs: OpenPrItem[] = [];

    try {
      if (config.apiUrl) {
        const res = await fetch(
          `${config.apiUrl}/api/history?path=${encodeURIComponent(currentEditPath)}`,
        );
        const data = (await res.json()) as {
          ok?: boolean;
          commits?: CommitItem[];
          openPrs?: OpenPrItem[];
          error?: string;
        };
        if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
        commits = data.commits ?? [];
        openPrs = data.openPrs ?? [];
      } else {
        const ghRes = await fetch(
          `https://api.github.com/repos/${config.repoOwner}/${config.repoName}/commits?path=${encodeURIComponent(currentEditPath)}&sha=${encodeURIComponent(config.repoBranch)}&per_page=25`,
        );
        if (!ghRes.ok) throw new Error(`GitHub API вернул ${ghRes.status}`);
        const raw = (await ghRes.json()) as Array<{
          sha: string;
          html_url: string;
          commit: { message: string; author?: { name?: string; date?: string } };
          author?: { login?: string; avatar_url?: string } | null;
        }>;
        commits = raw.map((c) => ({
          sha: c.sha,
          shortSha: c.sha.slice(0, 7),
          message: c.commit.message.split('\n')[0],
          date: c.commit.author?.date ?? '',
          authorLogin: c.author?.login ?? null,
          authorName: c.commit.author?.name ?? c.author?.login ?? 'unknown',
          authorAvatar: c.author?.avatar_url ?? null,
          htmlUrl: c.html_url,
        }));
      }

      historyListEl.innerHTML = '';

      if (openPrs.length > 0) {
        const groupTitle = document.createElement('div');
        groupTitle.className = 'ed-history-group-title';
        groupTitle.textContent = `Открытые ветки / PR (${openPrs.length})`;
        historyListEl.appendChild(groupTitle);

        for (const pr of openPrs) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ed-rev-item';
          btn.innerHTML = `
            <div class="ed-rev-title">${escapeHtml(pr.title)}</div>
            <div class="ed-rev-meta">
              <span class="ed-rev-badge ed-rev-badge--pr">PR #${pr.number}</span>
              <span>@${escapeHtml(pr.author)}</span>
              <span>${escapeHtml(formatDateRu(pr.createdAt))}</span>
            </div>
          `;
          btn.addEventListener('click', () => {
            void selectRevision({
              ref: pr.headSha,
              label: `PR #${pr.number} (${pr.branch})`,
              htmlUrl: pr.htmlUrl,
              buttonEl: btn,
            });
          });
          historyListEl.appendChild(btn);
        }
      }

      const commitsTitle = document.createElement('div');
      commitsTitle.className = 'ed-history-group-title';
      commitsTitle.textContent = `История версий (${commits.length})`;
      historyListEl.appendChild(commitsTitle);

      if (commits.length === 0) {
        const empty = document.createElement('div');
        empty.style.color = 'var(--ed-muted)';
        empty.style.fontSize = '0.88rem';
        empty.textContent = 'Коммитов по этому файлу пока нет.';
        historyListEl.appendChild(empty);
        return;
      }

      let firstBtn: HTMLButtonElement | null = null;
      commits.forEach((c, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ed-rev-item';
        const who = c.authorLogin ? `@${c.authorLogin}` : c.authorName;
        const currentTag = idx === 0 ? ' · текущая' : '';
        btn.innerHTML = `
          <div class="ed-rev-title">${escapeHtml(c.message)}</div>
          <div class="ed-rev-meta">
            <span class="ed-rev-badge">${escapeHtml(c.shortSha)}${currentTag}</span>
            <span>${escapeHtml(who)}</span>
            <span>${escapeHtml(formatDateRu(c.date))}</span>
          </div>
        `;
        btn.addEventListener('click', () => {
          void selectRevision({
            ref: c.sha,
            label: `${c.shortSha} (${who})`,
            htmlUrl: c.htmlUrl,
            buttonEl: btn,
          });
        });
        historyListEl.appendChild(btn);
        if (idx === 0) firstBtn = btn;
      });

      if (firstBtn) {
        (firstBtn as HTMLButtonElement).click();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ошибка загрузки истории.';
      historyListEl.innerHTML = `<span style="color: var(--ed-danger); font-size: 0.9rem;">${escapeHtml(msg)}</span>`;
    }
  };

  const setViewMode = (nextMode: 'edit' | 'history' | 'create') => {
    viewMode = nextMode;
    modeEditBtn.setAttribute('aria-pressed', String(viewMode === 'edit'));
    modeHistoryBtn.setAttribute('aria-pressed', String(viewMode === 'history'));
    modeNewBtn.setAttribute('aria-pressed', String(viewMode === 'create'));

    historySectionEl.hidden = viewMode !== 'history';
    editorSectionEl.hidden = viewMode === 'history';
    createFieldsEl.hidden = viewMode !== 'create';

    if (viewMode === 'create' && !bodyEl.value.trim()) {
      const isIndex = kindSelectEl.value === 'index';
      titleEl.value = isIndex ? 'Новый предмет' : 'Лекция 1. Название темы';
      descEl.value = '';
      statusEl.value = 'AI-draft';
      sourceEl.value = '';
      orderEl.value = '1';
      extraFrontmatterLines = [];
      bodyEl.value = isIndex ? DEFAULT_COURSE_BODY : DEFAULT_LECTURE_BODY;
      schedulePreview();
    }

    if (viewMode === 'history') {
      void loadHistory();
    }
    updatePathUI();
  };

  const loadSubjects = async (): Promise<void> => {
    try {
      const res = await fetch(`${config.baseUrl}/index.json`);
      if (!res.ok) return;
      const data = (await res.json()) as { subjects?: SubjectInfo[] };
      const subjects = data.subjects ?? [];
      subjectSelectEl.innerHTML = '';
      for (const s of subjects) {
        const opt = document.createElement('option');
        opt.value = s.slug;
        opt.textContent = `${s.title} (${s.slug})`;
        subjectSelectEl.appendChild(opt);
      }
      const newOpt = document.createElement('option');
      newOpt.value = '__new__';
      newOpt.textContent = '+ Новый предмет…';
      subjectSelectEl.appendChild(newOpt);
    } catch {
      // Оставляем fallback-опцию
    }
  };

  const loadExistingFile = async (filePath: string, openHistory = false): Promise<void> => {
    currentEditPath = filePath;
    setViewMode(openHistory ? 'history' : 'edit');
    setBanner('info', `Загружаю <code>${escapeHtml(filePath)}</code>…`);

    try {
      currentMainRaw = await fetchFileAtRef(filePath);
      applyRawToEditor(currentMainRaw);

      if (config.apiUrl) {
        clearBanner();
      } else {
        setBanner(
          'warn',
          'URL бэкенд-воркера (<code>PUBLIC_WIKI_API_URL</code>) ещё не подключён — можно редактировать, смотреть историю версий и копировать Markdown, а для сохранения в GitHub задеплойте <code>worker/</code>.',
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка загрузки.';
      setBanner('error', `Не удалось загрузить файл: ${escapeHtml(msg)}`);
    }
  };

  const checkCurrentAuth = async (): Promise<void> => {
    if (!config.apiUrl || !oauthEnabled || !sessionToken) {
      currentUser = null;
      updateAuthUI();
      return;
    }

    try {
      const res = await fetch(`${config.apiUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      const data = (await res.json()) as { authenticated?: boolean; user?: AuthUser };
      if (res.ok && data.authenticated && data.user) {
        currentUser = data.user;
      } else {
        currentUser = null;
        sessionToken = null;
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      currentUser = null;
    }
    updateAuthUI();
  };

  const checkWorkerHealth = async (): Promise<void> => {
    if (!config.apiUrl) {
      apiReady = false;
      updateSubmitButtonState();
      setBanner(
        'warn',
        'Бэкенд-воркер ещё не подключён (переменная <code>PUBLIC_WIKI_API_URL</code> пуста). Превью и история версий работают, а для отправки правок задеплойте <code>worker/</code>.',
      );
      return;
    }

    try {
      const res = await fetch(`${config.apiUrl}/api/health`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const health = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        oauthEnabled?: boolean;
        commitMode?: 'pr' | 'direct';
        turnstileRequired?: boolean;
        passphraseRequired?: boolean;
      };
      if (!health.ok || !health.configured) {
        apiReady = false;
        updateSubmitButtonState();
        setBanner(
          'warn',
          'Воркер отвечает, но в нём ещё не задан секрет <code>GITHUB_TOKEN</code>.',
        );
        return;
      }

      apiReady = true;
      oauthEnabled = Boolean(health.oauthEnabled);
      commitMode = health.commitMode === 'direct' ? 'direct' : 'pr';
      passphraseRequired = Boolean(health.passphraseRequired);
      turnstileRequired = Boolean(health.turnstileRequired);
      passphraseWrapEl.hidden = !passphraseRequired;

      await checkCurrentAuth();

      if (turnstileRequired && config.turnstileSiteKey) {
        turnstileWrapEl.hidden = false;
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.onload = () => {
          const ts = (window as unknown as {
            turnstile?: {
              render: (
                el: HTMLElement,
                opts: {
                  sitekey: string;
                  callback: (t: string) => void;
                  'expired-callback': () => void;
                },
              ) => void;
            };
          }).turnstile;
          ts?.render(turnstileWrapEl, {
            sitekey: config.turnstileSiteKey,
            callback: (token: string) => {
              turnstileToken = token;
            },
            'expired-callback': () => {
              turnstileToken = '';
            },
          });
        };
        document.head.appendChild(script);
      }
    } catch {
      apiReady = false;
      updateSubmitButtonState();
      setBanner(
        'error',
        `Не удалось связаться с воркером <code>${escapeHtml(config.apiUrl)}</code>. Проверьте, что он задеплоен и разрешает CORS для этого домена.`,
      );
    }
  };

  // Обработчики UI
  themeBtn.addEventListener('click', () => {
    toggleTheme();
    schedulePreview();
    renderSelectedRevision();
  });

  githubLoginBtn.addEventListener('click', () => {
    if (!config.apiUrl) return;
    const returnTo = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    window.location.href = `${config.apiUrl}/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`;
  });

  githubLogoutBtn.addEventListener('click', () => {
    sessionToken = null;
    currentUser = null;
    localStorage.removeItem(SESSION_STORAGE_KEY);
    updateAuthUI();
  });

  modeEditBtn.addEventListener('click', () => setViewMode('edit'));
  modeHistoryBtn.addEventListener('click', () => setViewMode('history'));
  modeNewBtn.addEventListener('click', () => {
    bodyEl.value = '';
    setViewMode('create');
  });

  historyRefreshBtn.addEventListener('click', () => void loadHistory());
  historyViewPreviewBtn.addEventListener('click', () => {
    historyViewTab = 'preview';
    historyViewPreviewBtn.setAttribute('aria-pressed', 'true');
    historyViewDiffBtn.setAttribute('aria-pressed', 'false');
    renderSelectedRevision();
  });
  historyViewDiffBtn.addEventListener('click', () => {
    historyViewTab = 'diff';
    historyViewPreviewBtn.setAttribute('aria-pressed', 'false');
    historyViewDiffBtn.setAttribute('aria-pressed', 'true');
    renderSelectedRevision();
  });
  historyRestoreBtn.addEventListener('click', () => {
    if (!selectedRevisionRaw) return;
    applyRawToEditor(selectedRevisionRaw);
    summaryEl.value = `Откат к версии ${selectedRevisionLabel}`;
    setViewMode('edit');
    setBanner(
      'info',
      `Загружена версия <code>${escapeHtml(selectedRevisionLabel)}</code>. Проверьте текст и нажмите «${escapeHtml(submitBtn.textContent ?? 'Сохранить')}», чтобы применить её.`,
    );
  });

  subjectSelectEl.addEventListener('change', () => {
    newSubjectWrapEl.hidden = subjectSelectEl.value !== '__new__';
    updatePathUI();
  });
  newSubjectInputEl.addEventListener('input', updatePathUI);
  kindSelectEl.addEventListener('change', () => {
    filenameWrapEl.hidden = kindSelectEl.value === 'index';
    updatePathUI();
  });
  filenameInputEl.addEventListener('input', updatePathUI);

  titleEl.addEventListener('input', schedulePreview);
  bodyEl.addEventListener('input', schedulePreview);

  bodyEl.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      insertAtCursor(bodyEl, '  ');
    }
  });

  tabEditBtn.addEventListener('click', () => {
    workspaceEl.dataset.tab = 'edit';
    tabEditBtn.setAttribute('aria-pressed', 'true');
    tabPreviewBtn.setAttribute('aria-pressed', 'false');
  });
  tabPreviewBtn.addEventListener('click', () => {
    workspaceEl.dataset.tab = 'preview';
    tabEditBtn.setAttribute('aria-pressed', 'false');
    tabPreviewBtn.setAttribute('aria-pressed', 'true');
    schedulePreview();
  });

  document.querySelectorAll<HTMLButtonElement>('[data-insert]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.insert;
      if (action === 'h2') insertAtCursor(bodyEl, '\n## ', '\n', 'Заголовок раздела');
      else if (action === 'bold') insertAtCursor(bodyEl, '**', '**', 'жирный текст');
      else if (action === 'italic') insertAtCursor(bodyEl, '*', '*', 'курсив');
      else if (action === 'inline-math') insertAtCursor(bodyEl, '$', '$', 'x^2 + y^2 = r^2');
      else if (action === 'block-math')
        insertAtCursor(bodyEl, '\n$$\n', '\n$$\n', '\\int_0^1 x^2\\,dx = \\frac{1}{3}');
      else if (action === 'note')
        insertAtCursor(bodyEl, '\n:::note[Определение]\n', '\n:::\n', 'Текст определения');
      else if (action === 'details')
        insertAtCursor(
          bodyEl,
          '\n<details>\n<summary>Доказательство</summary>\n\n',
          '\n\n</details>\n',
          'Текст доказательства',
        );
      else if (action === 'mermaid')
        insertAtCursor(
          bodyEl,
          '\n```mermaid\nflowchart LR\n  A["Шаг 1"] --> B["Шаг 2"]\n```\n',
          '',
        );
    });
  });

  copyBtn.addEventListener('click', async () => {
    const full = buildFullMarkdown();
    try {
      await navigator.clipboard.writeText(full);
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Скопировано!';
      window.setTimeout(() => {
        copyBtn.textContent = prev;
      }, 1500);
    } catch {
      setBanner('error', 'Браузер запретил доступ к буферу обмена.');
    }
  });

  submitBtn.addEventListener('click', async () => {
    if (!apiReady) return;
    if (oauthEnabled && !currentUser) {
      setBanner('error', 'Сначала войдите через GitHub в правом верхнем углу.');
      return;
    }

    const targetPath = computeTargetPath();
    const title = titleEl.value.trim();
    const summary = summaryEl.value.trim();

    if (!title) {
      setBanner('error', 'Заполните поле «Заголовок (title)».');
      titleEl.focus();
      return;
    }
    if (!summary || summary.length < 3) {
      setBanner('error', 'Кратко опишите, что изменили (минимум 3 символа).');
      summaryEl.focus();
      return;
    }
    if (passphraseRequired && !passphraseEl.value.trim()) {
      setBanner('error', 'Введите код доступа.');
      passphraseEl.focus();
      return;
    }
    if (turnstileRequired && !turnstileToken) {
      setBanner('error', 'Пройдите проверку антибота перед отправкой.');
      return;
    }

    const fullMarkdown = buildFullMarkdown();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Сохраняю…';
    clearBanner();

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (sessionToken) {
        headers.Authorization = `Bearer ${sessionToken}`;
      }

      const res = await fetch(`${config.apiUrl}/api/propose`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          mode: viewMode === 'create' ? 'create' : 'edit',
          path: targetPath,
          content: fullMarkdown,
          author: authorEl.value.trim(),
          summary,
          passphrase: passphraseEl.value.trim() || undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        commitMode?: 'pr' | 'direct';
        prUrl?: string;
        prNumber?: number;
        commitUrl?: string;
        commitSha?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Ошибка сервера (${res.status})`);
      }

      if (data.commitMode === 'direct') {
        currentMainRaw = fullMarkdown;
        const commitLink = data.commitUrl
          ? `<a href="${escapeHtml(data.commitUrl)}" target="_blank" rel="noopener noreferrer">коммит ${escapeHtml((data.commitSha ?? '').slice(0, 7))}</a>`
          : 'новую версию';
        setBanner(
          'success',
          `Статья обновлена (${commitLink})! Прошлая версия сохранена в «История версий», а сайт пересоберётся за ~30 секунд.`,
        );
      } else {
        const prLink = data.prUrl
          ? `<a href="${escapeHtml(data.prUrl)}" target="_blank" rel="noopener noreferrer">Pull Request #${data.prNumber ?? ''}</a>`
          : 'Pull Request';
        setBanner(
          'success',
          `Готово! Создана ветка и ${prLink}. Новую версию можно посмотреть в «История версий» (раздел открытых веток).`,
        );
      }
      summaryEl.value = '';
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Не удалось отправить правку.';
      setBanner('error', escapeHtml(msg));
    } finally {
      updateSubmitButtonState();
    }
  });

  // Инициализация состояния по query-параметрам
  await loadSubjects();
  await checkWorkerHealth();

  const params = new URLSearchParams(window.location.search);
  const queryPath = params.get('path')?.trim() ?? '';
  const queryMode = params.get('mode')?.trim() ?? '';
  const querySubject = params.get('subject')?.trim() ?? '';

  if (querySubject && Array.from(subjectSelectEl.options).some((o) => o.value === querySubject)) {
    subjectSelectEl.value = querySubject;
  }

  if (queryMode === 'new' || !queryPath) {
    setViewMode('create');
  } else {
    await loadExistingFile(queryPath, queryMode === 'history');
  }
}
