// Ejecuta un SQL contra la BD configurada (DATABASE_URL o .env local).
// Uso: node db/run-sql.mjs "SELECT * FROM usuarios;"
import { Client } from 'pg';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));

try {
  const env = readFileSync(join(dir, '..', '.env'), 'utf8');
  for (const line of env.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
} catch {
  // sin .env: se usan las variables del sistema
}

const sql = process.argv[2];
if (!sql) {
  console.error('Uso: node db/run-sql.mjs "SELECT ...;"');
  process.exit(1);
}

const url = process.env.DATABASE_URL;
const cfg = url
  ? { connectionString: url, ssl: { rejectUnauthorized: false } }
  : {
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'mikel777',
      database: process.env.DB_NAME ?? 'pagina_anime',
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    };

const client = new Client(cfg);
await client.connect();

const result = await client.query(sql);
if (result.rows?.length) {
  console.table(result.rows);
} else {
  console.log(`OK — ${result.rowCount ?? 0} fila(s) afectada(s).`);
}

await client.end();
