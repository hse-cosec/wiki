import type { APIRoute } from 'astro';
import { getSubjectGroups, renderDocMarkdown } from '../lib/kb';

export const GET: APIRoute = async ({ site }) => {
  const groups = await getSubjectGroups();

  const sections: string[] = [
    '# Учебная вики (hse-cosec/wiki) — полная база знаний',
    '',
    '> Автоматически собранный Markdown-дамп всех предметов и лекций для кодинговых и исследовательских AI-агентов.',
  ];

  for (const group of groups) {
    sections.push('', `---`, '', `<!-- subject: ${group.slug} -->`, '');
    for (const doc of group.docs) {
      sections.push(renderDocMarkdown(doc, site), '');
    }
  }

  return new Response(sections.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
