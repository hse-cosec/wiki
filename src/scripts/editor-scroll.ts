// В Markdown и HTML разная высота формул, схем и свёрнутых решений.
// Между соседними заголовками связываем прокрутку по доле пройденного текста.
export function linkEditorScroll(body: HTMLTextAreaElement, preview: HTMLElement) {
  const source = body.parentElement!;
  const panes = [source, preview] as const;
  const expected = new WeakMap<HTMLElement, number>();
  let points: [number, number][] = [];
  let frame = 0;
  let previewHeight = 0;

  function sync(from: 0 | 1) {
    const to = from === 0 ? 1 : 0;
    const pos = panes[from].scrollTop;
    const index = points.findIndex(pair => pair[from] >= pos);
    if (points.length < 2) return;
    const end = index < 0 ? points.length - 1 : Math.max(1, index);
    const a = points[end - 1]!;
    const b = points[end]!;
    const fraction = Math.min(1, Math.max(0, (pos - a[from]) / (b[from] - a[from])));
    const target = panes[to];
    target.scrollTop = a[to] + fraction * (b[to] - a[to]);
    expected.set(target, target.scrollTop);
  }

  for (const pane of panes) {
    pane.addEventListener('scroll', () => {
      // Замена HTML и загрузка диаграмм могут временно уменьшить высоту превью.
      if (frame) return;
      if (pane === preview && preview.scrollHeight !== previewHeight) {
        refresh();
        return;
      }
      if (pane.scrollTop === expected.get(pane)) return;
      expected.delete(pane);
      sync(pane === source ? 0 : 1);
    });
  }

  function measure() {
    frame = 0;
    points = [];
    if (!source.clientWidth || !preview.clientWidth) return;
    previewHeight = preview.scrollHeight;
    const left = source.scrollHeight - source.clientHeight;
    const right = preview.scrollHeight - preview.clientHeight;
    if (left <= 0 || right <= 0) return;

    // Измеряем исходник с теми же переносами строк, что в textarea.
    const mirror = document.createElement('div');
    mirror.className = 'ed-textarea';
    mirror.style.cssText = 'position:fixed;top:0;left:0;visibility:hidden;white-space:pre-wrap;overflow-wrap:break-word';
    mirror.style.width = body.clientWidth + 'px';
    const text = document.createTextNode(body.value);
    mirror.append(text);
    source.append(mirror);
    const range = document.createRange();
    const start = body.getBoundingClientRect().top - source.getBoundingClientRect().top + source.scrollTop;
    const top = preview.getBoundingClientRect().top - preview.scrollTop;
    const headings = preview.querySelectorAll('h2,h3,h4,h5,h6');
    let i = 0;
    let fence = '';
    points.push([0, 0]);
    for (const match of body.value.matchAll(/^ {0,3}(`{3,}|~{3,}|#{2,6}(?=\s))/gm)) {
      const token = match[1]!;
      if (!token.startsWith('#')) {
        if (!fence) fence = token;
        else if (token.startsWith(fence)) fence = '';
        continue;
      }
      if (fence) continue;
      const heading = headings[i++];
      if (!heading || !heading.getClientRects().length) continue;
      range.setStart(text, match.index);
      range.setEnd(text, match.index + 1);
      const x = start + range.getBoundingClientRect().top;
      const y = heading.getBoundingClientRect().top - top;
      const last = points[points.length - 1]!;
      if (x > last[0] && y > last[1] && x < left && y < right) points.push([x, y]);
    }
    mirror.remove();
    points.push([left, right]);
    sync(0);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
  }
  const observer = new ResizeObserver(refresh);
  observer.observe(source);
  observer.observe(body);
  observer.observe(preview);
  document.fonts.ready.then(refresh);
  preview.addEventListener('toggle', refresh, true);
  preview.addEventListener('load', refresh, true);
  return refresh;
}
