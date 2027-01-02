import {
  createHiDPICanvas,
  createVizShell,
  getThemePalette,
  makeButton,
  makeMetric,
  makePills,
  makeSelect,
  makeSlider,
  mod,
  modPow,
  type VizCleanup,
  type VizConfig,
} from './shared';

/* ==========================================================================
   1. Эллиптические кривые над ℝ и над 𝔽_p (сложение точек и циклическая группа)
   ========================================================================== */
export function renderEllipticCurve(host: HTMLElement, config: VizConfig): VizCleanup {
  let mode = String(config.mode ?? 'finite');
  let p = Number(config.p ?? 17);
  let a = Number(config.a ?? (mode === 'finite' ? 2 : -1));
  let b = Number(config.b ?? (mode === 'finite' ? 2 : 1));
  let selectedIdx = 0;

  const shell = createVizShell(host, {
    title: config.title ?? 'Эллиптическая кривая y² = x³ + ax + b (над ℝ и над 𝔽p)',
    subtitle:
      config.subtitle ??
      'В режиме 𝔽p кликайте на точки кривой, чтобы увидеть кратные P, 2P, 3P, … и порядок подгруппы ⟨P⟩; в режиме ℝ — геометрическое сложение P + Q.',
    badge: 'Криптография',
  });

  const modePills = makePills({
    value: mode,
    options: [
      { value: 'finite', label: 'Над полем 𝔽p' },
      { value: 'real', label: 'Над ℝ (геометрия P+Q)' },
    ],
    onChange: (v) => {
      mode = v;
      if (mode === 'finite') { a = 2; b = 2; } else { a = -1; b = 1; }
      sA.setValue(a);
      sB.setValue(b);
      pSel.wrap.style.display = mode === 'finite' ? '' : 'none';
      selectedIdx = 0;
      render();
    },
  });

  const pSel = makeSelect({
    label: 'p =',
    value: String(p),
    options: [11, 13, 17, 19, 23].map((pr) => ({ value: String(pr), label: String(pr) })),
    onChange: (v) => { p = Number(v); selectedIdx = 0; render(); },
  });

  const sA = makeSlider({ label: 'a =', min: -3, max: 5, step: 1, value: a, onChange: (v) => { a = v; selectedIdx = 0; render(); } });
  const sB = makeSlider({ label: 'b =', min: -3, max: 5, step: 1, value: b, onChange: (v) => { b = v; selectedIdx = 0; render(); } });

  pSel.wrap.style.display = mode === 'finite' ? '' : 'none';
  shell.controls.append(modePills.wrap, pSel.wrap, sA.wrap, sB.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 310);

  let finitePoints: Array<[number, number]> = [];

  function ecAddMod(
    P: [number, number] | null,
    Q: [number, number] | null,
    aCoef: number,
    prime: number,
  ): [number, number] | null {
    if (!P) return Q;
    if (!Q) return P;
    const [x1, y1] = P;
    const [x2, y2] = Q;
    if (x1 === x2 && mod(y1 + y2, prime) === 0) return null;
    let num: number;
    let den: number;
    if (x1 === x2 && y1 === y2) {
      num = mod(3 * x1 * x1 + aCoef, prime);
      den = mod(2 * y1, prime);
    } else {
      num = mod(y2 - y1, prime);
      den = mod(x2 - x1, prime);
    }
    if (den === 0) return null;
    const invDen = modPow(den, prime - 2, prime);
    const lam = mod(num * invDen, prime);
    const x3 = mod(lam * lam - x1 - x2, prime);
    const y3 = mod(lam * (x1 - x3) - y1, prime);
    return [x3, y3];
  }

  canvas.addEventListener('click', (ev) => {
    if (mode !== 'finite' || finitePoints.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const mx = ev.clientX - rect.left;
    const my = ev.clientY - rect.top;
    const { w, h } = getSize();
    const pad = 28;
    const toX = (x: number) => pad + (x / (p - 1)) * (w - 2 * pad);
    const toY = (y: number) => h - pad - (y / (p - 1)) * (h - 2 * pad);

    let best = selectedIdx;
    let bestD = Infinity;
    finitePoints.forEach(([x, y], idx) => {
      const dist = Math.hypot(toX(x) - mx, toY(y) - my);
      if (dist < bestD) {
        bestD = dist;
        best = idx;
      }
    });
    if (bestD < 26) {
      selectedIdx = best;
      render();
    }
  });

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    if (mode === 'finite') {
      const disc = mod(4 * a * a * a + 27 * b * b, p);
      finitePoints = [];
      for (let x = 0; x < p; x += 1) {
        const rhs = mod(x * x * x + a * x + b, p);
        for (let y = 0; y < p; y += 1) {
          if (mod(y * y, p) === rhs) finitePoints.push([x, y]);
        }
      }
      if (selectedIdx >= finitePoints.length) selectedIdx = 0;

      const pad = 28;
      const toX = (x: number) => pad + (x / (p - 1)) * (w - 2 * pad);
      const toY = (y: number) => h - pad - (y / (p - 1)) * (h - 2 * pad);

      // Grid
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i < p; i += 1) {
        const px = toX(i);
        const py = toY(i);
        ctx.beginPath();
        ctx.moveTo(px, pad);
        ctx.lineTo(px, h - pad);
        ctx.moveTo(pad, py);
        ctx.lineTo(w - pad, py);
        ctx.stroke();
      }

      // Compute subgroup <P>
      const orbit: Array<[number, number]> = [];
      if (finitePoints.length > 0 && disc !== 0) {
        const P = finitePoints[selectedIdx];
        let cur: [number, number] | null = P;
        for (let k = 0; k < p + 12 && cur; k += 1) {
          orbit.push(cur);
          cur = ecAddMod(cur, P, a, p);
        }
      }

      // Orbit polyline
      if (orbit.length > 1) {
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        orbit.forEach(([x, y], idx) => {
          if (idx === 0) ctx.moveTo(toX(x), toY(y));
          else ctx.lineTo(toX(x), toY(y));
        });
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      const orbitSet = new Set(orbit.map(([x, y]) => `${x},${y}`));
      const selPt = finitePoints[selectedIdx];

      for (const [x, y] of finitePoints) {
        const isSel = selPt && x === selPt[0] && y === selPt[1];
        const inOrb = orbitSet.has(`${x},${y}`);
        ctx.fillStyle = isSel ? palette.rose : inOrb ? palette.accent : palette.blue;
        ctx.beginPath();
        ctx.arc(toX(x), toY(y), isSel ? 6.5 : 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      shell.footer.innerHTML = '';
      const metrics = document.createElement('div');
      metrics.className = 'wiki-viz-metrics';
      metrics.append(
        makeMetric('|E(𝔽p)| =', `${finitePoints.length + 1} (с ∞)`),
        makeMetric('Точка P:', selPt ? `(${selPt[0]}, ${selPt[1]})` : '—'),
        makeMetric('ord(P) =', String(orbit.length + 1)),
        makeMetric('Δ mod p =', disc === 0 ? '0 (сингулярна!)' : String(disc)),
      );
      shell.footer.append(metrics);
    } else {
      // Real elliptic curve y^2 = x^3 + ax + b
      const xMin = -3.2;
      const xMax = 3.8;
      const yMin = -3.5;
      const yMax = 3.5;
      const toX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
      const toY = (y: number) => h - ((y - yMin) / (yMax - yMin)) * h;

      ctx.strokeStyle = palette.axis;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, toY(0));
      ctx.lineTo(w, toY(0));
      ctx.moveTo(toX(0), 0);
      ctx.lineTo(toX(0), h);
      ctx.stroke();

      // Plot upper and lower branches
      for (const sign of [1, -1]) {
        ctx.strokeStyle = palette.accent;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= 500; i += 1) {
          const x = xMin + ((xMax - xMin) * i) / 500;
          const rhs = x * x * x + a * x + b;
          if (rhs < 0) { started = false; continue; }
          const y = sign * Math.sqrt(rhs);
          if (!started) { ctx.moveTo(toX(x), toY(y)); started = true; }
          else ctx.lineTo(toX(x), toY(y));
        }
        ctx.stroke();
      }

      // Chord P + Q -> R -> -R (if two sample points exist)
      const findY = (x: number) => {
        const rhs = x * x * x + a * x + b;
        return rhs >= 0 ? Math.sqrt(rhs) : null;
      };
      const xP = -0.8;
      const xQ = 0.7;
      const yP = findY(xP);
      const yQ = findY(xQ);
      let sumLabel = 'Выберите a, b без сингулярности';
      if (yP !== null && yQ !== null) {
        const m = (yQ - yP) / (xQ - xP);
        const xR = m * m - xP - xQ;
        const yR = yP + m * (xR - xP);
        const ySum = -yR;

        // Secant line
        ctx.strokeStyle = palette.blue;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(toX(xMin), toY(yP + m * (xMin - xP)));
        ctx.lineTo(toX(xMax), toY(yP + m * (xMax - xP)));
        ctx.stroke();

        // Reflection vertical line R -> P+Q
        ctx.strokeStyle = palette.emerald;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(toX(xR), toY(yR));
        ctx.lineTo(toX(xR), toY(ySum));
        ctx.stroke();
        ctx.setLineDash([]);

        const pts: Array<[number, number, string, string]> = [
          [xP, yP, 'P', palette.blue],
          [xQ, yQ, 'Q', palette.blue],
          [xR, yR, 'R', palette.amber],
          [xR, ySum, 'P+Q', palette.emerald],
        ];
        for (const [px, py, lbl, col] of pts) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(toX(px), toY(py), 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '700 11px JetBrains Mono, monospace';
          ctx.fillText(lbl, toX(px) + 7, toY(py) - 6);
        }
        sumLabel = `P + Q ≈ (${xR.toFixed(2)}, ${ySum.toFixed(2)})`;
      }

      const disc = 4 * a * a * a + 27 * b * b;
      shell.footer.innerHTML = '';
      const metrics = document.createElement('div');
      metrics.className = 'wiki-viz-metrics';
      metrics.append(
        makeMetric('Δ = 4a³ + 27b² =', String(disc)),
        makeMetric('Сложение:', sumLabel),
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
   2. Теория вероятностей и матстатистика: распределения, ЦПТ, гипотезы
   ========================================================================== */
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax);
  return sign * y;
}

function normalPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function normalCdf(x: number, mu: number, sigma: number): number {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

function comb(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let res = 1;
  for (let i = 1; i <= Math.min(k, n - k); i += 1) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

export function renderProbDist(host: HTMLElement, config: VizConfig): VizCleanup {
  const mode = String(config.mode ?? 'normal');

  if (mode === 'hypothesis') return renderHypothesis(host, config);
  if (mode === 'discrete') return renderDiscreteDist(host, config);

  let mu = Number(config.mu ?? 0);
  let sigma = Number(config.sigma ?? 1);
  let zBand = Number(config.z ?? 1.96);

  const shell = createVizShell(host, {
    title: config.title ?? 'Нормальное распределение N(μ, σ²) и правило трёх сигм',
    subtitle:
      config.subtitle ??
      'Меняйте математическое ожидание μ, стандартное отклонение σ и ширину доверительного интервала ±kσ.',
    badge: 'Теория вероятностей',
  });

  const sMu = makeSlider({ label: 'μ =', min: -2.5, max: 2.5, step: 0.1, value: mu, format: (v) => v.toFixed(1), onChange: (v) => { mu = v; render(); } });
  const sSig = makeSlider({ label: 'σ =', min: 0.4, max: 2.2, step: 0.1, value: sigma, format: (v) => v.toFixed(1), onChange: (v) => { sigma = v; render(); } });
  const sZ = makeSlider({ label: '±kσ, k =', min: 0.5, max: 3.0, step: 0.05, value: zBand, format: (v) => v.toFixed(2), onChange: (v) => { zBand = v; render(); } });
  shell.controls.append(sMu.wrap, sSig.wrap, sZ.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const xMin = -6;
    const xMax = 6;
    const yMax = 1.05;
    const toX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
    const toY = (y: number) => h - 24 - (y / yMax) * (h - 40);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    // Shaded interval [mu - z*sigma, mu + z*sigma]
    const lo = mu - zBand * sigma;
    const hi = mu + zBand * sigma;
    ctx.fillStyle = palette.accentSoft;
    ctx.beginPath();
    ctx.moveTo(toX(lo), toY(0));
    for (let i = 0; i <= 120; i += 1) {
      const x = lo + ((hi - lo) * i) / 120;
      ctx.lineTo(toX(x), toY(normalPdf(x, mu, sigma)));
    }
    ctx.lineTo(toX(hi), toY(0));
    ctx.closePath();
    ctx.fill();

    // Axis
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, toY(0));
    ctx.lineTo(w, toY(0));
    ctx.stroke();

    // PDF curve
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 300; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / 300;
      const py = toY(normalPdf(x, mu, sigma));
      if (i === 0) ctx.moveTo(toX(x), py);
      else ctx.lineTo(toX(x), py);
    }
    ctx.stroke();

    const prob = normalCdf(hi, mu, sigma) - normalCdf(lo, mu, sigma);
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('P(|X − μ| ≤ kσ) =', `${(prob * 100).toFixed(2)}%`),
      makeMetric('Интервал:', `[${lo.toFixed(2)}, ${hi.toFixed(2)}]`),
      makeMetric('Дисперсия σ² =', (sigma * sigma).toFixed(2)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

function renderDiscreteDist(host: HTMLElement, config: VizConfig): VizCleanup {
  let n = Number(config.n ?? 16);
  let p = Number(config.p ?? 0.35);

  const shell = createVizShell(host, {
    title: config.title ?? 'Биномиальное распределение Bin(n, p) и аппроксимация Пуассона',
    subtitle:
      config.subtitle ??
      'Сравните столбцы Bin(n, p) с предельной пуассоновской огибающей Pois(λ = np) при малых p и больших n.',
    badge: 'Дискретные СВ',
  });

  const sN = makeSlider({ label: 'n =', min: 5, max: 35, value: n, onChange: (v) => { n = v; render(); } });
  const sP = makeSlider({ label: 'p =', min: 0.05, max: 0.9, step: 0.05, value: p, format: (v) => v.toFixed(2), onChange: (v) => { p = v; render(); } });
  shell.controls.append(sN.wrap, sP.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 260);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lam = n * p;
    const binProbs: number[] = [];
    const poisProbs: number[] = [];
    let fact = 1;
    let maxP = 0.01;
    for (let k = 0; k <= n; k += 1) {
      if (k > 0) fact *= k;
      const bp = comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
      const pp = (Math.pow(lam, k) * Math.exp(-lam)) / fact;
      binProbs.push(bp);
      poisProbs.push(pp);
      if (bp > maxP) maxP = bp;
      if (pp > maxP) maxP = pp;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    const padX = 28;
    const padB = 26;
    const barSlot = (w - 2 * padX) / (n + 1);
    const toY = (val: number) => h - padB - (val / (maxP * 1.15)) * (h - padB - 20);

    for (let k = 0; k <= n; k += 1) {
      const bx = padX + k * barSlot + barSlot * 0.12;
      const bw = Math.max(3, barSlot * 0.76);
      const by = toY(binProbs[k]);
      ctx.fillStyle = palette.accentSoft;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 1.2;
      ctx.fillRect(bx, by, bw, h - padB - by);
      ctx.strokeRect(bx, by, bw, h - padB - by);
    }

    // Poisson overlay dots
    ctx.strokeStyle = palette.emerald;
    ctx.fillStyle = palette.emerald;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= n; k += 1) {
      const cx = padX + (k + 0.5) * barSlot;
      const cy = toY(poisProbs[k]);
      if (k === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('E[X] = np =', lam.toFixed(2)),
      makeMetric('Var(X) = np(1−p) =', (lam * (1 - p)).toFixed(2)),
      makeMetric('Зелёная линия:', `Pois(λ = ${lam.toFixed(1)})`),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

function renderHypothesis(host: HTMLElement, config: VizConfig): VizCleanup {
  let thresh = Number(config.threshold ?? 1.64);
  let effect = Number(config.effect ?? 2.4);

  const shell = createVizShell(host, {
    title: config.title ?? 'Проверка гипотез: ошибки I рода (α), II рода (β) и мощность (1 − β)',
    subtitle:
      config.subtitle ??
      'Сдвигайте критический порог c и размер эффекта μ₁, наблюдая компромисс между уровнем значимости α и мощностью критерия.',
    badge: 'Матстатистика',
  });

  const sC = makeSlider({ label: 'Порог c =', min: -0.5, max: 3.5, step: 0.05, value: thresh, format: (v) => v.toFixed(2), onChange: (v) => { thresh = v; render(); } });
  const sE = makeSlider({ label: 'Сдвиг H₁ (μ₁) =', min: 0.8, max: 4.0, step: 0.1, value: effect, format: (v) => v.toFixed(1), onChange: (v) => { effect = v; render(); } });
  shell.controls.append(sC.wrap, sE.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 260);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const xMin = -3.5;
    const xMax = 7.0;
    const toX = (x: number) => ((x - xMin) / (xMax - xMin)) * w;
    const toY = (y: number) => h - 24 - (y / 0.46) * (h - 40);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    // Type I error alpha (right tail of H0 >= thresh)
    ctx.fillStyle = palette.roseSoft;
    ctx.beginPath();
    ctx.moveTo(toX(thresh), toY(0));
    for (let i = 0; i <= 100; i += 1) {
      const x = thresh + ((xMax - thresh) * i) / 100;
      ctx.lineTo(toX(x), toY(normalPdf(x, 0, 1)));
    }
    ctx.lineTo(toX(xMax), toY(0));
    ctx.closePath();
    ctx.fill();

    // Type II error beta (left tail of H1 <= thresh)
    ctx.fillStyle = palette.amberSoft;
    ctx.beginPath();
    ctx.moveTo(toX(xMin), toY(0));
    for (let i = 0; i <= 100; i += 1) {
      const x = xMin + ((thresh - xMin) * i) / 100;
      ctx.lineTo(toX(x), toY(normalPdf(x, effect, 1)));
    }
    ctx.lineTo(toX(thresh), toY(0));
    ctx.closePath();
    ctx.fill();

    // Curves H0 and H1
    for (const [muVal, col] of [[0, palette.blue], [effect, palette.accent]] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 260; i += 1) {
        const x = xMin + ((xMax - xMin) * i) / 260;
        const py = toY(normalPdf(x, muVal, 1));
        if (i === 0) ctx.moveTo(toX(x), py);
        else ctx.lineTo(toX(x), py);
      }
      ctx.stroke();
    }

    // Threshold line
    ctx.strokeStyle = palette.rose;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(toX(thresh), 10);
    ctx.lineTo(toX(thresh), h - 24);
    ctx.stroke();
    ctx.setLineDash([]);

    const alpha = 1 - normalCdf(thresh, 0, 1);
    const beta = normalCdf(thresh, effect, 1);
    const power = 1 - beta;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('α (ошибка I рода) =', `${(alpha * 100).toFixed(1)}%`),
      makeMetric('β (ошибка II рода) =', `${(beta * 100).toFixed(1)}%`),
      makeMetric('Мощность 1 − β =', `${(power * 100).toFixed(1)}%`),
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
   3. Машинное обучение: Градиентный спуск и ROC-кривая
   ========================================================================== */
export function renderMlViz(host: HTMLElement, config: VizConfig): VizCleanup {
  const mode = String(config.mode ?? 'gradient-descent');
  if (mode === 'roc') return renderRoc(host, config);

  let lr = Number(config.lr ?? 0.14);
  let momentum = Number(config.momentum ?? 0.4);
  let startX = -2.4;
  let startY = 1.6;

  const shell = createVizShell(host, {
    title: config.title ?? 'Градиентный спуск с моментом на овражной функции L(w₁, w₂)',
    subtitle:
      config.subtitle ??
      'Кликните в любую точку контурной карты, меняйте шаг обучения η и инерцию β — посмотрите, когда траектория сходится, а когда расходится.',
    badge: 'ML / Оптимизация',
  });

  const sLr = makeSlider({ label: 'Шаг η =', min: 0.02, max: 0.42, step: 0.02, value: lr, format: (v) => v.toFixed(2), onChange: (v) => { lr = v; render(); } });
  const sMom = makeSlider({ label: 'Момент β =', min: 0, max: 0.9, step: 0.05, value: momentum, format: (v) => v.toFixed(2), onChange: (v) => { momentum = v; render(); } });
  shell.controls.append(sLr.wrap, sMom.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 290);
  const bounds = { xMin: -3.2, xMax: 3.2, yMin: -2.2, yMax: 2.2 };

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    startX = bounds.xMin + ((ev.clientX - rect.left) / rect.width) * (bounds.xMax - bounds.xMin);
    startY = bounds.yMax - ((ev.clientY - rect.top) / rect.height) * (bounds.yMax - bounds.yMin);
    render();
  });

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toX = (x: number) => ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * w;
    const toY = (y: number) => h - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * h;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    // Loss L(x, y) = 0.5*x^2 + 3.0*y^2 (ill-conditioned ravine)
    // Draw contour ellipses
    for (const level of [0.3, 1, 2.2, 4, 6.5, 10]) {
      const rx = Math.sqrt(2 * level);
      const ry = Math.sqrt(level / 3);
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(
        toX(0),
        toY(0),
        Math.abs(toX(rx) - toX(0)),
        Math.abs(toY(0) - toY(ry)),
        0,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }

    // Run GD with momentum
    let x = startX;
    let y = startY;
    let vx = 0;
    let vy = 0;
    const path: Array<[number, number]> = [[x, y]];
    let diverged = false;
    for (let step = 0; step < 45; step += 1) {
      const gx = x;
      const gy = 6 * y;
      vx = momentum * vx + lr * gx;
      vy = momentum * vy + lr * gy;
      x -= vx;
      y -= vy;
      if (Math.hypot(x, y) > 15) { diverged = true; break; }
      path.push([x, y]);
    }

    ctx.strokeStyle = diverged ? palette.rose : palette.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    path.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(toX(px), toY(py));
      else ctx.lineTo(toX(px), toY(py));
    });
    ctx.stroke();

    path.forEach(([px, py], i) => {
      if (i === 0 || i === path.length - 1 || i % 3 === 0) {
        ctx.fillStyle = i === 0 ? palette.blue : i === path.length - 1 ? palette.emerald : palette.accent;
        ctx.beginPath();
        ctx.arc(toX(px), toY(py), i === 0 || i === path.length - 1 ? 4.5 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const finalLoss = 0.5 * x * x + 3 * y * y;
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Итоговый L(w) =', diverged ? '∞ (расходится!)' : finalLoss.toExponential(2)),
      makeMetric('Шагов:', String(path.length - 1)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}

function renderRoc(host: HTMLElement, config: VizConfig): VizCleanup {
  let sep = Number(config.sep ?? 1.8);
  let thresh = Number(config.threshold ?? 0.9);

  const shell = createVizShell(host, {
    title: config.title ?? 'ROC-кривая, AUC и выбор порога классификации',
    subtitle:
      config.subtitle ??
      'Перемещайте порог t и разделимость классов d′, наблюдая движение рабочей точки (FPR, TPR) вдоль ROC-кривой.',
    badge: 'Метрики ML',
  });

  const sT = makeSlider({ label: 'Порог t =', min: -2.0, max: 4.0, step: 0.1, value: thresh, format: (v) => v.toFixed(1), onChange: (v) => { thresh = v; render(); } });
  const sSep = makeSlider({ label: 'Разделимость d′ =', min: 0.2, max: 3.4, step: 0.2, value: sep, format: (v) => v.toFixed(1), onChange: (v) => { sep = v; render(); } });
  shell.controls.append(sT.wrap, sSep.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 270);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    const pad = 34;
    const size = Math.min(w - 2 * pad, h - 2 * pad);
    const ox = (w - size) / 2;
    const oy = (h - size) / 2;
    const toX = (fpr: number) => ox + fpr * size;
    const toY = (tpr: number) => oy + (1 - tpr) * size;

    // Frame
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ox, oy, size, size);

    // Random baseline diagonal
    ctx.strokeStyle = palette.muted;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    ctx.lineTo(toX(1), toY(1));
    ctx.stroke();
    ctx.setLineDash([]);

    // ROC curve & shaded AUC
    ctx.fillStyle = palette.accentSoft;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    for (let i = 0; i <= 120; i += 1) {
      const t = 5 - (10 * i) / 120;
      const fpr = 1 - normalCdf(t, 0, 1);
      const tpr = 1 - normalCdf(t, sep, 1);
      ctx.lineTo(toX(fpr), toY(tpr));
    }
    ctx.lineTo(toX(1), toY(0));
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i <= 120; i += 1) {
      const t = 5 - (10 * i) / 120;
      const fpr = 1 - normalCdf(t, 0, 1);
      const tpr = 1 - normalCdf(t, sep, 1);
      if (i === 0) ctx.moveTo(toX(fpr), toY(tpr));
      else ctx.lineTo(toX(fpr), toY(tpr));
    }
    ctx.stroke();

    // Operating point
    const curFpr = 1 - normalCdf(thresh, 0, 1);
    const curTpr = 1 - normalCdf(thresh, sep, 1);
    ctx.fillStyle = palette.rose;
    ctx.beginPath();
    ctx.arc(toX(curFpr), toY(curTpr), 6, 0, Math.PI * 2);
    ctx.fill();

    // Axis labels
    ctx.fillStyle = palette.muted;
    ctx.font = '600 11px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FPR (False Positive Rate)', ox + size / 2, h - 8);
    ctx.textAlign = 'left';
    ctx.fillText('TPR', ox + 6, oy + 14);

    // Analytical AUC for equal-variance Gaussians: Phi(d' / sqrt(2))
    const auc = normalCdf(sep / Math.SQRT2, 0, 1);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('ROC-AUC =', auc.toFixed(3)),
      makeMetric('TPR (Recall) =', `${(curTpr * 100).toFixed(1)}%`),
      makeMetric('FPR =', `${(curFpr * 100).toFixed(1)}%`),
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
   4. Дискретная математика: пошаговый алгоритм Дейкстры / BFS
   ========================================================================== */
export function renderGraphAlgo(host: HTMLElement, config: VizConfig): VizCleanup {
  let stepIdx = 0;

  const nodes = [
    { id: 'A', x: 75, y: 125 },
    { id: 'B', x: 195, y: 55 },
    { id: 'C', x: 195, y: 195 },
    { id: 'D', x: 345, y: 55 },
    { id: 'E', x: 345, y: 195 },
    { id: 'F', x: 465, y: 125 },
  ];
  const edges: Array<[number, number, number]> = [
    [0, 1, 4],
    [0, 2, 2],
    [1, 2, 1],
    [1, 3, 5],
    [2, 3, 8],
    [2, 4, 10],
    [3, 4, 2],
    [3, 5, 6],
    [4, 5, 3],
  ];

  // Precompute Dijkstra snapshots from node 0 (A)
  interface Snap {
    current: number | null;
    visited: Set<number>;
    dist: number[];
    prev: Array<number | null>;
    note: string;
  }

  const snaps: Snap[] = [];
  {
    const dist = nodes.map((_, i) => (i === 0 ? 0 : Infinity));
    const prev: Array<number | null> = nodes.map(() => null);
    const visited = new Set<number>();
    snaps.push({
      current: null,
      visited: new Set(visited),
      dist: [...dist],
      prev: [...prev],
      note: 'Старт: dist[A] = 0, остальные вершины ∞.',
    });

    while (visited.size < nodes.length) {
      let u = -1;
      let best = Infinity;
      for (let i = 0; i < nodes.length; i += 1) {
        if (!visited.has(i) && dist[i] < best) {
          best = dist[i];
          u = i;
        }
      }
      if (u === -1) break;
      visited.add(u);
      for (const [a, b, w] of edges) {
        const v = a === u ? b : b === u ? a : -1;
        if (v !== -1 && !visited.has(v) && dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          prev[v] = u;
        }
      }
      snaps.push({
        current: u,
        visited: new Set(visited),
        dist: [...dist],
        prev: [...prev],
        note: `Фиксируем вершину ${nodes[u].id} (dist = ${dist[u]}) и релаксируем исходящие рёбра.`,
      });
    }
  }

  const shell = createVizShell(host, {
    title: config.title ?? 'Алгоритм Дейкстры: пошаговый поиск кратчайших путей',
    subtitle:
      config.subtitle ??
      'Листайте шаги алгоритма, чтобы увидеть выбор минимальной вершины, релаксацию рёбер и дерево кратчайших путей из A.',
    badge: 'Графы',
  });

  const prevBtn = makeButton('← Назад', () => { stepIdx = Math.max(0, stepIdx - 1); render(); });
  const nextBtn = makeButton('Следующий шаг →', () => { stepIdx = Math.min(snaps.length - 1, stepIdx + 1); render(); }, true);
  const resetBtn = makeButton('Сброс', () => { stepIdx = 0; render(); });
  shell.controls.append(prevBtn, nextBtn, resetBtn);

  function render() {
    const palette = getThemePalette();
    const snap = snaps[stepIdx];

    const sptEdges = new Set<string>();
    snap.prev.forEach((p, v) => {
      if (p !== null) {
        sptEdges.add(`${Math.min(p, v)}-${Math.max(p, v)}`);
      }
    });

    const edgeSvg = edges
      .map(([u, v, w]) => {
        const n1 = nodes[u];
        const n2 = nodes[v];
        const inTree = sptEdges.has(`${Math.min(u, v)}-${Math.max(u, v)}`);
        const mx = (n1.x + n2.x) / 2;
        const my = (n1.y + n2.y) / 2 - 7;
        return `<line x1="${n1.x}" y1="${n1.y}" x2="${n2.x}" y2="${n2.y}" stroke="${inTree ? palette.emerald : palette.axis}" stroke-width="${inTree ? 3 : 1.5}" opacity="${inTree ? 1 : 0.55}"/>
          <text x="${mx}" y="${my}" text-anchor="middle" font-size="11" font-family="var(--sl-font-mono)" font-weight="700" fill="${inTree ? palette.emerald : palette.muted}">${w}</text>`;
      })
      .join('');

    const nodeSvg = nodes
      .map((n, i) => {
        const isCur = snap.current === i;
        const isVis = snap.visited.has(i);
        const fill = isCur ? palette.accent : isVis ? palette.emeraldSoft : palette.surface;
        const stroke = isCur ? palette.accent : isVis ? palette.emerald : palette.axis;
        const textCol = isCur ? '#ffffff' : palette.text;
        const dStr = Number.isFinite(snap.dist[i]) ? String(snap.dist[i]) : '∞';
        return `<circle cx="${n.x}" cy="${n.y}" r="22" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <text x="${n.x}" y="${n.y - 2}" text-anchor="middle" font-size="13" font-family="var(--sl-font-mono)" font-weight="700" fill="${textCol}">${n.id}</text>
          <text x="${n.x}" y="${n.y + 13}" text-anchor="middle" font-size="10.5" font-family="var(--sl-font-mono)" fill="${textCol}">d=${dStr}</text>`;
      })
      .join('');

    shell.stage.innerHTML = `<svg viewBox="0 0 540 250" width="100%" style="max-height:250px;display:block;background:${palette.bg};border-radius:10px;border:1px solid var(--sl-color-hairline-light)">
      ${edgeSvg}
      ${nodeSvg}
    </svg>`;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Шаг:', `${stepIdx} / ${snaps.length - 1}`),
      makeMetric('Действие:', snap.note),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}
