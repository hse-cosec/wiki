import type { VizCleanup, VizConfig } from './shared';

const mountedCleanups = new WeakMap<HTMLElement, VizCleanup>();
const activeHosts = new Set<HTMLElement>();
let themeObserverStarted = false;

async function mountHost(host: HTMLElement): Promise<void> {
  const raw = host.dataset.vizConfig;
  if (!raw) return;

  let config: VizConfig;
  try {
    config = JSON.parse(raw) as VizConfig;
  } catch (err) {
    host.innerHTML = `<div class="wiki-viz-error">Ошибка JSON в блоке viz: ${err instanceof Error ? err.message : String(err)}</div>`;
    return;
  }

  const prev = mountedCleanups.get(host);
  if (prev) {
    prev();
    mountedCleanups.delete(host);
  }

  const { renderVizWidget } = await import('./registry');
  const cleanup = renderVizWidget(host, config);
  if (cleanup) {
    mountedCleanups.set(host, cleanup);
  }
  activeHosts.add(host);
}

function startThemeObserver(): void {
  if (themeObserverStarted) return;
  themeObserverStarted = true;

  let currentTheme = document.documentElement.dataset.theme ?? '';
  const observer = new MutationObserver(() => {
    const nextTheme = document.documentElement.dataset.theme ?? '';
    if (nextTheme === currentTheme) return;
    currentTheme = nextTheme;
    for (const host of Array.from(activeHosts)) {
      if (!document.body.contains(host)) {
        activeHosts.delete(host);
        continue;
      }
      host.dispatchEvent(new CustomEvent('wiki-viz-theme'));
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

export async function renderVizIn(container: ParentNode = document): Promise<void> {
  const hosts = Array.from(container.querySelectorAll<HTMLElement>('.wiki-viz-host'));
  if (hosts.length === 0) return;

  startThemeObserver();
  await Promise.all(hosts.map((host) => mountHost(host)));
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => void renderVizIn(document), { once: true });
  } else {
    void renderVizIn(document);
  }
}
