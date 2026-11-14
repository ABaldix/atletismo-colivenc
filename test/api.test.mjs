import assert from 'assert/strict';
import { pool, env, cargarWorker } from './entorno.mjs';
import { execSync } from 'child_process';
execSync('psql -q -h /tmp -p 5433 -U postgres -f test/schema.sql -f migraciones/002-altura-y-puntos.sql -f migraciones/003-orden-actuacion.sql -f migraciones/004-series.sql 2>/dev/null');
const W = await cargarWorker();
let ok = 0;
const t = async (nombre, fn) => { try { await fn(); ok++; console.log('  ✓', nombre); } catch (e) { console.log('  ✗', nombre, '\n    ', e.message); process.exitCode = 1; } };
async function req(method, path, body, token) {
  const r = await W.fetch(new Request('https://x.dev' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }), env);
  const txt = await r.text(); let data; try { data = JSON.parse(txt); } catch { data = txt; }
  return { s: r.status, d: data };
}
const uuid = () => crypto.randomUUID();

console.log('ADMIN');
let A, comp, comp2, cats = {}, P = {};
await t('login incorrecto', async () => assert.equal((await req('POST', '/api/admin/login', { password: 'x' })).s, 401));
await t('login correcto', async () => { const r = await req('POST', '/api/admin/login', { password: 'clave-prueba' }); assert.equal(r.s, 200); A = r.d.token; });
await t('sin token -> 401', async () => assert.equal((await req('GET', '/api/admin/competiciones')).s, 401));
await t('token falso -> 401', async () => assert.equal((await req('GET', '/api/admin/competiciones', null, A.slice(0, -3) + 'abc')).s, 401));
await t('catálogo', async () => { const r = await req('GET', '/api/admin/pruebas', null, A); assert.equal(r.s, 200); for (const p of r.d) P[p.nombre] = p.id; assert.equal(typeof r.d[0].usos, 'number'); });
await t('crear prueba nueva', async () => { const r = await req('POST', '/api/admin/pruebas', { nombre: 'Vortex', medida: 'metros' }, A); assert.equal(r.s, 201); assert.equal(r.d.intentos, 3); P.Vortex = r.d.id; });
await t('prueba duplicada -> 409', async () => assert.equal((await req('POST', '/api/admin/pruebas', { nombre: 'Vortex', medida: 'metros' }, A)).s, 409));
await t('crear competición', async () => { const r = await req('POST', '/api/admin/competiciones', { nombre: 'Atletismo Onil', fecha: '2026-11-14', hora: '10:30', lugar: 'Pista de Onil' }, A); assert.equal(r.s, 201); comp = r.d.id; });
await t('crear otra competición', async () => { const r = await req('POST', '/api/admin/competiciones', { nombre: 'Otra', fecha: '2026-11-21' }, A); comp2 = r.d.id; assert.ok(comp2); });
const def = [
  ['Prebenjamín', 2019, 2021, ['60 m vallas', 'Altura', 'Lanzamiento de pelota'], 'ambas'],
  ['Benjamín', 2017, 2018, ['60 m', 'Longitud', 'Peso'], 'prueba'],
  ['Alevín', 2015, 2016, ['60 m vallas', 'Altura', 'Jabalina'], 'general'],
  ['Infantil', 2013, 2014, ['500 m', 'Triple salto', 'Disco'], 'ambas'],
];
await t('crear 4 categorías del cartel', async () => {
  for (const [nombre, d, h, pr, cl] of def) {
    const r = await req('POST', '/api/admin/categorias', { competicion_id: comp, nombre, anio_desde: h, anio_hasta: d, sexo: 'mixto', clasificacion: cl, pruebas: pr.map((x) => ({ prueba_id: P[x] })) }, A);
    assert.equal(r.s, 201, JSON.stringify(r.d)); cats[nombre] = r.d.id;
  }
  const r = await req('GET', '/api/admin/competiciones/' + comp, null, A);
  assert.equal(r.d.categorias.length, 4); assert.equal(r.d.categorias[0].anio_desde, 2019); assert.equal(r.d.categorias[0].anio_hasta, 2021);
  assert.deepEqual(r.d.categorias[1].pruebas.map((p) => p.nombre), ['60 m', 'Longitud', 'Peso']);
  assert.equal(r.d.competicion.hora, '10:30');
});
await t('categoría en otra competición', async () => { const r = await req('POST', '/api/admin/categorias', { competicion_id: comp2, nombre: 'Sub-10', pruebas: [{ prueba_id: P['60 m'] }] }, A); cats.otra = r.d.id; assert.equal(r.s, 201); });
await t('editar competición sin tocar hora/lugar', async () => {
  assert.equal((await req('PUT', '/api/admin/competiciones/' + comp, { estado: 'en_curso' }, A)).s, 200);
  const r = await req('GET', '/api/admin/competiciones/' + comp, null, A);
  assert.equal(r.d.competicion.hora, '10:30'); assert.equal(r.d.competicion.lugar, 'Pista de Onil'); assert.equal(r.d.competicion.estado, 'en_curso');
});
let codigo, codigo2;
await t('código de jueces', async () => { const r = await req('GET', '/api/admin/competiciones', null, A); codigo = r.d.find((c) => c.id === comp).codigo_juez; codigo2 = r.d.find((c) => c.id === comp2).codigo_juez; assert.match(codigo, /^[A-Z0-9]{6}$/); assert.notEqual(codigo, codigo2); });
await t('código repetido entre activas -> 409', async () => assert.equal((await req('PUT', '/api/admin/competiciones/' + comp2, { codigo_juez: codigo }, A)).s, 409));

console.log('JUECES');
let J, J2, Jotra;
await t('login juez código mal', async () => assert.equal((await req('POST', '/api/juez/login', { codigo: 'ZZZZZZ' })).s, 401));
await t('login juez (minúsculas)', async () => { const r = await req('POST', '/api/juez/login', { codigo: codigo.toLowerCase() }); assert.equal(r.s, 200); J = r.d.token; J2 = (await req('POST', '/api/juez/login', { codigo })).d.token; });
await t('login juez otra comp', async () => { Jotra = (await req('POST', '/api/juez/login', { codigo: codigo2 })).d.token; assert.ok(Jotra); });
await t('token de juez no vale para admin', async () => assert.equal((await req('GET', '/api/admin/competiciones', null, J)).s, 401));
await t('competición del juez', async () => { const r = await req('GET', '/api/juez/competicion', null, J); assert.equal(r.d.categorias.length, 4); assert.equal(r.d.competicion.codigo_juez, undefined); });
await t('juez no ve categoría de otra competición', async () => assert.equal((await req('GET', '/api/juez/categoria/' + cats.otra, null, J)).s, 404));

const pre = cats['Prebenjamín'];
let insLucia, insPablo, cpAltura, cpVallas, cpPelota;
await t('inscribir niño nuevo', async () => {
  const cu = uuid();
  const r = await req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: cu, atleta: { nombre: 'Lucía', apellidos: 'García Pérez', anio_nacimiento: 2019, sexo: 'femenino' } }, J);
  assert.equal(r.s, 200, JSON.stringify(r.d)); insLucia = r.d.inscripcion;
  const r2 = await req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: cu, atleta: { nombre: 'Lucía', apellidos: 'García Pérez', anio_nacimiento: 2019 } }, J);
  assert.equal(r2.d.inscripcion.inscripcion_id, insLucia.inscripcion_id); assert.equal(r2.d.repetida, true);
});
await t('otro juez apunta a la misma niña (sin tildes) -> se fusiona', async () => {
  const r = await req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: uuid(), atleta: { nombre: 'lucia', apellidos: 'garcia perez', anio_nacimiento: 2019 } }, J2);
  assert.equal(r.s, 200); assert.equal(r.d.inscripcion.inscripcion_id, insLucia.inscripcion_id); assert.equal(r.d.fusionada, true);
  const n = await pool.query('select count(*)::int n from atletas'); assert.equal(n.rows[0].n, 1);
});
await t('5 jueces apuntan al mismo niño a la vez -> 1 ficha, 1 inscripción', async () => {
  const rs = await Promise.all([1, 2, 3, 4, 5].map(() => req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: uuid(), atleta: { nombre: 'Pablo', apellidos: 'Martí', anio_nacimiento: 2020 } }, J)));
  for (const r of rs) assert.equal(r.s, 200, JSON.stringify(r.d));
  assert.equal(new Set(rs.map((r) => r.d.inscripcion.inscripcion_id)).size, 1);
  insPablo = rs[0].d.inscripcion;
  const n = await pool.query("select count(*)::int n from atletas where nombre='Pablo'"); assert.equal(n.rows[0].n, 1);
});
await t('mismo reintento x5 a la vez (mismo client_uuid)', async () => {
  const cu = uuid();
  const rs = await Promise.all([1, 2, 3, 4, 5].map(() => req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: cu, atleta: { nombre: 'Ana', apellidos: 'Sanz', anio_nacimiento: 2021 } }, J)));
  for (const r of rs) assert.equal(r.s, 200, JSON.stringify(r.d));
  assert.equal(new Set(rs.map((r) => r.d.inscripcion.inscripcion_id)).size, 1);
});
await t('juez de otra competición no puede inscribir aquí', async () => assert.equal((await req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: uuid(), atleta: { nombre: 'X' } }, Jotra)).s, 404));
await t('buscar atletas', async () => { const r = await req('GET', `/api/juez/buscar?categoria_id=${cats['Benjamín']}&q=garcia`, null, J); assert.equal(r.d.length, 1); assert.equal(r.d[0].ya_inscrito, false); const r2 = await req('GET', `/api/juez/buscar?categoria_id=${pre}&q=Lucía Gar`, null, J); assert.equal(r2.d[0].ya_inscrito, true); });
await t('inscribir atleta existente en otra categoría', async () => { const r = await req('POST', '/api/juez/inscribir', { categoria_id: cats['Benjamín'], client_uuid: uuid(), atleta_id: insLucia.atleta_id, dorsal: '12' }, J); assert.equal(r.s, 200); assert.equal(r.d.inscripcion.dorsal, '12'); });

await t('datos categoría', async () => {
  const r = await req('GET', '/api/juez/categoria/' + pre, null, J);
  assert.equal(r.d.inscritos.length, 3);
  cpVallas = r.d.pruebas.find((p) => p.nombre === '60 m vallas').cp_id; cpAltura = r.d.pruebas.find((p) => p.nombre === 'Altura').cp_id; cpPelota = r.d.pruebas.find((p) => p.nombre === 'Lanzamiento de pelota').cp_id;
});
const marca = (b, tok = J) => req('PUT', '/api/juez/marca', { dispositivo: 'Test (AB12)', ...b }, tok);
let v1;
await t('marca nueva', async () => { const r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 0, valor: 12.34, estado: 'valida' }); assert.equal(r.s, 200, JSON.stringify(r.d)); assert.equal(r.d.marca.version, 1); assert.equal(Number(r.d.marca.valor), 12.34); v1 = r.d.marca; });
await t('reintento idéntico (se perdió la respuesta) -> ok sin duplicar', async () => { const r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 0, valor: 12.34, estado: 'valida' }); assert.equal(r.s, 200); const n = await pool.query('select count(*)::int n from marcas'); assert.equal(n.rows[0].n, 1); });
await t('otro juez escribe distinto sobre la misma casilla -> conflicto, no pisa', async () => { const r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 0, valor: 13.0, estado: 'valida' }, J2); assert.equal(r.s, 409); assert.equal(r.d.conflicto, true); assert.equal(Number(r.d.actual.valor), 12.34); assert.equal(r.d.actual.dispositivo, 'Test (AB12)'); });
await t('corregir con versión correcta', async () => { const r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 1, valor: 12.4, estado: 'valida' }); assert.equal(r.s, 200); assert.equal(r.d.marca.version, 2); });
await t('versión vieja con valor distinto -> conflicto', async () => assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 1, valor: 11, estado: 'valida' })).s, 409));
await t('versión vieja con mismo valor -> ok (reintento)', async () => assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 1, valor: 12.4, estado: 'valida' })).s, 200));
await t('20 jueces a la vez en la misma casilla -> solo 1 gana', async () => {
  const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => marca({ inscripcion_id: insPablo.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 0, valor: 10 + i, estado: 'valida' })));
  assert.equal(rs.filter((r) => r.s === 200).length, 1); assert.equal(rs.filter((r) => r.s === 409).length, 19);
});
await t('60 marcas en paralelo en casillas distintas -> todas guardadas', async () => {
  const ins = (await req('GET', '/api/juez/categoria/' + pre, null, J)).d.inscritos;
  const ops = [];
  for (const i of ins) for (const intento of [1, 2, 3]) for (let k = 0; k < 1; k++) ops.push(marca({ inscripcion_id: i.inscripcion_id, categoria_prueba_id: cpPelota, intento, version: 0, valor: 5 + intento + i.inscripcion_id / 10, estado: 'valida' }));
  for (const i of ins) ops.push(marca({ inscripcion_id: i.inscripcion_id, categoria_prueba_id: cpAltura, intento: 80, version: 0, valor: 0.8, detalle: 'XO' }));
  const rs = await Promise.all(ops);
  assert.ok(rs.every((r) => r.s === 200), JSON.stringify(rs.find((r) => r.s !== 200)));
  const n = await pool.query('select count(*)::int n from marcas where categoria_prueba_id = any($1)', [[cpPelota, cpAltura]]); assert.equal(n.rows[0].n, ins.length * 4);
});
await t('intento fuera de rango -> 400', async () => assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpPelota, intento: 4, version: 0, valor: 1, estado: 'valida' })).s, 400));
await t('altura: el servidor deduce el estado', async () => {
  let r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 85, version: 0, valor: 0.85, detalle: 'X', estado: 'valida' });
  assert.equal(r.s, 200, JSON.stringify(r.d)); assert.equal(r.d.marca.estado, 'en_curso'); assert.equal(r.d.marca.detalle, 'X');
  r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 85, version: 1, valor: 0.85, detalle: 'XX' }); assert.equal(r.d.marca.estado, 'en_curso');
  r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 85, version: 2, valor: 0.85, detalle: 'XXO' }); assert.equal(r.d.marca.estado, 'valida'); assert.equal(r.d.marca.version, 3);
  r = await marca({ inscripcion_id: insPablo.inscripcion_id, categoria_prueba_id: cpAltura, intento: 85, version: 0, valor: 0.85, detalle: 'X-' }); assert.equal(r.d.marca.estado, 'pasa');
  r = await marca({ inscripcion_id: insPablo.inscripcion_id, categoria_prueba_id: cpAltura, intento: 90, version: 0, valor: 0.9, detalle: 'XX' }); assert.equal(r.d.marca.estado, 'en_curso');
});
await t('altura: datos imposibles -> 400', async () => {
  assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 95, version: 0, valor: 0.95, detalle: 'OX' })).s, 400);
  assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 95, version: 0, valor: 0.95, detalle: 'XXXX' })).s, 400);
  assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 96, version: 0, valor: 0.95, detalle: 'O' })).s, 400);
  assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 95, version: 0, valor: 0.95, estado: 'nulo' })).s, 400);
});
await t('altura: no presentado (intento 0)', async () => { const ana = (await req('GET', '/api/juez/categoria/' + pre, null, J)).d.inscritos.find((x) => x.nombre === 'Ana'); const r = await marca({ inscripcion_id: ana.inscripcion_id, categoria_prueba_id: cpAltura, intento: 0, version: 0, estado: 'no_presentado' }); assert.equal(r.s, 200, JSON.stringify(r.d)); });
await t('alturas del listón: añadir (sin duplicar) y quitar', async () => {
  let r = await req('PUT', '/api/juez/alturas', { categoria_prueba_id: cpAltura, anadir: [0.8, 0.85] }, J); assert.deepEqual(r.d.alturas, [0.8, 0.85]);
  r = await req('PUT', '/api/juez/alturas', { categoria_prueba_id: cpAltura, anadir: [0.85, 0.9, 1.0] }, J2); assert.deepEqual(r.d.alturas, [0.8, 0.85, 0.9, 1]);
  r = await req('PUT', '/api/juez/alturas', { categoria_prueba_id: cpAltura, quitar: 0.85 }, J); assert.equal(r.s, 409);
  r = await req('PUT', '/api/juez/alturas', { categoria_prueba_id: cpAltura, quitar: 1.0 }, J); assert.deepEqual(r.d.alturas, [0.8, 0.85, 0.9]);
  assert.equal((await req('PUT', '/api/juez/alturas', { categoria_prueba_id: cpPelota, anadir: [1] }, J)).s, 400);
  assert.equal((await req('PUT', '/api/juez/alturas', { categoria_prueba_id: cpAltura, anadir: [1] }, Jotra)).s, 404);
  const c = await req('GET', '/api/juez/categoria/' + pre, null, J); assert.deepEqual(c.d.pruebas.find((p) => p.cp_id === cpAltura).alturas, [0.8, 0.85, 0.9]);
  const pub = await req('GET', '/api/publico/competicion/' + comp); assert.deepEqual(pub.d.categorias[0].pruebas.find((p) => p.cp_id === cpAltura).alturas, [0.8, 0.85, 0.9]); assert.ok(pub.d.marcas.some((m) => m.detalle === 'XXO'));
});
await t('categoría con puntos del club por defecto', async () => { const c = (await req('GET', '/api/admin/competiciones/' + comp, null, A)).d.categorias[0]; assert.equal(c.puntuacion_general, 'puntos_club'); assert.equal(c.puntos_max, 20); assert.equal(c.puntos_min, 10); });
await t('crear prueba de altura', async () => { const r = await req('POST', '/api/admin/pruebas', { nombre: 'Altura escolar', medida: 'altura' }, A); assert.equal(r.s, 201); assert.equal(r.d.intentos, 3); });
await t('marca negativa -> 400', async () => assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpVallas, intento: 1, version: 2, valor: -3, estado: 'valida' })).s, 400));
await t('prueba de otra categoría -> 400', async () => { const cpBenj = (await req('GET', '/api/juez/categoria/' + cats['Benjamín'], null, J)).d.pruebas[0].cp_id; assert.equal((await marca({ inscripcion_id: insPablo.inscripcion_id, categoria_prueba_id: cpBenj, intento: 1, version: 0, valor: 9, estado: 'valida' })).s, 400); });
await t('juez de otra competición no puede escribir marcas aquí', async () => assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 1, version: 1, valor: 2, estado: 'valida' }, Jotra)).s, 400));
await t('marca por client_uuid de inscripción', async () => {
  const cu = uuid();
  await req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: cu, atleta: { nombre: 'Tardón', anio_nacimiento: 2020 } }, J);
  const r = await marca({ inscripcion_uuid: cu, categoria_prueba_id: cpVallas, intento: 1, version: 0, estado: 'no_presentado' });
  assert.equal(r.s, 200, JSON.stringify(r.d)); assert.equal(r.d.marca.estado, 'no_presentado'); assert.equal(r.d.marca.valor, null);
});
await t('marca para inscripción aún no guardada -> 404 (no se pierde, se reintenta)', async () => assert.equal((await marca({ inscripcion_uuid: uuid(), categoria_prueba_id: cpVallas, intento: 1, version: 0, valor: 1, estado: 'valida' })).s, 404));
await t('borrar con versión', async () => {
  const r = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpPelota, intento: 3, version: 0, borrar: true });
  assert.equal(r.s, 409); // versión 0 no coincide con la 1 guardada
  const r2 = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpPelota, intento: 3, version: 1, borrar: true });
  assert.equal(r2.s, 200); assert.equal(r2.d.marca, null);
  const r3 = await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpPelota, intento: 3, version: 1, borrar: true });
  assert.equal(r3.s, 200); // reintento del borrado
});
await t('historial guarda todo (insert/update/borrado)', async () => {
  const r = await req('GET', `/api/admin/competiciones/${comp}/historial`, null, A);
  assert.ok(r.d.some((x) => x.operacion === 'borrado')); assert.ok(r.d.some((x) => x.operacion === 'update')); assert.ok(r.d.some((x) => x.operacion === 'insert'));
});

console.log('PROTECCIONES DEL ADMIN');
await t('no se puede quitar una prueba con marcas', async () => { const r = await req('PUT', '/api/admin/categorias/' + pre, { nombre: 'Prebenjamín', pruebas: [{ prueba_id: P['Altura'] }, { prueba_id: P['Lanzamiento de pelota'] }] }, A); assert.equal(r.s, 409); assert.match(r.d.error, /60 m vallas/); const n = await pool.query('select count(*)::int n from marcas where categoria_prueba_id=$1', [cpVallas]); assert.ok(n.rows[0].n > 0); });
await t('no se pueden bajar intentos por debajo de los usados', async () => { const r = await req('PUT', '/api/admin/categorias/' + pre, { nombre: 'Prebenjamín', anio_desde: 2019, anio_hasta: 2021, clasificacion: 'ambas', pruebas: [{ prueba_id: P['60 m vallas'] }, { prueba_id: P['Altura'] }, { prueba_id: P['Lanzamiento de pelota'], intentos: 2 }] }, A); assert.equal(r.s, 409); });
await t('añadir prueba y cambiar orden sí', async () => { const r = await req('PUT', '/api/admin/categorias/' + pre, { nombre: 'Prebenjamín', anio_desde: 2019, anio_hasta: 2021, clasificacion: 'ambas', pruebas: [{ prueba_id: P['Altura'] }, { prueba_id: P['60 m vallas'] }, { prueba_id: P['Lanzamiento de pelota'], intentos: 4 }, { prueba_id: P['Vortex'] }] }, A); assert.equal(r.s, 200, JSON.stringify(r.d)); const c = (await req('GET', '/api/admin/competiciones/' + comp, null, A)).d.categorias[0]; assert.deepEqual(c.pruebas.map((p) => p.nombre), ['Altura', '60 m vallas', 'Lanzamiento de pelota', 'Vortex']); assert.equal(c.pruebas[2].intentos, 4); });
await t('no se puede borrar categoría con niños', async () => assert.equal((await req('DELETE', '/api/admin/categorias/' + pre, null, A)).s, 409));
await t('quitar niño con marcas -> 409', async () => assert.equal((await req('DELETE', '/api/juez/inscripcion/' + insLucia.inscripcion_id, null, J)).s, 409));
await t('orden de actuación', async () => {
  const ins = (await req('GET', '/api/juez/categoria/' + pre, null, J)).d.inscritos.map((x) => x.inscripcion_id);
  const nuevo = ins.slice().reverse();
  assert.equal((await req('PUT', '/api/juez/orden', { categoria_id: pre, inscripciones: nuevo }, J)).s, 200);
  assert.deepEqual((await req('GET', '/api/juez/categoria/' + pre, null, J)).d.inscritos.map((x) => x.inscripcion_id), nuevo);
  const r = await req('POST', '/api/juez/inscribir', { categoria_id: pre, client_uuid: uuid(), atleta: { nombre: 'Último', anio_nacimiento: 2020 } }, J);
  const lista = (await req('GET', '/api/juez/categoria/' + pre, null, J)).d.inscritos;
  assert.equal(lista[lista.length - 1].inscripcion_id, r.d.inscripcion.inscripcion_id);
  assert.equal((await req('PUT', '/api/juez/orden', { categoria_id: pre, inscripciones: nuevo }, Jotra)).s, 404);
});
await t('series: crear, mover, colisión y otra competición', async () => {
  const cat = (await req('GET', '/api/juez/categoria/' + cats['Benjamín'], null, J)).d;
  const cp60 = cat.pruebas.find((p) => p.nombre === '60 m').cp_id;
  const ids = [];
  for (const n of ['S1', 'S2', 'S3', 'S4', 'S5']) ids.push((await req('POST', '/api/juez/inscribir', { categoria_id: cats['Benjamín'], client_uuid: uuid(), atleta: { nombre: n, anio_nacimiento: 2017 } }, J)).d.inscripcion.inscripcion_id);
  let r = await req('PUT', '/api/juez/series', { categoria_prueba_id: cp60, por_serie: 3, reemplazar: true, asignaciones: ids.map((id, i) => ({ inscripcion_id: id, serie: i < 3 ? 1 : 2, calle: i < 3 ? i + 1 : i - 2 })) }, J);
  assert.equal(r.s, 200, JSON.stringify(r.d)); assert.equal(r.d.series.length, 5);
  r = await req('PUT', '/api/juez/series', { categoria_prueba_id: cp60, asignaciones: [{ inscripcion_id: ids[0], serie: 2, calle: 1 }] }, J); assert.equal(r.s, 409);
  r = await req('PUT', '/api/juez/series', { categoria_prueba_id: cp60, asignaciones: [{ inscripcion_id: ids[0], serie: 2, calle: 3 }] }, J); assert.equal(r.s, 200);
  const c2 = (await req('GET', '/api/juez/categoria/' + cats['Benjamín'], null, J)).d; assert.equal(c2.pruebas.find((p) => p.cp_id === cp60).por_serie, 3); assert.equal(c2.series.find((x) => x.inscripcion_id === ids[0]).serie, 2);
  assert.equal((await req('PUT', '/api/juez/series', { categoria_prueba_id: cp60, asignaciones: [] }, Jotra)).s, 404);
  assert.equal((await req('PUT', '/api/juez/series', { categoria_prueba_id: cpPelota, asignaciones: [] }, J)).s, 400);
  assert.equal((await req('PUT', '/api/juez/series', { categoria_prueba_id: cp60, asignaciones: [{ inscripcion_id: insLucia.inscripcion_id, serie: 3, calle: 1 }] }, J)).s, 400);
  const pub = await req('GET', '/api/publico/competicion/' + comp); assert.ok(pub.d.series.length >= 5);
  r = await req('PUT', '/api/juez/series', { categoria_prueba_id: cp60, quitar: ids[4] }, J); assert.equal(r.d.series.length, 4);
});
await t('editar dorsal del niño', async () => assert.equal((await req('PUT', '/api/juez/inscripcion/' + insLucia.inscripcion_id, { dorsal: '7' }, J)).s, 200));
await t('mover categoría', async () => { await req('POST', `/api/admin/categorias/${cats['Infantil']}/mover`, { dir: 'arriba' }, A); const c = (await req('GET', '/api/admin/competiciones/' + comp, null, A)).d.categorias; assert.deepEqual(c.map((x) => x.nombre), ['Prebenjamín', 'Benjamín', 'Infantil', 'Alevín']); });

console.log('PÚBLICO');
await t('lista pública sin código de jueces', async () => { const r = await req('GET', '/api/publico/competiciones'); assert.equal(r.s, 200); assert.ok(!JSON.stringify(r.d).includes(codigo)); });
await t('resultados públicos: iniciales, sin año ni código', async () => {
  const r = await req('GET', '/api/publico/competicion/' + comp);
  assert.equal(r.s, 200); const l = r.d.atletas.find((a) => a.nombre.startsWith('Lucía'));
  assert.equal(l.nombre, 'Lucía G. P.'); assert.equal(l.apellidos, undefined); assert.equal(l.anio_nacimiento, undefined);
  assert.ok(!JSON.stringify(r.d).includes(codigo)); assert.ok(r.d.marcas.length > 10);
  assert.equal(typeof r.d.marcas[0].valor === 'number' || r.d.marcas[0].valor === null, true);
});
await t('admin datos completos', async () => { const r = await req('GET', `/api/admin/competiciones/${comp}/datos`, null, A); assert.ok(r.d.atletas.some((a) => a.apellidos === 'García Pérez')); });

console.log('CIERRE');
await t('duplicar competición', async () => { const r = await req('POST', `/api/admin/competiciones/${comp}/duplicar`, { fecha: '2026-12-12' }, A); assert.equal(r.s, 201); const c = (await req('GET', '/api/admin/competiciones/' + r.d.id, null, A)).d; assert.equal(c.categorias.length, 4); assert.equal(c.n_inscritos, 0); assert.equal(c.categorias[0].pruebas.length, 4); assert.notEqual(c.competicion.codigo_juez, codigo); });
await t('finalizar -> jueces no pueden escribir (423) ni entrar', async () => {
  await req('PUT', '/api/admin/competiciones/' + comp, { estado: 'finalizada' }, A);
  assert.equal((await marca({ inscripcion_id: insLucia.inscripcion_id, categoria_prueba_id: cpAltura, intento: 1, version: 1, valor: 2, estado: 'valida' })).s, 423);
  assert.equal((await req('POST', '/api/juez/login', { codigo })).s, 401);
  assert.equal((await req('GET', '/api/juez/categoria/' + pre, null, J)).s, 200); // puede seguir viendo
  await req('PUT', '/api/admin/competiciones/' + comp, { estado: 'en_curso' }, A);
});
await t('cambiar código -> sesiones antiguas caducan (401)', async () => { await req('PUT', '/api/admin/competiciones/' + comp, { codigo_juez: 'ONIL2026' }, A); assert.equal((await req('GET', '/api/juez/competicion', null, J)).s, 401); const r = await req('POST', '/api/juez/login', { codigo: 'onil2026' }); assert.equal(r.s, 200); });
await t('borrar competición exige nombre exacto', async () => { assert.equal((await req('DELETE', '/api/admin/competiciones/' + comp2, { confirmar: 'otra' }, A)).s, 400); assert.equal((await req('DELETE', '/api/admin/competiciones/' + comp2, { confirmar: 'Otra' }, A)).s, 200); });
await t('página, manifest, sw, icono', async () => {
  for (const p of ['/', '/manifest.webmanifest', '/sw.js', '/icono.svg', '/robots.txt']) { const r = await W.fetch(new Request('https://x.dev' + p), env); assert.equal(r.status, 200, p); }
  const h = await (await W.fetch(new Request('https://x.dev/'), env)).text(); assert.ok(h.includes('Centre Esportiu Colivenc'));
});
await t('sin ADMIN_PASSWORD: admin da error claro y los jueces siguen entrando', async () => {
  const env2 = { __sql: env.__sql, NEON_URL: 'postgres://u:p@h/db' };
  const r = await W.fetch(new Request('https://x.dev/api/admin/login', { method: 'POST', body: '{"password":"a"}' }), env2); assert.equal(r.status, 503); assert.match((await r.json()).error, /ADMIN_PASSWORD/);
  const j = await W.fetch(new Request('https://x.dev/api/juez/login', { method: 'POST', body: '{"codigo":"ONIL2026"}' }), env2); assert.equal(j.status, 200);
});
await t('cambiar la contraseña de admin invalida sesiones de admin', async () => { const r = await W.fetch(new Request('https://x.dev/api/admin/competiciones', { headers: { Authorization: 'Bearer ' + A } }), { ...env, ADMIN_PASSWORD: 'otra' }); assert.equal(r.status, 401); });
console.log(`\n${ok} pruebas OK`);
await pool.end();
