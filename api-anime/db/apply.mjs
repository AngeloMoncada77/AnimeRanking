// Aplica db/schema.sql + db/seed.sql a la base de datos indicada en DATABASE_URL.
// Uso:
//   node db/apply.mjs                 (usa DATABASE_URL o DB_* del entorno / .env)
//   node db/apply.mjs --no-seed       (solo esquema, sin datos)
import { Client } from 'pg';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = dirname(fileURLToPath(import.meta.url));

// Carga api-anime/.env si existe (solo para este script).
try {
  const env = readFileSync(join(dir, '..', '.env'), 'utf8');
  for (const line of env.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
} catch {
  // no hay .env: se usan las variables del sistema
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
      // Supabase exige SSL; en local no hace falta pero no molesta.
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    };

const withSeed = !process.argv.includes('--no-seed');

const client = new Client(cfg);
await client.connect();
console.log(`Conectado a ${cfg.connectionString ? cfg.connectionString.replace(/:[^:@/]+@/, ':***@') : `${cfg.host}:${cfg.port}/${cfg.database}`}`);

const schema = readFileSync(join(dir, 'schema.sql'), 'utf8');
await client.query(schema);
console.log('OK schema.sql');

if (withSeed) {
  const seed = readFileSync(join(dir, 'seed.sql'), 'utf8');
  await client.query(seed);
  console.log('OK seed.sql');
}

const t = await client.query(
  "SELECT (SELECT count(*) FROM usuarios) usuarios, (SELECT count(*) FROM animes) animes, (SELECT count(*) FROM favoritos) favoritos, (SELECT count(*) FROM puntuaciones) puntuaciones",
);
console.log('Conteos finales:', t.rows[0]);

await client.end();
