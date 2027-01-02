import {
  createHiDPICanvas,
  createVizShell,
  gcd,
  getThemePalette,
  isPrime,
  makeButton,
  makeMetric,
  makeSelect,
  makeSlider,
  mod,
  modPow,
  type VizCleanup,
  type VizConfig,
} from './shared';

/* ==========================================================================
   1. Расширенный алгоритм Евклида + геометрическая мозаика НОД
   ========================================================================== */
export function renderEuclid(host: HTMLElement, config: VizConfig): VizCleanup {
  let a = Number(config.a ?? 89);
  let b = Number(config.b ?? 34);

  const shell = createVizShell(host, {
    title: config.title ?? 'Алгоритм Евклида и соотношение Безу',
    subtitle:
      config.subtitle ??
      'Пошаговое деление с остатком, геометрическое разрезание прямоугольника a × b на квадраты и коэффициенты Безу a·u + b·v = НОД(a, b).',
    badge: 'Теория чисел',
  });

  const sA = makeSlider({ label: 'a =', min: 6, max: 144, value: a, onChange: (v) => { a = v; render(); } });
  const sB = makeSlider({ label: 'b =', min: 4, max: 144, value: b, onChange: (v) => { b = v; render(); } });
  const fibBtn = makeButton('Числа Фибоначчи (89, 55)', () => {
    a = 89;
    b = 55;
    sA.setValue(a);
    sB.setValue(b);
    render();
  });

  shell.controls.append(sA.wrap, sB.wrap, fibBtn);

  function render() {
    const palette = getThemePalette();
    const swapped = b > a;
    const x0 = Math.max(a, b);
    const y0 = Math.min(a, b);

    // Extended Euclidean algorithm
    interface Step {
      r: number;
      q: number | null;
      u: number;
      v: number;
    }
    const steps: Step[] = [
      { r: x0, q: null, u: 1, v: 0 },
      { r: y0, q: null, u: 0, v: 1 },
    ];
    while (steps[steps.length - 1].r !== 0) {
      const prev2 = steps[steps.length - 2];
      const prev1 = steps[steps.length - 1];
      const q = Math.floor(prev2.r / prev1.r);
      const r = prev2.r - q * prev1.r;
      steps.push({
        r,
        q,
        u: prev2.u - q * prev1.u,
        v: prev2.v - q * prev1.v,
      });
    }
    const last = steps[steps.length - 2];
    const d = last.r;
    const uFinal = swapped ? last.v : last.u;
    const vFinal = swapped ? last.u : last.v;

    // Geometric rectangle tiling SVG
    const W = 280;
    const H = Math.max(90, Math.round((W * y0) / x0));
    const scale = W / x0;
    let rx = 0;
    let ry = 0;
    let remW = x0;
    let remH = y0;
    const rects: string[] = [];
    let colorIdx = 0;
    let horizontal = true;

    while (remW > 0 && remH > 0) {
      const col = palette.cosets[colorIdx % palette.cosets.length];
      colorIdx += 1;
      if (horizontal) {
        const sq = remH;
        const count = Math.floor(remW / sq);
        for (let i = 0; i < count; i += 1) {
          const px = rx * scale;
          const py = ry * scale;
          const ps = sq * scale;
          rects.push(
            `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${ps.toFixed(1)}" height="${ps.toFixed(1)}" fill="${col}" stroke="${palette.accent}" stroke-width="1.2"/>`,
          );
          if (ps > 20) {
            rects.push(
              `<text x="${(px + ps / 2).toFixed(1)}" y="${(py + ps / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="10" font-family="var(--sl-font-mono)" fill="${palette.text}">${sq}</text>`,
            );
          }
          rx += sq;
          remW -= sq;
        }
      } else {
        const sq = remW;
        const count = Math.floor(remH / sq);
        for (let i = 0; i < count; i += 1) {
          const px = rx * scale;
          const py = ry * scale;
          const ps = sq * scale;
          rects.push(
            `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${ps.toFixed(1)}" height="${ps.toFixed(1)}" fill="${col}" stroke="${palette.accent}" stroke-width="1.2"/>`,
          );
          if (ps > 20) {
            rects.push(
              `<text x="${(px + ps / 2).toFixed(1)}" y="${(py + ps / 2 + 4).toFixed(1)}" text-anchor="middle" font-size="10" font-family="var(--sl-font-mono)" fill="${palette.text}">${sq}</text>`,
            );
          }
          ry += sq;
          remH -= sq;
        }
      }
      horizontal = !horizontal;
      if (colorIdx > 40) break;
    }

    shell.stage.innerHTML = '';
    const split = document.createElement('div');
    split.className = 'wiki-viz-split';

    const tableWrap = document.createElement('div');
    tableWrap.className = 'wiki-viz-table-wrap';
    tableWrap.innerHTML = `
      <table class="wiki-viz-table">
        <thead><tr><th>Шаг</th><th>rₖ</th><th>qₖ</th><th>uₖ</th><th>vₖ</th></tr></thead>
        <tbody>
          ${steps
            .map(
              (st, idx) => `<tr style="${
                idx === steps.length - 2
                  ? `background:${palette.accentSoft};font-weight:700`
                  : ''
              }">
                <td>${idx}</td><td>${st.r}</td><td>${st.q ?? '—'}</td><td>${st.u}</td><td>${st.v}</td>
              </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    `;

    const right = document.createElement('div');
    right.className = 'wiki-viz-info-panel';
    right.innerHTML = `
      <h5 class="wiki-viz-info-title">Геометрия: прямоугольник ${x0} × ${y0}</h5>
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="max-height:200px;display:block;border-radius:8px;overflow:hidden">
        ${rects.join('')}
      </svg>
      <div><b>Соотношение Безу:</b><br/>
        <span class="wiki-viz-mono" style="color:var(--sl-color-accent-high);font-weight:700">
          ${a}·(${uFinal}) + ${b}·(${vFinal}) = ${d}
        </span>
      </div>
      <div style="font-size:0.78rem;color:var(--sl-color-gray-3)">
        Сторона самого маленького квадрата в разбиении равна НОД(${a}, ${b}) = ${d}.
      </div>
    `;

    split.append(tableWrap, right);
    shell.stage.append(split);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('НОД(a, b) =', String(d)),
      makeMetric('Шагов деления:', String(steps.length - 2)),
      makeMetric('НОК(a, b) =', String((a * b) / d)),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}

/* ==========================================================================
   2. Китайская теорема об остатках (КТО)
   ========================================================================== */
export function renderCRT(host: HTMLElement, config: VizConfig): VizCleanup {
  let m1 = Number(config.m1 ?? 3);
  let m2 = Number(config.m2 ?? 5);
  let r1 = Number(config.r1 ?? 2);
  let r2 = Number(config.r2 ?? 3);

  const shell = createVizShell(host, {
    title: config.title ?? 'Китайская теорема об остатках: изоморфизм ℤₘ₁×ℤₘ₂ ≅ ℤₘ₁ₘ₂',
    subtitle:
      config.subtitle ??
      'Кликните по любой ячейке (r₁, r₂) в таблице остатков, чтобы увидеть единственное решение x mod (m₁·m₂) и диагональный обход.',
    badge: 'КТО',
  });

  const sm1 = makeSlider({ label: 'm₁ =', min: 2, max: 7, value: m1, onChange: (v) => { m1 = v; r1 = mod(r1, m1); render(); } });
  const sm2 = makeSlider({ label: 'm₂ =', min: 2, max: 8, value: m2, onChange: (v) => { m2 = v; r2 = mod(r2, m2); render(); } });
  shell.controls.append(sm1.wrap, sm2.wrap);

  function render() {
    const palette = getThemePalette();
    const g = gcd(m1, m2);
    const M = m1 * m2;

    // Build grid of (x mod m1, x mod m2)
    const grid: Array<Array<number[]>> = Array.from({ length: m1 }, () =>
      Array.from({ length: m2 }, () => []),
    );
    for (let x = 0; x < M; x += 1) {
      grid[x % m1][x % m2].push(x);
    }

    const sols = grid[r1][r2];

    shell.stage.innerHTML = '';
    const split = document.createElement('div');
    split.className = 'wiki-viz-split';

    const tableWrap = document.createElement('div');
    tableWrap.className = 'wiki-viz-table-wrap';
    const table = document.createElement('table');
    table.className = 'wiki-viz-table wiki-viz-cayley';

    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    hr.innerHTML = `<th>r₁ \\ r₂</th>${Array.from({ length: m2 }, (_, j) => `<th>${j} (mod ${m2})</th>`).join('')}`;
    thead.append(hr);
    table.append(thead);

    const tbody = document.createElement('tbody');
    for (let i = 0; i < m1; i += 1) {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.textContent = `${i} (mod ${m1})`;
      tr.append(th);
      for (let j = 0; j < m2; j += 1) {
        const td = document.createElement('td');
        const vals = grid[i][j];
        td.textContent = vals.length ? vals.join(', ') : '∅';
        td.className = 'is-clickable';
        if (i === r1 && j === r2) {
          td.style.background = palette.accent;
          td.style.color = '#ffffff';
          td.style.fontWeight = '700';
        } else if (vals.length === 0) {
          td.style.opacity = '0.35';
        } else if (i === r1 || j === r2) {
          td.style.background = palette.accentSoft;
        }
        td.addEventListener('click', () => {
          r1 = i;
          r2 = j;
          render();
        });
        tr.append(td);
      }
      tbody.append(tr);
    }
    table.append(tbody);
    tableWrap.append(table);

    const info = document.createElement('div');
    info.className = 'wiki-viz-info-panel';
    info.innerHTML = `
      <h5 class="wiki-viz-info-title">Система сравнений</h5>
      <div class="wiki-viz-mono">
        x ≡ ${r1} (mod ${m1})<br/>
        x ≡ ${r2} (mod ${m2})
      </div>
      <div>
        ${
          g === 1
            ? `<span style="color:${palette.emerald};font-weight:700">✓ НОД(${m1}, ${m2}) = 1</span> — биекция работает! В каждой ячейке ровно одно число из {0, …, ${M - 1}}.`
            : `<span style="color:${palette.rose};font-weight:700">✗ НОД(${m1}, ${m2}) = ${g} > 1</span> — часть ячеек пуста, решение существует только при r₁ ≡ r₂ (mod ${g}).`
        }
      </div>
      <div><b>Решение:</b> <span class="wiki-viz-mono" style="color:var(--sl-color-accent-high);font-weight:700">
        ${sols.length ? `x ≡ ${sols[0]} (mod ${(m1 * m2) / g})` : 'решений нет'}
      </span></div>
    `;

    split.append(tableWrap, info);
    shell.stage.append(split);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('НОД(m₁, m₂) =', String(g)),
      makeMetric('M = m₁·m₂ =', String(M)),
      makeMetric('Статус:', g === 1 ? 'Изоморфизм' : 'Не взаимно просты'),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}

/* ==========================================================================
   3. Первообразные корни и орбиты степеней g^k mod p
   ========================================================================== */
export function renderModularClock(host: HTMLElement, config: VizConfig): VizCleanup {
  let p = Number(config.p ?? 13);
  let gVal = Number(config.g ?? 2);

  const primes = [5, 7, 11, 13, 17, 19, 23, 29];
  if (!primes.includes(p)) p = 13;

  const shell = createVizShell(host, {
    title: config.title ?? 'Орбиты степеней gᵏ mod p и первообразные корни',
    subtitle:
      config.subtitle ??
      'Сравните, как первообразный корень обходит все p − 1 ненулевых вычетов по модулю p, а остальные элементы замыкаются в меньший цикл.',
    badge: 'Первообразные корни',
  });

  const pSelect = makeSelect({
    label: 'Модуль p:',
    value: String(p),
    options: primes.map((pr) => ({ value: String(pr), label: `p = ${pr}` })),
    onChange: (v) => {
      p = Number(v);
      gVal = Math.min(gVal, p - 1);
      gSlider.input.max = String(p - 1);
      gSlider.setValue(gVal);
      render();
    },
  });

  const gSlider = makeSlider({
    label: 'Основание g =',
    min: 1,
    max: p - 1,
    value: gVal,
    onChange: (v) => {
      gVal = v;
      render();
    },
  });

  shell.controls.append(pSelect.wrap, gSlider.wrap);

  const split = document.createElement('div');
  split.className = 'wiki-viz-split';
  const svgHolder = document.createElement('div');
  svgHolder.style.display = 'flex';
  svgHolder.style.justifyContent = 'center';
  const infoPanel = document.createElement('div');
  infoPanel.className = 'wiki-viz-info-panel';
  split.append(svgHolder, infoPanel);
  shell.stage.append(split);

  function render() {
    const palette = getThemePalette();

    // Compute orbit of gVal mod p
    const orbit: number[] = [];
    const visited = new Set<number>();
    let cur = 1;
    while (!visited.has(cur)) {
      visited.add(cur);
      orbit.push(cur);
      cur = (cur * gVal) % p;
    }
    const order = orbit.length;
    const isPrimRoot = order === p - 1;

    const size = 290;
    const cx = size / 2;
    const cy = size / 2;
    const rad = 112;

    const pos = (val: number) => {
      const idx = val - 1;
      const angle = -Math.PI / 2 + (2 * Math.PI * idx) / (p - 1);
      return { x: cx + rad * Math.cos(angle), y: cy + rad * Math.sin(angle) };
    };

    const edgeColor = isPrimRoot ? palette.accent : palette.blue;
    const edgesSvg = orbit
      .map((v, k) => {
        const from = pos(v);
        const to = pos(orbit[(k + 1) % orbit.length]);
        return `<line x1="${from.x.toFixed(1)}" y1="${from.y.toFixed(1)}" x2="${to.x.toFixed(1)}" y2="${to.y.toFixed(1)}" stroke="${edgeColor}" stroke-width="1.8" opacity="0.72"/>`;
      })
      .join('');

    const nodeR = p > 19 ? 10 : 12;
    const nodesSvg = Array.from({ length: p - 1 }, (_, i) => {
      const val = i + 1;
      const pt = pos(val);
      const inOrbit = visited.has(val);
      const fill =
        val === gVal
          ? palette.accent
          : inOrbit
            ? isPrimRoot
              ? palette.accentSoft
              : palette.blueSoft
            : palette.surface;
      const stroke = inOrbit ? edgeColor : palette.grid;
      const txtCol = val === gVal ? '#ffffff' : inOrbit ? palette.text : palette.muted;
      return `<g data-g="${val}" style="cursor:pointer">
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${nodeR}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
        <text x="${pt.x.toFixed(1)}" y="${(pt.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="${p > 19 ? 9.5 : 10.5}" font-family="var(--sl-font-mono)" font-weight="700" fill="${txtCol}">${val}</text>
      </g>`;
    }).join('');

    svgHolder.innerHTML = `<svg viewBox="0 0 ${size} ${size}" width="280" height="280" style="background:${palette.bg};border-radius:10px;border:1px solid var(--sl-color-hairline-light)">
      <circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${palette.grid}" stroke-width="1.4"/>
      ${edgesSvg}
      ${nodesSvg}
    </svg>`;

    svgHolder.querySelectorAll<SVGGElement>('g[data-g]').forEach((node) => {
      node.addEventListener('click', () => {
        gVal = Number(node.dataset.g ?? 1);
        gSlider.setValue(gVal);
        render();
      });
    });

    // All primitive roots of p
    const primRoots: number[] = [];
    for (let cand = 1; cand < p; cand += 1) {
      let c = 1;
      let o = 0;
      do {
        c = (c * cand) % p;
        o += 1;
      } while (c !== 1 && o <= p);
      if (o === p - 1) primRoots.push(cand);
    }

    infoPanel.innerHTML = `
      <h5 class="wiki-viz-info-title">g = ${gVal} по модулю p = ${p}</h5>
      <div style="font-weight:700;color:${isPrimRoot ? palette.emerald : palette.amber}">
        ${isPrimRoot ? '✓ Первообразный корень! Порождает всю группу ℤ*p.' : `Не первообразный: порядок ${order} делит ${p - 1}.`}
      </div>
      <div><b>Цикл степеней g⁰, g¹, …:</b><br/>
        <span class="wiki-viz-mono">${orbit.join(' → ')} → 1</span>
      </div>
      <div><b>Все первообразные корни mod ${p}</b> (всего φ(${p - 1}) = ${primRoots.length}):<br/>
        <span class="wiki-viz-mono">${primRoots.join(', ')}</span>
      </div>
    `;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('ord_p(g) =', String(order)),
      makeMetric('φ(p) =', String(p - 1)),
      makeMetric('Ферма:', `${gVal}^${p - 1} ≡ ${modPow(gVal, p - 1, p)} (mod ${p})`),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => {
    host.removeEventListener('wiki-viz-theme', onTheme);
  };
}

/* ==========================================================================
   4. Квадратичные вычеты и символ Лежандра
   ========================================================================== */
export function renderQuadraticResidues(host: HTMLElement, config: VizConfig): VizCleanup {
  let p = Number(config.p ?? 13);
  const primes = [5, 7, 11, 13, 17, 19, 23];
  if (!primes.includes(p)) p = 13;

  const shell = createVizShell(host, {
    title: config.title ?? 'Квадратичные вычеты и символ Лежандра (a/p)',
    subtitle:
      config.subtitle ??
      'Половина ненулевых вычетов по простому модулю p — квадраты (QR), половина — невычеты (QNR). Проверьте критерий Эйлера a^((p−1)/2) ≡ (a/p).',
    badge: 'Квадратичные вычеты',
  });

  const pSelect = makeSelect({
    label: 'Простое p:',
    value: String(p),
    options: primes.map((pr) => ({ value: String(pr), label: `p = ${pr}` })),
    onChange: (v) => {
      p = Number(v);
      render();
    },
  });

  shell.controls.append(pSelect.wrap);

  function render() {
    const palette = getThemePalette();
    const rootsOf = new Map<number, number[]>();
    for (let x = 1; x < p; x += 1) {
      const sq = (x * x) % p;
      const arr = rootsOf.get(sq) ?? [];
      arr.push(x);
      rootsOf.set(sq, arr);
    }

    const qrs: number[] = [];
    const qnrs: number[] = [];
    const rows: string[] = [];
    const half = (p - 1) / 2;

    for (let a = 1; a < p; a += 1) {
      const roots = rootsOf.get(a);
      const isQR = Boolean(roots);
      if (isQR) qrs.push(a);
      else qnrs.push(a);
      const euler = modPow(a, half, p);
      const sym = isQR ? '+1' : '−1';
      rows.push(`<tr style="background:${isQR ? palette.emeraldSoft : 'transparent'}">
        <td><b>${a}</b></td>
        <td style="color:${isQR ? palette.emerald : palette.rose};font-weight:700">${sym}</td>
        <td>${euler === p - 1 ? `${euler} ≡ −1` : String(euler)}</td>
        <td>${roots ? `±${roots[0]} (${roots.join(', ')})` : 'нет'}</td>
      </tr>`);
    }

    const minusOneQR = p % 4 === 1;
    const twoQR = p % 8 === 1 || p % 8 === 7;

    shell.stage.innerHTML = `
      <div class="wiki-viz-split">
        <div class="wiki-viz-table-wrap" style="max-height:280px;overflow-y:auto">
          <table class="wiki-viz-table">
            <thead><tr><th>a</th><th>(a/${p})</th><th>a^${half} mod ${p}</th><th>Корни x²≡a</th></tr></thead>
            <tbody>${rows.join('')}</tbody>
          </table>
        </div>
        <div class="wiki-viz-info-panel">
          <h5 class="wiki-viz-info-title">Сводка для p = ${p}</h5>
          <div><b>Квадратичные вычеты (${qrs.length}):</b><br/><span class="wiki-viz-mono" style="color:${palette.emerald}">${qrs.join(', ')}</span></div>
          <div><b>Невычеты (${qnrs.length}):</b><br/><span class="wiki-viz-mono" style="color:${palette.rose}">${qnrs.join(', ')}</span></div>
          <div><b>(−1 / ${p}) = ${minusOneQR ? '+1' : '−1'}</b> <span style="color:var(--sl-color-gray-3)">(p ≡ ${p % 4} mod 4)</span></div>
          <div><b>(2 / ${p}) = ${twoQR ? '+1' : '−1'}</b> <span style="color:var(--sl-color-gray-3)">(p ≡ ${p % 8} mod 8)</span></div>
        </div>
      </div>
    `;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('QR:', String(qrs.length)),
      makeMetric('QNR:', String(qnrs.length)),
      makeMetric('p mod 4 =', String(p % 4)),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}

/* ==========================================================================
   5. Цепные дроби и подходящие дроби
   ========================================================================== */
export function renderContinuedFraction(host: HTMLElement, config: VizConfig): VizCleanup {
  const presets: Record<string, { label: string; value: number }> = {
    phi: { label: 'φ = (1+√5)/2', value: (1 + Math.sqrt(5)) / 2 },
    sqrt2: { label: '√2', value: Math.SQRT2 },
    pi: { label: 'π', value: Math.PI },
    e: { label: 'e', value: Math.E },
    sqrt3: { label: '√3', value: Math.sqrt(3) },
  };

  let targetKey = String(config.preset ?? 'pi');
  let depth = Number(config.depth ?? 6);

  const shell = createVizShell(host, {
    title: config.title ?? 'Цепные дроби и сходимость подходящих дробей pₖ/qₖ',
    subtitle:
      config.subtitle ??
      'Чётные подходящие дроби приближают число α снизу, нечётные — сверху, с точностью лучше 1/(qₖ·qₖ₊₁).',
    badge: 'Цепные дроби',
  });

  const sel = makeSelect({
    label: 'Число α:',
    value: targetKey,
    options: Object.entries(presets).map(([k, v]) => ({ value: k, label: v.label })),
    onChange: (v) => { targetKey = v; render(); },
  });

  const sDepth = makeSlider({
    label: 'Глубина k =',
    min: 2,
    max: 8,
    value: depth,
    onChange: (v) => { depth = v; render(); },
  });

  shell.controls.append(sel.wrap, sDepth.wrap);

  const canvasHolder = document.createElement('div');
  const tableHolder = document.createElement('div');
  tableHolder.style.marginTop = '0.85rem';
  shell.stage.append(canvasHolder, tableHolder);

  const { canvas, getSize } = createHiDPICanvas(canvasHolder, 150);

  function render() {
    const palette = getThemePalette();
    const target = presets[targetKey]?.value ?? Math.PI;

    const aList: number[] = [];
    let rem = target;
    for (let i = 0; i < depth; i += 1) {
      const ai = Math.floor(rem);
      aList.push(ai);
      const frac = rem - ai;
      if (frac < 1e-12) break;
      rem = 1 / frac;
    }

    const convs: Array<{ k: number; a: number; p: number; q: number; val: number; err: number }> = [];
    let pPrev2 = 0;
    let pPrev1 = 1;
    let qPrev2 = 1;
    let qPrev1 = 0;
    aList.forEach((ak, k) => {
      const pk = ak * pPrev1 + pPrev2;
      const qk = ak * qPrev1 + qPrev2;
      const val = pk / qk;
      convs.push({ k, a: ak, p: pk, q: qk, val, err: Math.abs(target - val) });
      pPrev2 = pPrev1;
      pPrev1 = pk;
      qPrev2 = qPrev1;
      qPrev1 = qk;
    });

    // Draw zooming number line around target
    const { w, h } = getSize();
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, w, h);

      const maxSpan = Math.max(0.05, ...convs.slice(0, 4).map((c) => c.err)) * 1.25;
      const xMin = target - maxSpan;
      const xMax = target + maxSpan;
      const toX = (v: number) => 28 + ((v - xMin) / (xMax - xMin)) * (w - 56);
      const midY = h * 0.56;

      // Axis
      ctx.strokeStyle = palette.axis;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, midY);
      ctx.lineTo(w - 20, midY);
      ctx.stroke();

      // Target vertical line
      const tx = toX(target);
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(tx, 18);
      ctx.lineTo(tx, h - 18);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = palette.accent;
      ctx.font = '700 12px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`α ≈ ${target.toFixed(6)}`, tx, 14);

      // Convergents
      convs.forEach((c, idx) => {
        const cx = Math.max(24, Math.min(w - 24, toX(c.val)));
        const isEven = c.k % 2 === 0;
        const col = isEven ? palette.blue : palette.emerald;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, midY, idx === convs.length - 1 ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fill();

        if (idx < 4 || idx === convs.length - 1) {
          const ly = isEven ? midY + 22 + (idx % 2) * 12 : midY - 18 - (idx % 2) * 12;
          ctx.font = '600 10.5px JetBrains Mono, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${c.p}/${c.q}`, cx, ly);
        }
      });
    }

    tableHolder.innerHTML = `
      <div class="wiki-viz-table-wrap">
        <table class="wiki-viz-table">
          <thead><tr><th>k</th><th>aₖ</th><th>pₖ / qₖ</th><th>Десятичное значение</th><th>|α − pₖ/qₖ|</th></tr></thead>
          <tbody>
            ${convs
              .map(
                (c) => `<tr>
                  <td>${c.k}</td>
                  <td>${c.a}</td>
                  <td style="font-weight:700;color:${c.k % 2 === 0 ? palette.blue : palette.emerald}">${c.p}/${c.q}</td>
                  <td>${c.val.toFixed(7)}</td>
                  <td>${c.err.toExponential(2)}</td>
                </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Разложение:', `[${aList[0]}; ${aList.slice(1).join(', ')}, …]`),
      makeMetric('Лучшая дробь:', `${convs[convs.length - 1].p}/${convs[convs.length - 1].q}`),
    );
    shell.footer.append(metrics);
  }

  render();
  const ro = new ResizeObserver(() => render());
  ro.observe(canvasHolder);
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => {
    ro.disconnect();
    host.removeEventListener('wiki-viz-theme', onTheme);
  };
}

/* ==========================================================================
   6. Решето Эратосфена и распределение простых чисел
   ========================================================================== */
export function renderSieve(host: HTMLElement, config: VizConfig): VizCleanup {
  let limit = Number(config.limit ?? 100);
  let activePrime = 2;

  const shell = createVizShell(host, {
    title: config.title ?? 'Решето Эратосфена и асимптотика π(x) ~ x / ln x',
    subtitle:
      config.subtitle ??
      'Кликните на любое простое число p ≤ √N, чтобы увидеть вычёркивание его кратных p², p²+p, …',
    badge: 'Простые числа',
  });

  const sLim = makeSlider({
    label: 'N =',
    min: 30,
    max: 120,
    step: 10,
    value: limit,
    onChange: (v) => {
      limit = v;
      if (activePrime * activePrime > limit) activePrime = 2;
      render();
    },
  });

  const nextBtn = makeButton('Следующее простое →', () => {
    let cand = activePrime + 1;
    while (cand * cand <= limit && !isPrime(cand)) cand += 1;
    activePrime = cand * cand <= limit ? cand : 2;
    render();
  });

  shell.controls.append(sLim.wrap, nextBtn);

  function render() {
    const grid = document.createElement('div');
    grid.className = 'wiki-viz-sieve-grid';

    let primeCount = 0;
    for (let n = 1; n <= limit; n += 1) {
      const cell = document.createElement('div');
      cell.className = 'wiki-viz-sieve-cell';
      cell.textContent = String(n);

      const prime = isPrime(n);
      if (prime) primeCount += 1;

      if (n === 1) {
        cell.classList.add('is-composite');
      } else if (n === activePrime) {
        cell.classList.add('is-active-prime');
      } else if (n > activePrime && n % activePrime === 0) {
        cell.classList.add('is-current-multiple');
      } else if (prime) {
        cell.classList.add('is-prime');
      } else {
        cell.classList.add('is-composite');
      }

      if (prime && n * n <= limit) {
        cell.title = `Вычеркнуть кратные ${n}`;
        cell.addEventListener('click', () => {
          activePrime = n;
          render();
        });
      }

      grid.append(cell);
    }

    shell.stage.innerHTML = '';
    shell.stage.append(grid);

    const approx = limit / Math.log(limit);
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Активный шаг:', `p = ${activePrime} (кратные с ${activePrime * activePrime})`),
      makeMetric(`π(${limit}) =`, String(primeCount)),
      makeMetric('N / ln N ≈', approx.toFixed(1)),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}
