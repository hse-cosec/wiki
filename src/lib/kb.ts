import { getCollection, type CollectionEntry } from 'astro:content';

export type DocEntry = CollectionEntry<'docs'>;

export interface SubjectGroup {
  slug: string;
  title: string;
  course?: number;
  description?: string;
  indexDoc?: DocEntry;
  docs: DocEntry[];
}

export interface CourseBucket {
  course: number | null;
  label: string;
  groups: SubjectGroup[];
}

export function getSiteBase(site?: URL): string {
  const origin = site ? site.toString().replace(/\/+$/, '') : 'https://hse-cosec.github.io';
  const base = import.meta.env.BASE_URL.replace(/^\/+|\/+$/g, '');
  return base ? `${origin}/${base}` : origin;
}

export function absUrl(site: URL | undefined, relPath: string): string {
  const root = getSiteBase(site);
  const clean = relPath.replace(/^\/+/, '');
  return `${root}/${clean}`;
}

export function getSubjectSlug(id: string): string | null {
  const match = id.match(/^subjects\/([^/]+)/);
  return match ? match[1] : null;
}

export async function getSubjectDocs(): Promise<DocEntry[]> {
  const allDocs = await getCollection('docs');
  return allDocs
    .filter((doc) => !doc.data.draft && doc.id.startsWith('subjects/'))
    .sort((a, b) => {
      const subjA = getSubjectSlug(a.id) ?? '';
      const subjB = getSubjectSlug(b.id) ?? '';
      if (subjA !== subjB) return subjA.localeCompare(subjB, 'ru');

      const isIndexA = a.id === `subjects/${subjA}`;
      const isIndexB = b.id === `subjects/${subjB}`;
      if (isIndexA !== isIndexB) return isIndexA ? -1 : 1;

      const orderA = a.data.sidebar?.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.data.sidebar?.order ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;

      return a.id.localeCompare(b.id, 'ru');
    });
}

export async function getSubjectGroups(): Promise<SubjectGroup[]> {
  const docs = await getSubjectDocs();
  const map = new Map<string, DocEntry[]>();

  for (const doc of docs) {
    const slug = getSubjectSlug(doc.id);
    if (!slug) continue;
    const list = map.get(slug) ?? [];
    list.push(doc);
    map.set(slug, list);
  }

  const groups: SubjectGroup[] = [];
  for (const [slug, groupDocs] of map.entries()) {
    const indexDoc = groupDocs.find((d) => d.id === `subjects/${slug}`);
    groups.push({
      slug,
      title: indexDoc?.data.title ?? slug,
      course: indexDoc?.data.course,
      description: indexDoc?.data.description,
      indexDoc,
      docs: groupDocs,
    });
  }

  return groups;
}

export function groupSubjectsByCourse(groups: SubjectGroup[]): CourseBucket[] {
  const byCourse = new Map<number | null, SubjectGroup[]>();

  for (const group of groups) {
    const key = group.course ?? null;
    const list = byCourse.get(key) ?? [];
    list.push(group);
    byCourse.set(key, list);
  }

  const keys = Array.from(byCourse.keys()).sort((a, b) => {
    if (a === null) return 1;
    if (b === null) return -1;
    return a - b;
  });

  return keys.map((key) => ({
    course: key,
    label: key === null ? 'Прочее' : `${key} курс`,
    groups: (byCourse.get(key) ?? []).sort((a, b) => a.title.localeCompare(b.title, 'ru')),
  }));
}

export function renderDocMarkdown(doc: DocEntry, site?: URL): string {
  const metaLines: string[] = [
    `- URL: ${absUrl(site, `${doc.id}/`)}`,
    `- Markdown: ${absUrl(site, `${doc.id}.md`)}`,
  ];
  if (doc.data.status) metaLines.push(`- Status: ${doc.data.status}`);
  if (doc.data.source) metaLines.push(`- Source: ${doc.data.source}`);
  if (doc.data.description) metaLines.push(`- Description: ${doc.data.description}`);

  const body = (doc.body ?? '').trim();
  return `# ${doc.data.title}\n\n${metaLines.join('\n')}\n\n${body}\n`;
}
