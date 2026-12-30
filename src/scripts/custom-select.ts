/**
 * Кастомный выпадающий список в стиле Obsidian поверх нативного <select>.
 * - Открывается ровно под кнопкой (fixed-портал в document.body, никогда не обрезается overflow).
 * - Автоматически синхронизируется с <select> при изменении options или программной смене value.
 * - Поддерживает клавиатурную навигацию (↑/↓/Enter/Escape).
 */

const CHEVRON_SVG = `<svg class="ed-dd-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`;
const CHECK_SVG = `<svg class="ed-dd-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;

interface CustomSelectInstance {
  select: HTMLSelectElement;
  trigger: HTMLButtonElement;
  menu: HTMLDivElement;
  sync: () => void;
  close: () => void;
}

const instances = new WeakMap<HTMLSelectElement, CustomSelectInstance>();
let openInstance: CustomSelectInstance | null = null;

function positionMenu(trigger: HTMLButtonElement, menu: HTMLDivElement): void {
  const rect = trigger.getBoundingClientRect();
  const gap = 5;
  const margin = 10;

  menu.style.minWidth = `${Math.max(rect.width, 160)}px`;
  menu.style.maxWidth = `min(340px, calc(100vw - ${margin * 2}px))`;

  // Измеряем высоту меню
  const menuRect = menu.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom - margin;
  const spaceAbove = rect.top - margin;

  let top = rect.bottom + gap;
  if (menuRect.height > spaceBelow && spaceAbove > spaceBelow) {
    top = Math.max(margin, rect.top - gap - menuRect.height);
  }

  let left = rect.left;
  if (left + menuRect.width > window.innerWidth - margin) {
    left = Math.max(margin, window.innerWidth - margin - menuRect.width);
  }

  menu.style.top = `${Math.round(top)}px`;
  menu.style.left = `${Math.round(left)}px`;
}

export function syncCustomSelect(select: HTMLSelectElement): void {
  instances.get(select)?.sync();
}

export function enhanceSelect(select: HTMLSelectElement): void {
  if (instances.has(select)) {
    instances.get(select)?.sync();
    return;
  }

  const isCompact = select.classList.contains('ed-select--compact');
  const isPropVal = select.classList.contains('ed-prop-val');

  select.classList.add('ed-select-native');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = [
    'ed-dd-trigger',
    isCompact ? 'ed-dd-trigger--compact' : '',
    isPropVal ? 'ed-dd-trigger--prop' : '',
  ]
    .filter(Boolean)
    .join(' ');
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  const ariaLabel = select.getAttribute('aria-label');
  if (ariaLabel) trigger.setAttribute('aria-label', ariaLabel);

  const labelSpan = document.createElement('span');
  labelSpan.className = 'ed-dd-label';
  trigger.appendChild(labelSpan);
  trigger.insertAdjacentHTML('beforeend', CHEVRON_SVG);

  select.insertAdjacentElement('afterend', trigger);

  const menu = document.createElement('div');
  menu.className = 'ed-dd-menu';
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;
  document.body.appendChild(menu);

  let focusedIndex = -1;

  const getOptionButtons = (): HTMLButtonElement[] =>
    Array.from(menu.querySelectorAll<HTMLButtonElement>('.ed-dd-option'));

  const setFocusedIndex = (idx: number) => {
    const opts = getOptionButtons();
    if (opts.length === 0) return;
    focusedIndex = (idx + opts.length) % opts.length;
    opts.forEach((btn, i) => {
      btn.classList.toggle('is-focused', i === focusedIndex);
    });
    opts[focusedIndex]?.scrollIntoView({ block: 'nearest' });
  };

  const renderOptions = () => {
    const selectedOpt = select.options[select.selectedIndex];
    labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';

    menu.innerHTML = '';
    Array.from(select.options).forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ed-dd-option';
      btn.setAttribute('role', 'option');
      const isSelected = idx === select.selectedIndex;
      btn.setAttribute('aria-selected', String(isSelected));
      if (isSelected) btn.classList.add('is-selected');
      btn.dataset.value = opt.value;

      const text = document.createElement('span');
      text.className = 'ed-dd-option-text';
      text.textContent = opt.textContent;
      btn.appendChild(text);
      if (isSelected) {
        btn.insertAdjacentHTML('beforeend', CHECK_SVG);
      }

      btn.addEventListener('mouseenter', () => setFocusedIndex(idx));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (select.value !== opt.value) {
          select.value = opt.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        renderOptions();
        close();
        trigger.focus();
      });

      menu.appendChild(btn);
    });
  };

  const close = () => {
    if (menu.hidden) return;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.classList.remove('is-open');
    if (openInstance?.select === select) openInstance = null;
  };

  const open = () => {
    if (openInstance && openInstance.select !== select) {
      openInstance.close();
    }
    renderOptions();
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    trigger.classList.add('is-open');
    positionMenu(trigger, menu);
    focusedIndex = Math.max(0, select.selectedIndex);
    setFocusedIndex(focusedIndex);
    openInstance = inst;
  };

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (menu.hidden) open();
    else close();
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (menu.hidden) {
        open();
      } else {
        setFocusedIndex(focusedIndex + (e.key === 'ArrowDown' ? 1 : -1));
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (menu.hidden) {
        open();
      } else {
        const opts = getOptionButtons();
        opts[focusedIndex]?.click();
      }
    } else if (e.key === 'Escape' && !menu.hidden) {
      e.preventDefault();
      close();
    } else if (e.key === 'Home' && !menu.hidden) {
      e.preventDefault();
      setFocusedIndex(0);
    } else if (e.key === 'End' && !menu.hidden) {
      e.preventDefault();
      setFocusedIndex(getOptionButtons().length - 1);
    }
  });

  // Поддержка клика по <label for="...">
  if (select.id) {
    const label = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(select.id)}"]`);
    label?.addEventListener('click', (e) => {
      e.preventDefault();
      trigger.focus();
      open();
    });
  }

  select.addEventListener('change', renderOptions);

  new MutationObserver(() => renderOptions()).observe(select, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  const inst: CustomSelectInstance = {
    select,
    trigger,
    menu,
    sync: renderOptions,
    close,
  };
  instances.set(select, inst);
  renderOptions();
}

let globalListenersBound = false;

export function initCustomSelects(root: ParentNode = document): void {
  root.querySelectorAll<HTMLSelectElement>('select.ed-select').forEach(enhanceSelect);

  if (!globalListenersBound) {
    globalListenersBound = true;
    document.addEventListener('click', (e) => {
      if (!openInstance) return;
      const target = e.target as Node | null;
      if (
        target &&
        !openInstance.menu.contains(target) &&
        !openInstance.trigger.contains(target)
      ) {
        openInstance.close();
      }
    });
    window.addEventListener('resize', () => openInstance?.close());
    window.addEventListener('scroll', () => openInstance?.close(), true);
  }
}
