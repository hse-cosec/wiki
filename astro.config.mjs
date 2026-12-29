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

  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkMermaid],
      rehypePlugins: [rehypeKatex],
    }),
  },

  integrations: [
    starlight({
      title: 'Учебная вики',
      description: 'Публичная база конспектов, лекций и практик по учебным предметам.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Русский',
          lang: 'ru',
        },
      },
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
        PageTitle: './src/components/PageTitle.astro',
        EditLink: './src/components/EditLink.astro',
      },
    }),
  ],
});
