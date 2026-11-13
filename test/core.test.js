const assert = require('assert/strict');
const N = require('../src/core.js');
let ok = 0; const t = (n, f) => { try { f(); ok++; } catch (e) { console.log('✗', n, e.message); process.exitCode = 1; } };
// Lectura de marcas
const L = (x, m) => N.leerMarca(x, m);
t('12.45', () => assert.equal(L('12.45', 'tiempo').valor, 12.45));
t('12,45', () => assert.equal(L('12,45', 'tiempo').valor, 12.45));
t('1:05.30', () => assert.equal(L('1:05.30', 'tiempo').valor, 65.3));
t('1.05.30', () => assert.equal(L('1.05.30', 'tiempo').valor, 65.3));
t("1'05\"30", () => assert.equal(L("1'05\"30", 'tiempo').valor, 65.3));
t('1:02:03.4', () => assert.equal(L('1:02:03.4', 'tiempo').valor, 3723.4));
t('1:75 error', () => assert.ok(L('1:75', 'tiempo').error));
t('abc error', () => assert.ok(L('abc', 'tiempo').error));
t('vacío', () => assert.ok(L('  ', 'tiempo').vacio));
t('3.45 m', () => assert.equal(L('3,45', 'metros').valor, 3.45));
t('3.45m', () => assert.equal(L('3.45m', 'metros').valor, 3.45));
t('metros raros', () => assert.ok(L('1:20', 'metros').error));
t('fmt', () => { assert.equal(N.fmtTiempo(65.3), '1:05.30'); assert.equal(N.fmtTiempo(9.9), '9.90'); assert.equal(N.fmtTiempo(59.999), '1:00.00'); assert.equal(N.fmtMarca(3.4, 'metros'), '3.40 m'); assert.equal(N.fmtTiempo(330), '5:30.00'); });
// Clasificación tiempo con empate
const at = ['A', 'B', 'C', 'D', 'E'].map((n) => ({ nombre: n }));
const M = { A: [{ intento: 1, valor: 10.5, estado: 'valida' }], B: [{ intento: 1, valor: 10.2, estado: 'valida' }], C: [{ intento: 1, valor: 10.5, estado: 'valida' }], D: [{ intento: 1, estado: 'no_presentado' }], E: [] };
t('tiempo + empate', () => { const c = N.clasificarPrueba(at, (a) => M[a.nombre], 'tiempo'); assert.deepEqual(c.map((f) => [f.atleta.nombre, f.puesto]), [['B', 1], ['A', 2], ['C', 2], ['D', null], ['E', null]]); });
// Metros con desempate por 2ª mejor
const M2 = { A: [{ intento: 1, valor: 3, estado: 'valida' }, { intento: 2, valor: 2.5, estado: 'valida' }], B: [{ intento: 1, valor: 3, estado: 'valida' }, { intento: 2, valor: 2.8, estado: 'valida' }], C: [{ intento: 1, estado: 'nulo' }, { intento: 2, estado: 'nulo' }], D: [{ intento: 1, valor: '3.200', estado: 'valida' }], E: [] };
t('metros desempate', () => { const c = N.clasificarPrueba(at, (a) => M2[a.nombre], 'metros'); assert.deepEqual(c.map((f) => [f.atleta.nombre, f.puesto, f.r.tipo]), [['D', 1, 'marca'], ['B', 2, 'marca'], ['A', 3, 'marca'], ['C', null, 'NM'], ['E', null, 'pendiente']]); });
// General
const pr = [{ cp_id: 1, medida: 'tiempo' }, { cp_id: 2, medida: 'metros' }];
const G = { '1A': [{ valor: 10, estado: 'valida' }], '1B': [{ valor: 11, estado: 'valida' }], '1C': [{ valor: 12, estado: 'valida' }], '2A': [{ valor: 1, estado: 'valida' }], '2B': [{ valor: 3, estado: 'valida' }], '2C': [{ valor: 2, estado: 'valida' }] };
const at3 = ['A', 'B', 'C', 'D'].map((n) => ({ nombre: n }));
const md = (a, p) => G[p.cp_id + a.nombre] || [];
t('general suma puestos', () => { const g = N.clasificacionGeneral(at3, pr.concat([{ cp_id: 9, medida: 'tiempo' }]), md, 'suma_puestos'); assert.deepEqual(g.map((f) => [f.atleta.nombre, f.total, f.puesto]), [['B', 3, 1], ['A', 4, 2], ['C', 5, 3], ['D', 8, null]]); assert.equal(g[0].detalle.length, 2); });
t('general puntos', () => { const g = N.clasificacionGeneral(at3, pr, md, 'puntos_puesto'); assert.deepEqual(g.map((f) => [f.atleta.nombre, f.total, f.puesto]), [['B', 7, 1], ['A', 6, 2], ['C', 5, 3], ['D', 2, null]]); });
console.log(ok, 'pruebas del núcleo OK');
// Altura con listón
const H = (pares) => pares.map(([v, d]) => ({ valor: v, detalle: d, estado: d.includes('O') ? 'valida' : 'en_curso' }));
const alt = { A: H([[0.8, 'O'], [0.85, 'XO'], [0.9, 'XXX']]), B: H([[0.8, 'XO'], [0.85, 'O'], [0.9, 'XXX']]), C: H([[0.8, '-'], [0.85, 'XXO'], [0.9, 'XXX']]), D: H([[0.8, 'XXX']]), E: [] };
t('altura: desempate por nulos', () => { const c = N.clasificarPrueba(at, (a) => alt[a.nombre], 'altura', { max: 20, min: 10 }); assert.deepEqual(c.map((f) => [f.atleta.nombre, f.puesto, f.puntos]), [['B', 1, 20], ['A', 2, 19], ['C', 3, 18], ['D', null, 10], ['E', null, 0]]); });
t('altura: eliminación con nulos arrastrados', () => { const i = N.infoAltura(H([[0.8, 'X-'], [0.85, 'XX']])); assert.equal(i.eliminado, true); assert.equal(N.infoAltura(H([[0.8, 'X-'], [0.85, 'X']])).eliminado, false); });
t('altura: empate total', () => { const c = N.clasificarPrueba(at.slice(0, 2), (a) => H([[0.8, 'O'], [0.85, 'XXX']]), 'altura'); assert.deepEqual(c.map((f) => f.puesto), [1, 1]); });
t('regex altura', () => { for (const ok of ['O', 'XO', 'XXO', 'X', 'XX', 'XXX', '-', 'X-', 'XX-']) assert.ok(N.RE_ALTURA.test(ok), ok); for (const no of ['', 'OX', 'XXXO', 'XXX-', 'OO', '--']) assert.ok(!N.RE_ALTURA.test(no), no); });
// Puntos 20→10
t('puntos 20..10 y mínimo', () => { const muchos = Array.from({ length: 14 }, (_, i) => ({ nombre: 'n' + i, t: 10 + i })); const c = N.clasificarPrueba(muchos, (a) => [{ intento: 1, valor: a.t, estado: 'valida' }], 'tiempo', { max: 20, min: 10 }); assert.deepEqual(c.map((f) => f.puntos), [20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 10, 10, 10]); });
t('puntos con empate', () => { const c = N.clasificarPrueba(at, (a) => M[a.nombre], 'tiempo', { max: 20, min: 10 }); assert.deepEqual(c.map((f) => f.puntos), [20, 19, 19, 0, 0]); });
t('general puntos club', () => { const g = N.clasificacionGeneral(at3, pr, md, 'puntos_club', { max: 20, min: 10 }); assert.deepEqual(g.map((f) => [f.atleta.nombre, f.total, f.puesto]), [['B', 39, 1], ['A', 38, 2], ['C', 37, 3], ['D', 0, null]]); });
console.log(ok, 'pruebas del núcleo OK (con altura y puntos)');
