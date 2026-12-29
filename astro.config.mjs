import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';

// https://astro.build/config
export default defineConfig({
  // Настройки для деплоя на GitHub Pages: https://hse-cosec.github.io/wiki/
  // Если позже подключите собственный домен, замените `site` и уберите `base`.
  site: 'https://hse-cosec.github.io',
  base: '/wiki',

  vite: {
    build: {
      chunkSizeWarningLimit: 900,
    },
  },

  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkMermaid],
      rehypePlugins: [rehypeKatex],
    }),
  },

  integrations: [
    starlight({
      title: 'HSE COSEC Wiki',
      description: 'Публичная база конспектов, лекций и практик по учебным предметам.',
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
      ],
      components: {
        Head: './src/components/Head.astro',
        SiteTitle: './src/components/SiteTitle.astro',
        PageTitle: './src/components/PageTitle.astro',
        EditLink: './src/components/EditLink.astro',
      },
    }),
  ],
});
