export interface Reading {
  id: string;
  // SQLite stores the manual completion flag as an integer.
  read: 0 | 1;
  marked: number;
  position: number;
  updated: number;
}

export function isReading(row: Reading): boolean {
  return !!row && typeof row.id === 'string' && row.id.length <= 180 &&
    /^subjects\/[a-z0-9-]+\/lectures\/[a-z0-9-]+$/.test(row.id) &&
    (row.read === 0 || row.read === 1) &&
    Number.isFinite(row.position) && row.position >= 0 && row.position <= 1 &&
    Number.isSafeInteger(row.updated) && row.updated >= 0 &&
    Number.isSafeInteger(row.marked) && row.marked >= row.read;
}

// A scroll on another device must never overwrite a manual decision.
export function mergeReading(a: Reading | undefined, b: Reading): Reading {
  const marker = a && a.marked > b.marked ? a : b;
  const bookmark = a && a.updated > b.updated ? a : b;
  return { id: b.id, read: marker.read, marked: marker.marked, position: bookmark.position, updated: bookmark.updated };
}
