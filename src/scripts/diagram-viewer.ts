export function enableDiagramViewer(node: HTMLElement, svg: SVGSVGElement) {
  const wrapper = node.closest('.mermaid-wrapper');
  if (!wrapper) return;

  let expand = wrapper.querySelector<HTMLButtonElement>('.diagram-expand');
  if (!expand) {
    expand = document.createElement('button');
    expand.type = 'button';
    expand.className = 'diagram-expand';
    expand.setAttribute('aria-haspopup', 'dialog');
    expand.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4"/></svg> Развернуть';
    wrapper.append(expand);
  }
  expand.onclick = () => openDiagram(svg);
  svg.onclick = (event) => {
    if (!(event.target as Element).closest('a') && !window.getSelection()?.toString()) {
      expand.focus({ preventScroll: true });
      openDiagram(svg, event);
    }
  };
}

function openDiagram(source: SVGSVGElement, click?: MouseEvent) {
  const dialog = document.createElement('dialog');
  dialog.className = 'diagram-viewer';
  dialog.setAttribute('aria-label', 'Просмотр диаграммы');
  dialog.innerHTML = `
    <div class="diagram-controls">
      <button type="button" aria-label="Уменьшить" title="Уменьшить (−)">−</button>
      <output></output>
      <button type="button" aria-label="Увеличить" title="Увеличить (+)">+</button>
      <button type="button" title="Показать целиком (0)">Вписать</button>
      <button type="button" aria-label="Закрыть" title="Закрыть (Esc)">×</button>
    </div>
    <div class="mermaid-wrapper diagram-viewport" tabindex="0" aria-label="Область диаграммы"></div>`;
  const viewport = dialog.querySelector<HTMLElement>('.diagram-viewport')!;
  const output = dialog.querySelector('output')!;
  const [minus, plus, fit, close] = dialog.querySelectorAll('button');
  const svg = source.cloneNode(true) as SVGSVGElement;
  svg.removeAttribute('id');
  svg.style.minWidth = '0';
  svg.style.maxWidth = 'none';
  const { width, height } = source.viewBox.baseVal;
  viewport.append(svg);
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.showModal();
  viewport.focus();

  let scale = 1;
  let minimum = 1;
  const maximum = 5;

  // Keep the same point of the diagram under the cursor as the scale changes.
  function zoom(next: number, x = viewport.clientWidth / 2, y = viewport.clientHeight / 2) {
    const rect = viewport.getBoundingClientRect();
    const before = svg.getBoundingClientRect();
    const u = (rect.left + x - before.left) / before.width;
    const v = (rect.top + y - before.top) / before.height;
    scale = Math.max(minimum, Math.min(maximum, next));
    svg.style.width = width * scale + 'px';
    svg.style.height = height * scale + 'px';
    const after = svg.getBoundingClientRect();
    viewport.scrollBy(after.left + u * after.width - rect.left - x, after.top + v * after.height - rect.top - y);
    output.value = Math.round(scale * 100) + '%';
    minus.disabled = scale <= minimum;
    plus.disabled = scale >= maximum;
  }

  function fitScale() {
    return Math.min(2, viewport.clientWidth / width, viewport.clientHeight / height);
  }

  minimum = Math.min(1, fitScale());
  zoom(Math.max(1.15, fitScale()));
  const original = source.getBoundingClientRect();
  const first = svg.querySelector('.node')?.getBoundingClientRect();
  const rendered = svg.getBoundingClientRect();
  // При открытии кнопкой начинаем с первого узла, при клике — с выбранной точки.
  const x = click ? (click.clientX - original.left) * scale * width / original.width
    : first ? first.left + first.width / 2 - rendered.left : rendered.width / 2;
  const y = click ? (click.clientY - original.top) * scale * height / original.height : 0;
  viewport.scrollTo(x - viewport.clientWidth / 2, y - viewport.clientHeight / 2);
  const onResize = () => {
    minimum = Math.min(1, fitScale());
    zoom(fitScale());
  };
  window.addEventListener('resize', onResize);
  dialog.addEventListener('close', () => window.removeEventListener('resize', onResize));
  minus.onclick = () => zoom(scale / 1.25);
  plus.onclick = () => zoom(scale * 1.25);
  fit.onclick = () => zoom(fitScale());
  close.onclick = () => dialog.close();
  dialog.onkeydown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === '+' || event.key === '=') plus.click();
    else if (event.key === '-') minus.click();
    else if (event.key === '0') fit.click();
    else if (event.key.startsWith('Arrow')) {
      const shifts: Record<string, [number, number]> = {
        ArrowLeft: [-70, 0], ArrowRight: [70, 0], ArrowUp: [0, -70], ArrowDown: [0, 70],
      };
      viewport.scrollBy(...shifts[event.key]);
    } else return;
    event.preventDefault();
  };
  viewport.addEventListener('wheel', (event) => {
    event.preventDefault();
    const rect = viewport.getBoundingClientRect();
    zoom(scale * Math.exp(-event.deltaY * (event.deltaMode ? 0.04 : 0.002)),
      event.clientX - rect.left, event.clientY - rect.top);
  }, { passive: false });

  const pointers = new Map<number, PointerEvent>();
  viewport.onpointerdown = (event) => {
    if (event.button !== 0 || pointers.size >= 2) return;
    viewport.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
  };
  viewport.onlostpointercapture = event => pointers.delete(event.pointerId);
  viewport.onpointermove = (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    pointers.set(event.pointerId, event);
    const other = [...pointers.values()].find(p => p !== event);
    if (!other) {
      viewport.scrollBy(last.clientX - event.clientX, last.clientY - event.clientY);
      return;
    }
    const distance = (p: PointerEvent) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
    const rect = viewport.getBoundingClientRect();
    zoom(scale * distance(event) / Math.max(1, distance(last)),
      (event.clientX + other.clientX) / 2 - rect.left, (event.clientY + other.clientY) / 2 - rect.top);
  };
}
