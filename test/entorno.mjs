import pg from 'pg';
import fs from 'fs';
for (const oid of [20, 1700, 1082, 1083, 1184, 1114]) pg.types.setTypeParser(oid, (v) => v);
export const pool = new pg.Pool({ host: '/tmp', port: 5433, user: 'postgres', database: 'postgres', max: 20 });
export async function cargarWorker() {
  fs.copyFileSync('dist/worker.js', 'test/_worker.mjs');
  return (await import('./_worker.mjs?' + Date.now())).default;
}
export const env = {
  ADMIN_PASSWORD: 'clave-prueba',
  async __sql(q, p) {
    try {
      const r = await pool.query(q, p);
      return { rows: r.rows, fields: r.fields.map((f) => ({ name: f.name, dataTypeID: f.dataTypeID })) };
    } catch (e) {
      const err = new Error(e.message);
      err.pgCode = e.code;
      throw err;
    }
  },
};
