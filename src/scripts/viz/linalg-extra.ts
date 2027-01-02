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
} from './shared';

/* ==========================================================================
   1. Пошаговый метод Гаусса (ступенчатый вид, ранг, Кронекер–Капелли)
   ========================================================================== */
export function renderGaussElim(host: HTMLElement, config: VizConfig): VizCleanup {
  interface GaussStep {
    mat: number[][];
    pivot?: [number, number];
    op: string;
  }

  const presets: Record<string, { label: string; verdict: string; rkA: number; rkAb: number; steps: GaussStep[] }> = {
    unique: {
      label: 'Единственное решение',
      rkA: 3,
      rkAb: 3,
      verdict: 'rk(A) = rk(A|b) = 3 = n ⇒ единственное решение: x = (2, 1, −1)ᵀ',
      steps: [
        { op: 'Исходная расширенная матрица (A | b)', mat: [[1, 2, -1, 5], [2, 5, -1, 10], [-1, -1, 2, -5]], pivot: [0, 0] },
        { op: 'R₂ ← R₂ − 2R₁,  R₃ ← R₃ + R₁ (обнуляем 1-й столбец)', mat: [[1, 2, -1, 5], [0, 1, 1, 0], [0, 1, 1, 0]], pivot: [1, 1] },
        { op: 'Исправленная 3-я строка с независимым уравнением: R₃ ← R₃ − R₂', mat: [[1, 2, -1, 5], [0, 1, 1, 0], [0, 0, 1, -1]], pivot: [2, 2] },
        { op: 'Обратный ход (главный ступенчатый вид RREF)', mat: [[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, -1]] },
      ],
    },
    infinite: {
      label: 'Бесконечно много (ФСР)',
      rkA: 2,
      rkAb: 2,
      verdict: 'rk(A) = rk(A|b) = 2 < 3 ⇒ свободная переменная x₃ = t, ФСР размерности 1',
      steps: [
        { op: 'Исходная расширенная матрица (A | b)', mat: [[1, 1, 2, 4], [2, 3, 5, 9], [1, 2, 3, 5]], pivot: [0, 0] },
        { op: 'R₂ ← R₂ − 2R₁,  R₃ ← R₃ − R₁', mat: [[1, 1, 2, 4], [0, 1, 1, 1], [0, 1, 1, 1]], pivot: [1, 1] },
        { op: 'R₃ ← R₃ − R₂ (нулевая строка!)', mat: [[1, 1, 2, 4], [0, 1, 1, 1], [0, 0, 0, 0]] },
        { op: 'R₁ ← R₁ − R₂ ⇒ x₁ = 3 − t, x₂ = 1 − t, x₃ = t', mat: [[1, 0, 1, 3], [0, 1, 1, 1], [0, 0, 0, 0]] },
      ],
    },
    inconsistent: {
      label: 'Несовместная система',
      rkA: 2,
      rkAb: 3,
      verdict: 'rk(A) = 2 ≠ 3 = rk(A|b) ⇒ противоречие 0 = 2, решений нет!',
      steps: [
        { op: 'Исходная расширенная матрица (A | b)', mat: [[1, 2, 1, 3], [2, 4, 3, 7], [1, 2, 2, 6]], pivot: [0, 0] },
        { op: 'R₂ ← R₂ − 2R₁,  R₃ ← R₃ − R₁', mat: [[1, 2, 1, 3], [0, 0, 1, 1], [0, 0, 1, 3]], pivot: [1, 2] },
        { op: 'R₃ ← R₃ − R₂ ⇒ последняя строка [0 0 0 | 2] (0 = 2!)', mat: [[1, 2, 1, 3], [0, 0, 1, 1], [0, 0, 0, 2]] },
      ],
    },
  };

  // Fix unique step 0 & 1 mathematically consistent:
  presets.unique.steps = [
    { op: 'Исходная расширенная матрица (A | b)', mat: [[1, 2, -1, 5], [2, 5, -1, 10], [-1, -1, 3, -6]], pivot: [0, 0] },
    { op: 'R₂ ← R₂ − 2R₁,  R₃ ← R₃ + R₁ (обнуляем 1-й столбец)', mat: [[1, 2, -1, 5], [0, 1, 1, 0], [0, 1, 2, -1]], pivot: [1, 1] },
    { op: 'R₃ ← R₃ − R₂ (получен верхнетреугольный ступенчатый вид)', mat: [[1, 2, -1, 5], [0, 1, 1, 0], [0, 0, 1, -1]], pivot: [2, 2] },
    { op: 'Обратный ход (RREF): x₁ = 2, x₂ = 1, x₃ = −1', mat: [[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, -1]] },
  ];

  let presetKey = String(config.preset ?? 'unique');
  let stepIdx = 0;

  const shell = createVizShell(host, {
    title: config.title ?? 'Пошаговый метод Гаусса и теорема Кронекера–Капелли',
    subtitle:
      config.subtitle ??
      'Листайте элементарные преобразования строк, наблюдайте ведущие элементы (pivots), ранги rk(A), rk(A|b) и тип множества решений.',
    badge: 'Линейная алгебра',
  });

  const sel = makeSelect({
    label: 'Система:',
    value: presetKey,
    options: Object.entries(presets).map(([k, v]) => ({ value: k, label: v.label })),
    onChange: (v) => { presetKey = v; stepIdx = 0; render(); },
  });

  const prevBtn = makeButton('← Назад', () => { stepIdx = Math.max(0, stepIdx - 1); render(); });
  const nextBtn = makeButton('Следующий шаг →', () => {
    const maxS = presets[presetKey].steps.length - 1;
    stepIdx = Math.min(maxS, stepIdx + 1);
    render();
  }, true);

  shell.controls.append(sel.wrap, prevBtn, nextBtn);

  function render() {
    const palette = getThemePalette();
    const pr = presets[presetKey] ?? presets.unique;
    const st = pr.steps[stepIdx];

    const rowsHtml = st.mat
      .map((row, r) => {
        const isContradiction = row[0] === 0 && row[1] === 0 && row[2] === 0 && row[3] !== 0;
        return `<tr style="${isContradiction ? `background:${palette.roseSoft}` : ''}">
          ${row
            .map((val, c) => {
              const isPivot = st.pivot && st.pivot[0] === r && st.pivot[1] === c;
              const borderStyle = c === 3 ? `border-left:2.5px solid ${palette.accent};font-weight:700;` : '';
              const bgStyle = isPivot ? `background:${palette.accent};color:#fff;font-weight:700;` : '';
              return `<td style="${borderStyle}${bgStyle}">${val}</td>`;
            })
            .join('')}
        </tr>`;
      })
      .join('');

    shell.stage.innerHTML = `
      <div class="wiki-viz-split">
        <div class="wiki-viz-table-wrap">
          <table class="wiki-viz-table">
            <thead><tr><th>x₁</th><th>x₂</th><th>x₃</th><th style="border-left:2.5px solid var(--sl-color-accent)">b</th></tr></thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="wiki-viz-info-panel">
          <h5 class="wiki-viz-info-title">Шаг ${stepIdx} из ${pr.steps.length - 1}</h5>
          <div class="wiki-viz-mono" style="color:var(--sl-color-accent-high);font-weight:600">${st.op}</div>
          <div>${stepIdx === pr.steps.length - 1 ? `<b>Итог:</b> ${pr.verdict}` : 'Нажмите «Следующий шаг», чтобы продолжить приведение к ступенчатому виду.'}</div>
        </div>
      </div>
    `;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('rk(A) =', String(pr.rkA)),
      makeMetric('rk(A|b) =', String(pr.rkAb)),
      makeMetric('Неизвестных n =', '3'),
    );
    shell.footer.append(metrics);
  }

  render();
  host.addEventListener('wiki-viz-theme', render);
  return () => host.removeEventListener('wiki-viz-theme', render);
}

/* ==========================================================================
   2. Комплексные числа: формула Муавра и корни n-й степени
   ========================================================================== */
export function renderComplexRoots(host: HTMLElement, config: VizConfig): VizCleanup {
  let mode = String(config.mode ?? 'roots');
  let r = Number(config.r ?? 1.6);
  let phiDeg = Number(config.phi ?? 60);
  let n = Number(config.n ?? 5);

  const shell = createVizShell(host, {
    title: config.title ?? 'Комплексная плоскость: корни n-й степени и формула Муавра',
    subtitle:
      config.subtitle ??
      'Корни ⁿ√z всегда образуют правильный n-угольник радиуса ⁿ√r, а возведение в степень zᵏ разворачивает логарифмическую спираль.',
    badge: 'Комплексные числа',
  });

  const pills = makePills({
    value: mode,
    options: [
      { value: 'roots', label: 'Корни ⁿ√z' },
      { value: 'powers', label: 'Степени zᵏ (Муавр)' },
    ],
    onChange: (v) => { mode = v; render(); },
  });

  const sR = makeSlider({ label: '|z| = r =', min: 0.5, max: 2.2, step: 0.1, value: r, format: (v) => v.toFixed(1), onChange: (v) => { r = v; render(); } });
  const sPhi = makeSlider({ label: 'arg z =', min: 0, max: 350, step: 10, value: phiDeg, format: (v) => `${v}°`, onChange: (v) => { phiDeg = v; render(); } });
  const sN = makeSlider({ label: 'n =', min: 2, max: 8, value: n, onChange: (v) => { n = v; render(); } });

  shell.controls.append(pills.wrap, sR.wrap, sPhi.wrap, sN.wrap);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 290);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const maxCoord = mode === 'powers' ? Math.max(2.6, Math.pow(r, n) * 1.15) : 2.6;
    const scale = Math.min(w, h) / (2 * Math.min(maxCoord, 8));
    const toX = (x: number) => cx + x * scale;
    const toY = (y: number) => cy - y * scale;

    // Unit circle
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();

    // Axes Re / Im
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    const phi = (phiDeg * Math.PI) / 180;
    const zx = r * Math.cos(phi);
    const zy = r * Math.sin(phi);

    // Original z vector
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(toX(zx), toY(zy));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.blue;
    ctx.beginPath();
    ctx.arc(toX(zx), toY(zy), 5, 0, Math.PI * 2);
    ctx.fill();

    if (mode === 'roots') {
      const rootR = Math.pow(r, 1 / n);
      ctx.strokeStyle = palette.accentSoft;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, rootR * scale, 0, Math.PI * 2);
      ctx.stroke();

      const pts: Array<[number, number]> = [];
      for (let k = 0; k < n; k += 1) {
        const ang = (phi + 2 * Math.PI * k) / n;
        pts.push([rootR * Math.cos(ang), rootR * Math.sin(ang)]);
      }

      // Regular n-gon
      ctx.fillStyle = palette.accentSoft;
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      pts.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(toX(x), toY(y));
        else ctx.lineTo(toX(x), toY(y));
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      pts.forEach(([x, y]) => {
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.arc(toX(x), toY(y), 5, 0, Math.PI * 2);
        ctx.fill();
      });

      shell.footer.innerHTML = '';
      const metrics = document.createElement('div');
      metrics.className = 'wiki-viz-metrics';
      metrics.append(
        makeMetric('Модуль корней ⁿ√r =', rootR.toFixed(3)),
        makeMetric('Шаг угла 360°/n =', `${(360 / n).toFixed(1)}°`),
        makeMetric('Главный аргумент:', `${(phiDeg / n).toFixed(1)}°`),
      );
      shell.footer.append(metrics);
    } else {
      // Powers z^1 .. z^n
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 1; k <= n; k += 1) {
        const rk = Math.pow(r, k);
        const ak = k * phi;
        const px = toX(rk * Math.cos(ak));
        const py = toY(rk * Math.sin(ak));
        if (k === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      for (let k = 1; k <= n; k += 1) {
        const rk = Math.pow(r, k);
        const ak = k * phi;
        ctx.fillStyle = k === n ? palette.emerald : palette.accent;
        ctx.beginPath();
        ctx.arc(toX(rk * Math.cos(ak)), toY(rk * Math.sin(ak)), k === n ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
      }

      shell.footer.innerHTML = '';
      const metrics = document.createElement('div');
      metrics.className = 'wiki-viz-metrics';
      metrics.append(
        makeMetric('|zⁿ| = rⁿ =', Math.pow(r, n).toFixed(2)),
        makeMetric('arg(zⁿ) =', `${(n * phiDeg) % 360}°`),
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
   3. Процесс Грама–Шмидта и ортогональная проекция
   ========================================================================== */
export function renderGramSchmidt(host: HTMLElement, config: VizConfig): VizCleanup {
  let ang1 = Number(config.ang1 ?? 20);
  let ang2 = Number(config.ang2 ?? 62);
  let len2 = Number(config.len2 ?? 2.3);

  const shell = createVizShell(host, {
    title: config.title ?? 'Ортогонализация Грама–Шмидта и ортогональная проекция',
    subtitle:
      config.subtitle ??
      'Из произвольного базиса (a₁, a₂) вычитается проекция proj(a₂) на e₁, после чего получаются ортонормированные векторы (e₁, e₂) на единичной окружности.',
    badge: 'Евклидовы пространства',
  });

  const s1 = makeSlider({ label: 'Угол a₁ =', min: -60, max: 60, step: 5, value: ang1, format: (v) => `${v}°`, onChange: (v) => { ang1 = v; render(); } });
  const s2 = makeSlider({ label: 'Угол a₂ =', min: -150, max: 160, step: 5, value: ang2, format: (v) => `${v}°`, onChange: (v) => { ang2 = v; render(); } });
  const sL = makeSlider({ label: '|a₂| =', min: 1.0, max: 3.0, step: 0.1, value: len2, format: (v) => v.toFixed(1), onChange: (v) => { len2 = v; render(); } });
  shell.controls.append(s1.wrap, s2.wrap, sL.wrap);

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 295);

  function drawVec(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    width = 2.5,
  ) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const h = 9;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(a - Math.PI / 6), y2 - h * Math.sin(a - Math.PI / 6));
    ctx.lineTo(x2 - h * Math.cos(a + Math.PI / 6), y2 - h * Math.sin(a + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) / 6.2;
    const toX = (x: number) => cx + x * scale;
    const toY = (y: number) => cy - y * scale;

    // Unit circle & axes
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = palette.axis;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    const r1 = (ang1 * Math.PI) / 180;
    const r2 = (ang2 * Math.PI) / 180;
    const a1x = 2.0 * Math.cos(r1);
    const a1y = 2.0 * Math.sin(r1);
    const a2x = len2 * Math.cos(r2);
    const a2y = len2 * Math.sin(r2);

    const e1x = Math.cos(r1);
    const e1y = Math.sin(r1);
    const projCoeff = a2x * e1x + a2y * e1y;
    const px = projCoeff * e1x;
    const py = projCoeff * e1y;
    const u2x = a2x - px;
    const u2y = a2y - py;
    const u2Norm = Math.hypot(u2x, u2y);

    // Dashed drop line from a2 to projection
    ctx.strokeStyle = palette.amber;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(toX(a2x), toY(a2y));
    ctx.lineTo(toX(px), toY(py));
    ctx.stroke();
    ctx.setLineDash([]);

    // Original vectors a1, a2 (muted blue)
    drawVec(ctx, cx, cy, toX(a1x), toY(a1y), palette.blue, 2.0);
    drawVec(ctx, cx, cy, toX(a2x), toY(a2y), palette.blue, 2.0);
    // Projection vector
    if (Math.abs(projCoeff) > 0.05) {
      drawVec(ctx, cx, cy, toX(px), toY(py), palette.amber, 2.2);
    }

    // Orthonormal e1, e2 (emerald & accent)
    drawVec(ctx, cx, cy, toX(e1x), toY(e1y), palette.emerald, 3.0);
    if (u2Norm > 0.05) {
      const e2x = u2x / u2Norm;
      const e2y = u2y / u2Norm;
      drawVec(ctx, cx, cy, toX(e2x), toY(e2y), palette.accent, 3.0);
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('⟨a₂, e₁⟩ (проекция) =', projCoeff.toFixed(2)),
      makeMetric('‖a₂ − proj‖ =', u2Norm.toFixed(2)),
      makeMetric('Статус:', u2Norm < 0.05 ? 'Линейно зависимы!' : '⟨e₁, e₂⟩ = 0, ‖e₁‖=‖e₂‖=1'),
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
   4. Полярное разложение / SVD: образ единичной окружности A = U Σ Vᵀ
   ========================================================================== */
export function renderSvdPolar(host: HTMLElement, config: VizConfig): VizCleanup {
  let a = Number(config.a ?? 1.6);
  let b = Number(config.b ?? 0.9);
  let c = Number(config.c ?? 0.2);
  let d = Number(config.d ?? 1.1);

  const shell = createVizShell(host, {
    title: config.title ?? 'Геометрия оператора в евклидовом пространстве: образ круга (SVD / полярное разложение)',
    subtitle:
      config.subtitle ??
      'Любой оператор A переводит единичную окружность в эллипс с полуосями σ₁, σ₂ (сингулярные числа) и ортогональными главными осями u₁, u₂.',
    badge: 'SVD / Изометрии',
  });

  const sA = makeSlider({ label: 'a₁₁ =', min: -2, max: 2, step: 0.1, value: a, format: (v) => v.toFixed(1), onChange: (v) => { a = v; render(); } });
  const sB = makeSlider({ label: 'a₁₂ =', min: -2, max: 2, step: 0.1, value: b, format: (v) => v.toFixed(1), onChange: (v) => { b = v; render(); } });
  const sC = makeSlider({ label: 'a₂₁ =', min: -2, max: 2, step: 0.1, value: c, format: (v) => v.toFixed(1), onChange: (v) => { c = v; render(); } });
  const sD = makeSlider({ label: 'a₂₂ =', min: -2, max: 2, step: 0.1, value: d, format: (v) => v.toFixed(1), onChange: (v) => { d = v; render(); } });

  const presets: Array<{ label: string; m: [number, number, number, number] }> = [
    { label: 'Изометрия (поворот)', m: [0.8, -0.6, 0.6, 0.8] },
    { label: 'Самосопряж. (A=Aᵀ)', m: [1.6, 0.6, 0.6, 0.8] },
    { label: 'Сдвиг', m: [1.0, 1.2, 0.0, 1.0] },
  ];

  shell.controls.append(sA.wrap, sB.wrap, sC.wrap, sD.wrap);
  for (const pr of presets) {
    shell.controls.append(
      makeButton(pr.label, () => {
        [a, b, c, d] = pr.m;
        sA.setValue(a);
        sB.setValue(b);
        sC.setValue(c);
        sD.setValue(d);
        render();
      }),
    );
  }

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 295);

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) / 6.2;
    const toX = (x: number) => cx + x * scale;
    const toY = (y: number) => cy - y * scale;

    // Axes
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Original unit circle (dashed)
    ctx.strokeStyle = palette.muted;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Image ellipse A(S^1)
    ctx.fillStyle = palette.accentSoft;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 120; i += 1) {
      const t = (2 * Math.PI * i) / 120;
      const vx = Math.cos(t);
      const vy = Math.sin(t);
      const ux = a * vx + b * vy;
      const uy = c * vx + d * vy;
      if (i === 0) ctx.moveTo(toX(ux), toY(uy));
      else ctx.lineTo(toX(ux), toY(uy));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Compute singular values from A^T A = [[p, q], [q, r]]
    const p = a * a + c * c;
    const q = a * b + c * d;
    const r = b * b + d * d;
    const tr = p + r;
    const disc = Math.sqrt(Math.max(0, (p - r) * (p - r) + 4 * q * q));
    const s1 = Math.sqrt(Math.max(0, (tr + disc) / 2));
    const s2 = Math.sqrt(Math.max(0, (tr - disc) / 2));

    // Principal semi-axis directions via angle of v1
    const theta = 0.5 * Math.atan2(2 * q, p - r);
    for (const [ang, col] of [
      [theta, palette.emerald],
      [theta + Math.PI / 2, palette.blue],
    ] as const) {
      const vx = Math.cos(ang);
      const vy = Math.sin(ang);
      const ux = a * vx + b * vy;
      const uy = c * vx + d * vy;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(toX(ux), toY(uy));
      ctx.stroke();
    }

    const isOrth = Math.abs(s1 - 1) < 0.05 && Math.abs(s2 - 1) < 0.05;
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('σ₁ =', s1.toFixed(2)),
      makeMetric('σ₂ =', s2.toFixed(2)),
      makeMetric('Оператор:', isOrth ? '✓ Изометрия (σ₁=σ₂=1)' : `Число обусловленности κ = ${s2 > 1e-3 ? (s1 / s2).toFixed(2) : '∞'}`),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}
