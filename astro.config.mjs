import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';
import { remarkViz } from './src/plugins/remark-viz.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://hse-cosec.github.io',
  base: '/wiki',

  vite: {
    build: {
      chunkSizeWarningLimit: 900,
    },
  },

  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkMermaid, remarkViz],
      rehypePlugins: [rehypeKatex],
    }),
  },

  integrations: [
    starlight({
      title: 'КБ [Новая игра+]',
      description: 'Материалы от КБшников для КБшников: конспекты, ответники, гайды и разборы. P.S. Сливы не публикуются!',
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Русский',
          lang: 'ru',
        },
      },
      head: [
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap',
          },
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/hse-cosec/wiki/edit/main/',
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/hse-cosec/wiki',
        },
      ],
      // Встроенный полнотекстовый поиск Pagefind (включён по умолчанию)
      pagefind: true,
      routeMiddleware: './src/routeData.ts',
      // Автогенерация бокового меню по структуре папок внутри src/content/docs/subjects/
      sidebar: [
        {
          label: 'Предметы',
          items: [{ autogenerate: { directory: 'subjects' } }],
        },
      ],
      customCss: [
        'katex/dist/katex.min.css',
        './src/styles/custom.css',
        './src/styles/viz.css',
      ],
      components: {
        Head: './src/components/Head.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        PageTitle: './src/components/PageTitle.astro',
        EditLink: './src/components/EditLink.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
    }),
  ],
});
