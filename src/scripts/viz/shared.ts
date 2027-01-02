export interface VizPalette {
  isDark: boolean;
  bg: string;
  surface: string;
  grid: string;
  axis: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  blue: string;
  blueSoft: string;
  emerald: string;
  emeraldSoft: string;
  amber: string;
  amberSoft: string;
  rose: string;
  roseSoft: string;
  cyan: string;
  cosets: string[];
}

export function getThemePalette(): VizPalette {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    return {
      isDark: true,
      bg: '#151520',
      surface: '#1c1c28',
      grid: '#282a3b',
      axis: '#6d728e',
      text: '#e8e9f2',
      muted: '#8c90a6',
      accent: '#a855f7',
      accentSoft: 'rgba(168, 85, 247, 0.2)',
      blue: '#38bdf8',
      blueSoft: 'rgba(56, 189, 248, 0.2)',
      emerald: '#34d399',
      emeraldSoft: 'rgba(52, 211, 153, 0.2)',
      amber: '#fbbf24',
      amberSoft: 'rgba(251, 191, 36, 0.2)',
      rose: '#fb7185',
      roseSoft: 'rgba(251, 113, 133, 0.2)',
      cyan: '#22d3ee',
      cosets: [
        'rgba(168, 85, 247, 0.28)',
        'rgba(56, 189, 248, 0.26)',
        'rgba(52, 211, 153, 0.26)',
        'rgba(251, 191, 36, 0.26)',
        'rgba(251, 113, 133, 0.26)',
        'rgba(34, 211, 238, 0.26)',
        'rgba(244, 114, 182, 0.26)',
        'rgba(163, 230, 53, 0.26)',
      ],
    };
  }
  return {
    isDark: false,
    bg: '#fafbfd',
    surface: '#ffffff',
    grid: '#e6e8f0',
    axis: '#8c93a8',
    text: '#16181f',
    muted: '#6c7285',
    accent: '#7e22ce',
    accentSoft: 'rgba(126, 34, 206, 0.12)',
    blue: '#0284c7',
    blueSoft: 'rgba(2, 132, 199, 0.13)',
    emerald: '#059669',
    emeraldSoft: 'rgba(5, 150, 105, 0.13)',
    amber: '#d97706',
    amberSoft: 'rgba(217, 119, 6, 0.14)',
    rose: '#e11d48',
    roseSoft: 'rgba(225, 29, 72, 0.12)',
    cyan: '#0891b2',
    cosets: [
      'rgba(126, 34, 206, 0.16)',
      'rgba(2, 132, 199, 0.16)',
      'rgba(5, 150, 105, 0.16)',
      'rgba(217, 119, 6, 0.18)',
      'rgba(225, 29, 72, 0.15)',
      'rgba(8, 145, 178, 0.16)',
      'rgba(219, 39, 119, 0.15)',
      'rgba(101, 163, 13, 0.16)',
    ],
  };
}

export interface VizShell {
  card: HTMLElement;
  controls: HTMLElement;
  stage: HTMLElement;
  footer: HTMLElement;
}

export function createVizShell(
  host: HTMLElement,
  opts: { title: string; subtitle?: string; badge?: string },
): VizShell {
  host.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'wiki-viz-card';

  const header = document.createElement('div');
  header.className = 'wiki-viz-header';

  const headerMain = document.createElement('div');
  headerMain.className = 'wiki-viz-header-main';

  const titleRow = document.createElement('div');
  titleRow.className = 'wiki-viz-title-row';

  const badge = document.createElement('span');
  badge.className = 'wiki-viz-badge';
  badge.textContent = opts.badge ?? 'Интерактив';

  const title = document.createElement('h4');
  title.className = 'wiki-viz-title';
  title.textContent = opts.title;

  titleRow.append(badge, title);
  headerMain.append(titleRow);

  if (opts.subtitle) {
    const sub = document.createElement('p');
    sub.className = 'wiki-viz-subtitle';
    sub.textContent = opts.subtitle;
    headerMain.append(sub);
  }

  header.append(headerMain);

  const controls = document.createElement('div');
  controls.className = 'wiki-viz-controls';

  const stage = document.createElement('div');
  stage.className = 'wiki-viz-stage';

  const footer = document.createElement('div');
  footer.className = 'wiki-viz-footer';

  card.append(header, controls, stage, footer);
  host.append(card);

  return { card, controls, stage, footer };
}

export function makeSlider(opts: {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}): { wrap: HTMLElement; input: HTMLInputElement; setValue: (v: number) => void } {
  const wrap = document.createElement('label');
  wrap.className = 'wiki-viz-control';

  const lbl = document.createElement('span');
  lbl.className = 'wiki-viz-control-label';
  lbl.textContent = opts.label;

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'wiki-viz-range';
  input.min = String(opts.min);
  input.max = String(opts.max);
  input.step = String(opts.step ?? 1);
  input.value = String(opts.value);

  const val = document.createElement('span');
  val.className = 'wiki-viz-control-val';
  const fmt = opts.format ?? ((v: number) => String(v));
  val.textContent = fmt(opts.value);

  input.addEventListener('input', () => {
    const num = Number(input.value);
    val.textContent = fmt(num);
    opts.onChange(num);
  });

  wrap.append(lbl, input, val);
  return {
    wrap,
    input,
    setValue: (v: number) => {
      input.value = String(v);
      val.textContent = fmt(v);
    },
  };
}

export function makeSelect<T extends string>(opts: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}): { wrap: HTMLElement; select: HTMLSelectElement } {
  const wrap = document.createElement('label');
  wrap.className = 'wiki-viz-control';

  const lbl = document.createElement('span');
  lbl.className = 'wiki-viz-control-label';
  lbl.textContent = opts.label;

  const select = document.createElement('select');
  select.className = 'wiki-viz-select';
  for (const item of opts.options) {
    const opt = document.createElement('option');
    opt.value = item.value;
    opt.textContent = item.label;
    if (item.value === opts.value) opt.selected = true;
    select.append(opt);
  }

  select.addEventListener('change', () => {
    opts.onChange(select.value as T);
  });

  wrap.append(lbl, select);
  return { wrap, select };
}

export function makePills<T extends string>(opts: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}): { wrap: HTMLElement; setActive: (v: T) => void } {
  const wrap = document.createElement('div');
  wrap.className = 'wiki-viz-pills';
  const buttons = new Map<T, HTMLButtonElement>();

  for (const item of opts.options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wiki-viz-pill' + (item.value === opts.value ? ' is-active' : '');
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      setActive(item.value);
      opts.onChange(item.value);
    });
    buttons.set(item.value, btn);
    wrap.append(btn);
  }

  function setActive(v: T) {
    for (const [k, btn] of buttons.entries()) {
      btn.classList.toggle('is-active', k === v);
    }
  }

  return { wrap, setActive };
}

export function makeButton(label: string, onClick: () => void, primary = false): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'wiki-viz-btn' + (primary ? ' wiki-viz-btn--primary' : '');
  btn.textContent = label;
  btn.addEventListener('click', onClick);
  return btn;
}

export function makeMetric(key: string, value: string): HTMLElement {
  const el = document.createElement('span');
  el.className = 'wiki-viz-metric';
  const k = document.createElement('span');
  k.className = 'wiki-viz-metric-k';
  k.textContent = key;
  const v = document.createElement('span');
  v.className = 'wiki-viz-metric-v';
  v.textContent = value;
  el.append(k, v);
  return el;
}

export function createHiDPICanvas(
  parent: HTMLElement,
  height = 320,
): { wrap: HTMLElement; canvas: HTMLCanvasElement; getSize: () => { w: number; h: number } } {
  const wrap = document.createElement('div');
  wrap.className = 'wiki-viz-canvas-wrap';

  const canvas = document.createElement('canvas');
  canvas.className = 'wiki-viz-canvas';
  canvas.style.height = `${height}px`;
  wrap.append(canvas);
  parent.append(wrap);

  const getSize = () => {
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 640));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { w, h: height };
  };

  return { wrap, canvas, getSize };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

export function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function modPow(base: number, exp: number, m: number): number {
  if (m === 1) return 0;
  let result = 1;
  let b = mod(base, m);
  let e = exp;
  while (e > 0) {
    if (e & 1) result = (result * b) % m;
    e >>= 1;
    b = (b * b) % m;
  }
  return result;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export type VizConfig = Record<string, unknown> & { type: string; title?: string; subtitle?: string };
export type VizCleanup = () => void;
export type VizRenderer = (host: HTMLElement, config: VizConfig) => VizCleanup | void;
