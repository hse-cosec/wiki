import { isReading, mergeReading, type Reading } from '../../src/lib/reading';

// One private SQLite database per GitHub account. The caller never selects the account.
export class ReadingProgress {
  private sql: SqlStorage;

  constructor(state: DurableObjectState) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS progress (
      id TEXT PRIMARY KEY, read INTEGER, position REAL, updated INTEGER, marked INTEGER
    )`);
  }

  async fetch(request: Request): Promise<Response> {
    if (request.method === 'POST') {
      const rows = await request.json<Reading[]>().catch(() => null);
      if (!Array.isArray(rows) || !rows.length || rows.length > 100 ||
          rows.some(row => !isReading(row) || Math.max(row.updated, row.marked) > Date.now() + 300_000)) {
        return Response.json({ error: 'Некорректные данные прогресса' }, { status: 400 });
      }
      const total = this.sql.exec('SELECT COUNT(*) AS n FROM progress').one().n as number;
      const changes = new Map<string, Reading>();
      let added = 0;
      for (const row of rows) {
        const previous = changes.get(row.id) ??
          this.sql.exec('SELECT * FROM progress WHERE id = ?', row.id).toArray()[0] as unknown as Reading | undefined;
        if (!previous) added++;
        changes.set(row.id, mergeReading(previous, row));
      }
      if (total + added > 2000) return new Response(null, { status: 413 });
      for (const { id, read, position, updated, marked } of changes.values()) {
        this.sql.exec('INSERT OR REPLACE INTO progress VALUES (?, ?, ?, ?, ?)', id, read, position, updated, marked);
      }
      return Response.json({ entries: [...changes.values()] });
    }
    return Response.json({ entries: this.sql.exec('SELECT * FROM progress').toArray() });
  }
}
