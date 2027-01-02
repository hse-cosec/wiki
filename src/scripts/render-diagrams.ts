import { enableDiagramViewer } from './diagram-viewer';

export async function renderDiagrams(nodes: HTMLElement[]): Promise<void> {
  const { default: mermaid } = await import('mermaid');
  const theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'default';
  mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme });
  await mermaid.run({ nodes });

  // При дальнейшем сжатии подписи становятся мельче 12 px.
  for (const node of nodes) {
    const svg = node.querySelector('svg');
    if (svg?.viewBox.baseVal.width) {
      svg.style.minWidth = `${svg.viewBox.baseVal.width * (12 / 13)}px`;
      enableDiagramViewer(node, svg);
    }
  }
}
