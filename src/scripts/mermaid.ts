import { renderDiagrams } from './render-diagrams';

async function initMermaid(): Promise<void> {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('pre.mermaid'));
  if (nodes.length === 0) return;

  for (const node of nodes) {
    if (!node.dataset.mermaidCode) {
      node.dataset.mermaidCode = node.textContent?.trim() ?? '';
    }
  }

  const renderAll = async () => {
    for (const node of nodes) {
      const code = node.dataset.mermaidCode;
      if (!code) continue;
      node.removeAttribute('data-processed');
      node.textContent = code;
    }

    await renderDiagrams(nodes);
  };

  await renderAll();

  let currentTheme = document.documentElement.dataset.theme;
  const observer = new MutationObserver(() => {
    const nextTheme = document.documentElement.dataset.theme;
    if (nextTheme !== currentTheme) {
      currentTheme = nextTheme;
      void renderAll();
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void initMermaid(), { once: true });
} else {
  void initMermaid();
}
