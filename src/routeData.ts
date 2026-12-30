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
      entries: renameSubgroups(entry.entries),
    };
  });
}

function hasCurrentEntry(entry: SidebarEntry): boolean {
  if (entry.type === 'link') return entry.isCurrent;
  return entry.entries.some(hasCurrentEntry);
}

export const onRequest = defineRouteMiddleware(async (context) => {
  const { starlightRoute } = context.locals;
  const groups = await getSubjectGroups();
  const metaBySlug = new Map(groups.map((g) => [g.slug, g]));

  // Разворачиваем лишнюю обёртку «Предметы», чтобы курсы шли сразу на верхнем уровне
  const rootEntries: SidebarEntry[] =
    starlightRoute.sidebar.length === 1 && starlightRoute.sidebar[0]?.type === 'group'
      ? starlightRoute.sidebar[0].entries
      : starlightRoute.sidebar;

  const subjectItems: Array<{ course: number | null; title: string; entry: SidebarEntry }> =
    rootEntries.map((entry) => {
      if (entry.type !== 'group') {
        return { course: null, title: entry.label, entry };
      }

      const slug = entry.label;
      const meta = metaBySlug.get(slug);
      const humanTitle = meta?.title ?? entry.label;
      const course = meta?.course ?? null;
      const children = renameSubgroups(entry.entries);

      // Если в предмете пока только главная страница (index.md) — показываем её прямой ссылкой без лишней вложенности
      if (children.length === 1 && children[0]?.type === 'link') {
        return {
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
        course,
        title: humanTitle,
        entry: {
          ...entry,
          label: humanTitle,
          entries: normalizedChildren,
        },
      };
    });

  const hasAnyCourse = subjectItems.some((item) => item.course !== null);
  if (!hasAnyCourse) {
    starlightRoute.sidebar = subjectItems.map((item) => item.entry);
    return;
  }

  // Группируем предметы по курсам (1 курс .. 5 курс, затем Прочее)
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

  const multipleBuckets = sortedCourseKeys.length > 1;

  starlightRoute.sidebar = sortedCourseKeys.map((courseKey): SidebarEntry => {
    const items = (buckets.get(courseKey) ?? []).sort((a, b) =>
      a.title.localeCompare(b.title, 'ru'),
    );
    const collapseInnerSubjects = items.length > 3;
    const entries = items.map((item): SidebarEntry => {
      if (item.entry.type === 'group' && collapseInnerSubjects) {
        return {
          ...item.entry,
          collapsed: !hasCurrentEntry(item.entry),
        };
      }
      return item.entry;
    });

    const isActiveBucket = entries.some(hasCurrentEntry);

    return {
      type: 'group',
      label: courseKey === null ? 'Прочее' : `${courseKey} курс`,
      entries,
      collapsed: multipleBuckets ? !isActiveBucket : false,
      badge: undefined,
    };
  });
});
