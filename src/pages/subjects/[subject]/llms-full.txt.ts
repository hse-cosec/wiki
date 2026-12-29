import type { APIRoute, GetStaticPaths } from 'astro';
import { getSubjectGroups, renderDocMarkdown, type SubjectGroup } from '../../../lib/kb';

export const getStaticPaths: GetStaticPaths = async () => {
  const groups = await getSubjectGroups();
  return groups.map((group) => ({
    params: { subject: group.slug },
    props: { group },
  }));
};

export const GET: APIRoute = async ({ props, site }) => {
  const { group } = props as { group: SubjectGroup };

  const sections: string[] = [
    `# ${group.title} — полный конспект курса`,
    '',
    `> Предмет: \`${group.slug}\`. Собрано автоматически для загрузки в контекст AI-агента.`,
    '',
  ];

  for (const doc of group.docs) {
    sections.push('---', '', renderDocMarkdown(doc, site), '');
  }

  return new Response(sections.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
