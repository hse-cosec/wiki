import { isReading, type Reading } from '../lib/reading';
import { loginWithGitHub, SESSION_STORAGE_KEY } from './github-session';
import { emptyRow, localRows, openReadingStore } from './reading-store';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const panel = document.querySelector<HTMLElement>('.reading-panel');
if (panel) void mount(panel);

async function mount(panel: HTMLElement) {
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  const current = panel.dataset.current!;
  const api = panel.dataset.api!;
  const lectures: { id: string; title: string }[] = JSON.parse(panel.dataset.lectures!);
  const groups = new Map<string, string[]>();
  for (const { id } of lectures) {
    const slug = id.split('/')[1]!;
    if (!groups.has(slug)) groups.set(slug, []);
    groups.get(slug)!.push(id);
  }
  const status = panel.querySelector<HTMLElement>('.reading-status')!;
  const resume = panel.querySelector<HTMLAnchorElement>('.reading-resume')!;
  const count = panel.querySelector<HTMLElement>('.reading-count');
  const toggle = panel.querySelector<HTMLButtonElement>('.reading-toggle');
  const article = document.querySelector<HTMLElement>('main .sl-markdown-content');
  const home = panel.classList.contains('reading-home');
  const map = document.querySelector<HTMLElement>('.study');
  const store = await openReadingStore(api, status, render);
  const { rows, save, login } = store;
  const read = (id: string) => rows.get(id)?.read === 1;
  const buttons: HTMLButtonElement[] = [];

  const account = panel.querySelector<HTMLButtonElement>('.reading-login');
  if (account) {
    account.hidden = false;
    if (login) account.textContent = 'Выйти';
    account.onclick = () => {
      if (!login) return loginWithGitHub(api);
      localStorage.removeItem(SESSION_STORAGE_KEY);
      location.reload();
    };
  }

  const marks = new Map<HTMLElement, string>();
  if (!home) {
    for (const link of document.querySelectorAll<HTMLAnchorElement>(toggle ? '.sidebar-content a' : '.sidebar-content a, main .sl-markdown-content a')) {
      const id = link.pathname.slice(base.length + 1).replace(/\/$/, '');
      if (link.origin !== location.origin || !lectures.some(lecture => lecture.id === id)) continue;
      const mark = document.createElement('span');
      mark.className = 'reading-mark';
      (link.querySelector(':scope > span:not(.katex)') ?? link).prepend(mark);
      marks.set(mark, id);
    }
  }

  function render() {
    let completed = 0;
    for (const [slug, ids] of groups) {
      const n = ids.filter(read).length;
      const text = n + '/' + ids.length;
      if (count) count.textContent = 'Прочитано ' + text;
      if (n === ids.length) completed++;
      map?.querySelectorAll<HTMLElement>('[data-count="' + slug + '"]').forEach(label => {
        label.textContent = n === ids.length ? '✓ ' + text : text;
        label.toggleAttribute('data-complete', n === ids.length);
      });
    }
    if (map) {
      map.querySelector('progress')!.value = completed;
      map.querySelector('.score strong')!.textContent = String(completed);
    }
    for (const [mark, id] of marks) {
      const started = rows.get(id)?.position;
      mark.textContent = read(id) ? '✓' : started ? '◐' : '○';
      mark.title = read(id) ? 'Прочитано' : started ? 'В процессе' : 'Не прочитано';
      mark.setAttribute('aria-label', mark.title);
    }
    for (const button of buttons) {
      button.textContent = read(current) ? '✓ Прочитано · отменить' : 'Отметить прочитанным';
      button.setAttribute('aria-pressed', String(read(current)));
    }
    if (!toggle) {
      const last = lectures.filter(({ id }) => !read(id) && rows.get(id)?.position)
        .sort((a, b) => rows.get(b.id)!.updated - rows.get(a.id)!.updated)[0];
      resume.hidden = !last;
      if (last) {
        resume.href = base + '/' + last.id + '/?resume=1';
        resume.textContent = 'Продолжить чтение → ' + last.title;
      }
    }
  }

  if (toggle && article) {
    const end = toggle.cloneNode(true) as HTMLButtonElement;
    end.classList.add('reading-end');
    end.dataset.pagefindIgnore = '';
    article.after(end);
    buttons.push(toggle, end);
    for (const button of buttons) {
      button.onclick = () => {
        const row = rows.get(current) ?? emptyRow(current);
        save([{ ...row, read: row.read ? 0 : 1, marked: Date.now() }]);
      };
    }
  }

  const transfer = panel.querySelector<HTMLButtonElement>('.reading-import')!;
  const guest = localRows().filter(row => row.read || row.position);
  if (login && home && guest.length) {
    transfer.hidden = false;
    transfer.onclick = () => {
      if (!confirm('Объединить прогресс этого браузера с аккаунтом @' + login + '?')) return;
      if (!save(guest)) return;
      localStorage.removeItem('wiki.reading.guest');
      transfer.hidden = true;
    };
  }

  if (home) {
    const file = panel.querySelector('input')!;
    panel.querySelector<HTMLButtonElement>('[data-export]')!.onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify([...rows.values()])], { type: 'application/json' }));
      a.download = 'kb-progress.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    panel.querySelector<HTMLButtonElement>('[data-import]')!.onclick = () => file.click();
    file.onchange = async () => {
      const input = file.files?.[0];
      if (!input) return;
      file.value = '';
      try {
        if (input.size > 500000) throw Error();
        const data = JSON.parse(await input.text());
        if (!Array.isArray(data) || data.length > lectures.length ||
            !data.every(row => isReading(row) && lectures.some(l => l.id === row.id))) throw Error();
        if (confirm('Восстановить отметки и позиции из файла?')) {
          const now = Date.now();
          data.sort((a, b) => a.updated - b.updated);
          save(data.map((row, i) => ({ ...row, marked: now, updated: now - data.length + i })));
        }
      } catch {
        alert('Не удалось прочитать файл прогресса.');
      }
    };
    panel.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = () => {
      if (!confirm('Сбросить все отметки и позиции чтения' + (login ? ' в аккаунте @' + login : '') + '?')) return;
      const now = Date.now();
      save([...rows.keys()].map(id => ({ ...emptyRow(id), marked: now, updated: now })));
    };
  }

  panel.hidden = false;
  render();
  void store.flush();
  if (!article || !toggle) return;

  const bar = document.createElement('div');
  bar.className = 'reading-position';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  const range = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const position = () => Math.max(0, Math.min(1, scrollY / range()));
  const paint = () => { bar.style.transform = 'scaleX(' + position() + ')'; };
  const bookmark = rows.get(current);
  if (bookmark?.position && !bookmark.read) {
    const go = () => {
      window.scrollTo({ top: bookmark.position * range(), behavior: 'instant' });
      resume.hidden = true;
    };
    if (new URLSearchParams(location.search).has('resume') && !location.hash) {
      history.replaceState(null, '', location.pathname);
      go();
    } else {
      resume.href = '?resume=1';
      resume.textContent = 'К месту остановки';
      resume.hidden = false;
      resume.onclick = event => { event.preventDefault(); go(); };
    }
  }
  paint();
  let timer = 0;
  let moved = false;
  function remember() {
    if (!moved) return;
    moved = false;
    const row = rows.get(current) ?? emptyRow(current);
    save([{ ...row, position: position(), updated: Date.now() }], false);
    resume.hidden = true;
  }
  window.addEventListener('scroll', () => {
    paint();
    moved = true;
    clearTimeout(timer);
    timer = window.setTimeout(remember, 600);
  }, { passive: true });
  window.addEventListener('resize', paint);
  const leave = () => { remember(); void store.flush(); };
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
}
