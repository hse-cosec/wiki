import {
  createHiDPICanvas,
  createVizShell,
  getThemePalette,
  makeButton,
  makeMetric,
  makePills,
  makeSelect,
  makeSlider,
  type VizCleanup,
  type VizConfig,
  type VizPalette,
} from './shared';

interface Bounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

function drawGridAxes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  b: Bounds,
  palette: VizPalette,
  xLbl = 'x',
  yLbl = 'y',
) {
  const toX = (x: number) => ((x - b.xMin) / (b.xMax - b.xMin)) * w;
  const toY = (y: number) => h - ((y - b.yMin) / (b.yMax - b.yMin)) * h;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  const xStep = Math.pow(10, Math.floor(Math.log10((b.xMax - b.xMin) / 6)));
  const yStep = Math.pow(10, Math.floor(Math.log10((b.yMax - b.yMin) / 5)));

  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = Math.ceil(b.xMin / xStep) * xStep; x <= b.xMax; x += xStep) {
    const px = toX(x);
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
  }
  for (let y = Math.ceil(b.yMin / yStep) * yStep; y <= b.yMax; y += yStep) {
    const py = toY(y);
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
  }
  ctx.stroke();

  ctx.strokeStyle = palette.axis;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  if (b.yMin <= 0 && b.yMax >= 0) {
    ctx.moveTo(0, toY(0));
    ctx.lineTo(w, toY(0));
  }
  if (b.xMin <= 0 && b.xMax >= 0) {
    ctx.moveTo(toX(0), 0);
    ctx.lineTo(toX(0), h);
  }
  ctx.stroke();

  ctx.fillStyle = palette.muted;
  ctx.font = '500 11px JetBrains Mono, monospace';
  if (b.yMin <= 0 && b.yMax >= 0) {
    ctx.textAlign = 'right';
    ctx.fillText(xLbl, w - 8, Math.max(14, Math.min(h - 6, toY(0) - 6)));
  }
  if (b.xMin <= 0 && b.xMax >= 0) {
    ctx.textAlign = 'left';
    ctx.fillText(yLbl, Math.max(6, Math.min(w - 24, toX(0) + 6)), 14);
  }

  return { toX, toY };
}

function drawFn(
  ctx: CanvasRenderingContext2D,
  w: number,
  b: Bounds,
  toX: (x: number) => number,
  toY: (y: number) => number,
  fn: (x: number) => number,
  color: string,
  width = 2.4,
  dashed = false,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([6, 4]);
  ctx.beginPath();
  const n = Math.max(260, Math.round(w));
  let started = false;
  let prevPy = 0;
  for (let i = 0; i <= n; i += 1) {
    const x = b.xMin + ((b.xMax - b.xMin) * i) / n;
    const y = fn(x);
    if (!Number.isFinite(y) || Math.abs(y) > (b.yMax - b.yMin) * 8) {
      started = false;
      continue;
    }
    const px = toX(x);
    const py = toY(y);
    if (!started || Math.abs(py - prevPy) > 150) {
      ctx.moveTo(px, py);
      started = true;
    } else {
      ctx.lineTo(px, py);
    }
    prevPy = py;
  }
  ctx.stroke();
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 2.4,
) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = 8.5;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - Math.PI / 6), y2 - head * Math.sin(ang - Math.PI / 6));
  ctx.lineTo(x2 - head * Math.cos(ang + Math.PI / 6), y2 - head * Math.sin(ang + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

/* ==========================================================================
   1. Классификация точек разрыва и односторонние пределы
   ========================================================================== */
export function renderDiscontinuities(host: HTMLElement, config: VizConfig): VizCleanup {
  let kind = String(config.kind ?? 'removable');
  let probe = Number(config.probe ?? 0.35);

  const shell = createVizShell(host, {
    title: config.title ?? 'Классификация точек разрыва и односторонние пределы',
    subtitle:
      config.subtitle ??
      'Переключайте типы разрыва в точке x = 0 и двигайте пробную точку δ → 0, сравнивая левый предел f(−δ) и правый предел f(+δ).',
    badge: 'Матанализ',
  });

  const pills = makePills({
    value: kind,
    options: [
      { value: 'removable', label: 'Устранимый (sin x / x)' },
      { value: 'jump', label: 'I рода — скачок (atan(1/x))' },
      { value: 'infinite', label: 'II рода — ∞ (1/x)' },
      { value: 'osc', label: 'II рода — осцилл. sin(1/x)' },
    ],
    onChange: (v) => { kind = v; render(); },
  });

  const sDelta = makeSlider({
    label: 'Отступ δ =',
    min: 0.02,
    max: 1.5,
    step: 0.02,
    value: probe,
    format: (v) => v.toFixed(2),
    onChange: (v) => { probe = v; render(); },
  });

  shell.controls.append(pills.wrap, sDelta.wrap);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 280);

  function evalFn(x: number): number {
    if (Math.abs(x) < 1e-6) return NaN;
    if (kind === 'removable') return Math.sin(x) / x;
    if (kind === 'jump') return Math.atan(1 / x);
    if (kind === 'infinite') return 1 / x;
    return Math.sin(1 / x);
  }

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: Bounds =
      kind === 'infinite'
        ? { xMin: -3.2, xMax: 3.2, yMin: -4.5, yMax: 4.5 }
        : kind === 'jump'
          ? { xMin: -3.2, xMax: 3.2, yMin: -2.2, yMax: 2.2 }
          : { xMin: -3.5, xMax: 3.5, yMin: -1.4, yMax: 1.5 };

    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);

    // Draw curve separately on left and right of 0 for clean jump rendering
    drawFn(ctx, w, { ...bounds, xMax: -0.004 }, toX, toY, evalFn, palette.accent, 2.5);
    drawFn(ctx, w, { ...bounds, xMin: 0.004 }, toX, toY, evalFn, palette.accent, 2.5);

    // Hollow limit circles at x = 0
    if (kind === 'removable') {
      ctx.fillStyle = palette.bg;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(toX(0), toY(1), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'jump') {
      for (const lim of [-Math.PI / 2, Math.PI / 2]) {
        ctx.fillStyle = palette.bg;
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(toX(0), toY(lim), 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Left and right probe points
    const fL = evalFn(-probe);
    const fR = evalFn(probe);
    for (const [px, py, col] of [
      [-probe, fL, palette.blue],
      [probe, fR, palette.emerald],
    ] as const) {
      if (Number.isFinite(py) && py >= bounds.yMin && py <= bounds.yMax) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(toX(px), toY(py), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const limText =
      kind === 'removable'
        ? 'f(0−0) = f(0+0) = 1'
        : kind === 'jump'
          ? 'f(0−0) = −π/2, f(0+0) = +π/2 (скачок π)'
          : kind === 'infinite'
            ? 'f(0−0) = −∞, f(0+0) = +∞'
            : 'Односторонних пределов не существует';

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric(`f(−${probe.toFixed(2)}) =`, Number.isFinite(fL) ? fL.toFixed(3) : '—'),
      makeMetric(`f(+${probe.toFixed(2)}) =`, Number.isFinite(fR) ? fR.toFixed(3) : '—'),
      makeMetric('Вердикт:', limText),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   2. Теоремы Лагранжа и Ролля о среднем значении (MVT)
   ========================================================================== */
export function renderMVT(host: HTMLElement, config: VizConfig): VizCleanup {
  let a = Number(config.a ?? -1.6);
  let b = Number(config.b ?? 1.8);

  const shell = createVizShell(host, {
    title: config.title ?? 'Теоремы Ролля и Лагранжа о среднем значении',
    subtitle:
      config.subtitle ??
      'Меняйте границы отрезка [a, b]: на интервале (a, b) всегда находится точка c, в которой касательная строго параллельна хорде AB.',
    badge: 'Лагранж / Ролль',
  });

  const sA = makeSlider({ label: 'a =', min: -2.4, max: 1.0, step: 0.1, value: a, format: (v) => v.toFixed(1), onChange: (v) => { a = Math.min(v, b - 0.3); sA.setValue(a); render(); } });
  const sB = makeSlider({ label: 'b =', min: -1.0, max: 2.4, step: 0.1, value: b, format: (v) => v.toFixed(1), onChange: (v) => { b = Math.max(v, a + 0.3); sB.setValue(b); render(); } });
  const rolleBtn = makeButton('Случай Ролля (f(a)=f(b))', () => {
    a = -1.73;
    b = 1.73;
    sA.setValue(a);
    sB.setValue(b);
    render();
  });

  shell.controls.append(sA.wrap, sB.wrap, rolleBtn);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 285);

  // f(x) = 0.25 x^3 - 0.75 x + 0.4, f'(x) = 0.75 x^2 - 0.75
  const f = (x: number) => 0.25 * x * x * x - 0.75 * x + 0.4;
  const df = (x: number) => 0.75 * x * x - 0.75;

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: Bounds = { xMin: -2.8, xMax: 2.8, yMin: -2.2, yMax: 2.6 };
    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);

    const fa = f(a);
    const fb = f(b);
    const slope = (fb - fa) / (b - a);

    // Solve 0.75 c^2 - 0.75 = slope => c^2 = 1 + slope/0.75
    const rhs = 1 + slope / 0.75;
    const cRoots: number[] = [];
    if (rhs >= 0) {
      const r = Math.sqrt(rhs);
      for (const cand of [-r, r]) {
        if (cand > a + 1e-4 && cand < b - 1e-4) cRoots.push(cand);
      }
    }

    // Highlight [a, b] strip
    ctx.fillStyle = palette.accentSoft;
    ctx.fillRect(toX(a), 0, toX(b) - toX(a), h);

    // Curve
    drawFn(ctx, w, bounds, toX, toY, f, palette.accent, 2.6);

    // Secant chord AB
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(toX(a), toY(fa));
    ctx.lineTo(toX(b), toY(fb));
    ctx.stroke();

    // Parallel tangent(s) at c
    for (const c of cRoots) {
      const fc = f(c);
      drawFn(ctx, w, bounds, toX, toY, (x) => fc + slope * (x - c), palette.emerald, 2, true);
      ctx.fillStyle = palette.emerald;
      ctx.beginPath();
      ctx.arc(toX(c), toY(fc), 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Endpoints A, B
    for (const [px, py] of [[a, fa], [b, fb]]) {
      ctx.fillStyle = palette.blue;
      ctx.beginPath();
      ctx.arc(toX(px), toY(py), 5, 0, Math.PI * 2);
      ctx.fill();
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Наклон хорды (f(b)−f(a))/(b−a) =', slope.toFixed(3)),
      makeMetric('Точка(и) c ∈ (a, b):', cRoots.length ? cRoots.map((c) => c.toFixed(2)).join(', ') : '—'),
      makeMetric('f′(c) =', cRoots.length ? df(cRoots[0]).toFixed(3) : '—'),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   3. Исследование функции: производные, выпуклость и асимптоты
   ========================================================================== */
export function renderConvexityAsymptotes(host: HTMLElement, config: VizConfig): VizCleanup {
  let preset = String(config.preset ?? 'oblique');
  let showDeriv = true;

  const shell = createVizShell(host, {
    title: config.title ?? 'Исследование графика: асимптоты, экстремумы и выпуклость',
    subtitle:
      config.subtitle ??
      'Сравните функцию f(x) (фиолетовая), её производную f′(x) (синяя) и асимптоты (пунктир). Экстремумы лежат ровно там, где f′(x) пересекает ось Ox.',
    badge: 'Исследование f(x)',
  });

  const sel = makeSelect({
    label: 'Функция:',
    value: preset,
    options: [
      { value: 'oblique', label: '(x² + 1) / (x − 1) — накл. и верт. асимптоты' },
      { value: 'bell', label: 'x · e^(−x²/2) — экстремумы и 3 перегиба' },
    ],
    onChange: (v) => { preset = v; render(); },
  });

  const pills = makePills({
    value: 'both',
    options: [
      { value: 'both', label: 'Показать f′(x)' },
      { value: 'only', label: 'Только f(x)' },
    ],
    onChange: (v) => { showDeriv = v === 'both'; render(); },
  });

  shell.controls.append(sel.wrap, pills.wrap);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 290);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (preset === 'oblique') {
      const bounds: Bounds = { xMin: -5, xMax: 7, yMin: -6, yMax: 10 };
      const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);
      const f = (x: number) => (Math.abs(x - 1) < 0.03 ? NaN : (x * x + 1) / (x - 1));
      const df = (x: number) => (Math.abs(x - 1) < 0.03 ? NaN : (x * x - 2 * x - 1) / ((x - 1) * (x - 1)));

      // Vertical asymptote x = 1
      ctx.strokeStyle = palette.rose;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(1), 0);
      ctx.lineTo(toX(1), h);
      ctx.stroke();
      ctx.setLineDash([]);

      // Oblique asymptote y = x + 1
      drawFn(ctx, w, bounds, toX, toY, (x) => x + 1, palette.amber, 1.6, true);
      if (showDeriv) drawFn(ctx, w, bounds, toX, toY, df, palette.blue, 1.8);
      drawFn(ctx, w, bounds, toX, toY, f, palette.accent, 2.6);

      // Local extrema at x = 1 ± sqrt(2)
      for (const ex of [1 - Math.SQRT2, 1 + Math.SQRT2]) {
        ctx.fillStyle = palette.emerald;
        ctx.beginPath();
        ctx.arc(toX(ex), toY(f(ex)), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      shell.footer.innerHTML = '';
      const metrics = document.createElement('div');
      metrics.className = 'wiki-viz-metrics';
      metrics.append(
        makeMetric('Верт. асимптота:', 'x = 1'),
        makeMetric('Накл. асимптота:', 'y = x + 1'),
        makeMetric('Экстремумы:', 'x = 1 ± √2'),
      );
      shell.footer.append(metrics);
    } else {
      const bounds: Bounds = { xMin: -4, xMax: 4, yMin: -1.3, yMax: 1.3 };
      const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);
      const f = (x: number) => x * Math.exp((-x * x) / 2);
      const df = (x: number) => (1 - x * x) * Math.exp((-x * x) / 2);

      // Horizontal asymptote y = 0 is Ox
      if (showDeriv) drawFn(ctx, w, bounds, toX, toY, df, palette.blue, 1.8);
      drawFn(ctx, w, bounds, toX, toY, f, palette.accent, 2.6);

      // Extrema x = ±1 (green) and inflection points x = 0, ±sqrt(3) (amber)
      for (const ex of [-1, 1]) {
        ctx.fillStyle = palette.emerald;
        ctx.beginPath();
        ctx.arc(toX(ex), toY(f(ex)), 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const inf of [-Math.sqrt(3), 0, Math.sqrt(3)]) {
        ctx.fillStyle = palette.amber;
        ctx.beginPath();
        ctx.arc(toX(inf), toY(f(inf)), 5, 0, Math.PI * 2);
        ctx.fill();
      }

      shell.footer.innerHTML = '';
      const metrics = document.createElement('div');
      metrics.className = 'wiki-viz-metrics';
      metrics.append(
        makeMetric('Гориз. асимптота:', 'y = 0'),
        makeMetric('Экстремумы (зелён.):', 'x = ±1'),
        makeMetric('Перегибы (жёлт.):', 'x = 0, ±√3'),
      );
      shell.footer.append(metrics);
    }
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   4. Несобственный интеграл ∫₁^∞ dx / x^p
   ========================================================================== */
export function renderImproperIntegral(host: HTMLElement, config: VizConfig): VizCleanup {
  let p = Number(config.p ?? 1.4);
  let B = Number(config.B ?? 12);

  const shell = createVizShell(host, {
    title: config.title ?? 'Эталонный несобственный интеграл ∫₁^∞ dx / xᵖ',
    subtitle:
      config.subtitle ??
      'Порог p = 1 отделяет сходимость от расходимости: при p > 1 площадь стремится к конечному пределу 1/(p−1), а при p ≤ 1 растёт неограниченно.',
    badge: 'Несобственный интеграл',
  });

  const sP = makeSlider({ label: 'Показатель p =', min: 0.4, max: 2.5, step: 0.05, value: p, format: (v) => v.toFixed(2), onChange: (v) => { p = v; render(); } });
  const sB = makeSlider({ label: 'Предел B =', min: 2, max: 30, step: 1, value: B, onChange: (v) => { B = v; render(); } });
  shell.controls.append(sP.wrap, sB.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 260);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: Bounds = { xMin: 0.5, xMax: 31, yMin: -0.1, yMax: 1.25 };
    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);
    const f = (x: number) => (x > 0 ? Math.pow(x, -p) : NaN);
    const converges = p > 1.001;

    // Shaded area from 1 to B
    ctx.fillStyle = converges ? palette.emeraldSoft : palette.roseSoft;
    ctx.beginPath();
    ctx.moveTo(toX(1), toY(0));
    for (let i = 0; i <= 140; i += 1) {
      const x = 1 + ((B - 1) * i) / 140;
      ctx.lineTo(toX(x), toY(f(x)));
    }
    ctx.lineTo(toX(B), toY(0));
    ctx.closePath();
    ctx.fill();

    // Reference curve 1/x
    drawFn(ctx, w, { ...bounds, xMin: 1 }, toX, toY, (x) => 1 / x, palette.muted, 1.4, true);
    drawFn(ctx, w, { ...bounds, xMin: 1 }, toX, toY, f, converges ? palette.emerald : palette.rose, 2.5);

    const partial = Math.abs(p - 1) < 1e-4 ? Math.log(B) : (1 - Math.pow(B, 1 - p)) / (p - 1);
    const limitStr = converges ? (1 / (p - 1)).toFixed(3) : '+∞ (расходится)';

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric(`∫₁^${B} x⁻ᵖ dx =`, partial.toFixed(3)),
      makeMetric('При B → ∞:', limitStr),
      makeMetric('Пунктир:', 'граница 1/x (p = 1)'),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   5. Числовые ряды: частичные суммы S_N (Дирихле, геометрический, Лейбниц)
   ========================================================================== */
export function renderSeriesConvergence(host: HTMLElement, config: VizConfig): VizCleanup {
  let kind = String(config.kind ?? 'dirichlet');
  let param = Number(config.param ?? (kind === 'geom' ? 0.65 : 1.2));
  let N = Number(config.N ?? 24);

  const shell = createVizShell(host, {
    title: config.title ?? 'Числовые ряды: члены aₙ и траектория частичных сумм Sₙ',
    subtitle:
      config.subtitle ??
      'Сравните поведение частичных сумм Sₙ для ряда Дирихле ∑1/nᵖ, геометрической прогрессии ∑qⁿ и знакочередующегося ряда Лейбница.',
    badge: 'Числовые ряды',
  });

  const pills = makePills({
    value: kind,
    options: [
      { value: 'dirichlet', label: 'Дирихле ∑ 1/nᵖ' },
      { value: 'leibniz', label: 'Лейбниц ∑ (−1)ⁿ⁻¹/nᵖ' },
      { value: 'geom', label: 'Геометр. ∑ qⁿ' },
    ],
    onChange: (v) => {
      kind = v;
      if (kind === 'geom') {
        sParam.input.min = '-0.95';
        sParam.input.max = '1.15';
        sParam.input.step = '0.05';
        param = 0.65;
      } else {
        sParam.input.min = '0.4';
        sParam.input.max = '2.4';
        sParam.input.step = '0.1';
        param = kind === 'leibniz' ? 1.0 : 1.2;
      }
      sParam.setValue(param);
      render();
    },
  });

  const sParam = makeSlider({
    label: 'Параметр:',
    min: kind === 'geom' ? -0.95 : 0.4,
    max: kind === 'geom' ? 1.15 : 2.4,
    step: kind === 'geom' ? 0.05 : 0.1,
    value: param,
    format: (v) => v.toFixed(2),
    onChange: (v) => { param = v; render(); },
  });

  const sN = makeSlider({ label: 'Членов N =', min: 6, max: 45, value: N, onChange: (v) => { N = v; render(); } });
  shell.controls.append(pills.wrap, sParam.wrap, sN.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 275);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const terms: number[] = [];
    const sums: number[] = [];
    let acc = 0;
    for (let n = 1; n <= N; n += 1) {
      const an =
        kind === 'dirichlet'
          ? Math.pow(n, -param)
          : kind === 'leibniz'
            ? (n % 2 === 1 ? 1 : -1) * Math.pow(n, -param)
            : Math.pow(param, n - 1);
      acc += an;
      terms.push(an);
      sums.push(acc);
    }

    const allVals = [...terms, ...sums, 0];
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const padY = Math.max(0.25, (maxV - minV) * 0.16);
    const bounds: Bounds = { xMin: 0, xMax: N + 1, yMin: minV - padY, yMax: maxV + padY };
    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette, 'n', 'Sₙ / aₙ');

    // Term bars a_n
    const barW = Math.max(3, (w / (N + 2)) * 0.45);
    terms.forEach((an, idx) => {
      const x = toX(idx + 1) - barW / 2;
      const y0 = toY(0);
      const y1 = toY(an);
      ctx.fillStyle = palette.blueSoft;
      ctx.strokeStyle = palette.blue;
      ctx.lineWidth = 1;
      ctx.fillRect(x, Math.min(y0, y1), barW, Math.abs(y1 - y0));
      ctx.strokeRect(x, Math.min(y0, y1), barW, Math.abs(y1 - y0));
    });

    // Partial sums S_n polyline
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    sums.forEach((sn, idx) => {
      const px = toX(idx + 1);
      const py = toY(sn);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    sums.forEach((sn, idx) => {
      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(toX(idx + 1), toY(sn), 3.3, 0, Math.PI * 2);
      ctx.fill();
    });

    let status = '';
    if (kind === 'dirichlet') {
      status = param > 1 ? 'Сходится (p > 1)' : 'Расходится (p ≤ 1)';
    } else if (kind === 'leibniz') {
      status = param > 1 ? 'Сходится абсолютно (p > 1)' : 'Сходится условно (0 < p ≤ 1)';
    } else {
      status = Math.abs(param) < 1 ? `Сходится к ${(1 / (1 - param)).toFixed(3)}` : 'Расходится (|q| ≥ 1)';
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric(`S_${N} =`, sums[sums.length - 1].toFixed(4)),
      makeMetric(`a_${N} =`, terms[terms.length - 1].toFixed(4)),
      makeMetric('Характер:', status),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   6. Поточечная vs равномерная сходимость функциональной последовательности
   ========================================================================== */
export function renderUniformConvergence(host: HTMLElement, config: VizConfig): VizCleanup {
  let preset = String(config.preset ?? 'xn');
  let n = Number(config.n ?? 6);
  let eps = Number(config.eps ?? 0.2);

  const shell = createVizShell(host, {
    title: config.title ?? 'Поточечная vs равномерная сходимость fₙ(x) на [0, 1]',
    subtitle:
      config.subtitle ??
      'При равномерной сходимости график fₙ(x) целиком помещается в ε-трубку вокруг предела f(x) для всех достаточно больших n.',
    badge: 'Функц. ряды',
  });

  const pills = makePills({
    value: preset,
    options: [
      { value: 'xn', label: 'fₙ(x) = xⁿ (не равн.)' },
      { value: 'hump', label: 'nx/(1+n²x²) (не равн.)' },
      { value: 'sin', label: 'sin(nx)/n (равн.)' },
    ],
    onChange: (v) => { preset = v; render(); },
  });

  const sN = makeSlider({ label: 'n =', min: 1, max: 35, value: n, onChange: (v) => { n = v; render(); } });
  const sEps = makeSlider({ label: 'ε =', min: 0.05, max: 0.45, step: 0.02, value: eps, format: (v) => v.toFixed(2), onChange: (v) => { eps = v; render(); } });
  shell.controls.append(pills.wrap, sN.wrap, sEps.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: Bounds =
      preset === 'sin'
        ? { xMin: 0, xMax: 1, yMin: -1.1, yMax: 1.1 }
        : { xMin: 0, xMax: 1, yMin: -0.25, yMax: 1.2 };
    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);

    const fn = (x: number) =>
      preset === 'xn'
        ? Math.pow(x, n)
        : preset === 'hump'
          ? (n * x) / (1 + n * n * x * x)
          : Math.sin(n * x * Math.PI * 2) / n;

    // Limit function f(x) = 0 on [0, 1) (for xn, f(1)=1)
    ctx.fillStyle = palette.emeraldSoft;
    ctx.fillRect(toX(0), toY(eps), toX(1) - toX(0), toY(-eps) - toY(eps));

    drawFn(ctx, w, bounds, toX, toY, fn, palette.accent, 2.6);

    // Compute sup |f_n(x) - f(x)| on [0, 1)
    let supDiff = 0;
    for (let i = 0; i < 400; i += 1) {
      const x = i / 400;
      const d = Math.abs(fn(x));
      if (d > supDiff) supDiff = d;
    }
    const inside = supDiff <= eps;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('sup |fₙ(x) − f(x)| ≈', supDiff.toFixed(3)),
      makeMetric('Внутри ε-трубки:', inside ? '✓ Да' : '✗ Выходит за трубку'),
      makeMetric('Сходимость:', preset === 'sin' ? 'Равномерная' : 'Только поточечная'),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   7. Множители Лагранжа: линии уровня f(x, y) и условие ∇f ∥ ∇g
   ========================================================================== */
export function renderLagrangeMultipliers(host: HTMLElement, config: VizConfig): VizCleanup {
  let thetaDeg = Number(config.angle ?? 35);

  const shell = createVizShell(host, {
    title: config.title ?? 'Условный экстремум и множители Лагранжа (∇f = λ∇g)',
    subtitle:
      config.subtitle ??
      'Перемещайте точку P по окружности связи x² + y² = 4 для функции f(x, y) = x + 2y: в точках экстремума градиенты ∇f и ∇g коллинеарны!',
    badge: 'ФНП / Лагранж',
  });

  const sAng = makeSlider({
    label: 'Угол θ =',
    min: 0,
    max: 360,
    step: 1,
    value: thetaDeg,
    format: (v) => `${v}°`,
    onChange: (v) => { thetaDeg = v; render(); },
  });

  const maxBtn = makeButton('Точка максимума', () => {
    thetaDeg = Math.round((Math.atan2(2, 1) * 180) / Math.PI);
    sAng.setValue(thetaDeg);
    render();
  });

  const minBtn = makeButton('Точка минимума', () => {
    thetaDeg = Math.round(((Math.atan2(-2, -1) + 2 * Math.PI) * 180) / Math.PI);
    sAng.setValue(thetaDeg);
    render();
  });

  shell.controls.append(sAng.wrap, maxBtn, minBtn);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 300);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const aspect = w / h;
    const yHalf = 3.6;
    const xHalf = yHalf * aspect;
    const bounds: Bounds = { xMin: -xHalf, xMax: xHalf, yMin: -yHalf, yMax: yHalf };
    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);

    const R = 2;
    const rad = (thetaDeg * Math.PI) / 180;
    const px = R * Math.cos(rad);
    const py = R * Math.sin(rad);
    const fVal = px + 2 * py;

    // Level lines x + 2y = c
    for (let c = -6; c <= 6; c += 1.5) {
      drawFn(ctx, w, bounds, toX, toY, (x) => (c - x) / 2, palette.grid, 1.2);
    }
    // Active level line passing through P
    drawFn(ctx, w, bounds, toX, toY, (x) => (fVal - x) / 2, palette.accent, 2.1, true);

    // Constraint circle g(x, y) = x^2 + y^2 - 4 = 0
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(toX(0), toY(0), Math.abs(toX(R) - toX(0)), 0, Math.PI * 2);
    ctx.stroke();

    // Gradients: grad f = (1, 2), grad g = (2x, 2y) (scaled for clarity)
    const dfx = 1;
    const dfy = 2;
    const dgx = px;
    const dgy = py;
    const cross = Math.abs(dfx * dgy - dfy * dgx) / (Math.hypot(dfx, dfy) * Math.hypot(dgx, dgy));
    const isCollinear = cross < 0.05;

    drawArrow(ctx, toX(px), toY(py), toX(px + dfx * 0.65), toY(py + dfy * 0.65), isCollinear ? palette.emerald : palette.accent, 2.6);
    drawArrow(ctx, toX(px), toY(py), toX(px + dgx * 0.55), toY(py + dgy * 0.55), palette.blue, 2.6);

    ctx.fillStyle = isCollinear ? palette.emerald : palette.rose;
    ctx.beginPath();
    ctx.arc(toX(px), toY(py), 5.5, 0, Math.PI * 2);
    ctx.fill();

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('f(P) = x + 2y =', fVal.toFixed(2)),
      makeMetric('sin ∠(∇f, ∇g) =', cross.toFixed(3)),
      makeMetric('Условие ∇f ∥ ∇g:', isCollinear ? '✓ Экстремум!' : 'Нет (можно сдвинуть вдоль круга)'),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ==========================================================================
   8. Векторные поля, криволинейный интеграл II рода и теорема Грина
   ========================================================================== */
export function renderVectorFieldLine(host: HTMLElement, config: VizConfig): VizCleanup {
  let field = String(config.field ?? 'rot');
  let radius = Number(config.radius ?? 1.6);

  const shell = createVizShell(host, {
    title: config.title ?? 'Векторное поле, циркуляция ∮ F·dr и формула Грина',
    subtitle:
      config.subtitle ??
      'Сравните потенциальное поле (циркуляция всегда 0) и вихревое поле (циркуляция пропорциональна площади контура πR²).',
    badge: 'Векторный анализ',
  });

  const pills = makePills({
    value: field,
    options: [
      { value: 'rot', label: 'Вихревое F = (−y, x)' },
      { value: 'pot', label: 'Потенциальное F = (x, y)' },
    ],
    onChange: (v) => { field = v; render(); },
  });

  const sR = makeSlider({ label: 'Радиус R =', min: 0.6, max: 2.4, step: 0.1, value: radius, format: (v) => v.toFixed(1), onChange: (v) => { radius = v; render(); } });
  shell.controls.append(pills.wrap, sR.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 290);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const aspect = w / h;
    const yHalf = 3.0;
    const xHalf = yHalf * aspect;
    const bounds: Bounds = { xMin: -xHalf, xMax: xHalf, yMin: -yHalf, yMax: yHalf };
    const { toX, toY } = drawGridAxes(ctx, w, h, bounds, palette);

    // Draw vector field arrows
    for (let gx = -Math.floor(xHalf); gx <= Math.floor(xHalf); gx += 0.65) {
      for (let gy = -2.6; gy <= 2.6; gy += 0.65) {
        const fx = field === 'rot' ? -gy : gx;
        const fy = field === 'rot' ? gx : gy;
        const len = Math.hypot(fx, fy);
        if (len < 0.05) continue;
        const s = Math.min(0.42, len * 0.16) / len;
        drawArrow(ctx, toX(gx), toY(gy), toX(gx + fx * s), toY(gy + fy * s), palette.muted, 1.3);
      }
    }

    // Closed contour circle of radius R
    ctx.fillStyle = field === 'rot' ? palette.accentSoft : palette.emeraldSoft;
    ctx.strokeStyle = field === 'rot' ? palette.accent : palette.emerald;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(toX(0), toY(0), Math.abs(toX(radius) - toX(0)), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const area = Math.PI * radius * radius;
    const rotZ = field === 'rot' ? 2 : 0;
    const circ = rotZ * area;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('∂Q/∂x − ∂P/∂y =', String(rotZ)),
      makeMetric('Площадь πR² =', area.toFixed(2)),
      makeMetric('Циркуляция ∮ F·dr =', circ.toFixed(2)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}
