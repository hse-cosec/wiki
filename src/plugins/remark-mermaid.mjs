/**
 * Remark-плагин: преобразует блоки ```mermaid в сырой HTML <pre class="mermaid">,
 * чтобы Expressive Code не оборачивал их как обычный блок кода,
 * а клиентский скрипт мог отрендерить диаграмму в браузере.
 */

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function transformNode(node) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i += 1) {
    const child = node.children[i];
    if (child.type === 'code' && child.lang === 'mermaid') {
      node.children[i] = {
        type: 'html',
        value: `<div class="mermaid-wrapper"><pre class="mermaid">${escapeHtml(child.value)}</pre></div>`,
      };
    } else {
      transformNode(child);
    }
  }
}

export function remarkMermaid() {
  return (tree) => {
    transformNode(tree);
  };
}
