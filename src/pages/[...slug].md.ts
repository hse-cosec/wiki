import type { APIRoute, GetStaticPaths } from 'astro';
import { getSubjectDocs, renderDocMarkdown, type DocEntry } from '../lib/kb';

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getSubjectDocs();
  return docs.map((doc) => ({
    params: { slug: doc.id },
    props: { doc },
  }));
};

export const GET: APIRoute = async ({ props, site }) => {
  const { doc } = props as { doc: DocEntry };
  return new Response(renderDocMarkdown(doc, site), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
