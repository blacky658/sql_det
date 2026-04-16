// In-browser SQL engine using sql.js (SQLite compiled to WebAssembly)
// Falls back to a simple mock evaluator for demonstration

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  error?: string;
  rowCount: number;
}

let SQL: import('sql.js').SqlJsStatic | null = null;
let sqlLoadPromise: Promise<void> | null = null;

async function loadSQLite(): Promise<void> {
  if (SQL) return;
  if (sqlLoadPromise) return sqlLoadPromise;

  sqlLoadPromise = (async () => {
      try {
          const initSqlJs = (await import('sql.js')).default;
          SQL = await initSqlJs({
              locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/sql.js@1.14.0/dist/${file}`,
          });
      } catch (e) {
          console.warn('sql.js failed to load, using fallback', e);
      }
  })();

  return sqlLoadPromise;
}

export async function runQuery(schemaSQL: string, userQuery: string): Promise<QueryResult> {
  try {
    await loadSQLite();

    if (!SQL) {
      return { columns: [], rows: [], error: 'Движок SQL недоступен. Проверьте соединение.', rowCount: 0 };
    }

    const db = new SQL.Database();

    // Run schema
    try {
      db.run(schemaSQL);
    } catch (schemaErr) {
      db.close();
      return { columns: [], rows: [], error: `Ошибка инициализации БД: ${schemaErr}`, rowCount: 0 };
    }

    // Run user query
    try {
      const stmt = db.exec(userQuery);
      db.close();

      if (!stmt || stmt.length === 0) {
        return { columns: [], rows: [], rowCount: 0 };
      }

      const result = stmt[0];
      const columns = result.columns;
      const rows = result.values.map((row) => {
        const obj: Record<string, unknown> = {};
        columns.forEach((col, i) => {
          obj[col] = row[i];
        });
        return obj;
      });

      return { columns, rows, rowCount: rows.length };
    } catch (queryErr: unknown) {
      db.close();
      const msg = queryErr instanceof Error ? queryErr.message : String(queryErr);
      return {
        columns: [],
        rows: [],
        error: `Ошибка SQL: ${msg}`,
        rowCount: 0,
      };
    }
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return { columns: [], rows: [], error: `Внутренняя ошибка: ${msg}`, rowCount: 0 };
  }
}
