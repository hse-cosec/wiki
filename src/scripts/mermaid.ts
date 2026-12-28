type MermaidTheme = 'dark' | 'default';

function getMermaidTheme(): MermaidTheme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default';
}

async function initMermaid(): Promise<void> {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('pre.mermaid'));
  if (nodes.length === 0) return;

  for (const node of nodes) {
    if (!node.dataset.mermaidCode) {
      node.dataset.mermaidCode = node.textContent?.trim() ?? '';
    }
  }

  const { default: mermaid } = await import('mermaid');

  const renderAll = async () => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: getMermaidTheme(),
    });

    for (const node of nodes) {
      const code = node.dataset.mermaidCode;
      if (!code) continue;
      node.removeAttribute('data-processed');
      node.textContent = code;
    }

    await mermaid.run({ nodes });
  };

  await renderAll();

  let currentTheme = getMermaidTheme();
  const observer = new MutationObserver(() => {
    const nextTheme = getMermaidTheme();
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
