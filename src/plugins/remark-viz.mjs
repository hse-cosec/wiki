/**
 * Remark-плагин: преобразует блоки ```viz в контейнер <div class="wiki-viz-host">,
 * чтобы Expressive Code не оборачивал их как обычный блок кода,
 * а клиентский движок src/scripts/viz/index.ts рендерил интерактивные графики и иллюстрации.
 */

function escapeAttr(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function transformNode(node) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];
    if (child.type === 'code' && child.lang === 'viz') {
      const raw = child.value.trim();
      let title = 'Интерактивная иллюстрация';
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.title === 'string' && parsed.title.trim()) {
          title = parsed.title.trim();
        }
      } catch {
        // Невалидный JSON будет корректно обработан клиентским рендерером
      }

      node.children[i] = {
        type: 'html',
        value: `<div class="wiki-viz-host not-content" data-viz-config="${escapeAttr(raw)}"><div class="wiki-viz-loading">${escapeAttr(title)} — загрузка…</div></div>`,
      };
    } else {
      transformNode(child);
    }
  }
}

export function remarkViz() {
  return (tree) => {
    transformNode(tree);
  };
}
