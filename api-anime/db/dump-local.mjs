// Vuelca los datos de la BD local a db/seed.sql.
// Uso: node db/dump-local.mjs   (lee la BD local definida en DB_* o en app.module)
import { Client } from 'pg';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const cfg = {
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'mikel777',
  database: process.env.DB_NAME ?? 'pagina_anime',
};

const esc = (v) => {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'number') return String(v);
  if (v instanceof Date) return `'${v.toISOString()}'`;
  return `'${String(v).replace(/'/g, "''")}'`;
};

const TABLES = [
  { name: 'usuarios', cols: ['id_usuario', 'nombre', 'correo', 'contrasena'] },
  { name: 'animes', cols: ['id_anime', 'titulo', 'imagen', 'puntaje', 'episodios', 'estudio', 'genero', 'posicion_ranking'] },
  { name: 'favoritos', cols: ['id_favorito', 'id_usuario', 'id_anime'] },
  { name: 'puntuaciones', cols: ['id_puntuacion', 'id_usuario', 'id_anime', 'puntaje', 'comentario', 'fecha'] },
];

const client = new Client(cfg);
await client.connect();

const lines = [
  '-- Datos semilla de la base de datos "pagina_anime".',
  '-- Generado por db/dump-local.mjs desde la BD local.',
  '-- Se ejecuta DESPUÉS de schema.sql (ver db/apply.mjs).',
  '',
  'BEGIN;',
  '',
];

for (const t of TABLES) {
  const { rows } = await client.query(`SELECT * FROM ${t.name}`);
  lines.push(`-- ${t.name}: ${rows.length} fila(s)`);
  for (const row of rows) {
    const values = t.cols.map((c) => esc(row[c])).join(', ');
    lines.push(`INSERT INTO ${t.name} (${t.cols.join(', ')}) VALUES (${values});`);
  }
  lines.push('');
}

// Reinicia las secuencias para que los próximos INSERT usen IDs nuevos
// sin chocar con los volcados (IDs explícitos no avanzan SERIAL solos).
for (const t of TABLES) {
  lines.push(
    `SELECT setval(pg_get_serial_sequence('${t.name}', '${t.cols[0]}'), COALESCE((SELECT MAX(${t.cols[0]}) FROM ${t.name}), 1), true);`,
  );
}
lines.push('', 'COMMIT;', '');

const out = join(dirname(fileURLToPath(import.meta.url)), 'seed.sql');
writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`OK -> ${out}`);

await client.end();
