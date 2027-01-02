export { ReadingProgress } from './reading';

export interface Env {
  READING: DurableObjectNamespace;
  GITHUB_OWNER: string;
  GITHUB_REPO: string;
  GITHUB_BRANCH?: string;
  COMMIT_MODE?: 'pr' | 'direct';
  ALLOWED_ORIGINS?: string;
  // Секреты (задаются через `npx wrangler secret put ...`):
  GITHUB_TOKEN: string;
  GITHUB_OAUTH_CLIENT_ID?: string;
  GITHUB_OAUTH_CLIENT_SECRET?: string;
  SESSION_SECRET?: string;
  TURNSTILE_SECRET_KEY?: string;
  EDIT_PASSPHRASE?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

interface SessionUser {
  id: number;
  login: string;
  name: string;
  avatarUrl: string;
  exp: number;
}

interface ProposePayload {
  mode: 'edit' | 'create';
  path: string;
  content: string;
  author?: string;
  summary: string;
  turnstileToken?: string;
  passphrase?: string;
}

const SUBJECT_PATH_RE = /^src\/content\/docs\/subjects\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.md$/;
const REF_RE = /^[a-zA-Z0-9._/-]{1,120}$/;
const MAX_CONTENT_BYTES = 200_000;
const MAX_SUMMARY_LENGTH = 160;
const MAX_AUTHOR_LENGTH = 80;
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 дней
const OAUTH_STATE_TTL_SECONDS = 60 * 10; // 10 минут

function parseAllowedOrigins(raw?: string): string[] {
  return (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function getCorsHeaders(request: Request, env: Env): Record<string, string> {
  const origin = request.headers.get('Origin') ?? '';
  const allowed = parseAllowedOrigins(env.ALLOWED_ORIGINS);
  const allowOrigin =
    allowed.length === 0 ? '*' : allowed.includes(origin) ? origin : allowed[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(
  data: unknown,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders,
    },
  });
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function decodeUtf8Base64(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array {
  const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i += 1) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

function getSigningSecret(env: Env): string {
  return env.SESSION_SECRET || env.GITHUB_OAUTH_CLIENT_SECRET || env.GITHUB_TOKEN || '';
}

async function signToken(payload: object, secret: string): Promise<string> {
  const data = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const sig = toBase64Url(new Uint8Array(sigBuf));
  return `${data}.${sig}`;
}

async function verifyToken<T>(token: string, secret: string): Promise<T | null> {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const expectedBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const expectedSig = toBase64Url(new Uint8Array(expectedBuf));
  if (!timingSafeEqual(sig, expectedSig)) return null;

  try {
    const json = new TextDecoder().decode(fromBase64Url(data));
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

async function getAuthenticatedUser(request: Request, env: Env): Promise<SessionUser | null> {
  const auth = request.headers.get('Authorization') ?? '';
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const secret = getSigningSecret(env);
  if (!secret) return null;
  const user = await verifyToken<SessionUser>(match[1].trim(), secret);
  if (!user || !Number.isSafeInteger(user.id) || user.id <= 0 || !user.login || typeof user.exp !== 'number' || user.exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  return user;
}

function isAllowedReturnUrl(rawUrl: string, env: Env): boolean {
  try {
    const parsed = new URL(rawUrl);
    const allowed = parseAllowedOrigins(env.ALLOWED_ORIGINS);
    if (allowed.length === 0) return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    return allowed.includes(parsed.origin);
  } catch {
    return false;
  }
}

function isOAuthConfigured(env: Env): boolean {
  return Boolean(env.GITHUB_OAUTH_CLIENT_ID && env.GITHUB_OAUTH_CLIENT_SECRET);
}

function validateMarkdownContent(content: string): string[] {
  const errors: string[] = [];
  const byteSize = new TextEncoder().encode(content).byteLength;
  if (byteSize === 0) {
    errors.push('Текст конспекта не может быть пустым.');
    return errors;
  }
  if (byteSize > MAX_CONTENT_BYTES) {
    errors.push(`Файл слишком большой (максимум ${Math.floor(MAX_CONTENT_BYTES / 1000)} КБ).`);
  }

  const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push('Отсутствует шапка frontmatter (блок --- ... --- в начале файла).');
  } else if (!/^title:\s*\S+/m.test(fmMatch[1])) {
    errors.push('Во frontmatter обязательно должно быть поле title.');
  }

  const withoutCode = content.replace(/^```[\s\S]*?^```/gm, '');

  const badRootLinks = withoutCode.match(/\]\(\/subjects\/[^)]*\)/g);
  if (badRootLinks) {
    errors.push(
      `Найдены корневые ссылки (${badRootLinks.join(', ')}). Используйте относительные пути (например, ./lectures/01-intro/).`,
    );
  }

  const mathFences = withoutCode.match(/^\$\$\s*$/gm) ?? [];
  if (mathFences.length % 2 !== 0) {
    errors.push('Нечётное количество разделителей блочных формул `$$`.');
  }

  if (/<summary>[\s\S]*?<\/summary>\r?\n[^\r\n]/.test(withoutCode)) {
    errors.push(
      'Добавьте пустую строку после `</summary>` внутри `<details>`, чтобы Markdown и формулы корректно отображались.',
    );
  }

  return errors;
}

async function githubFetch(
  env: Env,
  endpoint: string,
  init: RequestInit = {},
): Promise<Response> {
  const url = `https://api.github.com${endpoint}`;
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/vnd.github+json');
  headers.set('Authorization', `Bearer ${env.GITHUB_TOKEN}`);
  headers.set('X-GitHub-Api-Version', '2022-11-28');
  headers.set('User-Agent', 'hse-cosec-wiki-editor-worker');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(url, { ...init, headers });
}

async function verifyTurnstile(
  secret: string,
  token: string,
  ip: string | null,
): Promise<boolean> {
  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (ip) body.set('remoteip', ip);

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

async function notifyTelegram(
  env: Env,
  params: {
    mode: 'edit' | 'create';
    commitMode: 'pr' | 'direct';
    path: string;
    author: string;
    summary: string;
    linkUrl: string;
    prNumber?: number;
  },
): Promise<void> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;

  const action =
    params.commitMode === 'direct'
      ? params.mode === 'create'
        ? 'Создан конспект (main)'
        : 'Обновлён конспект (main)'
      : `${params.mode === 'create' ? 'Новый конспект' : 'Правка конспекта'} (PR #${params.prNumber ?? ''})`;

  const text = [
    action,
    `Файл: ${params.path}`,
    `Автор: ${params.author}`,
    `Описание: ${params.summary}`,
    `Ссылка: ${params.linkUrl}`,
  ].join('\n');

  try {
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text,
        disable_web_page_preview: true,
      }),
    });
  } catch {
    // Ошибка уведомления в Telegram не должна ломать сохранение
  }
}

function makeBranchName(filePath: string, userLogin?: string): string {
  const slug = filePath
    .replace(/^src\/content\/docs\/subjects\//, '')
    .replace(/\.md$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const who = userLogin ? `${userLogin.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 16)}-` : '';
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `wiki-edit/${who}${slug || 'page'}-${stamp}-${rand}`;
}

function normalizeNewlines(text: string): string {
  return text.replace(/\r\n/g, '\n').trimEnd() + '\n';
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const cors = getCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const origin = request.headers.get('Origin');
    const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);
    if (origin && allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
      return jsonResponse({ ok: false, error: 'Неразрешённый источник запроса (CORS).' }, 403, cors);
    }

    const url = new URL(request.url);
    const branch = env.GITHUB_BRANCH || 'main';
    const commitMode: 'pr' | 'direct' = env.COMMIT_MODE === 'direct' ? 'direct' : 'pr';
    const oauthEnabled = isOAuthConfigured(env);
    const repoPath = `/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}`;

    // 1. Health / capabilities
    if (request.method === 'GET' && url.pathname === '/api/health') {
      return jsonResponse(
        {
          ok: true,
          repo: `${env.GITHUB_OWNER}/${env.GITHUB_REPO}`,
          branch,
          commitMode,
          configured: Boolean(env.GITHUB_TOKEN),
          oauthEnabled,
          turnstileRequired: Boolean(env.TURNSTILE_SECRET_KEY),
          passphraseRequired: Boolean(env.EDIT_PASSPHRASE),
        },
        200,
        cors,
      );
    }

    // 2. GitHub OAuth: start login
    if (request.method === 'GET' && url.pathname === '/api/auth/login') {
      if (!oauthEnabled) {
        return jsonResponse(
          { ok: false, error: 'GitHub OAuth не настроен (задайте GITHUB_OAUTH_CLIENT_ID и GITHUB_OAUTH_CLIENT_SECRET).' },
          503,
          cors,
        );
      }

      const returnTo = (url.searchParams.get('returnTo') ?? '').trim();
      const fallbackReturn = `${allowedOrigins[0] || 'https://hse-cosec.github.io'}/wiki/editor/`;
      const safeReturnTo = returnTo && isAllowedReturnUrl(returnTo, env) ? returnTo : fallbackReturn;

      const state = await signToken(
        {
          returnTo: safeReturnTo,
          exp: Math.floor(Date.now() / 1000) + OAUTH_STATE_TTL_SECONDS,
        },
        getSigningSecret(env),
      );

      const callbackUrl = `${url.origin}/api/auth/callback`;
      const authUrl = new URL('https://github.com/login/oauth/authorize');
      authUrl.searchParams.set('client_id', env.GITHUB_OAUTH_CLIENT_ID!);
      authUrl.searchParams.set('redirect_uri', callbackUrl);
      authUrl.searchParams.set('scope', 'read:user');
      authUrl.searchParams.set('state', state);

      return Response.redirect(authUrl.toString(), 302);
    }

    // 3. GitHub OAuth: callback
    if (request.method === 'GET' && url.pathname === '/api/auth/callback') {
      if (!oauthEnabled) {
        return new Response('GitHub OAuth не настроен.', { status: 503 });
      }

      const code = (url.searchParams.get('code') ?? '').trim();
      const stateParam = (url.searchParams.get('state') ?? '').trim();
      const state = await verifyToken<{ returnTo: string; exp: number }>(
        stateParam,
        getSigningSecret(env),
      );
      if (!code || !state || state.exp < Math.floor(Date.now() / 1000)) {
        return new Response('Недействительная или устаревшая OAuth-сессия. Попробуйте войти ещё раз.', {
          status: 400,
        });
      }

      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'User-Agent': 'hse-cosec-wiki-editor-worker',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_OAUTH_CLIENT_ID,
          client_secret: env.GITHUB_OAUTH_CLIENT_SECRET,
          code,
          redirect_uri: `${url.origin}/api/auth/callback`,
        }),
      });
      if (!tokenRes.ok) {
        return new Response('Не удалось обменять OAuth-код на токен GitHub.', { status: 502 });
      }
      const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string };
      if (!tokenData.access_token) {
        return new Response(`Ошибка авторизации GitHub: ${tokenData.error ?? 'unknown'}`, {
          status: 400,
        });
      }

      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${tokenData.access_token}`,
          'User-Agent': 'hse-cosec-wiki-editor-worker',
        },
      });
      if (!userRes.ok) {
        return new Response('Не удалось получить профиль пользователя GitHub.', { status: 502 });
      }
      const ghUser = (await userRes.json()) as {
        id: number;
        login: string;
        name?: string | null;
        avatar_url?: string;
      };

      const session: SessionUser = {
        id: ghUser.id,
        login: ghUser.login,
        name: ghUser.name?.trim() || ghUser.login,
        avatarUrl: ghUser.avatar_url || '',
        exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
      };
      const sessionToken = await signToken(session, getSigningSecret(env));

      const redirectUrl = new URL(state.returnTo);
      redirectUrl.hash = `gh_session=${encodeURIComponent(sessionToken)}`;
      return Response.redirect(redirectUrl.toString(), 302);
    }

    if (url.pathname === '/api/progress') {
      const headers = { ...cors, 'Cache-Control': 'private, no-store' };
      const user = await getAuthenticatedUser(request, env);
      if (!user) return jsonResponse({ error: 'Требуется вход' }, 401, headers);
      if (!['GET', 'POST'].includes(request.method)) return new Response(null, { status: 405, headers });
      if (request.method === 'POST' && Number(request.headers.get('content-length') ?? Infinity) > 60_000) {
        return new Response(null, { status: 413, headers });
      }
      const store = env.READING.get(env.READING.idFromName(String(user.id)));
      const result = await store.fetch('https://reading.local/', {
        method: request.method, body: request.body,
      });
      if (!result.ok) return new Response(result.body, { status: result.status, headers });
      const { entries } = await result.json<{ entries: unknown[] }>();
      return jsonResponse({ user: { id: user.id, login: user.login }, entries }, 200, headers);
    }

    // 4. Current logged-in user
    if (request.method === 'GET' && url.pathname === '/api/auth/me') {
      const user = await getAuthenticatedUser(request, env);
      if (!user) {
        return jsonResponse({ ok: false, authenticated: false }, 200, cors);
      }
      return jsonResponse(
        {
          ok: true,
          authenticated: true,
          user: {
            id: user.id,
            login: user.login,
            name: user.name,
            avatarUrl: user.avatarUrl,
          },
        },
        200,
        cors,
      );
    }

    if (!env.GITHUB_TOKEN) {
      return jsonResponse(
        { ok: false, error: 'На сервере не настроен секрет GITHUB_TOKEN.' },
        503,
        cors,
      );
    }

    // 5. Read file at main or any historical commit/branch ref
    if (request.method === 'GET' && url.pathname === '/api/file') {
      const filePath = (url.searchParams.get('path') ?? '').trim();
      const ref = (url.searchParams.get('ref') ?? branch).trim();

      if (!SUBJECT_PATH_RE.test(filePath)) {
        return jsonResponse(
          {
            ok: false,
            error:
              'Некорректный путь файла. Допустимы только .md-файлы внутри src/content/docs/subjects/.',
          },
          400,
          cors,
        );
      }
      if (!REF_RE.test(ref) || ref.includes('..')) {
        return jsonResponse({ ok: false, error: 'Некорректная ветка или ревизия (ref).' }, 400, cors);
      }

      const ghRes = await githubFetch(
        env,
        `${repoPath}/contents/${encodeURI(filePath)}?ref=${encodeURIComponent(ref)}`,
      );
      if (ghRes.status === 404) {
        return jsonResponse({ ok: false, error: 'Файл не найден в указанной версии.' }, 404, cors);
      }
      if (!ghRes.ok) {
        return jsonResponse(
          { ok: false, error: `Ошибка GitHub API при загрузке файла (${ghRes.status}).` },
          502,
          cors,
        );
      }

      const fileData = (await ghRes.json()) as {
        sha: string;
        content?: string;
        encoding?: string;
      };
      const content =
        fileData.encoding === 'base64' && fileData.content
          ? decodeUtf8Base64(fileData.content)
          : '';

      return jsonResponse(
        {
          ok: true,
          path: filePath,
          ref,
          sha: fileData.sha,
          content,
        },
        200,
        cors,
      );
    }

    // 6. File revision history (commits + open PR branches for this file)
    if (request.method === 'GET' && url.pathname === '/api/history') {
      const filePath = (url.searchParams.get('path') ?? '').trim();
      if (!SUBJECT_PATH_RE.test(filePath)) {
        return jsonResponse({ ok: false, error: 'Некорректный путь файла.' }, 400, cors);
      }

      const [commitsRes, prsRes] = await Promise.all([
        githubFetch(
          env,
          `${repoPath}/commits?path=${encodeURIComponent(filePath)}&sha=${encodeURIComponent(branch)}&per_page=25`,
        ),
        githubFetch(env, `${repoPath}/pulls?state=open&per_page=30`),
      ]);

      if (!commitsRes.ok) {
        return jsonResponse(
          { ok: false, error: `Не удалось загрузить историю коммитов (${commitsRes.status}).` },
          502,
          cors,
        );
      }

      const rawCommits = (await commitsRes.json()) as Array<{
        sha: string;
        html_url: string;
        commit: {
          message: string;
          author?: { name?: string; date?: string };
        };
        author?: { login?: string; avatar_url?: string } | null;
      }>;

      const commits = rawCommits.map((c) => ({
        sha: c.sha,
        shortSha: c.sha.slice(0, 7),
        message: c.commit.message.split('\n')[0],
        date: c.commit.author?.date ?? '',
        authorLogin: c.author?.login ?? null,
        authorName: c.commit.author?.name ?? c.author?.login ?? 'unknown',
        authorAvatar: c.author?.avatar_url ?? null,
        htmlUrl: c.html_url,
      }));

      const openPrs: Array<{
        number: number;
        title: string;
        branch: string;
        headSha: string;
        author: string;
        htmlUrl: string;
        createdAt: string;
      }> = [];

      if (prsRes.ok) {
        const rawPrs = (await prsRes.json()) as Array<{
          number: number;
          title: string;
          body?: string | null;
          html_url: string;
          created_at: string;
          head: { ref: string; sha: string };
          user?: { login?: string } | null;
        }>;

        for (const pr of rawPrs) {
          if (pr.body && pr.body.includes(`\`${filePath}\``)) {
            openPrs.push({
              number: pr.number,
              title: pr.title,
              branch: pr.head.ref,
              headSha: pr.head.sha,
              author: pr.user?.login ?? 'bot',
              htmlUrl: pr.html_url,
              createdAt: pr.created_at,
            });
          }
        }
      }

      return jsonResponse(
        {
          ok: true,
          path: filePath,
          branch,
          commits,
          openPrs,
        },
        200,
        cors,
      );
    }

    // 7. Propose edit (PR branch or direct commit to main with full Git history)
    if (request.method === 'POST' && url.pathname === '/api/propose') {
      let body: ProposePayload;
      try {
        body = (await request.json()) as ProposePayload;
      } catch {
        return jsonResponse({ ok: false, error: 'Некорректный JSON в запросе.' }, 400, cors);
      }

      const authUser = await getAuthenticatedUser(request, env);
      if (oauthEnabled && !authUser) {
        return jsonResponse(
          { ok: false, error: 'Чтобы сохранить правку, сначала войдите через GitHub.' },
          401,
          cors,
        );
      }

      const mode = body.mode === 'create' ? 'create' : 'edit';
      const filePath = (body.path ?? '').trim();
      const summary = (body.summary ?? '').trim();
      const authorLabel = authUser
        ? `@${authUser.login}${authUser.name && authUser.name !== authUser.login ? ` (${authUser.name})` : ''}`
        : (body.author ?? '').trim() || 'Анонимный студент';
      const content = normalizeNewlines(body.content ?? '');

      if (!SUBJECT_PATH_RE.test(filePath)) {
        return jsonResponse(
          {
            ok: false,
            error:
              'Путь должен начинаться с src/content/docs/subjects/, содержать только латиницу, цифры и дефисы и заканчиваться на .md.',
          },
          400,
          cors,
        );
      }

      if (!summary || summary.length < 3) {
        return jsonResponse(
          { ok: false, error: 'Кратко опишите, что изменили (минимум 3 символа).' },
          400,
          cors,
        );
      }
      if (summary.length > MAX_SUMMARY_LENGTH) {
        return jsonResponse(
          { ok: false, error: `Описание правки не должно превышать ${MAX_SUMMARY_LENGTH} символов.` },
          400,
          cors,
        );
      }
      if (!authUser && authorLabel.length > MAX_AUTHOR_LENGTH) {
        return jsonResponse(
          { ok: false, error: `Поле автора не должно превышать ${MAX_AUTHOR_LENGTH} символов.` },
          400,
          cors,
        );
      }

      if (env.EDIT_PASSPHRASE) {
        const provided = (body.passphrase ?? '').trim();
        if (!provided || !timingSafeEqual(provided, env.EDIT_PASSPHRASE)) {
          return jsonResponse(
            { ok: false, error: 'Неверный код доступа для отправки правок.' },
            403,
            cors,
          );
        }
      }

      if (env.TURNSTILE_SECRET_KEY) {
        const token = (body.turnstileToken ?? '').trim();
        if (!token) {
          return jsonResponse(
            { ok: false, error: 'Подтвердите проверку антибота (Turnstile).' },
            400,
            cors,
          );
        }
        const okTurnstile = await verifyTurnstile(
          env.TURNSTILE_SECRET_KEY,
          token,
          request.headers.get('CF-Connecting-IP'),
        );
        if (!okTurnstile) {
          return jsonResponse(
            { ok: false, error: 'Проверка антибота не пройдена. Попробуйте ещё раз.' },
            403,
            cors,
          );
        }
      }

      const contentErrors = validateMarkdownContent(content);
      if (contentErrors.length > 0) {
        return jsonResponse({ ok: false, error: contentErrors.join(' ') }, 400, cors);
      }

      // Проверяем текущее состояние файла на основной ветке
      const existingRes = await githubFetch(
        env,
        `${repoPath}/contents/${encodeURI(filePath)}?ref=${encodeURIComponent(branch)}`,
      );
      let existingSha: string | undefined;
      if (existingRes.status === 200) {
        const existingData = (await existingRes.json()) as {
          sha: string;
          content?: string;
          encoding?: string;
        };
        if (mode === 'create') {
          return jsonResponse(
            {
              ok: false,
              error:
                'Файл с таким путём уже существует. Выберите другое имя или откройте его на редактирование.',
            },
            409,
            cors,
          );
        }
        existingSha = existingData.sha;
        const currentContent =
          existingData.encoding === 'base64' && existingData.content
            ? normalizeNewlines(decodeUtf8Base64(existingData.content))
            : '';
        if (currentContent === content) {
          return jsonResponse(
            { ok: false, error: 'Текст совпадает с текущей версией — нечего отправлять.' },
            400,
            cors,
          );
        }
      } else if (existingRes.status === 404) {
        if (mode === 'edit') {
          return jsonResponse(
            { ok: false, error: 'Исходный файл не найден в репозитории.' },
            404,
            cors,
          );
        }
      } else {
        return jsonResponse(
          { ok: false, error: `Не удалось проверить файл на GitHub (${existingRes.status}).` },
          502,
          cors,
        );
      }

      const commitPrefix = mode === 'create' ? 'docs(new)' : 'docs(edit)';
      const shortPath = filePath.replace(/^src\/content\/docs\/subjects\//, '');
      const commitAuthor = authUser
        ? {
            name: authUser.name || authUser.login,
            email: `${authUser.id}+${authUser.login}@users.noreply.github.com`,
          }
        : undefined;

      // Режим direct: коммитим прямо в main (предыдущая версия остаётся в истории Git)
      if (commitMode === 'direct') {
        const putBody: Record<string, unknown> = {
          message: `${commitPrefix}: ${summary} (${shortPath})`,
          content: encodeUtf8Base64(content),
          branch,
        };
        if (existingSha) putBody.sha = existingSha;
        if (commitAuthor) putBody.author = commitAuthor;

        const putRes = await githubFetch(env, `${repoPath}/contents/${encodeURI(filePath)}`, {
          method: 'PUT',
          body: JSON.stringify(putBody),
        });
        if (!putRes.ok) {
          return jsonResponse(
            { ok: false, error: `Не удалось сохранить коммит в ${branch} (${putRes.status}).` },
            502,
            cors,
          );
        }

        const putData = (await putRes.json()) as {
          commit?: { sha?: string; html_url?: string };
        };
        const commitUrl = putData.commit?.html_url ?? `https://github.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/commits/${branch}/${filePath}`;

        await notifyTelegram(env, {
          mode,
          commitMode: 'direct',
          path: filePath,
          author: authorLabel,
          summary,
          linkUrl: commitUrl,
        });

        return jsonResponse(
          {
            ok: true,
            commitMode: 'direct',
            commitSha: putData.commit?.sha ?? null,
            commitUrl,
            branch,
          },
          201,
          cors,
        );
      }

      // Режим pr: создаём ветку и открываем Pull Request
      const refRes = await githubFetch(env, `${repoPath}/git/ref/heads/${encodeURIComponent(branch)}`);
      if (!refRes.ok) {
        return jsonResponse(
          { ok: false, error: `Не удалось получить ветку ${branch} (${refRes.status}).` },
          502,
          cors,
        );
      }
      const refData = (await refRes.json()) as { object: { sha: string } };
      const baseSha = refData.object.sha;

      const newBranch = makeBranchName(filePath, authUser?.login);
      const createRefRes = await githubFetch(env, `${repoPath}/git/refs`, {
        method: 'POST',
        body: JSON.stringify({
          ref: `refs/heads/${newBranch}`,
          sha: baseSha,
        }),
      });
      if (!createRefRes.ok) {
        return jsonResponse(
          { ok: false, error: `Не удалось создать ветку на GitHub (${createRefRes.status}).` },
          502,
          cors,
        );
      }

      const putBody: Record<string, unknown> = {
        message: `${commitPrefix}: ${summary} (${shortPath})`,
        content: encodeUtf8Base64(content),
        branch: newBranch,
      };
      if (existingSha) putBody.sha = existingSha;
      if (commitAuthor) putBody.author = commitAuthor;

      const putRes = await githubFetch(env, `${repoPath}/contents/${encodeURI(filePath)}`, {
        method: 'PUT',
        body: JSON.stringify(putBody),
      });
      if (!putRes.ok) {
        return jsonResponse(
          { ok: false, error: `Не удалось сохранить коммит на GitHub (${putRes.status}).` },
          502,
          cors,
        );
      }

      const prTitle = `${mode === 'create' ? 'Новый конспект' : 'Правка'}: ${summary}`;
      const prBody = [
        `Предложение отправлено через встроенный веб-редактор вики.`,
        '',
        `- **Тип:** ${mode === 'create' ? 'создание нового файла' : 'редактирование'}`,
        `- **Файл:** \`${filePath}\``,
        `- **Автор:** ${authorLabel}`,
        `- **Описание:** ${summary}`,
        '',
        '> GitHub Actions автоматически проверит разметку (`pnpm check`) и сборку сайта (`pnpm build`).',
      ].join('\n');

      const prRes = await githubFetch(env, `${repoPath}/pulls`, {
        method: 'POST',
        body: JSON.stringify({
          title: prTitle,
          head: newBranch,
          base: branch,
          body: prBody,
        }),
      });
      if (!prRes.ok) {
        return jsonResponse(
          { ok: false, error: `Коммит создан, но не удалось открыть PR (${prRes.status}).` },
          502,
          cors,
        );
      }

      const prData = (await prRes.json()) as { html_url: string; number: number };

      await notifyTelegram(env, {
        mode,
        commitMode: 'pr',
        path: filePath,
        author: authorLabel,
        summary,
        linkUrl: prData.html_url,
        prNumber: prData.number,
      });

      return jsonResponse(
        {
          ok: true,
          commitMode: 'pr',
          prUrl: prData.html_url,
          prNumber: prData.number,
          branch: newBranch,
        },
        201,
        cors,
      );
    }

    return jsonResponse({ ok: false, error: 'Неизвестный маршрут.' }, 404, cors);
  },
};
