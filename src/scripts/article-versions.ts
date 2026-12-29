import {
  buildLineDiffHtml,
  escapeHtml,
  formatDateRu,
  parseMarkdownFile,
  renderMarkdownToHtml,
  renderMermaidIn,
} from './markdown-render';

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

interface RevisionSelection {
  ref: string;
  shortLabel: string;
  author: string;
  date: string;
  message: string;
  htmlUrl: string;
  isCurrent: boolean;
}

const REPO_OWNER = 'hse-cosec';
const REPO_NAME = 'wiki';
const REPO_BRANCH = 'main';

function initArticleVersions(): void {
  const root = document.getElementById('article-versions-root');
  if (!root) return;

  const repoPath = root.dataset.repoPath ?? '';
  const apiUrl = (root.dataset.apiUrl ?? '').replace(/\/+$/, '');
  const baseUrl = (root.dataset.baseUrl ?? '').replace(/\/+$/, '');
  if (!repoPath) return;

  const toggleBtn = document.getElementById('versions-toggle-btn') as HTMLButtonElement | null;
  const panelEl = document.getElementById('versions-panel') as HTMLDivElement | null;
  const listEl = document.getElementById('versions-list') as HTMLDivElement | null;
  const bannerEl = document.getElementById('version-banner') as HTMLDivElement | null;
  const bannerTextEl = document.getElementById('version-banner-text') as HTMLSpanElement | null;
  const diffToggleBtn = document.getElementById('version-diff-btn') as HTMLButtonElement | null;
  const backCurrentBtn = document.getElementById('version-current-btn') as HTMLButtonElement | null;
  const restoreLinkEl = document.getElementById('version-restore-link') as HTMLAnchorElement | null;
  const githubLinkEl = document.getElementById('version-github-link') as HTMLAnchorElement | null;

  const contentEl = document.querySelector<HTMLElement>('.sl-markdown-content');
  const titleEl = document.getElementById('_top');

  if (
    !toggleBtn ||
    !panelEl ||
    !listEl ||
    !bannerEl ||
    !bannerTextEl ||
    !diffToggleBtn ||
    !backCurrentBtn ||
    !restoreLinkEl ||
    !githubLinkEl ||
    !contentEl
  ) {
    return;
  }

  let originalContentHtml: string | null = null;
  let originalTitleText: string | null = null;
  let currentMainRaw: string | null = null;
  let selectedRaw: string | null = null;
  let selectedRevision: RevisionSelection | null = null;
  let showingDiff = false;
  let historyLoaded = false;

  const ensureOriginalSnapshot = () => {
    if (originalContentHtml === null) {
      originalContentHtml = contentEl.innerHTML;
    }
    if (originalTitleText === null && titleEl) {
      originalTitleText = titleEl.textContent ?? '';
    }
  };

  const fetchFileAtRef = async (ref?: string): Promise<string> => {
    if (apiUrl) {
      const qs = new URLSearchParams({ path: repoPath });
      if (ref) qs.set('ref', ref);
      const res = await fetch(`${apiUrl}/api/file?${qs.toString()}`);
      const data = (await res.json()) as { ok?: boolean; content?: string; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      return data.content ?? '';
    }
    const targetRef = ref || REPO_BRANCH;
    const rawUrl = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${encodeURIComponent(targetRef)}/${repoPath}`;
    const res = await fetch(rawUrl);
    if (!res.ok) throw new Error(`GitHub вернул ${res.status}`);
    return res.text();
  };

  const restoreLiveCurrent = () => {
    if (originalContentHtml !== null) {
      contentEl.innerHTML = originalContentHtml;
    }
    if (originalTitleText !== null && titleEl) {
      titleEl.textContent = originalTitleText;
    }
    selectedRevision = null;
    selectedRaw = null;
    showingDiff = false;
    bannerEl.hidden = true;
    toggleBtn.textContent = 'История версий ▾';
    listEl
      .querySelectorAll<HTMLButtonElement>('.wiki-ver-item')
      .forEach((btn, idx) => btn.setAttribute('aria-current', idx === 0 ? 'true' : 'false'));
  };

  const renderSelectedRevisionInReader = async () => {
    if (!selectedRevision || selectedRaw === null) return;

    if (showingDiff) {
      if (currentMainRaw === null) {
        currentMainRaw = await fetchFileAtRef();
      }
      const diffHtml = buildLineDiffHtml(selectedRaw, currentMainRaw);
      contentEl.innerHTML = `<pre class="wiki-diff">${diffHtml}</pre>`;
      diffToggleBtn.textContent = 'Показать текст версии';
      return;
    }

    const parsed = parseMarkdownFile(selectedRaw);
    if (titleEl && parsed.fm.title) {
      titleEl.textContent = parsed.fm.title;
    }
    contentEl.innerHTML = renderMarkdownToHtml(parsed.body);
    await renderMermaidIn(contentEl);
    diffToggleBtn.textContent = 'Сравнить с текущей (Diff)';
  };

  const selectRevision = async (rev: RevisionSelection, clickedBtn: HTMLButtonElement) => {
    ensureOriginalSnapshot();

    listEl
      .querySelectorAll<HTMLButtonElement>('.wiki-ver-item')
      .forEach((btn) => btn.setAttribute('aria-current', btn === clickedBtn ? 'true' : 'false'));

    if (rev.isCurrent) {
      restoreLiveCurrent();
      panelEl.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
      return;
    }

    panelEl.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.textContent = `Версия ${rev.shortLabel} ▾`;

    bannerEl.hidden = false;
    bannerTextEl.innerHTML = `Загрузка версии <code>${escapeHtml(rev.shortLabel)}</code>…`;
    diffToggleBtn.disabled = true;

    try {
      const [revRaw, liveRaw] = await Promise.all([
        fetchFileAtRef(rev.ref),
        currentMainRaw !== null ? Promise.resolve(currentMainRaw) : fetchFileAtRef(),
      ]);
      currentMainRaw = liveRaw;
      selectedRaw = revRaw;
      selectedRevision = rev;
      showingDiff = false;

      const datePart = rev.date ? ` · ${escapeHtml(formatDateRu(rev.date))}` : '';
      bannerTextEl.innerHTML = `Вы смотрите версию <code>${escapeHtml(rev.shortLabel)}</code> от <strong>${escapeHtml(rev.author)}</strong>${datePart}: ${escapeHtml(rev.message)}`;
      diffToggleBtn.disabled = false;
      restoreLinkEl.href = `${baseUrl}/editor/?path=${encodeURIComponent(repoPath)}&ref=${encodeURIComponent(rev.ref)}`;
      githubLinkEl.href = rev.htmlUrl;
      githubLinkEl.hidden = !rev.htmlUrl;

      await renderSelectedRevisionInReader();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Не удалось загрузить версию.';
      bannerTextEl.textContent = `Ошибка загрузки версии: ${msg}`;
    }
  };

  const loadHistory = async () => {
    if (historyLoaded) return;
    listEl.innerHTML = `<div class="wiki-ver-empty">Загрузка истории версий…</div>`;

    let commits: CommitItem[] = [];
    let openPrs: OpenPrItem[] = [];

    try {
      if (apiUrl) {
        const res = await fetch(`${apiUrl}/api/history?path=${encodeURIComponent(repoPath)}`);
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
        const res = await fetch(
          `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits?path=${encodeURIComponent(repoPath)}&sha=${encodeURIComponent(REPO_BRANCH)}&per_page=25`,
        );
        if (!res.ok) throw new Error(`GitHub API вернул ${res.status}`);
        const raw = (await res.json()) as Array<{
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

      historyLoaded = true;
      listEl.innerHTML = '';

      if (openPrs.length > 0) {
        const prHeader = document.createElement('div');
        prHeader.className = 'wiki-ver-group';
        prHeader.textContent = `Открытые ветки / PR (${openPrs.length})`;
        listEl.appendChild(prHeader);

        for (const pr of openPrs) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'wiki-ver-item';
          btn.innerHTML = `
            <span class="wiki-ver-msg">${escapeHtml(pr.title)}</span>
            <span class="wiki-ver-meta">
              <span class="wiki-ver-tag wiki-ver-tag--pr">PR #${pr.number}</span>
              <span>@${escapeHtml(pr.author)}</span>
              <span>${escapeHtml(formatDateRu(pr.createdAt))}</span>
            </span>
          `;
          btn.addEventListener('click', () => {
            void selectRevision(
              {
                ref: pr.headSha,
                shortLabel: `PR #${pr.number}`,
                author: `@${pr.author}`,
                date: pr.createdAt,
                message: pr.title,
                htmlUrl: pr.htmlUrl,
                isCurrent: false,
              },
              btn,
            );
          });
          listEl.appendChild(btn);
        }
      }

      const commitsHeader = document.createElement('div');
      commitsHeader.className = 'wiki-ver-group';
      commitsHeader.textContent = `Версии статьи (${commits.length})`;
      listEl.appendChild(commitsHeader);

      if (commits.length === 0) {
        listEl.innerHTML = `<div class="wiki-ver-empty">История версий для этой статьи пока пуста.</div>`;
        return;
      }

      commits.forEach((c, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wiki-ver-item';
        const isCurrent = idx === 0;
        btn.setAttribute('aria-current', isCurrent ? 'true' : 'false');
        const who = c.authorLogin ? `@${c.authorLogin}` : c.authorName;
        btn.innerHTML = `
          <span class="wiki-ver-msg">${escapeHtml(c.message)}</span>
          <span class="wiki-ver-meta">
            <span class="wiki-ver-tag">${escapeHtml(c.shortSha)}${isCurrent ? ' · текущая' : ''}</span>
            <span>${escapeHtml(who)}</span>
            <span>${escapeHtml(formatDateRu(c.date))}</span>
          </span>
        `;
        btn.addEventListener('click', () => {
          void selectRevision(
            {
              ref: c.sha,
              shortLabel: c.shortSha,
              author: who,
              date: c.date,
              message: c.message,
              htmlUrl: c.htmlUrl,
              isCurrent,
            },
            btn,
          );
        });
        listEl.appendChild(btn);
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ошибка загрузки истории.';
      listEl.innerHTML = `<div class="wiki-ver-empty">${escapeHtml(msg)}</div>`;
    }
  };

  toggleBtn.addEventListener('click', () => {
    const willOpen = panelEl.hidden;
    panelEl.hidden = !willOpen;
    toggleBtn.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) {
      void loadHistory();
    }
  });

  document.addEventListener('click', (event) => {
    if (!panelEl.hidden && !root.contains(event.target as Node)) {
      panelEl.hidden = true;
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  diffToggleBtn.addEventListener('click', () => {
    showingDiff = !showingDiff;
    void renderSelectedRevisionInReader();
  });

  backCurrentBtn.addEventListener('click', () => {
    restoreLiveCurrent();
  });

  // Перерисовка Mermaid в исторической версии при переключении темы Starlight
  let currentTheme = document.documentElement.dataset.theme;
  new MutationObserver(() => {
    const nextTheme = document.documentElement.dataset.theme;
    if (nextTheme !== currentTheme) {
      currentTheme = nextTheme;
      if (selectedRevision && !showingDiff) {
        void renderSelectedRevisionInReader();
      }
    }
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initArticleVersions, { once: true });
} else {
  initArticleVersions();
}
