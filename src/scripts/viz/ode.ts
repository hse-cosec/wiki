import {
  createHiDPICanvas,
  createVizShell,
  getThemePalette,
  makeButton,
  makeMetric,
  makeSelect,
  makeSlider,
  type VizCleanup,
  type VizConfig,
} from './shared';

/* ==========================================================================
   1. Поле направлений y' = f(x, y) + интегральные кривые (клик по плоскости)
   ========================================================================== */
export function renderSlopeField(host: HTMLElement, config: VizConfig): VizCleanup {
  const eqs: Record<string, { label: string; f: (x: number, y: number) => number }> = {
    logistic: { label: "y' = y(1 − y/2)", f: (_x, y) => y * (1 - y / 2) },
    linear: { label: "y' = x − y", f: (x, y) => x - y },
    circle: { label: "y' = −x / y", f: (x, y) => (Math.abs(y) < 0.05 ? 0 : -x / y) },
    saddle: { label: "y' = x² − y", f: (x, y) => x * x - y },
  };

  let eqKey = String(config.eq ?? 'logistic');
  let seeds: Array<[number, number]> = [
    [-2, 0.3],
    [-2, 2.7],
    [0, 1.0],
  ];

  const shell = createVizShell(host, {
    title: config.title ?? 'Поле направлений ОДУ y′ = f(x, y) и интегральные кривые',
    subtitle:
      config.subtitle ??
      'Кликните в любую точку плоскости, чтобы провести через неё интегральную кривую (метод Рунге–Кутты 4-го порядка).',
    badge: 'Дифуры',
  });

  const sel = makeSelect({
    label: 'Уравнение:',
    value: eqKey,
    options: Object.entries(eqs).map(([k, v]) => ({ value: k, label: v.label })),
    onChange: (v) => { eqKey = v; render(); },
  });

  const clearBtn = makeButton('Очистить кривые', () => {
    seeds = [];
    render();
  });

  shell.controls.append(sel.wrap, clearBtn);
  const { canvas, getSize } = createHiDPICanvas(shell.stage, 310);

  const bounds = { xMin: -3.5, xMax: 3.5, yMin: -2.2, yMax: 3.2 };

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = bounds.xMin + ((ev.clientX - rect.left) / rect.width) * (bounds.xMax - bounds.xMin);
    const y = bounds.yMax - ((ev.clientY - rect.top) / rect.height) * (bounds.yMax - bounds.yMin);
    seeds.push([x, y]);
    if (seeds.length > 10) seeds.shift();
    render();
  });

  function render() {
    const palette = getThemePalette();
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toX = (x: number) => ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * w;
    const toY = (y: number) => h - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * h;
    const f = eqs[eqKey]?.f ?? eqs.logistic.f;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    // Axes
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, toY(0));
    ctx.lineTo(w, toY(0));
    ctx.moveTo(toX(0), 0);
    ctx.lineTo(toX(0), h);
    ctx.stroke();

    // Slope dashes
    const nx = 22;
    const ny = 15;
    ctx.strokeStyle = palette.muted;
    ctx.lineWidth = 1.3;
    for (let i = 0; i <= nx; i += 1) {
      for (let j = 0; j <= ny; j += 1) {
        const x = bounds.xMin + ((bounds.xMax - bounds.xMin) * i) / nx;
        const y = bounds.yMin + ((bounds.yMax - bounds.yMin) * j) / ny;
        const slope = f(x, y);
        if (!Number.isFinite(slope)) continue;
        const ang = Math.atan(slope);
        const len = 9;
        const px = toX(x);
        const py = toY(y);
        ctx.beginPath();
        ctx.moveTo(px - len * Math.cos(ang), py + len * Math.sin(ang));
        ctx.lineTo(px + len * Math.cos(ang), py - len * Math.sin(ang));
        ctx.stroke();
      }
    }

    // Integral curves via RK4
    const colors = [palette.accent, palette.blue, palette.emerald, palette.amber, palette.rose];
    seeds.forEach(([sx, sy], idx) => {
      const col = colors[idx % colors.length];
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.4;

      for (const dir of [-1, 1]) {
        const dt = 0.03 * dir;
        let x = sx;
        let y = sy;
        ctx.beginPath();
        ctx.moveTo(toX(x), toY(y));
        for (let step = 0; step < 260; step += 1) {
          const k1 = f(x, y);
          const k2 = f(x + dt / 2, y + (dt * k1) / 2);
          const k3 = f(x + dt / 2, y + (dt * k2) / 2);
          const k4 = f(x + dt, y + dt * k3);
          const dy = (dt * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
          if (!Number.isFinite(dy) || Math.abs(dy) > 2) break;
          x += dt;
          y += dy;
          if (x < bounds.xMin - 0.5 || x > bounds.xMax + 0.5 || y < bounds.yMin - 1 || y > bounds.yMax + 1) break;
          ctx.lineTo(toX(x), toY(y));
        }
        ctx.stroke();
      }

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(toX(sx), toY(sy), 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Уравнение:', eqs[eqKey]?.label ?? ''),
      makeMetric('Кривых:', String(seeds.length)),
      makeMetric('Подсказка:', 'Кликните на холст, чтобы добавить начальную точку (x₀, y₀)'),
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
   2. Фазовый портрет линейной 2D-системы X' = AX
   ========================================================================== */
export function renderPhasePortrait(host: HTMLElement, config: VizConfig): VizCleanup {
  let a = Number(config.a ?? -0.4);
  let b = Number(config.b ?? 1.2);
  let c = Number(config.c ?? -1.2);
  let d = Number(config.d ?? -0.4);

  const shell = createVizShell(host, {
    title: config.title ?? 'Фазовый портрет линейной системы ẋ = ax + by, ẏ = cx + dy',
    subtitle:
      config.subtitle ??
      'Переключайте типы особых точек (узел, седло, фокус, центр) или крутите элементы матрицы A, наблюдая траектории и собственные значения.',
    badge: 'Фазовая плоскость',
  });

  const sA = makeSlider({ label: 'a =', min: -2, max: 2, step: 0.1, value: a, format: (v) => v.toFixed(1), onChange: (v) => { a = v; render(); } });
  const sB = makeSlider({ label: 'b =', min: -2, max: 2, step: 0.1, value: b, format: (v) => v.toFixed(1), onChange: (v) => { b = v; render(); } });
  const sC = makeSlider({ label: 'c =', min: -2, max: 2, step: 0.1, value: c, format: (v) => v.toFixed(1), onChange: (v) => { c = v; render(); } });
  const sD = makeSlider({ label: 'd =', min: -2, max: 2, step: 0.1, value: d, format: (v) => v.toFixed(1), onChange: (v) => { d = v; render(); } });

  const presets: Array<{ label: string; m: [number, number, number, number] }> = [
    { label: 'Уст. фокус', m: [-0.4, 1.2, -1.2, -0.4] },
    { label: 'Седло', m: [1.0, 0.4, 0.4, -1.0] },
    { label: 'Центр', m: [0, 1.2, -1.2, 0] },
    { label: 'Уст. узел', m: [-1.5, 0.3, 0, -0.6] },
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

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 310);

  function classify(tr: number, det: number, disc: number): string {
    if (det < -1e-4) return 'Седло (неустойчиво)';
    if (Math.abs(det) <= 1e-4) return 'Вырожденная особая точка';
    if (disc < -1e-4) {
      if (Math.abs(tr) <= 0.03) return 'Центр (устойчив по Ляпунову)';
      return tr < 0 ? 'Устойчивый фокус' : 'Неустойчивый фокус';
    }
    return tr < 0 ? 'Устойчивый узел' : 'Неустойчивый узел';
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

    // Axes
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Vector field arrows
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1.2;
    for (let gx = -3; gx <= 3; gx += 0.6) {
      for (let gy = -2.4; gy <= 2.4; gy += 0.6) {
        const dx = a * gx + b * gy;
        const dy = c * gx + d * gy;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const ux = (dx / len) * 0.22;
        const uy = (dy / len) * 0.22;
        ctx.beginPath();
        ctx.moveTo(toX(gx), toY(gy));
        ctx.lineTo(toX(gx + ux), toY(gy + uy));
        ctx.stroke();
      }
    }

    // Ring of trajectories
    const numTraj = 12;
    for (let i = 0; i < numTraj; i += 1) {
      const ang = (2 * Math.PI * i) / numTraj;
      const sx = 2.1 * Math.cos(ang);
      const sy = 2.1 * Math.sin(ang);

      ctx.strokeStyle = i % 2 === 0 ? palette.accent : palette.blue;
      ctx.lineWidth = 1.9;
      for (const dir of [1, -1]) {
        const dt = 0.025 * dir;
        let x = sx;
        let y = sy;
        ctx.beginPath();
        ctx.moveTo(toX(x), toY(y));
        for (let step = 0; step < 220; step += 1) {
          const dx = a * x + b * y;
          const dy = c * x + d * y;
          x += dx * dt;
          y += dy * dt;
          if (Math.hypot(x, y) > 4.5 || Math.hypot(x, y) < 0.02) break;
          ctx.lineTo(toX(x), toY(y));
        }
        ctx.stroke();
      }
    }

    // Origin
    ctx.fillStyle = palette.rose;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    const tr = a + d;
    const det = a * d - b * c;
    const disc = tr * tr - 4 * det;
    const typeStr = classify(tr, det, disc);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Тип точки (0,0):', typeStr),
      makeMetric('tr(A) =', tr.toFixed(2)),
      makeMetric('det(A) =', det.toFixed(2)),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}
