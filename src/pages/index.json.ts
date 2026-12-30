import type { APIRoute } from 'astro';
import { absUrl, getSiteBase, getSubjectGroups } from '../lib/kb';

export const GET: APIRoute = async ({ site }) => {
  const groups = await getSubjectGroups();

  const payload = {
    name: 'Учебная вики (hse-cosec/wiki)',
    siteUrl: `${getSiteBase(site)}/`,
    llmsTxtUrl: absUrl(site, 'llms.txt'),
    llmsFullTxtUrl: absUrl(site, 'llms-full.txt'),
    subjects: groups.map((group) => ({
      slug: group.slug,
      title: group.title,
      course: group.course ?? null,
      description: group.description ?? null,
      url: absUrl(site, `subjects/${group.slug}/`),
      llmsFullUrl: absUrl(site, `subjects/${group.slug}/llms-full.txt`),
      pages: group.docs.map((doc) => ({
        id: doc.id,
        title: doc.data.title,
        description: doc.data.description ?? null,
        status: doc.data.status ?? null,
        source: doc.data.source ?? null,
        url: absUrl(site, `${doc.id}/`),
        markdownUrl: absUrl(site, `${doc.id}.md`),
      })),
    })),
  };

  return new Response(`${JSON.stringify(payload, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
