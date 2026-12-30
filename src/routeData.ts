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

export const onRequest = defineRouteMiddleware(async (context) => {
  const { starlightRoute } = context.locals;
  const groups = await getSubjectGroups();
  const titleBySlug = new Map(groups.map((g) => [g.slug, g.title]));

  // Разворачиваем лишнюю обёртку «Предметы», чтобы курсы шли сразу на верхнем уровне
  const rootEntries: SidebarEntry[] =
    starlightRoute.sidebar.length === 1 && starlightRoute.sidebar[0]?.type === 'group'
      ? starlightRoute.sidebar[0].entries
      : starlightRoute.sidebar;

  starlightRoute.sidebar = rootEntries.map((entry): SidebarEntry => {
    if (entry.type !== 'group') return entry;

    const slug = entry.label;
    const humanTitle = titleBySlug.get(slug) ?? entry.label;
    const children = renameSubgroups(entry.entries);

    // Если в предмете пока только главная страница (index.md) — показываем её прямой ссылкой без лишней вложенности
    if (children.length === 1 && children[0]?.type === 'link') {
      return {
        ...children[0],
        label: humanTitle,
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
      ...entry,
      label: humanTitle,
      entries: normalizedChildren,
    };
  });
});
