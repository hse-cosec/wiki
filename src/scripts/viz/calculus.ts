import {
  createHiDPICanvas,
  createVizShell,
  getThemePalette,
  makeMetric,
  makePills,
  makeSelect,
  makeSlider,
  type VizCleanup,
  type VizConfig,
  type VizPalette,
} from './shared';

interface PlotBounds {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

function drawAxes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  b: PlotBounds,
  palette: VizPalette,
  xLabel = 'x',
  yLabel = 'y',
) {
  const toX = (x: number) => ((x - b.xMin) / (b.xMax - b.xMin)) * w;
  const toY = (y: number) => h - ((y - b.yMin) / (b.yMax - b.yMin)) * h;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  // Nice grid step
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

  // Axes
  ctx.strokeStyle = palette.axis;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (b.yMin <= 0 && b.yMax >= 0) {
    const y0 = toY(0);
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
  }
  if (b.xMin <= 0 && b.xMax >= 0) {
    const x0 = toX(0);
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
  }
  ctx.stroke();

  // Labels
  ctx.fillStyle = palette.muted;
  ctx.font = '500 11px JetBrains Mono, monospace';
  if (b.yMin <= 0 && b.yMax >= 0) {
    ctx.textAlign = 'right';
    ctx.fillText(xLabel, w - 8, Math.max(14, Math.min(h - 6, toY(0) - 6)));
  }
  if (b.xMin <= 0 && b.xMax >= 0) {
    ctx.textAlign = 'left';
    ctx.fillText(yLabel, Math.max(6, Math.min(w - 24, toX(0) + 6)), 14);
  }

  return { toX, toY };
}

function plotCurve(
  ctx: CanvasRenderingContext2D,
  w: number,
  b: PlotBounds,
  toX: (x: number) => number,
  toY: (y: number) => number,
  fn: (x: number) => number,
  color: string,
  lineWidth = 2.2,
  dashed = false,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([6, 4]);
  ctx.beginPath();
  const samples = Math.max(240, Math.round(w));
  let started = false;
  let prevY = 0;
  for (let i = 0; i <= samples; i += 1) {
    const x = b.xMin + ((b.xMax - b.xMin) * i) / samples;
    const y = fn(x);
    if (!Number.isFinite(y) || Math.abs(y) > (b.yMax - b.yMin) * 8) {
      started = false;
      continue;
    }
    const px = toX(x);
    const py = toY(y);
    if (!started || Math.abs(py - prevY) > 180) {
      ctx.moveTo(px, py);
      started = true;
    } else {
      ctx.lineTo(px, py);
    }
    prevY = py;
  }
  ctx.stroke();
  ctx.restore();
}

export function renderFunctionPlot(host: HTMLElement, config: VizConfig): VizCleanup {
  const mode = String(config.mode ?? 'taylor');

  if (mode === 'taylor') return renderTaylor(host, config);
  if (mode === 'fourier') return renderFourier(host, config);
  if (mode === 'derivative') return renderDerivative(host, config);
  if (mode === 'riemann') return renderRiemann(host, config);
  if (mode === 'limit-eps') return renderLimitEps(host, config);
  if (mode === 'conic') return renderConic(host, config);
  if (mode === 'entropy') return renderEntropy(host, config);
  if (mode === 'oscillation') return renderOscillation(host, config);
  if (mode === 'blackbody') return renderBlackbody(host, config);
  if (mode === 'supply-demand') return renderSupplyDemand(host, config);

  return renderTaylor(host, config);
}

/* ---------- 1. Taylor Polynomial ---------- */
function renderTaylor(host: HTMLElement, config: VizConfig): VizCleanup {
  let fnKey = String(config.fn ?? 'sin');
  let deg = Number(config.degree ?? 5);

  const shell = createVizShell(host, {
    title: config.title ?? 'Приближение многочленом Тейлора Tₙ(x)',
    subtitle:
      config.subtitle ??
      'Увеличивайте степень n и наблюдайте, как многочлен Тейлора всё точнее прилегает к исходной функции f(x) в окрестности x₀ = 0.',
    badge: 'Матанализ',
  });

  const sel = makeSelect({
    label: 'Функция:',
    value: fnKey,
    options: [
      { value: 'sin', label: 'sin(x)' },
      { value: 'cos', label: 'cos(x)' },
      { value: 'exp', label: 'eˣ' },
      { value: 'ln1x', label: 'ln(1 + x)' },
    ],
    onChange: (v) => { fnKey = v; render(); },
  });

  const sDeg = makeSlider({
    label: 'Степень n =',
    min: 1,
    max: 13,
    value: deg,
    onChange: (v) => { deg = v; render(); },
  });

  shell.controls.append(sel.wrap, sDeg.wrap);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 300);

  function taylorEval(x: number): number {
    let sum = 0;
    let fact = 1;
    for (let k = 0; k <= deg; k += 1) {
      if (k > 0) fact *= k;
      if (fnKey === 'sin') {
        if (k % 2 === 1) sum += (((k - 1) / 2) % 2 === 0 ? 1 : -1) * (Math.pow(x, k) / fact);
      } else if (fnKey === 'cos') {
        if (k % 2 === 0) sum += ((k / 2) % 2 === 0 ? 1 : -1) * (Math.pow(x, k) / fact);
      } else if (fnKey === 'exp') {
        sum += Math.pow(x, k) / fact;
      } else if (fnKey === 'ln1x') {
        if (k >= 1) sum += (k % 2 === 1 ? 1 : -1) * (Math.pow(x, k) / k);
      }
    }
    return sum;
  }

  function exactFn(x: number): number {
    if (fnKey === 'sin') return Math.sin(x);
    if (fnKey === 'cos') return Math.cos(x);
    if (fnKey === 'exp') return Math.exp(x);
    return x > -1 ? Math.log(1 + x) : NaN;
  }

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds =
      fnKey === 'ln1x'
        ? { xMin: -1.5, xMax: 2.5, yMin: -2.5, yMax: 2.5 }
        : { xMin: -6.5, xMax: 6.5, yMin: -3.2, yMax: 3.2 };

    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette);

    // Radius of convergence for ln(1+x)
    if (fnKey === 'ln1x') {
      ctx.fillStyle = palette.accentSoft;
      ctx.fillRect(toX(-1), 0, toX(1) - toX(-1), h);
    }

    plotCurve(ctx, w, bounds, toX, toY, exactFn, palette.blue, 2.2, true);
    plotCurve(ctx, w, bounds, toX, toY, taylorEval, palette.accent, 2.6);

    const errAt1 = Math.abs(exactFn(1) - taylorEval(1));
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Пунктир:', 'f(x)'),
      makeMetric('Сплошная:', `T_${deg}(x)`),
      makeMetric('|f(1) − Tₙ(1)| =', errAt1.toExponential(2)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 2. Fourier Series ---------- */
function renderFourier(host: HTMLElement, config: VizConfig): VizCleanup {
  let wave = String(config.wave ?? 'square');
  let harmonics = Number(config.harmonics ?? 5);

  const shell = createVizShell(host, {
    title: config.title ?? 'Ряд Фурье: сумма N гармоник и явление Гиббса',
    subtitle:
      config.subtitle ??
      'Добавляйте гармоники и наблюдайте сходимость частичных сумм Sₙ(x) к периодическому сигналу и выбросы у точек разрыва.',
    badge: 'Ряды Фурье',
  });

  const pills = makePills({
    value: wave,
    options: [
      { value: 'square', label: 'Меандр (прямоуг.)' },
      { value: 'sawtooth', label: 'Пила' },
      { value: 'triangle', label: 'Треугольник' },
    ],
    onChange: (v) => { wave = v; render(); },
  });

  const sN = makeSlider({
    label: 'Гармоник N =',
    min: 1,
    max: 35,
    value: harmonics,
    onChange: (v) => { harmonics = v; render(); },
  });

  shell.controls.append(pills.wrap, sN.wrap);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 290);

  function targetWave(x: number): number {
    const t = ((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    if (wave === 'square') return t >= 0 ? 1 : -1;
    if (wave === 'sawtooth') return t / Math.PI;
    return 1 - (2 * Math.abs(t)) / Math.PI;
  }

  function fourierSum(x: number): number {
    let s = 0;
    for (let k = 1; k <= harmonics; k += 1) {
      if (wave === 'square') {
        const n = 2 * k - 1;
        s += (4 / (Math.PI * n)) * Math.sin(n * x);
      } else if (wave === 'sawtooth') {
        s += ((2 * (k % 2 === 1 ? 1 : -1)) / (Math.PI * k)) * Math.sin(k * x);
      } else {
        const n = 2 * k - 1;
        s += (8 / (Math.PI * Math.PI * n * n)) * Math.cos(n * x);
      }
    }
    return s;
  }

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds = { xMin: -Math.PI * 2, xMax: Math.PI * 2, yMin: -1.65, yMax: 1.65 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette);

    plotCurve(ctx, w, bounds, toX, toY, targetWave, palette.muted, 1.6, true);
    plotCurve(ctx, w, bounds, toX, toY, fourierSum, palette.accent, 2.4);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Гармоник:', String(harmonics)),
      makeMetric('Явление Гиббса:', wave === 'triangle' ? 'Нет (функция непрерывна)' : '~9% выброс у скачка'),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 3. Derivative: Secant -> Tangent ---------- */
function renderDerivative(host: HTMLElement, config: VizConfig): VizCleanup {
  let x0 = Number(config.x0 ?? 1);
  let dx = Number(config.dx ?? 1.4);

  const shell = createVizShell(host, {
    title: config.title ?? 'Геометрический смысл производной: секущая → касательная',
    subtitle:
      config.subtitle ??
      'Уменьшайте приращение Δx → 0 и наблюдайте, как секущая поворачивается в касательную с наклоном f′(x₀).',
    badge: 'Производная',
  });

  const sX0 = makeSlider({ label: 'x₀ =', min: -2, max: 2, step: 0.1, value: x0, format: (v) => v.toFixed(1), onChange: (v) => { x0 = v; render(); } });
  const sDx = makeSlider({ label: 'Δx =', min: 0.05, max: 2.2, step: 0.05, value: dx, format: (v) => v.toFixed(2), onChange: (v) => { dx = v; render(); } });
  shell.controls.append(sX0.wrap, sDx.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 290);

  const f = (x: number) => 0.35 * x * x * x - 0.9 * x + 0.5;
  const df = (x: number) => 1.05 * x * x - 0.9;

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds = { xMin: -3.2, xMax: 3.5, yMin: -2.5, yMax: 3.2 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette);

    const y0 = f(x0);
    const x1 = x0 + dx;
    const y1 = f(x1);
    const secSlope = (y1 - y0) / dx;
    const tanSlope = df(x0);

    // Function
    plotCurve(ctx, w, bounds, toX, toY, f, palette.accent, 2.5);
    // Tangent line
    plotCurve(ctx, w, bounds, toX, toY, (x) => y0 + tanSlope * (x - x0), palette.emerald, 2, true);
    // Secant line
    plotCurve(ctx, w, bounds, toX, toY, (x) => y0 + secSlope * (x - x0), palette.blue, 2);

    // Triangle Δx, Δy
    ctx.strokeStyle = palette.amber;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(toX(x0), toY(y0));
    ctx.lineTo(toX(x1), toY(y0));
    ctx.lineTo(toX(x1), toY(y1));
    ctx.stroke();
    ctx.setLineDash([]);

    // Points
    for (const [px, py, col] of [
      [x0, y0, palette.emerald],
      [x1, y1, palette.blue],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(toX(px), toY(py), 5.5, 0, Math.PI * 2);
      ctx.fill();
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Δy / Δx (секущая):', secSlope.toFixed(3)),
      makeMetric('f′(x₀) (касательная):', tanSlope.toFixed(3)),
      makeMetric('Погрешность:', Math.abs(secSlope - tanSlope).toFixed(3)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 4. Riemann / Darboux Sums ---------- */
function renderRiemann(host: HTMLElement, config: VizConfig): VizCleanup {
  let n = Number(config.n ?? 8);
  let method = String(config.method ?? 'left');

  const shell = createVizShell(host, {
    title: config.title ?? 'Интегральные суммы Римана и Дарбу',
    subtitle:
      config.subtitle ??
      'Увеличивайте число разбиений n и сравнивайте нижнюю (левую), верхнюю (правую) и среднюю интегральные суммы для ∫₀³ (0.3x² + 0.5) dx.',
    badge: 'Интеграл Римана',
  });

  const pills = makePills({
    value: method,
    options: [
      { value: 'left', label: 'Левые (нижняя)' },
      { value: 'mid', label: 'Средние' },
      { value: 'right', label: 'Правые (верхняя)' },
    ],
    onChange: (v) => { method = v; render(); },
  });

  const sN = makeSlider({ label: 'Разбиений n =', min: 2, max: 40, value: n, onChange: (v) => { n = v; render(); } });
  shell.controls.append(pills.wrap, sN.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 280);
  const f = (x: number) => 0.3 * x * x + 0.5;
  const a = 0;
  const bLim = 3;
  const exact = 0.1 * Math.pow(bLim, 3) + 0.5 * bLim; // 2.7 + 1.5 = 4.2

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds = { xMin: -0.4, xMax: 3.4, yMin: -0.4, yMax: 3.8 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette);

    const dx = (bLim - a) / n;
    let sum = 0;
    for (let i = 0; i < n; i += 1) {
      const xL = a + i * dx;
      const xSample = method === 'left' ? xL : method === 'right' ? xL + dx : xL + dx / 2;
      const yVal = f(xSample);
      sum += yVal * dx;

      const px = toX(xL);
      const pw = toX(xL + dx) - px;
      const py = toY(yVal);
      const ph = toY(0) - py;

      ctx.fillStyle = palette.accentSoft;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.2;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
    }

    plotCurve(ctx, w, bounds, toX, toY, f, palette.blue, 2.6);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Сумма Sₙ =', sum.toFixed(4)),
      makeMetric('Точный интеграл =', exact.toFixed(4)),
      makeMetric('|Sₙ − I| =', Math.abs(sum - exact).toFixed(4)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 5. Sequence Limit ε-neighborhood ---------- */
function renderLimitEps(host: HTMLElement, config: VizConfig): VizCleanup {
  let eps = Number(config.eps ?? 0.25);

  const shell = createVizShell(host, {
    title: config.title ?? 'Предел последовательности: ε-окрестность и номер N(ε)',
    subtitle:
      config.subtitle ??
      'Последовательность aₙ = 1 + (−1)ⁿ / n → 1. Сжимайте коридор ε и наблюдайте, как сдвигается порог N(ε), после которого все точки внутри полосы.',
    badge: 'Предел',
  });

  const sEps = makeSlider({
    label: 'ε =',
    min: 0.05,
    max: 0.6,
    step: 0.01,
    value: eps,
    format: (v) => v.toFixed(2),
    onChange: (v) => { eps = v; render(); },
  });
  shell.controls.append(sEps.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const maxN = 32;
    const bounds: PlotBounds = { xMin: 0, xMax: maxN + 1, yMin: -0.2, yMax: 2.1 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette, 'n', 'aₙ');

    const L = 1;
    const N = Math.floor(1 / eps) + 1;

    // ε-band
    ctx.fillStyle = palette.accentSoft;
    ctx.fillRect(0, toY(L + eps), w, toY(L - eps) - toY(L + eps));

    // Limit line
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(0, toY(L));
    ctx.lineTo(w, toY(L));
    ctx.stroke();
    ctx.setLineDash([]);

    // Threshold vertical line N(ε)
    if (N <= maxN) {
      ctx.strokeStyle = palette.emerald;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(toX(N), 0);
      ctx.lineTo(toX(N), h);
      ctx.stroke();
    }

    // Points a_n
    for (let n = 1; n <= maxN; n += 1) {
      const an = 1 + (n % 2 === 0 ? 1 : -1) / n;
      const inside = Math.abs(an - L) < eps;
      ctx.fillStyle = inside ? palette.emerald : palette.rose;
      ctx.beginPath();
      ctx.arc(toX(n), toY(an), 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Предел L =', '1'),
      makeMetric('Коридор:', `(1 − ${eps.toFixed(2)}, 1 + ${eps.toFixed(2)})`),
      makeMetric('N(ε) = ⌊1/ε⌋ + 1 =', String(N)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 6. Canonical 2nd-order curves (Conics) ---------- */
function renderConic(host: HTMLElement, config: VizConfig): VizCleanup {
  let kind = String(config.kind ?? 'ellipse');
  let a = Number(config.a ?? 3.2);
  let b = Number(config.b ?? 2.0);

  const shell = createVizShell(host, {
    title: config.title ?? 'Канонические кривые второго порядка: фокусы и эксцентриситет',
    subtitle:
      config.subtitle ??
      'Меняйте полуоси a, b (или параметр p параболы) и наблюдайте перемещение фокусов F₁, F₂, асимптот и эксцентриситета e.',
    badge: 'Аналгеометрия',
  });

  const pills = makePills({
    value: kind,
    options: [
      { value: 'ellipse', label: 'Эллипс' },
      { value: 'hyperbola', label: 'Гипербола' },
      { value: 'parabola', label: 'Парабола' },
    ],
    onChange: (v) => {
      kind = v;
      sB.wrap.style.display = kind === 'parabola' ? 'none' : '';
      render();
    },
  });

  const sA = makeSlider({ label: 'a / p =', min: 0.6, max: 4.5, step: 0.1, value: a, format: (v) => v.toFixed(1), onChange: (v) => { a = v; render(); } });
  const sB = makeSlider({ label: 'b =', min: 0.6, max: 4.0, step: 0.1, value: b, format: (v) => v.toFixed(1), onChange: (v) => { b = v; render(); } });
  shell.controls.append(pills.wrap, sA.wrap, sB.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 300);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const aspect = w / h;
    const yHalf = 4.6;
    const xHalf = yHalf * aspect;
    const bounds: PlotBounds = { xMin: -xHalf, xMax: xHalf, yMin: -yHalf, yMax: yHalf };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette);

    let ecc = 0;
    let focusStr = '';

    if (kind === 'ellipse') {
      const rx = Math.abs(toX(a) - toX(0));
      const ry = Math.abs(toY(0) - toY(b));
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(toX(0), toY(0), rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      const c = Math.sqrt(Math.abs(a * a - b * b));
      ecc = c / Math.max(a, b);
      const foci: Array<[number, number]> = a >= b ? [[-c, 0], [c, 0]] : [[0, -c], [0, c]];
      focusStr = a >= b ? `(±${c.toFixed(2)}, 0)` : `(0, ±${c.toFixed(2)})`;
      for (const [fx, fy] of foci) {
        ctx.fillStyle = palette.rose;
        ctx.beginPath();
        ctx.arc(toX(fx), toY(fy), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'hyperbola') {
      // Asymptotes y = ±(b/a)x
      plotCurve(ctx, w, bounds, toX, toY, (x) => (b / a) * x, palette.muted, 1.4, true);
      plotCurve(ctx, w, bounds, toX, toY, (x) => -(b / a) * x, palette.muted, 1.4, true);
      // Branches
      plotCurve(ctx, w, bounds, toX, toY, (x) => (Math.abs(x) >= a ? b * Math.sqrt((x * x) / (a * a) - 1) : NaN), palette.accent, 2.5);
      plotCurve(ctx, w, bounds, toX, toY, (x) => (Math.abs(x) >= a ? -b * Math.sqrt((x * x) / (a * a) - 1) : NaN), palette.accent, 2.5);

      const c = Math.sqrt(a * a + b * b);
      ecc = c / a;
      focusStr = `(±${c.toFixed(2)}, 0)`;
      for (const fx of [-c, c]) {
        ctx.fillStyle = palette.rose;
        ctx.beginPath();
        ctx.arc(toX(fx), toY(0), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Parabola y^2 = 2px
      const p = a;
      plotCurve(ctx, w, bounds, toX, toY, (x) => (x >= 0 ? Math.sqrt(2 * p * x) : NaN), palette.accent, 2.5);
      plotCurve(ctx, w, bounds, toX, toY, (x) => (x >= 0 ? -Math.sqrt(2 * p * x) : NaN), palette.accent, 2.5);
      // Directrix x = -p/2
      ctx.strokeStyle = palette.blue;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(toX(-p / 2), 0);
      ctx.lineTo(toX(-p / 2), h);
      ctx.stroke();
      ctx.setLineDash([]);
      // Focus (p/2, 0)
      ctx.fillStyle = palette.rose;
      ctx.beginPath();
      ctx.arc(toX(p / 2), toY(0), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ecc = 1;
      focusStr = `(${(p / 2).toFixed(2)}, 0)`;
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Эксцентриситет e =', ecc.toFixed(3)),
      makeMetric('Фокус(ы):', focusStr),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 7. Binary Entropy & BSC Capacity ---------- */
function renderEntropy(host: HTMLElement, config: VizConfig): VizCleanup {
  let p = Number(config.p ?? 0.25);

  const shell = createVizShell(host, {
    title: config.title ?? 'Двоичная энтропия H(p) и пропускная способность ДСК C = 1 − H(p)',
    subtitle:
      config.subtitle ??
      'Максимум неопределённости (1 бит) достигается при p = 0.5, где пропускная способность двоичного симметричного канала падает до 0.',
    badge: 'Теория информации',
  });

  const sP = makeSlider({
    label: 'Вероятность p =',
    min: 0.01,
    max: 0.99,
    step: 0.01,
    value: p,
    format: (v) => v.toFixed(2),
    onChange: (v) => { p = v; render(); },
  });
  shell.controls.append(sP.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);
  const H = (x: number) => (x <= 0 || x >= 1 ? 0 : -x * Math.log2(x) - (1 - x) * Math.log2(1 - x));

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds = { xMin: -0.05, xMax: 1.05, yMin: -0.08, yMax: 1.15 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette, 'p', 'бит');

    plotCurve(ctx, w, bounds, toX, toY, H, palette.accent, 2.6);
    plotCurve(ctx, w, bounds, toX, toY, (x) => 1 - H(x), palette.emerald, 2.2, true);

    const hp = H(p);
    const cp = 1 - hp;

    ctx.strokeStyle = palette.muted;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(toX(p), toY(0));
    ctx.lineTo(toX(p), toY(1));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(toX(p), toY(hp), 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = palette.emerald;
    ctx.beginPath();
    ctx.arc(toX(p), toY(cp), 5.5, 0, Math.PI * 2);
    ctx.fill();

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('H(p) =', `${hp.toFixed(4)} бит`),
      makeMetric('C = 1 − H(p) =', `${cp.toFixed(4)} бит/симв`),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 8. Damped Harmonic Oscillator ---------- */
function renderOscillation(host: HTMLElement, config: VizConfig): VizCleanup {
  let gamma = Number(config.gamma ?? 0.25);
  let omega0 = Number(config.omega0 ?? 2.2);

  const shell = createVizShell(host, {
    title: config.title ?? 'Затухающие гармонические колебания x″ + 2γx′ + ω₀²x = 0',
    subtitle:
      config.subtitle ??
      'Сравните режимы: слабые колебания (γ < ω₀), критическое затухание (γ = ω₀) и апериодический режим (γ > ω₀).',
    badge: 'Физика',
  });

  const sG = makeSlider({ label: 'γ =', min: 0, max: 3.5, step: 0.05, value: gamma, format: (v) => v.toFixed(2), onChange: (v) => { gamma = v; render(); } });
  const sW = makeSlider({ label: 'ω₀ =', min: 0.8, max: 4.0, step: 0.1, value: omega0, format: (v) => v.toFixed(1), onChange: (v) => { omega0 = v; render(); } });
  shell.controls.append(sG.wrap, sW.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds = { xMin: 0, xMax: 12, yMin: -1.35, yMax: 1.35 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette, 't', 'x(t)');

    const disc = omega0 * omega0 - gamma * gamma;
    let regime = '';
    let xFn: (t: number) => number;

    if (disc > 0.001) {
      const wd = Math.sqrt(disc);
      regime = 'Колебательный (γ < ω₀)';
      xFn = (t) => Math.exp(-gamma * t) * (Math.cos(wd * t) + (gamma / wd) * Math.sin(wd * t));
      plotCurve(ctx, w, bounds, toX, toY, (t) => Math.exp(-gamma * t), palette.muted, 1.3, true);
      plotCurve(ctx, w, bounds, toX, toY, (t) => -Math.exp(-gamma * t), palette.muted, 1.3, true);
    } else if (Math.abs(disc) <= 0.001) {
      regime = 'Критическое затухание (γ ≈ ω₀)';
      xFn = (t) => Math.exp(-gamma * t) * (1 + gamma * t);
    } else {
      const k = Math.sqrt(-disc);
      regime = 'Апериодический (γ > ω₀)';
      const r1 = -gamma + k;
      const r2 = -gamma - k;
      const c1 = -r2 / (r1 - r2);
      const c2 = r1 / (r1 - r2);
      xFn = (t) => c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
    }

    plotCurve(ctx, w, bounds, toX, toY, xFn, palette.accent, 2.5);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Режим:', regime),
      makeMetric('Добротность Q:', gamma > 0.01 ? (omega0 / (2 * gamma)).toFixed(2) : '∞'),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 9. Planck Blackbody Radiation ---------- */
function renderBlackbody(host: HTMLElement, config: VizConfig): VizCleanup {
  let temp = Number(config.temp ?? 5500);

  const shell = createVizShell(host, {
    title: config.title ?? 'Закон Планка и смещение Вина для излучения абсолютно чёрного тела',
    subtitle:
      config.subtitle ??
      'С ростом температуры T максимум спектра λ_max = b / T смещается в коротковолновую (синюю) область, а мощность растёт как T⁴.',
    badge: 'Квантовая физика',
  });

  const sT = makeSlider({ label: 'T (K) =', min: 3000, max: 7500, step: 100, value: temp, onChange: (v) => { temp = v; render(); } });
  shell.controls.append(sT.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);

  function planck(lambdaNm: number, T: number): number {
    const l = lambdaNm * 1e-9;
    const h = 6.626e-34;
    const c = 3e8;
    const k = 1.381e-23;
    const denom = Math.exp((h * c) / (l * k * T)) - 1;
    return (2 * h * c * c) / (Math.pow(l, 5) * denom);
  }

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lambdaPeak = 2.898e6 / temp;
    const peakVal = planck(lambdaPeak, temp);
    const refPeak = planck(2.898e6 / 6500, 6500);
    const bounds: PlotBounds = { xMin: 100, xMax: 2200, yMin: 0, yMax: Math.max(peakVal * 1.15, refPeak * 0.6) };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette, 'λ (нм)', 'B(λ, T)');

    // Visible spectrum band 380..750 nm
    const grad = ctx.createLinearGradient(toX(380), 0, toX(750), 0);
    grad.addColorStop(0, 'rgba(139,92,246,0.18)');
    grad.addColorStop(0.25, 'rgba(59,130,246,0.18)');
    grad.addColorStop(0.5, 'rgba(34,197,94,0.18)');
    grad.addColorStop(0.75, 'rgba(234,179,8,0.18)');
    grad.addColorStop(1, 'rgba(239,68,68,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(toX(380), 0, toX(750) - toX(380), h);

    plotCurve(ctx, w, bounds, toX, toY, (l) => planck(l, temp), palette.accent, 2.6);

    // Wien peak marker
    ctx.fillStyle = palette.amber;
    ctx.beginPath();
    ctx.arc(toX(lambdaPeak), toY(peakVal), 5.5, 0, Math.PI * 2);
    ctx.fill();

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('λ_max (Вин) =', `${Math.round(lambdaPeak)} нм`),
      makeMetric('Относ. мощность (T/5500)⁴ =', Math.pow(temp / 5500, 4).toFixed(2)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

/* ---------- 10. Economics: Supply & Demand + Tax DWL ---------- */
function renderSupplyDemand(host: HTMLElement, config: VizConfig): VizCleanup {
  let shiftD = Number(config.shiftD ?? 0);
  let tax = Number(config.tax ?? 0);

  const shell = createVizShell(host, {
    title: config.title ?? 'Рыночное равновесие, излишки и безвозвратные потери (DWL)',
    subtitle:
      config.subtitle ??
      'Сдвигайте спрос или вводите потоварный налог t, чтобы увидеть изменение равновесной цены P*, объёма Q* и потерь благосостояния.',
    badge: 'Экономика',
  });

  const sD = makeSlider({ label: 'Сдвиг спроса:', min: -20, max: 20, step: 2, value: shiftD, onChange: (v) => { shiftD = v; render(); } });
  const sT = makeSlider({ label: 'Налог t =', min: 0, max: 30, step: 2, value: tax, onChange: (v) => { tax = v; render(); } });
  shell.controls.append(sD.wrap, sT.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 280);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bounds: PlotBounds = { xMin: 0, xMax: 100, yMin: 0, yMax: 110 };
    const { toX, toY } = drawAxes(ctx, w, h, bounds, palette, 'Q', 'P');

    const demand = (q: number) => 90 + shiftD - 0.9 * q;
    const supply = (q: number) => 10 + 0.7 * q;
    const supplyTax = (q: number) => supply(q) + tax;

    const qEq = (80 + shiftD) / 1.6;
    const pEq = supply(qEq);
    const qTax = Math.max(0, (80 + shiftD - tax) / 1.6);
    const pBuyer = demand(qTax);
    const pSeller = supply(qTax);

    // DWL triangle
    if (tax > 0 && qTax < qEq) {
      ctx.fillStyle = palette.roseSoft;
      ctx.beginPath();
      ctx.moveTo(toX(qTax), toY(pBuyer));
      ctx.lineTo(toX(qTax), toY(pSeller));
      ctx.lineTo(toX(qEq), toY(pEq));
      ctx.closePath();
      ctx.fill();
    }

    plotCurve(ctx, w, bounds, toX, toY, demand, palette.blue, 2.5);
    plotCurve(ctx, w, bounds, toX, toY, supply, palette.emerald, 2.5);
    if (tax > 0) {
      plotCurve(ctx, w, bounds, toX, toY, supplyTax, palette.amber, 2.2, true);
    }

    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(toX(qEq), toY(pEq), 5, 0, Math.PI * 2);
    ctx.fill();

    const dwl = 0.5 * tax * Math.max(0, qEq - qTax);
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Равновесие:', `Q* = ${qEq.toFixed(1)}, P* = ${pEq.toFixed(1)}`),
      makeMetric('С налогом:', `Q = ${qTax.toFixed(1)}, P_покуп = ${pBuyer.toFixed(1)}`),
      makeMetric('DWL =', dwl.toFixed(1)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}
