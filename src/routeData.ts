import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { getSubjectGroups } from './lib/kb';

type SidebarEntry = NonNullable<
  Parameters<Parameters<typeof defineRouteMiddleware>[0]>[0]['locals']['starlightRoute']['sidebar']
>[number];

const FOLDER_LABELS: Record<string, string> = {
  lectures: 'Лекции',
  practices: 'Практики',
  seminars: 'Семинары',
  labs: 'Лабораторные',
  homework: 'Домашние задания',
  exams: 'Экзамены',
  notes: 'Заметки',
  materials: 'Материалы',
};

function renameSubgroups(entries: SidebarEntry[]): SidebarEntry[] {
  return entries.map((entry) => {
    if (entry.type !== 'group') return entry;
    const mapped = FOLDER_LABELS[entry.label.toLowerCase()];
    return {
      ...entry,
      label: mapped ?? entry.label,
      collapsed: false,
      entries: renameSubgroups(entry.entries),
    };
  });
}

function hasCurrentEntry(entry: SidebarEntry): boolean {
  if (entry.type === 'link') return entry.isCurrent;
  return entry.entries.some(hasCurrentEntry);
}

function isHrefInsideSubject(href: string | undefined, slug: string): boolean {
  if (!href) return false;
  return href.includes(`/subjects/${slug}/`) || href.endsWith(`/subjects/${slug}`);
}

export const onRequest = defineRouteMiddleware(async (context) => {
  const { starlightRoute } = context.locals;
  const groups = await getSubjectGroups();
  const metaBySlug = new Map(groups.map((g) => [g.slug, g]));
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

  // Разворачиваем лишнюю обёртку «Предметы», чтобы работать напрямую со списком предметов
  const rootEntries: SidebarEntry[] =
    starlightRoute.sidebar.length === 1 && starlightRoute.sidebar[0]?.type === 'group'
      ? starlightRoute.sidebar[0].entries
      : starlightRoute.sidebar;

  const subjectItems: Array<{ slug: string | null; course: number | null; title: string; entry: SidebarEntry }> =
    rootEntries.map((entry) => {
      if (entry.type !== 'group') {
        return { slug: null, course: null, title: entry.label, entry };
      }

      const slug = entry.label;
      const meta = metaBySlug.get(slug);
      const humanTitle = meta?.title ?? entry.label;
      const course = meta?.course ?? null;
      const children = renameSubgroups(entry.entries);

      // Если в предмете пока только главная страница (index.md) — показываем её прямой ссылкой без лишней вложенности
      if (children.length === 1 && children[0]?.type === 'link') {
        return {
          slug,
          course,
          title: humanTitle,
          entry: {
            ...children[0],
            label: humanTitle,
          },
        };
      }

      // Внутри группы переименовываем ссылку на index.md в «Обзор курса», чтобы не дублировать заголовок группы
      const normalizedChildren = children.map((child): SidebarEntry => {
        if (
          child.type === 'link' &&
          (child.href.endsWith(`/subjects/${slug}/`) || child.href.endsWith(`/subjects/${slug}`))
        ) {
          return {
            ...child,
            label: 'Обзор курса',
          };
        }
        return child;
      });

      return {
        slug,
        course,
        title: humanTitle,
        entry: {
          ...entry,
          label: humanTitle,
          collapsed: false,
          badge: course !== null ? { text: `${course} курс`, variant: 'default' } : undefined,
          entries: normalizedChildren,
        },
      };
    });

  // Определяем текущий предмет по ID страницы или активной ссылке в сайдбаре
  const entryId = starlightRoute.entry?.id ?? '';
  const idMatch = entryId.match(/^subjects\/([^/]+)/);
  const currentSlug = idMatch ? idMatch[1] : null;

  const activeSubject =
    (currentSlug ? subjectItems.find((item) => item.slug === currentSlug) : undefined) ??
    subjectItems.find((item) => hasCurrentEntry(item.entry));

  // На страницах предмета показываем в сайдбаре только этот предмет + быструю ссылку ко всем предметам
  if (activeSubject) {
    const backLink: SidebarEntry = {
      type: 'link',
      label: '← Все предметы',
      href: `${base}/`,
      isCurrent: false,
      badge: undefined,
      attrs: { class: 'wiki-sidebar-back' },
    };

    starlightRoute.sidebar = [backLink, activeSubject.entry];

    // Ограничиваем кнопки «Предыдущая / Следующая» границами текущего предмета
    if (activeSubject.slug && starlightRoute.pagination) {
      if (!isHrefInsideSubject(starlightRoute.pagination.prev?.href, activeSubject.slug)) {
        starlightRoute.pagination.prev = undefined;
      }
      if (!isHrefInsideSubject(starlightRoute.pagination.next?.href, activeSubject.slug)) {
        starlightRoute.pagination.next = undefined;
      }
    }
    return;
  }

  // Запасной режим для прочих страниц (если когда-либо появится страница с сайдбаром вне subjects/)
  const hasAnyCourse = subjectItems.some((item) => item.course !== null);
  if (!hasAnyCourse) {
    starlightRoute.sidebar = subjectItems.map((item) => item.entry);
    return;
  }

  const buckets = new Map<number | null, typeof subjectItems>();
  for (const item of subjectItems) {
    const list = buckets.get(item.course) ?? [];
    list.push(item);
    buckets.set(item.course, list);
  }

  const sortedCourseKeys = Array.from(buckets.keys()).sort((a, b) => {
    if (a === null) return 1;
    if (b === null) return -1;
    return a - b;
  });

  starlightRoute.sidebar = sortedCourseKeys.map((courseKey): SidebarEntry => {
    const items = (buckets.get(courseKey) ?? []).sort((a, b) =>
      a.title.localeCompare(b.title, 'ru'),
    );
    return {
      type: 'group',
      label: courseKey === null ? 'Прочее' : `${courseKey} курс`,
      entries: items.map((item) => item.entry),
      collapsed: true,
      badge: undefined,
    };
  });
});
