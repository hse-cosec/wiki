import {
  createVizShell,
  gcd,
  getThemePalette,
  makeMetric,
  makePills,
  makeSelect,
  makeSlider,
  mod,
  type VizCleanup,
  type VizConfig,
} from './shared';

interface FiniteGroup {
  name: string;
  opSymbol: string;
  elements: string[];
  identity: number;
  op: (i: number, j: number) => number;
  isRing?: boolean;
  isDihedralN?: number;
}

function buildGroup(kind: string, n: number, m = 3): FiniteGroup {
  if (kind === 'Z_n') {
    const els = Array.from({ length: n }, (_, i) => String(i));
    return {
      name: `ℤ${n}(+)`,
      opSymbol: '+',
      elements: els,
      identity: 0,
      op: (i, j) => (i + j) % n,
    };
  }
  if (kind === 'Z_n_mul') {
    const units: number[] = [];
    for (let i = 1; i < n; i += 1) {
      if (gcd(i, n) === 1) units.push(i);
    }
    const idxOf = new Map(units.map((u, idx) => [u, idx]));
    return {
      name: `ℤ*${n}(×)`,
      opSymbol: '×',
      elements: units.map(String),
      identity: 0,
      op: (i, j) => idxOf.get((units[i] * units[j]) % n) ?? 0,
    };
  }
  if (kind === 'ring_Z_n') {
    const els = Array.from({ length: n }, (_, i) => String(i));
    return {
      name: `Кольцо ℤ${n}(×)`,
      opSymbol: '×',
      elements: els,
      identity: 1 % n,
      op: (i, j) => (i * j) % n,
      isRing: true,
    };
  }
  if (kind === 'D_n') {
    const dn = Math.max(3, Math.min(6, n));
    const els: string[] = [];
    for (let k = 0; k < dn; k += 1) els.push(k === 0 ? 'e' : k === 1 ? 'r' : `r${k}`);
    for (let k = 0; k < dn; k += 1) els.push(k === 0 ? 's' : k === 1 ? 'sr' : `sr${k}`);
    return {
      name: `D${dn}`,
      opSymbol: '∘',
      elements: els,
      identity: 0,
      isDihedralN: dn,
      op: (i, j) => {
        const si = i >= dn ? 1 : 0;
        const ri = i % dn;
        const sj = j >= dn ? 1 : 0;
        const rj = j % dn;
        // (s^si r^ri)(s^sj r^rj): if sj=0 -> s^si r^(ri+rj); if sj=1 -> s^(si^1) r^(rj - ri)
        const sOut = si ^ sj;
        const rOut = sj === 0 ? mod(ri + rj, dn) : mod(rj - ri, dn);
        return sOut * dn + rOut;
      },
    };
  }
  if (kind === 'S_3') {
    // Permutations of [0,1,2]
    const perms = [
      [0, 1, 2], // e
      [1, 2, 0], // (123)
      [2, 0, 1], // (132)
      [1, 0, 2], // (12)
      [2, 1, 0], // (13)
      [0, 2, 1], // (23)
    ];
    const labels = ['e', '(123)', '(132)', '(12)', '(13)', '(23)'];
    const findPerm = (p: number[]) =>
      perms.findIndex((q) => q[0] === p[0] && q[1] === p[1] && q[2] === p[2]);
    return {
      name: 'S₃',
      opSymbol: '∘',
      elements: labels,
      identity: 0,
      op: (i, j) => {
        const a = perms[i];
        const b = perms[j];
        return findPerm([a[b[0]], a[b[1]], a[b[2]]]);
      },
    };
  }
  // Z_m x Z_n
  const mm = Math.max(2, Math.min(5, m));
  const nn = Math.max(2, Math.min(5, n));
  const els: string[] = [];
  for (let a = 0; a < mm; a += 1) {
    for (let b = 0; b < nn; b += 1) {
      els.push(`(${a},${b})`);
    }
  }
  return {
    name: `ℤ${mm} × ℤ${nn}`,
    opSymbol: '+',
    elements: els,
    identity: 0,
    op: (i, j) => {
      const a1 = Math.floor(i / nn);
      const b1 = i % nn;
      const a2 = Math.floor(j / nn);
      const b2 = j % nn;
      return ((a1 + a2) % mm) * nn + ((b1 + b2) % nn);
    },
  };
}

function generateSubgroup(g: FiniteGroup, el: number): number[] {
  if (g.isRing) return [el];
  const seen = new Set<number>();
  const list: number[] = [];
  let cur = g.identity;
  for (let step = 0; step < g.elements.length + 1; step += 1) {
    if (!seen.has(cur)) {
      seen.add(cur);
      list.push(cur);
    }
    cur = g.op(cur, el);
    if (cur === g.identity) break;
  }
  return list;
}

function computeCosets(g: FiniteGroup, subgroup: number[]): number[][] {
  const assigned = new Set<number>();
  const cosets: number[][] = [];
  for (let a = 0; a < g.elements.length; a += 1) {
    if (assigned.has(a)) continue;
    const coset: number[] = [];
    for (const h of subgroup) {
      const prod = g.op(a, h);
      if (!assigned.has(prod)) {
        assigned.add(prod);
        coset.push(prod);
      }
    }
    cosets.push(coset);
  }
  return cosets;
}

function renderDihedralSvg(dn: number, selectedIdx: number, palette: ReturnType<typeof getThemePalette>): string {
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const r = 56;
  const isFlip = selectedIdx >= dn;
  const rot = selectedIdx % dn;

  const pts = (i: number) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / dn;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const polyPts = Array.from({ length: dn }, (_, i) => {
    const p = pts(i);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  // Vertex i moves to image(i)
  const nodes = Array.from({ length: dn }, (_, i) => {
    const img = isFlip ? mod(rot - i, dn) : mod(i + rot, dn);
    const p = pts(img);
    const fill = i === 0 ? palette.accent : i === 1 ? palette.blue : palette.surface;
    const stroke = i === 0 ? palette.accent : i === 1 ? palette.blue : palette.axis;
    const textCol = i <= 1 ? '#ffffff' : palette.text;
    return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
      <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-family="var(--sl-font-mono)" font-weight="700" fill="${textCol}">${i + 1}</text>`;
  }).join('');

  let axisLine = '';
  if (isFlip) {
    const a = -Math.PI / 2 + (Math.PI * rot) / dn;
    const x1 = cx + 70 * Math.cos(a);
    const y1 = cy + 70 * Math.sin(a);
    const x2 = cx - 70 * Math.cos(a);
    const y2 = cy - 70 * Math.sin(a);
    axisLine = `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${palette.rose}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  }

  return `<svg viewBox="0 0 ${size} ${size}" width="150" height="150" style="display:block;margin:0 auto;">
    ${axisLine}
    <polygon points="${polyPts}" fill="${palette.accentSoft}" stroke="${palette.accent}" stroke-width="2"/>
    ${nodes}
  </svg>`;
}

export function renderGroupExplorer(host: HTMLElement, config: VizConfig): VizCleanup {
  let groupKind = String(config.group ?? 'Z_n');
  let nVal = Number(config.n ?? (groupKind === 'Z_n_mul' ? 12 : groupKind === 'D_n' ? 4 : 6));
  let mVal = Number(config.m ?? 2);
  let selectedEl = Number(config.selected ?? (groupKind === 'ring_Z_n' ? 2 : 1));
  let colorCosets = Boolean(config.showCosets ?? true);

  const shell = createVizShell(host, {
    title: config.title ?? 'Исследователь конечных групп и таблицы Кэли',
    subtitle:
      config.subtitle ??
      'Кликните на любой элемент в заголовке таблицы, чтобы увидеть его циклическую подгруппу ⟨g⟩, порядок и смежные классы (теорема Лагранжа).',
    badge: 'Алгебра',
  });

  const groupSelect = makeSelect({
    label: 'Структура:',
    value: groupKind,
    options: [
      { value: 'Z_n', label: 'ℤₙ (+)' },
      { value: 'Z_n_mul', label: 'ℤₙ* (×)' },
      { value: 'D_n', label: 'Dₙ (диэдр)' },
      { value: 'S_3', label: 'S₃ (перестановки)' },
      { value: 'Z_m_x_Z_n', label: 'ℤₘ × ℤₙ' },
      { value: 'ring_Z_n', label: 'Кольцо ℤₙ (×)' },
    ],
    onChange: (v) => {
      groupKind = v;
      if (groupKind === 'Z_n_mul' && nVal < 5) nVal = 10;
      if (groupKind === 'D_n') nVal = Math.max(3, Math.min(6, nVal));
      if (groupKind === 'Z_m_x_Z_n') nVal = Math.max(2, Math.min(4, nVal));
      selectedEl = 1;
      syncControls();
      render();
    },
  });

  const nSlider = makeSlider({
    label: 'n =',
    min: 2,
    max: 12,
    value: nVal,
    onChange: (v) => {
      nVal = v;
      selectedEl = 1;
      render();
    },
  });

  const mSlider = makeSlider({
    label: 'm =',
    min: 2,
    max: 4,
    value: mVal,
    onChange: (v) => {
      mVal = v;
      selectedEl = 1;
      render();
    },
  });

  const cosetPills = makePills({
    value: colorCosets ? 'cosets' : 'plain',
    options: [
      { value: 'cosets', label: 'Смежные классы' },
      { value: 'plain', label: 'Без раскраски' },
    ],
    onChange: (v) => {
      colorCosets = v === 'cosets';
      render();
    },
  });

  shell.controls.append(groupSelect.wrap, nSlider.wrap, mSlider.wrap, cosetPills.wrap);

  function syncControls() {
    if (groupKind === 'S_3') {
      nSlider.wrap.style.display = 'none';
      mSlider.wrap.style.display = 'none';
    } else if (groupKind === 'Z_m_x_Z_n') {
      nSlider.wrap.style.display = '';
      nSlider.input.min = '2';
      nSlider.input.max = '4';
      nVal = Math.max(2, Math.min(4, nVal));
      nSlider.setValue(nVal);
      mSlider.wrap.style.display = '';
    } else if (groupKind === 'D_n') {
      nSlider.wrap.style.display = '';
      nSlider.input.min = '3';
      nSlider.input.max = '6';
      nVal = Math.max(3, Math.min(6, nVal));
      nSlider.setValue(nVal);
      mSlider.wrap.style.display = 'none';
    } else if (groupKind === 'Z_n_mul') {
      nSlider.wrap.style.display = '';
      nSlider.input.min = '3';
      nSlider.input.max = '16';
      nVal = Math.max(3, Math.min(16, nVal));
      nSlider.setValue(nVal);
      mSlider.wrap.style.display = 'none';
    } else {
      nSlider.wrap.style.display = '';
      nSlider.input.min = '2';
      nSlider.input.max = '12';
      nVal = Math.max(2, Math.min(12, nVal));
      nSlider.setValue(nVal);
      mSlider.wrap.style.display = 'none';
    }
    cosetPills.wrap.style.display = groupKind === 'ring_Z_n' ? 'none' : '';
  }

  function render() {
    const palette = getThemePalette();
    const g = buildGroup(groupKind, nVal, mVal);
    if (selectedEl >= g.elements.length) selectedEl = 0;

    const subgroup = generateSubgroup(g, selectedEl);
    const cosets = g.isRing ? [] : computeCosets(g, subgroup);
    const cosetColorMap = new Map<number, string>();
    cosets.forEach((c, idx) => {
      const col = palette.cosets[idx % palette.cosets.length];
      for (const x of c) cosetColorMap.set(x, col);
    });

    // Check abelian
    let isAbelian = true;
    for (let i = 0; i < g.elements.length && isAbelian; i += 1) {
      for (let j = i + 1; j < g.elements.length; j += 1) {
        if (g.op(i, j) !== g.op(j, i)) {
          isAbelian = false;
          break;
        }
      }
    }

    // Build table + info panel
    shell.stage.innerHTML = '';
    const split = document.createElement('div');
    split.className = 'wiki-viz-split';

    const tableWrap = document.createElement('div');
    tableWrap.className = 'wiki-viz-table-wrap';

    const table = document.createElement('table');
    table.className = 'wiki-viz-table wiki-viz-cayley';

    const thead = document.createElement('thead');
    const headRow = document.createElement('tr');
    const corner = document.createElement('th');
    corner.textContent = g.opSymbol;
    headRow.append(corner);

    g.elements.forEach((el, j) => {
      const th = document.createElement('th');
      th.textContent = el;
      th.className = 'is-clickable' + (j === selectedEl ? ' is-selected' : '');
      th.title = `Выбрать элемент ${el}`;
      th.addEventListener('click', () => {
        selectedEl = j;
        render();
      });
      headRow.append(th);
    });
    thead.append(headRow);
    table.append(thead);

    const tbody = document.createElement('tbody');
    g.elements.forEach((rowEl, i) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.textContent = rowEl;
      th.className = 'is-clickable' + (i === selectedEl ? ' is-selected' : '');
      th.addEventListener('click', () => {
        selectedEl = i;
        render();
      });
      tr.append(th);

      g.elements.forEach((_, j) => {
        const res = g.op(i, j);
        const td = document.createElement('td');
        td.textContent = g.elements[res];
        td.className = 'is-clickable';
        if (g.isRing) {
          if (res === 0 && i !== 0 && j !== 0) {
            td.style.background = palette.roseSoft;
            td.style.color = palette.rose;
            td.style.fontWeight = '700';
          } else if (res === 1) {
            td.style.background = palette.emeraldSoft;
            td.style.color = palette.emerald;
            td.style.fontWeight = '700';
          }
        } else {
          if (colorCosets) {
            const bg = cosetColorMap.get(res);
            if (bg) td.style.background = bg;
          }
          if (res === g.identity) td.classList.add('is-identity');
        }
        if (i === selectedEl || j === selectedEl) {
          td.style.fontWeight = '700';
        }
        td.addEventListener('click', () => {
          selectedEl = res;
          render();
        });
        tr.append(td);
      });
      tbody.append(tr);
    });
    table.append(tbody);
    tableWrap.append(table);

    // Info panel
    const info = document.createElement('div');
    info.className = 'wiki-viz-info-panel';

    if (g.isRing) {
      const units: number[] = [];
      const zeroDivs: number[] = [];
      for (let x = 1; x < nVal; x += 1) {
        if (gcd(x, nVal) === 1) units.push(x);
        else zeroDivs.push(x);
      }
      const isField = zeroDivs.length === 0 && nVal > 1;
      info.innerHTML = `
        <h5 class="wiki-viz-info-title">Анализ кольца ℤ<sub>${nVal}</sub></h5>
        <div><b>Статус:</b> ${isField ? '<span style="color:var(--sl-color-accent-high)">Поле 𝔽<sub>' + nVal + '</sub></span> (нет делителей нуля!)' : 'Коммутативное кольцо с делителями нуля'}</div>
        <div><b>Обратимые элементы (ℤ<sub>${nVal}</sub>*):</b><br/><span class="wiki-viz-mono">{ ${units.join(', ')} }</span> (всего φ(${nVal}) = ${units.length})</div>
        <div><b>Делители нуля:</b><br/><span class="wiki-viz-mono">${zeroDivs.length ? '{ ' + zeroDivs.join(', ') + ' }' : 'нет'}</span></div>
        <div style="font-size:0.78rem;color:var(--sl-color-gray-3)">Зелёные ячейки — обратные пары (a·b ≡ 1), красные — обнуление ненулевых элементов (a·b ≡ 0).</div>
      `;
    } else {
      const elName = g.elements[selectedEl];
      let invIdx = g.identity;
      for (let j = 0; j < g.elements.length; j += 1) {
        if (g.op(selectedEl, j) === g.identity) {
          invIdx = j;
          break;
        }
      }
      const order = subgroup.length;
      const index = g.elements.length / order;
      const isCyclicGen = order === g.elements.length;

      let dihedralHtml = '';
      if (g.isDihedralN) {
        dihedralHtml = `<div>${renderDihedralSvg(g.isDihedralN, selectedEl, palette)}</div>`;
      }

      const cosetLines = cosets
        .map((c, idx) => {
          const bg = palette.cosets[idx % palette.cosets.length];
          return `<span class="wiki-viz-tag" style="background:${bg}">${c.map((x) => g.elements[x]).join(', ')}</span>`;
        })
        .join('');

      info.innerHTML = `
        <h5 class="wiki-viz-info-title">Элемент g = ${elName}</h5>
        ${dihedralHtml}
        <div><b>Подгруппа ⟨${elName}⟩:</b> <span class="wiki-viz-mono">{ ${subgroup.map((x) => g.elements[x]).join(', ')} }</span></div>
        <div><b>Порядок:</b> <span class="wiki-viz-mono">ord(${elName}) = ${order}</span> ${isCyclicGen ? '· <b>порождающий!</b>' : ''}</div>
        <div><b>Обратный:</b> <span class="wiki-viz-mono">${elName}⁻¹ = ${g.elements[invIdx]}</span></div>
        <div><b>Смежные классы (индекс [G:H] = ${index}):</b></div>
        <div class="wiki-viz-tag-list">${cosetLines}</div>
      `;
    }

    split.append(tableWrap, info);
    shell.stage.append(split);

    // Footer metrics
    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('|G| =', String(g.elements.length)),
      makeMetric('Абелева:', isAbelian ? 'Да' : 'Нет'),
    );
    if (!g.isRing) {
      metrics.append(
        makeMetric('Лагранж:', `${g.elements.length} = ${subgroup.length} × ${g.elements.length / subgroup.length}`),
      );
      if (groupKind === 'Z_m_x_Z_n') {
        const cyc = gcd(mVal, nVal) === 1;
        metrics.append(makeMetric('Циклическая:', cyc ? `Да (НОД(${mVal},${nVal})=1)` : `Нет (НОД(${mVal},${nVal})=${gcd(mVal, nVal)})`));
      }
    }
    shell.footer.append(metrics);
  }

  syncControls();
  render();

  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}

/* ==========================================================================
   Конечные поля F_{p^n} и многочлены над F_p
   ========================================================================== */

interface FieldPreset {
  id: string;
  label: string;
  p: number;
  deg: number;
  modPoly: number[]; // [c0, c1, ..., c_deg], monic
  modStr: string;
}

const FIELD_PRESETS: FieldPreset[] = [
  { id: 'f4', label: '𝔽₄ = 𝔽₂[x]/(x²+x+1)', p: 2, deg: 2, modPoly: [1, 1, 1], modStr: 'x² + x + 1' },
  { id: 'f8', label: '𝔽₈ = 𝔽₂[x]/(x³+x+1)', p: 2, deg: 3, modPoly: [1, 1, 0, 1], modStr: 'x³ + x + 1' },
  { id: 'f9', label: '𝔽₉ = 𝔽₃[x]/(x²+1)', p: 3, deg: 2, modPoly: [1, 0, 1], modStr: 'x² + 1' },
  { id: 'f16', label: '𝔽₁₆ = 𝔽₂[x]/(x⁴+x+1)', p: 2, deg: 4, modPoly: [1, 1, 0, 0, 1], modStr: 'x⁴ + x + 1' },
];

function polyAdd(a: number[], b: number[], p: number): number[] {
  const len = Math.max(a.length, b.length);
  const res = new Array<number>(len).fill(0);
  for (let i = 0; i < len; i += 1) {
    res[i] = mod((a[i] ?? 0) + (b[i] ?? 0), p);
  }
  return res;
}

function polyMulMod(a: number[], b: number[], modPoly: number[], p: number): number[] {
  const deg = modPoly.length - 1;
  const prod = new Array<number>(a.length + b.length).fill(0);
  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) {
      prod[i + j] = mod(prod[i + j] + a[i] * b[j], p);
    }
  }
  for (let i = prod.length - 1; i >= deg; i -= 1) {
    const c = prod[i];
    if (c === 0) continue;
    for (let j = 0; j <= deg; j += 1) {
      prod[i - deg + j] = mod(prod[i - deg + j] - c * modPoly[j], p);
    }
  }
  return prod.slice(0, deg);
}

function formatPoly(coeffs: number[], varName = 'α'): string {
  const terms: string[] = [];
  for (let i = coeffs.length - 1; i >= 0; i -= 1) {
    const c = coeffs[i];
    if (!c) continue;
    if (i === 0) terms.push(String(c));
    else if (i === 1) terms.push(c === 1 ? varName : `${c}${varName}`);
    else terms.push(c === 1 ? `${varName}^${i}` : `${c}${varName}^${i}`);
  }
  return terms.length ? terms.join(' + ') : '0';
}

function polyKey(coeffs: number[]): string {
  return coeffs.join(',');
}

export function renderFiniteField(host: HTMLElement, config: VizConfig): VizCleanup {
  const mode = String(config.mode ?? 'extension');

  if (mode === 'poly-irred') {
    return renderPolyIrreducibility(host, config);
  }

  let presetId = String(config.field ?? 'f8');
  let selectedPow = 1;

  const shell = createVizShell(host, {
    title: config.title ?? 'Исследователь конечных полей 𝔽q = 𝔽p[x]/(f(x))',
    subtitle:
      config.subtitle ??
      'Кликните на степень примитивного элемента αᵏ, чтобы увидеть его полиномиальную запись, обратный элемент и действие автоморфизма Фробениуса x ↦ xᵖ.',
    badge: 'Конечные поля',
  });

  const fieldSelect = makeSelect({
    label: 'Поле:',
    value: presetId,
    options: FIELD_PRESETS.map((f) => ({ value: f.id, label: f.label })),
    onChange: (v) => {
      presetId = v;
      selectedPow = 1;
      render();
    },
  });

  shell.controls.append(fieldSelect.wrap);

  function render() {
    const palette = getThemePalette();
    const preset = FIELD_PRESETS.find((f) => f.id === presetId) ?? FIELD_PRESETS[1];
    const q = Math.pow(preset.p, preset.deg);
    const multOrder = q - 1;

    // Find primitive element (try x first, then x+1 for F_9)
    let gen = new Array<number>(preset.deg).fill(0);
    gen[1] = 1; // α
    const buildPowers = (g: number[]) => {
      const one = new Array<number>(preset.deg).fill(0);
      one[0] = 1;
      const list: number[][] = [one];
      let cur = one;
      for (let k = 1; k < multOrder; k += 1) {
        cur = polyMulMod(cur, g, preset.modPoly, preset.p);
        list.push(cur);
      }
      return list;
    };

    let powers = buildPowers(gen);
    const unique = new Set(powers.map(polyKey));
    if (unique.size < multOrder) {
      // Try α + 1 (e.g., for F_9 = F_3[x]/(x^2+1), x has order 4, x+1 has order 8!)
      gen = new Array<number>(preset.deg).fill(0);
      gen[0] = 1;
      gen[1] = 1;
      powers = buildPowers(gen);
    }

    const genStr = formatPoly(gen, 'x');
    const powByKey = new Map(powers.map((poly, k) => [polyKey(poly), k]));

    // Frobenius of selected element: (g^k)^p = g^(k*p mod (q-1))
    const frobPow = (selectedPow * preset.p) % multOrder;
    const invPow = mod(-selectedPow, multOrder);

    // Build SVG multiplicative cycle
    const size = 280;
    const cx = size / 2;
    const cy = size / 2;
    const rad = 104;

    const svgNodes = powers
      .map((poly, k) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * k) / multOrder;
        const x = cx + rad * Math.cos(angle);
        const y = cy + rad * Math.sin(angle);
        const isSel = k === selectedPow;
        const isFrob = k === frobPow;
        const isInv = k === invPow;
        const fill = isSel
          ? palette.accent
          : isFrob
            ? palette.blue
            : isInv
              ? palette.emerald
              : palette.surface;
        const stroke = isSel
          ? palette.accent
          : isFrob
            ? palette.blue
            : isInv
              ? palette.emerald
              : palette.axis;
        const txtCol = isSel || isFrob || isInv ? '#ffffff' : palette.text;
        return `<g data-pow="${k}" style="cursor:pointer">
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${multOrder > 10 ? 15 : 19}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="${multOrder > 10 ? 10 : 11}" font-family="var(--sl-font-mono)" font-weight="700" fill="${txtCol}">g^${k}</text>
        </g>`;
      })
      .join('');

    // Frobenius arrow
    const a1 = -Math.PI / 2 + (2 * Math.PI * selectedPow) / multOrder;
    const a2 = -Math.PI / 2 + (2 * Math.PI * frobPow) / multOrder;
    const rArrow = rad - 22;
    const x1 = cx + rArrow * Math.cos(a1);
    const y1 = cy + rArrow * Math.sin(a1);
    const x2 = cx + rArrow * Math.cos(a2);
    const y2 = cy + rArrow * Math.sin(a2);

    const frobLine =
      selectedPow !== frobPow
        ? `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${palette.blue}" stroke-width="2" stroke-dasharray="4 3"/>`
        : '';

    // Trace: sum_{i=0}^{deg-1} el^(p^i)
    let tracePoly = new Array<number>(preset.deg).fill(0);
    const conjList: string[] = [];
    for (let i = 0; i < preset.deg; i += 1) {
      const pk = (selectedPow * Math.pow(preset.p, i)) % multOrder;
      tracePoly = polyAdd(tracePoly, powers[pk], preset.p);
      conjList.push(`g^${pk}`);
    }

    const elemOrder = multOrder / gcd(selectedPow, multOrder);

    shell.stage.innerHTML = '';
    const split = document.createElement('div');
    split.className = 'wiki-viz-split';

    const left = document.createElement('div');
    left.style.display = 'flex';
    left.style.justifyContent = 'center';
    left.innerHTML = `<svg viewBox="0 0 ${size} ${size}" width="270" height="270">
      <circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${palette.grid}" stroke-width="1.5"/>
      ${frobLine}
      ${svgNodes}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" font-weight="700" fill="${palette.text}">𝔽${q}*</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10.5" font-family="var(--sl-font-mono)" fill="${palette.muted}">g = ${genStr}</text>
    </svg>`;

    left.querySelectorAll<SVGGElement>('g[data-pow]').forEach((node) => {
      node.addEventListener('click', () => {
        selectedPow = Number(node.dataset.pow ?? 0);
        render();
      });
    });

    const right = document.createElement('div');
    right.className = 'wiki-viz-info-panel';
    const curPoly = powers[selectedPow];
    const sumWithOne = polyAdd(curPoly, powers[0], preset.p);
    const sumPow = powByKey.get(polyKey(sumWithOne));

    right.innerHTML = `
      <h5 class="wiki-viz-info-title">Элемент g^${selectedPow} = ${formatPoly(curPoly, 'x')}</h5>
      <div><b>Мультипликативный порядок:</b> <span class="wiki-viz-mono">ord = ${elemOrder}</span> ${elemOrder === multOrder ? '(примитивный!)' : ''}</div>
      <div><b>Обратный элемент (зелёный):</b> <span class="wiki-viz-mono">g^${invPow} = ${formatPoly(powers[invPow], 'x')}</span></div>
      <div><b>Фробениус x ↦ x<sup>${preset.p}</sup> (синий):</b> <span class="wiki-viz-mono">g^${frobPow} = ${formatPoly(powers[frobPow], 'x')}</span></div>
      <div><b>Сопряжённые:</b> <span class="wiki-viz-mono">${conjList.join(', ')}</span></div>
      <div><b>След Tr(x) ∈ 𝔽<sub>${preset.p}</sub>:</b> <span class="wiki-viz-mono">${formatPoly(tracePoly, 'x')}</span></div>
      <div><b>Пример сложения (x + 1):</b> <span class="wiki-viz-mono">${formatPoly(sumWithOne, 'x')}</span> ${sumPow !== undefined ? `(= g^${sumPow})` : '(= 0)'}</div>
    `;

    split.append(left, right);
    shell.stage.append(split);

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Характеристика:', `p = ${preset.p}`),
      makeMetric('Степень расширения:', `n = ${preset.deg}`),
      makeMetric('Модуль:', preset.modStr),
      makeMetric('|𝔽q*| =', String(multOrder)),
    );
    shell.footer.append(metrics);
  }

  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}

function renderPolyIrreducibility(host: HTMLElement, config: VizConfig): VizCleanup {
  let p = Number(config.p ?? 3);
  let deg = Number(config.deg ?? 3);
  let c2 = 0;
  let c1 = 2;
  let c0 = 1;

  const shell = createVizShell(host, {
    title: config.title ?? 'Проверка неприводимости многочлена над 𝔽p',
    subtitle:
      config.subtitle ??
      'Для степеней 2 и 3 многочлен неприводим над 𝔽p тогда и только тогда, когда он не имеет корней в 𝔽p. Меняйте коэффициенты и проверяйте значения f(a).',
    badge: 'Многочлены',
  });

  const pSelect = makeSelect({
    label: 'Поле 𝔽p:',
    value: String(p),
    options: [
      { value: '2', label: '𝔽₂' },
      { value: '3', label: '𝔽₃' },
      { value: '5', label: '𝔽₅' },
    ],
    onChange: (v) => {
      p = Number(v);
      c2 = mod(c2, p);
      c1 = mod(c1, p);
      c0 = mod(c0, p);
      syncSliders();
      render();
    },
  });

  const degPills = makePills({
    value: String(deg),
    options: [
      { value: '2', label: 'deg = 2' },
      { value: '3', label: 'deg = 3' },
    ],
    onChange: (v) => {
      deg = Number(v);
      syncSliders();
      render();
    },
  });

  const s2 = makeSlider({ label: 'a₂ =', min: 0, max: p - 1, value: c2, onChange: (v) => { c2 = v; render(); } });
  const s1 = makeSlider({ label: 'a₁ =', min: 0, max: p - 1, value: c1, onChange: (v) => { c1 = v; render(); } });
  const s0 = makeSlider({ label: 'a₀ =', min: 0, max: p - 1, value: c0, onChange: (v) => { c0 = v; render(); } });

  shell.controls.append(pSelect.wrap, degPills.wrap, s2.wrap, s1.wrap, s0.wrap);

  function syncSliders() {
    for (const s of [s2, s1, s0]) s.input.max = String(p - 1);
    s2.setValue(c2);
    s1.setValue(c1);
    s0.setValue(c0);
    s2.wrap.style.display = deg === 3 ? '' : 'none';
  }

  function render() {
    const palette = getThemePalette();
    const coeffs = deg === 3 ? [c0, c1, c2, 1] : [c0, c1, 1];
    const polyStr = formatPoly(coeffs, 'x');

    const evals: Array<{ a: number; val: number }> = [];
    const roots: number[] = [];
    for (let a = 0; a < p; a += 1) {
      let val = 0;
      for (let i = coeffs.length - 1; i >= 0; i -= 1) {
        val = mod(val * a + coeffs[i], p);
      }
      evals.push({ a, val });
      if (val === 0) roots.push(a);
    }

    const isIrred = roots.length === 0;

    shell.stage.innerHTML = `
      <div class="wiki-viz-info-panel" style="gap:0.8rem">
        <div style="font-size:1.05rem;font-family:var(--sl-font-mono);font-weight:700">
          f(x) = ${polyStr} ∈ 𝔽<sub>${p}</sub>[x]
        </div>
        <div class="wiki-viz-table-wrap">
          <table class="wiki-viz-table">
            <thead><tr><th>a ∈ 𝔽<sub>${p}</sub></th>${evals.map((e) => `<th>${e.a}</th>`).join('')}</tr></thead>
            <tbody><tr><th>f(a) mod ${p}</th>${evals
              .map(
                (e) =>
                  `<td style="${
                    e.val === 0
                      ? `background:${palette.roseSoft};color:${palette.rose};font-weight:700`
                      : ''
                  }">${e.val}</td>`,
              )
              .join('')}</tr></tbody>
          </table>
        </div>
        <div style="font-weight:600;color:${isIrred ? palette.emerald : palette.rose}">
          ${
            isIrred
              ? `✓ Корней в 𝔽${p} нет ⇒ f(x) НЕПРИВОДИМ над 𝔽${p} (можно построить поле 𝔽${Math.pow(p, deg)}!)`
              : `✗ Найден(ы) корень(и): ${roots.join(', ')} ⇒ f(x) приводим (делится на x − ${roots[0]}).`
          }
        </div>
      </div>
    `;

    shell.footer.innerHTML = '';
    const metrics = document.createElement('div');
    metrics.className = 'wiki-viz-metrics';
    metrics.append(
      makeMetric('Степень:', String(deg)),
      makeMetric('Корней в 𝔽p:', String(roots.length)),
      makeMetric('Статус:', isIrred ? 'Неприводим' : 'Приводим'),
    );
    shell.footer.append(metrics);
  }

  syncSliders();
  render();
  const onTheme = () => render();
  host.addEventListener('wiki-viz-theme', onTheme);
  return () => host.removeEventListener('wiki-viz-theme', onTheme);
}
