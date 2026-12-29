import type { APIRoute } from 'astro';
import { absUrl, getSubjectGroups } from '../lib/kb';

export const GET: APIRoute = async ({ site }) => {
  const groups = await getSubjectGroups();

  const lines: string[] = [
    '# Учебная вики (hse-cosec/wiki)',
    '',
    '> Публичная база конспектов, лекций и практик по учебным предметам в чистом Markdown с формулами LaTeX и диаграммами Mermaid.',
    '',
    '## Как использовать эту базу знаний в AI-агенте',
    '',
    `- [Вся вики одним Markdown-файлом (llms-full.txt)](${absUrl(site, 'llms-full.txt')}): полный текст всех предметов и лекций для загрузки в контекст.`,
    `- [JSON-каталог материалов (index.json)](${absUrl(site, 'index.json')}): структурированный список предметов, лекций, статусов (AI-draft / Verified) и ссылок на .md.`,
    '- Любую отдельную страницу можно получить в чистом Markdown, добавив `.md` к её адресу (например, `subjects/demo-course/lectures/01-intro.md`).',
    '- У каждого предмета есть свой полный дамп: `subjects/<slug>/llms-full.txt`.',
    '',
  ];

  for (const group of groups) {
    lines.push(`## ${group.title}`);
    lines.push('');
    lines.push(
      `- [Весь курс одним файлом (${group.slug}/llms-full.txt)](${absUrl(site, `subjects/${group.slug}/llms-full.txt`)}): полный контекст предмета для AI-агента.`,
    );

    for (const doc of group.docs) {
      const mdUrl = absUrl(site, `${doc.id}.md`);
      const tags: string[] = [];
      if (doc.data.status) tags.push(`status: ${doc.data.status}`);
      if (doc.data.source) tags.push(`source: ${doc.data.source}`);
      const suffix = [
        doc.data.description,
        tags.length > 0 ? `[${tags.join(', ')}]` : '',
      ]
        .filter(Boolean)
        .join(' ');
      lines.push(`- [${doc.data.title}](${mdUrl})${suffix ? `: ${suffix}` : ''}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
