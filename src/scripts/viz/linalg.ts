import {
  createHiDPICanvas,
  createVizShell,
  getThemePalette,
  makeButton,
  makeMetric,
  makeSlider,
  type VizCleanup,
  type VizConfig,
} from './shared';

export function renderLinearTransform(host: HTMLElement, config: VizConfig): VizCleanup {
  let a = Number(config.a ?? 1.5);
  let b = Number(config.b ?? 0.5);
  let c = Number(config.c ?? 0.0);
  let d = Number(config.d ?? 1.0);
  const showQuadForm = Boolean(config.quadraticForm ?? false);

  const shell = createVizShell(host, {
    title:
      config.title ??
      (showQuadForm
        ? 'Квадратичная форма xᵀAx = 1 и собственные направления'
        : 'Линейный оператор на плоскости: матрица A, det(A) и собственные векторы'),
    subtitle:
      config.subtitle ??
      'Изменяйте элементы матрицы A и наблюдайте искажение координатной сетки, площадь образа единичного квадрата |det A| и инвариантные собственные прямые.',
    badge: 'Линейная алгебра',
  });

  const sA = makeSlider({ label: 'a₁₁ =', min: -2.5, max: 2.5, step: 0.1, value: a, format: (v) => v.toFixed(1), onChange: (v) => { a = v; render(); } });
  const sB = makeSlider({ label: 'a₁₂ =', min: -2.5, max: 2.5, step: 0.1, value: b, format: (v) => v.toFixed(1), onChange: (v) => { b = v; if (showQuadForm) { c = v; sC.setValue(v); } render(); } });
  const sC = makeSlider({ label: 'a₂₁ =', min: -2.5, max: 2.5, step: 0.1, value: c, format: (v) => v.toFixed(1), onChange: (v) => { c = v; if (showQuadForm) { b = v; sB.setValue(v); } render(); } });
  const sD = makeSlider({ label: 'a₂₂ =', min: -2.5, max: 2.5, step: 0.1, value: d, format: (v) => v.toFixed(1), onChange: (v) => { d = v; render(); } });

  const presets: Array<{ label: string; m: [number, number, number, number] }> = showQuadForm
    ? [
        { label: 'Эллипс', m: [2, 0.5, 0.5, 1] },
        { label: 'Седло (гипербола)', m: [1.5, 0.5, 0.5, -1.2] },
        { label: 'Круг', m: [1, 0, 0, 1] },
      ]
    : [
        { label: 'Поворот 45°', m: [0.7, -0.7, 0.7, 0.7] },
        { label: 'Сдвиг', m: [1, 1, 0, 1] },
        { label: 'Вырожд. (det=0)', m: [1.5, 1, 0.75, 0.5] },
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

  const { canvas, getSize } = createHiDPICanvas(shell.stage, 320);

  function drawArrow(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    width = 2.4,
  ) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 9;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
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

    const scale = Math.min(w, h) / 7.5;
    const cx = w / 2;
    const cy = h / 2;
    const toX = (x: number) => cx + x * scale;
    const toY = (y: number) => cy - y * scale;

    // Original subtle grid
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -6; i <= 6; i += 1) {
      ctx.moveTo(toX(i), 0);
      ctx.lineTo(toX(i), h);
      ctx.moveTo(0, toY(i));
      ctx.lineTo(w, toY(i));
    }
    ctx.stroke();

    if (!showQuadForm) {
      // Transformed grid
      ctx.strokeStyle = palette.accentSoft;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = -5; i <= 5; i += 1) {
        // Vertical line x = i
        ctx.moveTo(toX(a * i + b * -5), toY(c * i + d * -5));
        ctx.lineTo(toX(a * i + b * 5), toY(c * i + d * 5));
        // Horizontal line y = i
        ctx.moveTo(toX(a * -5 + b * i), toY(c * -5 + d * i));
        ctx.lineTo(toX(a * 5 + b * i), toY(c * 5 + d * i));
      }
      ctx.stroke();

      // Transformed unit square (parallelogram)
      const det = a * d - b * c;
      ctx.fillStyle = det >= 0 ? palette.emeraldSoft : palette.roseSoft;
      ctx.strokeStyle = det >= 0 ? palette.emerald : palette.rose;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(a), toY(c));
      ctx.lineTo(toX(a + b), toY(c + d));
      ctx.lineTo(toX(b), toY(d));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Quadratic form level curves a*x^2 + 2*b*x*y + d*y^2 = ±1
      const stepPx = 4;
      for (let py = 0; py < h; py += stepPx) {
        for (let px = 0; px < w; px += stepPx) {
          const x = (px - cx) / scale;
          const y = (cy - py) / scale;
          const q = a * x * x + 2 * b * x * y + d * y * y;
          if (Math.abs(q - 1) < 0.08) {
            ctx.fillStyle = palette.accent;
            ctx.fillRect(px, py, stepPx, stepPx);
          } else if (Math.abs(q + 1) < 0.08) {
            ctx.fillStyle = palette.rose;
            ctx.fillRect(px, py, stepPx, stepPx);
          }
        }
      }
    }

    // Axes
    ctx.strokeStyle = palette.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Eigenvalues & real eigenvectors
    const tr = a + d;
    const det = a * d - b * c;
    const disc = tr * tr - 4 * det;
    let eigStr = '';

    if (disc >= 0) {
      const s = Math.sqrt(disc);
      const l1 = (tr + s) / 2;
      const l2 = (tr - s) / 2;
      eigStr = `λ₁=${l1.toFixed(2)}, λ₂=${l2.toFixed(2)}`;

      for (const lam of [l1, l2]) {
        let vx = b;
        let vy = lam - a;
        if (Math.hypot(vx, vy) < 1e-4) {
          vx = lam - d;
          vy = c;
        }
        if (Math.hypot(vx, vy) < 1e-4) {
          vx = 1;
          vy = 0;
        }
        const norm = Math.hypot(vx, vy);
        vx /= norm;
        vy /= norm;
        ctx.strokeStyle = palette.amber;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(toX(-vx * 5), toY(-vy * 5));
        ctx.lineTo(toX(vx * 5), toY(vy * 5));
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else {
      const re = tr / 2;
      const im = Math.sqrt(-disc) / 2;
      eigStr = `${re.toFixed(2)} ± ${im.toFixed(2)}i (комплексные)`;
    }

    if (!showQuadForm) {
      // Basis image vectors A*e1 and A*e2
      drawArrow(ctx, toX(0), toY(0), toX(a), toY(c), palette.blue, 2.8);
      drawArrow(ctx, toX(0), toY(0), toX(b), toY(d), palette.accent, 2.8);
    }

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('det(A) =', det.toFixed(2)),
      makeMetric('tr(A) =', tr.toFixed(2)),
      makeMetric('Собств. значения:', eigStr),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(shell.stage);
  host.addEventListener('wiki-viz-theme', render);
  return () => { ro.disconnect(); host.removeEventListener('wiki-viz-theme', render); };
}
