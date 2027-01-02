import { isReading, mergeReading, type Reading } from '../lib/reading';
import { captureSessionFromHash, SESSION_STORAGE_KEY } from './github-session';

const guest = 'wiki.reading.guest';
const token = captureSessionFromHash();

export function localRows(key = guest): Reading[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value.filter(isReading) : [];
  } catch {
    return [];
  }
}

export function emptyRow(id: string): Reading {
  return { id, read: 0, position: 0, updated: 0, marked: 0 };
}

export async function openReadingStore(api: string, status: HTMLElement, render: () => void) {
  let key = guest;
  let login = '';
  let pending = false;
  let busy = false;
  let saved = true;
  const rows = new Map<string, Reading>();
  const dirty = new Set<string>();

  async function request(batch?: Reading[]) {
    const response = await fetch(api + '/api/progress', {
      method: batch ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: batch ? JSON.stringify(batch) : undefined,
      keepalive: !!batch,
      signal: AbortSignal.timeout(10000),
    });
    if (response.status === 401) {
      if (localStorage.getItem(SESSION_STORAGE_KEY) === token) localStorage.removeItem(SESSION_STORAGE_KEY);
      throw new Error('Войди снова через GitHub');
    }
    if (!response.ok) throw new Error('Синхронизация недоступна');
    return await response.json() as { user: { id: number; login: string }; entries: Reading[] };
  }

  function cache() {
    try {
      localStorage.setItem(key, JSON.stringify([...rows.values()]));
      saved = true;
    } catch {
      saved = false;
    }
  }

  function describe() {
    status.textContent = login
      ? '@' + login + (pending ? ' · ожидает синхронизации' : ' · синхронизировано')
      : saved ? 'На этом устройстве' : 'Только до закрытия страницы';
  }

  async function flush() {
    if (!login || busy || !dirty.size) return;
    busy = true;
    try {
      while (dirty.size) {
        const batch = [...dirty].slice(0, 100).map(id => rows.get(id)!);
        const result = await request(batch);
        for (const row of batch) {
          if (rows.get(row.id) === row) dirty.delete(row.id);
        }
        for (const row of result.entries) rows.set(row.id, mergeReading(rows.get(row.id), row));
        cache();
        render();
      }
      pending = false;
      describe();
    } catch {
      status.textContent = '@' + login + (saved ? ' · сохранено локально, повторим позже' : ' · не сохранено');
    } finally {
      busy = false;
    }
  }

  let timer = 0;
  function save(changes: Reading[], immediate = true) {
    for (const row of changes) {
      rows.set(row.id, mergeReading(rows.get(row.id), row));
      if (login) dirty.add(row.id);
    }
    cache();
    pending = !!login;
    describe();
    render();
    if (!login) return saved;
    if (immediate) void flush();
    else {
      clearTimeout(timer);
      timer = window.setTimeout(flush, 2500);
    }
    return saved;
  }

  if (api && token) {
    try {
      const data = await request();
      key = 'wiki.reading.github.' + data.user.id;
      login = data.user.login;
      for (const row of data.entries) rows.set(row.id, row);
    } catch (error) {
      status.textContent = error instanceof Error && error.message === 'Войди снова через GitHub'
        ? error.message : 'Нет связи с аккаунтом · локальный режим';
    }
  }
  for (const row of localRows(key)) {
    const remote = rows.get(row.id);
    if (login && (!remote || row.updated > remote.updated || row.marked > remote.marked)) dirty.add(row.id);
    rows.set(row.id, mergeReading(remote, row));
  }
  if (login) cache();
  pending = dirty.size > 0;
  if (!status.textContent) describe();
  window.addEventListener('online', flush);
  window.addEventListener('pagehide', flush);
  window.addEventListener('storage', event => {
    if (event.key === SESSION_STORAGE_KEY) location.reload();
    if (event.key === key) {
      for (const row of localRows(key)) rows.set(row.id, mergeReading(rows.get(row.id), row));
      render();
    }
  });
  return { rows, save, login, flush };
}
