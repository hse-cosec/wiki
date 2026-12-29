# Учебная вики (шаблон на Astro Starlight + GitHub Pages)

Репозиторий-шаблон для публичной базы конспектов и курсов по предметам за несколько лет обучения.

## Возможности

- **Astro Starlight** с русской локалью по умолчанию и встроенным полнотекстовым поиском **Pagefind**.
- **Строго обычный Markdown (`.md`)** для всех учебных материалов (`.mdx` используется только на главной `src/content/docs/index.mdx`).
- **Автогенерация бокового меню** по структуре папок внутри `src/content/docs/subjects/`.
- **Формулы LaTeX** (`remark-math` + `rehype-katex`, локальные шрифты и стили KaTeX без внешних CDN).
- **Диаграммы Mermaid** в обычных блоках ```` ```mermaid ```` с поддержкой светлой и тёмной темы (без Playwright на этапе сборки).
- **Валидация метаданных** в `src/content.config.ts` (`status: AI-draft | Verified`, `source`).
- **Автодеплой на GitHub Pages** через GitHub Actions с зафиксированным `pnpm-lock.yaml`.

## Деплой на GitHub Pages

Сайт публикуется по адресу **https://hse-cosec.github.io/wiki/**.

1. В настройках репозитория откройте **Settings → Pages** и выберите источник **GitHub Actions**.
2. Отправьте изменения в ветку `main` — сайт соберётся и опубликуется автоматически.

## Локальный запуск

Требуется Node.js `>= 22.23.4` и `pnpm`.

```bash
pnpm install
pnpm dev      # локальный сервер разработки
pnpm check    # проверка правил контента (.md, ссылки, разметка)
pnpm build    # сборка продакшн-версии в ./dist
pnpm preview  # предпросмотр собранного сайта
```

## Встроенный редактор и история версий

На сайте доступен встроенный веб-редактор с live-превью KaTeX и Mermaid, входом через GitHub OAuth и просмотром истории версий/веток:
- Редактирование статьи: кнопка **«Редактировать»** в шапке конспекта (`/wiki/editor/?path=...`).
- История прошлых версий, открытые ветки/PR, diff и откат в 1 клик: кнопка **«История»** (`/wiki/editor/?path=...&mode=history`).
- Создание новой лекции или предмета: `/wiki/editor/?mode=new`.

Настройка и деплой микро-бекенда описаны в [`worker/README.md`](./worker/README.md) (бесплатный тариф Cloudflare Workers + переменная репозитория `PUBLIC_WIKI_API_URL`).

## База знаний для AI-агентов

Опубликованный сайт автоматически отдаёт чистые машиночитаемые файлы (генерируются на этапе `pnpm build`, без серверов):

- `https://hse-cosec.github.io/wiki/llms.txt` — индекс всей вики по стандарту [llms.txt](https://llmstxt.org/) (предметы, лекции, статусы `AI-draft`/`Verified`, ссылки на `.md`).
- `https://hse-cosec.github.io/wiki/llms-full.txt` — полный Markdown-дамп всей вики одним файлом.
- `https://hse-cosec.github.io/wiki/subjects/<slug>/llms-full.txt` — полный конспект одного конкретного предмета одним файлом (удобно передавать агенту контекст только нужного курса).
- `https://hse-cosec.github.io/wiki/subjects/<...>.md` — любая страница в чистом Markdown (ссылка также доступна в шапке каждой статьи и в `<link rel="alternate" type="text/markdown">`).
- `https://hse-cosec.github.io/wiki/index.json` — структурированный JSON-каталог всех предметов и лекций для скриптов и MCP-инструментов.

## Работа через AI-агентов

Репозиторий подготовлен для работы с кодинговыми агентами (Antigravity, Claude Code, Codex, Cursor, OpenCode и др.):

- [AGENTS.md](./AGENTS.md) (и указатель [CLAUDE.md](./CLAUDE.md)) — правила репозитория, структура папок, требования к `.md`, статусу `AI-draft` и относительным ссылкам.
- [.agents/skills/add-lecture/SKILL.md](./.agents/skills/add-lecture/SKILL.md) — пошаговый навык превращения исходников (PDF, слайдов, расшифровок) в конспект.
- `templates/` — эталонные шаблоны курса и лекции.
- `pnpm check` + GitHub Actions CI — автоматическая проверка Pull Request на соответствие правилам и чистую сборку.

Инструкция для студентов по редактированию и добавлению конспектов через браузер находится в [CONTRIBUTING.md](./CONTRIBUTING.md).
