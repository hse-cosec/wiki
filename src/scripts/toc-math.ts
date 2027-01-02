// Starlight читает textContent заголовка вместе с MathML, LaTeX и видимым слоем KaTeX.
function initTocMath() {
  const headings = new Map<string, HTMLElement>();
  for (const heading of document.querySelectorAll<HTMLElement>('.sl-markdown-content :is(h2,h3,h4,h5,h6)[id]')) {
    if (!heading.querySelector('.katex')) continue;
    const label = document.createElement('span');
    label.append(...Array.from(heading.childNodes, node => node.cloneNode(true)));
    // Ссылка оглавления не должна содержать другие ссылки или дублировать идентификаторы.
    label.querySelectorAll('a').forEach(link => link.replaceWith(...link.childNodes));
    label.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    headings.set('#' + heading.id, label);

    const anchor = heading.nextElementSibling;
    if (anchor?.matches('.sl-anchor-link')) {
      anchor.setAttribute('aria-label', 'Ссылка на раздел');
      anchor.setAttribute('aria-describedby', heading.id);
    }
  }
  if (!headings.size) return;

  for (const link of document.querySelectorAll('starlight-toc a, mobile-starlight-toc a')) {
    const label = headings.get(link.getAttribute('href') ?? '');
    if (label) link.firstElementChild?.replaceChildren(...Array.from(label.childNodes, node => node.cloneNode(true)));
  }

  // При прокрутке Starlight заново записывает текущий раздел обычным текстом.
  const mobile = document.querySelector('mobile-starlight-toc');
  const current = mobile?.querySelector('.display-current');
  if (!mobile || !current) return;
  const sync = () => {
    if (current.firstElementChild) return;
    const href = mobile.querySelector('a[aria-current="true"]')?.getAttribute('href');
    const label = href && headings.get(href);
    if (label) current.replaceChildren(label.cloneNode(true));
  };
  new MutationObserver(sync).observe(current, { childList: true });
  sync();
}

initTocMath();
