# Cloudflare Worker для веб-редактора `hse-cosec/wiki`

Микро-бекенд на бесплатном тарифе Cloudflare Workers (до 100 000 запросов в день).
Обеспечивает:
- **Вход через GitHub OAuth** — фиксирует реального автора (`@login`) в каждом коммите и PR.
- **Историю версий и веток** (`/api/history`, `/api/file?ref=...`) — просмотр всех прошлых версий статьи, открытых веток/PR, diff и откат в 1 клик.
- **Два режима сохранения** (`COMMIT_MODE` в `wrangler.toml`):
  - `pr` *(по умолчанию)* — правка создаёт отдельную ветку и Pull Request.
  - `direct` — статья сразу обновляется в `main`, а все прошлые версии остаются в истории Git и доступны во вкладке **«История версий»**.

---

## Быстрый деплой

### 1. Задеплойте Worker в Cloudflare

```bash
cd worker
pnpm install
npx wrangler login
npx wrangler secret put GITHUB_TOKEN
pnpm deploy
```

После `pnpm deploy` Wrangler выведет адрес воркера вида:
`https://hse-cosec-wiki-editor.<ваш-поддомен>.workers.dev`

### 2. Подключите вход через GitHub (OAuth App)

1. Откройте **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App** (или в настройках организации `hse-cosec`).
2. Заполните поля:
   - **Application name:** `HSE COSEC Wiki Editor`
   - **Homepage URL:** `https://hse-cosec.github.io/wiki/`
   - **Authorization callback URL:** `https://hse-cosec-wiki-editor.<ваш-поддомен>.workers.dev/api/auth/callback`
3. Создайте приложение, сгенерируйте **Client Secret** и запишите оба значения в секреты воркера:

```bash
npx wrangler secret put GITHUB_OAUTH_CLIENT_ID
npx wrangler secret put GITHUB_OAUTH_CLIENT_SECRET
```

После этого в редакторе автоматически появится кнопка **«Войти через GitHub»**, а без входа сохранение будет заблокировано.

### 3. Подключите URL воркера к сайту

В репозитории `hse-cosec/wiki` откройте **Settings → Secrets and variables → Actions → Variables** и создайте переменную:

- `PUBLIC_WIKI_API_URL` = `https://hse-cosec-wiki-editor.<ваш-поддомен>.workers.dev` (без слеша на конце).

Перезапустите workflow **Deploy to GitHub Pages** (или запушьте коммит в `main`).

---

## Опциональные настройки

- **Обновлять статьи сразу в `main` (без PR, с откатом через «История версий»):**
  поменяйте в `worker/wrangler.toml` строку `COMMIT_MODE = "direct"` и снова выполните `pnpm deploy`.
- **Код доступа потока:** `npx wrangler secret put EDIT_PASSPHRASE`
- **Антибот Turnstile:** `npx wrangler secret put TURNSTILE_SECRET_KEY` + переменная `PUBLIC_TURNSTILE_SITE_KEY` в GitHub Actions.
- **Уведомления в Telegram:** `npx wrangler secret put TELEGRAM_BOT_TOKEN` и `npx wrangler secret put TELEGRAM_CHAT_ID`.

---

## Локальная разработка

```bash
# Терминал 1: воркер на http://127.0.0.1:8787 (читает worker/.dev.vars)
cd worker
pnpm dev

# Терминал 2 (в корне репозитория): сайт с подключённым локальным воркером
PUBLIC_WIKI_API_URL=http://127.0.0.1:8787 pnpm dev
```
