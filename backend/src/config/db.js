/**
 * Conexión a PostgreSQL (Neon) con "pg".
 *
 * Expone la misma interfaz que se usaba con mysql2/promise, para no reescribir
 * todos los controladores:
 *   - pool.query(sql, params)  -> [rows]  (SELECT)
 *                                 [{ insertId, affectedRows }]  (INSERT)
 *                                 [{ affectedRows }]  (UPDATE / DELETE)
 *   - pool.getConnection()     -> { query, beginTransaction, commit, rollback, release }
 *
 * Los placeholders "?" se convierten automáticamente a $1, $2, ...
 * A los INSERT se les añade "RETURNING *" y insertId es la primera columna (la PK serial).
 */
const { Pool, types } = require('pg');
require('dotenv').config();

// COUNT(*) llega como bigint (texto) -> lo convertimos a número
types.setTypeParser(20, (v) => parseInt(v, 10));

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ Falta la variable de entorno DATABASE_URL (cadena de conexión de Neon).');
}

const esLocal = /localhost|127\.0\.0\.1/.test(connectionString || '');

const pool = new Pool({
  connectionString,
  // Neon exige SSL; su cadena ya trae ?sslmode=require. Solo forzamos SSL si no viene indicado.
  ssl: esLocal || /sslmode=/.test(connectionString || '') ? undefined : { rejectUnauthorized: false },
  // En serverless cada instancia abre pocas conexiones; Neon (pooler) multiplexa el resto.
  max: process.env.VERCEL ? 3 : 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 15000,
});

pool.on('error', (err) => console.error('Error inesperado en el pool de PostgreSQL:', err.message));

// "?" -> "$n" (ignorando los "?" que estén dentro de literales entre comillas simples)
function convertirPlaceholders(sql) {
  let n = 0;
  let dentroDeTexto = false;
  let out = '';
  for (const ch of sql) {
    if (ch === "'") dentroDeTexto = !dentroDeTexto;
    out += ch === '?' && !dentroDeTexto ? `$${++n}` : ch;
  }
  return out;
}

async function ejecutar(executor, sql, params = []) {
  let text = convertirPlaceholders(sql);
  const esInsert = /^\s*insert\s/i.test(text);
  if (esInsert && !/\sreturning\s/i.test(text)) {
    text = text.replace(/;?\s*$/, '') + ' RETURNING *';
  }

  const res = await executor.query(text, params);

  if (res.command === 'SELECT') return [res.rows, res.fields];
  if (res.command === 'INSERT') {
    const primera = res.rows[0];
    return [{ insertId: primera ? Object.values(primera)[0] : null, affectedRows: res.rowCount }];
  }
  return [{ affectedRows: res.rowCount }];
}

async function getConnection() {
  const client = await pool.connect();
  return {
    query: (sql, params) => ejecutar(client, sql, params),
    beginTransaction: () => client.query('BEGIN'),
    commit: () => client.query('COMMIT'),
    rollback: () => client.query('ROLLBACK'),
    release: () => client.release(),
  };
}

module.exports = {
  query: (sql, params) => ejecutar(pool, sql, params),
  getConnection,
  pool,
};
