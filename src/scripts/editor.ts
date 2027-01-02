import { captureSessionFromHash, loginWithGitHub, SESSION_STORAGE_KEY } from './github-session';
import { linkEditorScroll } from './editor-scroll';
import {
  escapeHtml,
  parseMarkdownFile,
  renderMarkdownToHtml,
  renderMermaidIn,
  serializeMarkdownFile,
} from './markdown-render';
import { initCustomSelects, syncCustomSelect } from './custom-select';
import { renderVizIn } from './viz';

interface EditorConfig {
  apiUrl: string;
  baseUrl: string;
  repoOwner: string;
  repoName: string;
  repoBranch: string;
  turnstileSiteKey: string;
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

function repoPathToArticleUrl(baseUrl: string, repoPath: string): string | null {
  const match = repoPath.match(/^src\/content\/docs\/(subjects\/.+)\.md$/);
  if (!match) return null;
  const withoutIndex = match[1].replace(/\/index$/, '');
  return `${baseUrl}/${withoutIndex}/`;
}

export async function mountEditor(config: EditorConfig): Promise<void> {
  let sessionToken = captureSessionFromHash();

  const $ = <T extends HTMLElement>(id: string): T => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing element #${id}`);
    return el as T;
  };

  const bannerEl = $<HTMLDivElement>('ed-banner');
  const backArticleLink = $<HTMLAnchorElement>('back-article-link');
  const modeEditBtn = $<HTMLButtonElement>('mode-edit-btn');
  const modeNewBtn = $<HTMLButtonElement>('mode-new-btn');

  const authBoxEl = $<HTMLDivElement>('auth-box');
  const githubLoginBtn = $<HTMLButtonElement>('github-login-btn');
  const userChipEl = $<HTMLSpanElement>('user-chip');
  const userAvatarEl = $<HTMLImageElement>('user-avatar');
  const userLoginEl = $<HTMLSpanElement>('user-login');
  const githubLogoutBtn = $<HTMLButtonElement>('github-logout-btn');

  const editPathBarEl = $<HTMLDivElement>('edit-path-bar');
  const createFieldsEl = $<HTMLDivElement>('create-fields');
  const subjectSelectEl = $<HTMLSelectElement>('subject-select');
  const newSubjectWrapEl = $<HTMLDivElement>('new-subject-wrap');
  const newSubjectInputEl = $<HTMLInputElement>('new-subject-input');
  const kindSelectEl = $<HTMLSelectElement>('kind-select');
  const filenameWrapEl = $<HTMLDivElement>('filename-wrap');
  const filenameInputEl = $<HTMLInputElement>('filename-input');
  const pathPreviewEl = $<HTMLElement>('target-path-code');

  const propsToggleBtn = $<HTMLButtonElement>('props-toggle-btn');
  const propsPanelEl = $<HTMLDivElement>('props-panel');
  const propsSummaryEl = $<HTMLSpanElement>('props-summary');

  const titleEl = $<HTMLTextAreaElement>('fm-title');
  const courseEl = $<HTMLSelectElement>('fm-course');
  const descEl = $<HTMLInputElement>('fm-description');
  const statusEl = $<HTMLSelectElement>('fm-status');
  const orderEl = $<HTMLInputElement>('fm-order');

  const bodyEl = $<HTMLTextAreaElement>('md-body');
  const previewEl = $<HTMLDivElement>('md-preview');
  const workspaceEl = $<HTMLDivElement>('ed-workspace');
  const viewEditBtn = $<HTMLButtonElement>('view-edit-btn');
  const viewSplitBtn = $<HTMLButtonElement>('view-split-btn');
  const viewPreviewBtn = $<HTMLButtonElement>('view-preview-btn');

  const authorFieldWrapEl = $<HTMLDivElement>('author-field-wrap');
  const authorEl = $<HTMLInputElement>('submit-author');
  const summaryEl = $<HTMLInputElement>('submit-summary');
  const passphraseWrapEl = $<HTMLDivElement>('passphrase-wrap');
  const passphraseEl = $<HTMLInputElement>('submit-passphrase');
  const turnstileWrapEl = $<HTMLDivElement>('turnstile-wrap');
  const submitBtn = $<HTMLButtonElement>('submit-btn');
  const copyBtn = $<HTMLButtonElement>('copy-btn');

  let mode: 'edit' | 'create' = 'edit';
  let currentEditPath = '';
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
    if (mode === 'edit') return currentEditPath;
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

  const updatePropsSummary = () => {
    const parts: string[] = [];
    if (courseEl.value) parts.push(`${courseEl.value} курс`);
    if (statusEl.value) parts.push(statusEl.value);
    if (orderEl.value.trim()) parts.push(`#${orderEl.value.trim()}`);
    propsSummaryEl.textContent = parts.length > 0 ? `· ${parts.join(' · ')}` : '';
  };

  const setView = (nextView: 'edit' | 'split' | 'preview') => {
    workspaceEl.dataset.view = nextView;
    viewEditBtn.setAttribute('aria-pressed', String(nextView === 'edit'));
    viewSplitBtn.setAttribute('aria-pressed', String(nextView === 'split'));
    viewPreviewBtn.setAttribute('aria-pressed', String(nextView === 'preview'));
    if (nextView !== 'edit') schedulePreview();
  };

  const updatePathUI = () => {
    const targetPath = computeTargetPath();
    pathPreviewEl.textContent = targetPath || 'не выбран';
    const articleUrl = mode === 'edit' && targetPath ? repoPathToArticleUrl(config.baseUrl, targetPath) : null;
    if (articleUrl) {
      backArticleLink.href = articleUrl;
      backArticleLink.textContent = '← К статье';
    } else {
      backArticleLink.href = `${config.baseUrl}/`;
      backArticleLink.textContent = '← Вики';
    }
  };

  const refreshScroll = linkEditorScroll(bodyEl, previewEl);
  // В браузерах без field-sizing сохраняем один скролл на всю левую панель.
  const resizeFields = () => {
    if (CSS.supports('field-sizing', 'content') || !bodyEl.clientWidth) return;
    const pane = bodyEl.parentElement!;
    const scroll = pane.scrollTop;
    for (const field of [titleEl, bodyEl]) {
      field.style.height = 'auto';
      field.style.height = field.scrollHeight + 'px';
    }
    pane.scrollTop = scroll;
    refreshScroll();
  };
  if (!CSS.supports('field-sizing', 'content')) {
    new ResizeObserver(resizeFields).observe(bodyEl.parentElement!);
    document.fonts.ready.then(resizeFields);
  }
  let previewTimer: number | undefined;
  const schedulePreview = () => {
    resizeFields();
    window.clearTimeout(previewTimer);
    previewTimer = window.setTimeout(() => {
      const heading = titleEl.value.trim()
        ? `<h1>${escapeHtml(titleEl.value.trim())}</h1>`
        : '';
      previewEl.innerHTML = heading + renderMarkdownToHtml(bodyEl.value);
      refreshScroll();
      void Promise.all([renderMermaidIn(previewEl), renderVizIn(previewEl)]).then(refreshScroll);
    }, 120);
  };

  const buildFullMarkdown = (): string => {
    const statusVal =
      statusEl.value === 'Verified' || statusEl.value === 'AI-draft' ? statusEl.value : '';
    return serializeMarkdownFile(
      {
        title: titleEl.value.trim(),
        description: descEl.value.trim(),
        course: courseEl.value.trim(),
        status: statusVal,
        sidebarOrder: orderEl.value.trim(),
        extraLines: extraFrontmatterLines,
      },
      bodyEl.value,
    );
  };

  const setMode = (nextMode: 'edit' | 'create') => {
    mode = nextMode;
    modeEditBtn.setAttribute('aria-pressed', String(mode === 'edit'));
    modeNewBtn.setAttribute('aria-pressed', String(mode === 'create'));
    editPathBarEl.hidden = mode === 'create';
    createFieldsEl.hidden = mode !== 'create';

    if (mode === 'create' && !bodyEl.value.trim()) {
      const isIndex = kindSelectEl.value === 'index';
      titleEl.value = isIndex ? 'Новый предмет' : 'Лекция 1. Название темы';
      courseEl.value = '';
      descEl.value = '';
      statusEl.value = 'AI-draft';
      orderEl.value = '1';
      extraFrontmatterLines = [];
      bodyEl.value = isIndex ? DEFAULT_COURSE_BODY : DEFAULT_LECTURE_BODY;
      syncCustomSelect(courseEl);
      syncCustomSelect(statusEl);
      schedulePreview();
    }
    updatePropsSummary();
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
        opt.textContent = s.title;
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

  const loadExistingFile = async (filePath: string, ref?: string): Promise<void> => {
    currentEditPath = filePath;
    setMode('edit');
    setBanner(
      'info',
      ref
        ? `Загружаю версию <code>${escapeHtml(ref.slice(0, 7))}</code> файла <code>${escapeHtml(filePath)}</code>…`
        : `Загружаю <code>${escapeHtml(filePath)}</code>…`,
    );

    try {
      const rawContent = await fetchFileAtRef(filePath, ref);
      const parsed = parseMarkdownFile(rawContent);
      titleEl.value = parsed.fm.title;
      courseEl.value = parsed.fm.course;
      descEl.value = parsed.fm.description;
      statusEl.value = parsed.fm.status;
      orderEl.value = parsed.fm.sidebarOrder;
      extraFrontmatterLines = parsed.fm.extraLines;
      bodyEl.value = parsed.body;
      syncCustomSelect(courseEl);
      syncCustomSelect(statusEl);
      updatePropsSummary();
      schedulePreview();

      if (ref) {
        summaryEl.value = `Откат к версии ${ref.slice(0, 7)}`;
        setBanner(
          'info',
          `В редактор загружена историческая версия <code>${escapeHtml(ref.slice(0, 7))}</code>. Проверьте текст и сохраните, чтобы восстановить её.`,
        );
      } else if (config.apiUrl) {
        clearBanner();
      } else {
        setBanner(
          'warn',
          'URL бэкенд-воркера (<code>PUBLIC_WIKI_API_URL</code>) ещё не подключён — доступно превью и копирование Markdown.',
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
        setBanner('warn', 'Воркер отвечает, но не настроен секрет <code>GITHUB_TOKEN</code>.');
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
        `Не удалось связаться с воркером <code>${escapeHtml(config.apiUrl)}</code>.`,
      );
    }
  };

  // Реагируем на переключение темы в шапке Starlight (перерисовка Mermaid в превью)
  let currentTheme = document.documentElement.dataset.theme;
  new MutationObserver(() => {
    const nextTheme = document.documentElement.dataset.theme;
    if (nextTheme !== currentTheme) {
      currentTheme = nextTheme;
      schedulePreview();
    }
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });

  githubLoginBtn.addEventListener('click', () => {
    if (!config.apiUrl) return;
    loginWithGitHub(config.apiUrl);
  });

  githubLogoutBtn.addEventListener('click', () => {
    sessionToken = null;
    currentUser = null;
    localStorage.removeItem(SESSION_STORAGE_KEY);
    updateAuthUI();
  });

  modeEditBtn.addEventListener('click', () => setMode('edit'));
  modeNewBtn.addEventListener('click', () => {
    bodyEl.value = '';
    setMode('create');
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

  titleEl.addEventListener('input', () => {
    if (titleEl.value.includes('\n')) titleEl.value = titleEl.value.replace(/\n+/g, ' ');
    schedulePreview();
  });
  bodyEl.addEventListener('input', schedulePreview);

  bodyEl.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      insertAtCursor(bodyEl, '  ');
    }
  });

  propsToggleBtn.addEventListener('click', () => {
    const expanded = propsToggleBtn.getAttribute('aria-expanded') === 'true';
    propsToggleBtn.setAttribute('aria-expanded', String(!expanded));
    propsPanelEl.hidden = expanded;
    refreshScroll();
  });

  courseEl.addEventListener('change', updatePropsSummary);
  statusEl.addEventListener('change', updatePropsSummary);
  orderEl.addEventListener('input', updatePropsSummary);

  viewEditBtn.addEventListener('click', () => setView('edit'));
  viewSplitBtn.addEventListener('click', () => setView('split'));
  viewPreviewBtn.addEventListener('click', () => setView('preview'));

  if (window.matchMedia('(max-width: 900px)').matches) {
    setView('edit');
  }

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
      setBanner('error', 'Сначала войдите через GitHub.');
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
          mode,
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
        const commitLink = data.commitUrl
          ? `<a href="${escapeHtml(data.commitUrl)}" target="_blank" rel="noopener noreferrer">коммит ${escapeHtml((data.commitSha ?? '').slice(0, 7))}</a>`
          : 'новую версию';
        const articleUrl = repoPathToArticleUrl(config.baseUrl, targetPath);
        const backPart = articleUrl
          ? ` <a href="${escapeHtml(articleUrl)}">Открыть статью →</a>`
          : '';
        setBanner(
          'success',
          `Статья обновлена (${commitLink})! Сайт пересоберётся за ~30 секунд, а прошлую версию всегда можно открыть в «История версий» на странице статьи.${backPart}`,
        );
      } else {
        const prLink = data.prUrl
          ? `<a href="${escapeHtml(data.prUrl)}" target="_blank" rel="noopener noreferrer">Pull Request #${data.prNumber ?? ''}</a>`
          : 'Pull Request';
        setBanner('success', `Готово! Открыт ${prLink}.`);
      }
      summaryEl.value = '';
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Не удалось сохранить изменения.';
      setBanner('error', escapeHtml(msg));
    } finally {
      updateSubmitButtonState();
    }
  });

  initCustomSelects();

  await loadSubjects();
  await checkWorkerHealth();

  const params = new URLSearchParams(window.location.search);
  const queryPath = params.get('path')?.trim() ?? '';
  const queryMode = params.get('mode')?.trim() ?? '';
  const queryRef = params.get('ref')?.trim() ?? '';
  const querySubject = params.get('subject')?.trim() ?? '';

  if (querySubject && Array.from(subjectSelectEl.options).some((o) => o.value === querySubject)) {
    subjectSelectEl.value = querySubject;
    syncCustomSelect(subjectSelectEl);
  }

  if (queryMode === 'new' || !queryPath) {
    setMode('create');
  } else {
    await loadExistingFile(queryPath, queryRef || undefined);
  }
}
