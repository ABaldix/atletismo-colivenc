// ---------------------------------------------------------------------
//  Núcleo compartido: formato de marcas y clasificaciones
//  (se usa en el navegador y en las pruebas automáticas)
// ---------------------------------------------------------------------
const Nucleo = (() => {
  function fmtTiempo(v) {
    v = Number(v);
    if (!Number.isFinite(v)) return '';
    v = Math.round(v * 100) / 100;
    if (v >= 3600) {
      const h = Math.floor(v / 3600);
      const m = Math.floor((v - h * 3600) / 60);
      const s = v - h * 3600 - m * 60;
      return `${h}:${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
    }
    if (v >= 60) {
      const m = Math.floor(v / 60);
      const s = Math.round((v - m * 60) * 100) / 100;
      if (s >= 60) return `${m + 1}:00.00`;
      return `${m}:${s.toFixed(2).padStart(5, '0')}`;
    }
    return v.toFixed(2);
  }

  const fmtMetros = (v) => Number(v).toFixed(2);

  function fmtMarca(v, medida, unidad = true) {
    if (v === null || v === undefined || v === '') return '';
    return medida === 'tiempo' ? fmtTiempo(v) : fmtMetros(v) + (unidad ? ' m' : '');
  }

  // Convierte lo que teclea el juez en un número (segundos o metros). Devuelve {valor} o {error}
  function leerMarca(txt, medida) {
    let t = String(txt || '').trim().toLowerCase().replace(/,/g, '.').replace(/\s+/g, '').replace(/["”″]$/, '').replace(/(m|s|seg)$/, '');
    if (!t) return { vacio: true };
    if (medida === 'metros') {
      if (!/^\d{1,3}(\.\d{1,3})?$/.test(t)) return { error: 'Escribe los metros, por ejemplo 3.45' };
      const v = Number(t);
      if (!(v > 0 && v < 200)) return { error: 'Marca fuera de rango' };
      return { valor: Math.round(v * 1000) / 1000 };
    }
    // Tiempo: 12.34 · 1:05.30 · 1.05.30 · 1'05"30 · 1:02:03.4
    t = t.replace(/['’]/g, ':').replace(/["”]/g, '.');
    let partes;
    if (t.includes(':')) {
      partes = t.split(':');
    } else {
      const puntos = t.split('.');
      if (puntos.length === 3) partes = [puntos[0], puntos[1] + '.' + puntos[2]];
      else partes = [t];
    }
    if (partes.length > 3 || partes.some((p) => p === '')) return { error: 'Formato de tiempo no válido. Ejemplos: 12.45 o 1:05.30' };
    const seg = partes[partes.length - 1];
    if (!/^\d{1,5}(\.\d{1,3})?$/.test(seg)) return { error: 'Formato de tiempo no válido. Ejemplos: 12.45 o 1:05.30' };
    let total = Number(seg);
    if (partes.length >= 2) {
      if (total >= 60) return { error: 'Los segundos deben ser menores de 60' };
      const min = partes[partes.length - 2];
      if (!/^\d{1,3}$/.test(min)) return { error: 'Formato de tiempo no válido' };
      if (partes.length === 3 && Number(min) >= 60) return { error: 'Los minutos deben ser menores de 60' };
      total += Number(min) * 60;
    }
    if (partes.length === 3) {
      if (!/^\d{1,2}$/.test(partes[0])) return { error: 'Formato de tiempo no válido' };
      total += Number(partes[0]) * 3600;
    }
    if (!(total > 0 && total < 86400)) return { error: 'Tiempo fuera de rango' };
    return { valor: Math.round(total * 1000) / 1000 };
  }

  // Resumen de las marcas de un atleta en una prueba
  function resumen(marcas, medida) {
    const validas = marcas.filter((m) => m.estado === 'valida' && m.valor !== null && m.valor !== undefined).map((m) => Number(m.valor));
    if (validas.length) {
      const orden = validas.sort((a, b) => (medida === 'tiempo' ? a - b : b - a));
      return { tipo: 'marca', valor: orden[0], orden };
    }
    if (marcas.some((m) => m.estado === 'descalificado')) return { tipo: 'DQ' };
    if (marcas.some((m) => m.estado === 'no_presentado')) return { tipo: 'NP' };
    if (marcas.some((m) => m.estado === 'nulo')) return { tipo: 'NM' };
    return { tipo: 'pendiente' };
  }

  const TEXTO_TIPO = { DQ: 'Descalificado', NP: 'No presentado', NM: 'Sin marca válida', pendiente: '—' };
  const ORDEN_TIPO = { marca: 0, NM: 1, DQ: 2, NP: 3, pendiente: 4 };

  function comparar(a, b, medida) {
    // Tiempo: menor es mejor. Metros: mayor es mejor y se desempata con la 2ª, 3ª… mejor marca.
    if (medida === 'tiempo') return a.orden[0] - b.orden[0];
    const n = Math.max(a.orden.length, b.orden.length);
    for (let i = 0; i < n; i++) {
      const x = a.orden[i] ?? -Infinity;
      const y = b.orden[i] ?? -Infinity;
      if (Math.abs(x - y) > 1e-9) return y - x;
    }
    return 0;
  }

  // atletas: [{id, nombre, ...}] · marcasDe(atleta) -> [{intento, valor, estado}]
  function clasificarPrueba(atletas, marcasDe, medida) {
    const filas = atletas.map((a) => ({ atleta: a, r: resumen(marcasDe(a), medida) }));
    const con = filas.filter((f) => f.r.tipo === 'marca').sort((a, b) => comparar(a.r, b.r, medida));
    con.forEach((f, i) => {
      f.puesto = i > 0 && comparar(con[i - 1].r, f.r, medida) === 0 ? con[i - 1].puesto : i + 1;
    });
    const resto = filas
      .filter((f) => f.r.tipo !== 'marca')
      .sort((a, b) => ORDEN_TIPO[a.r.tipo] - ORDEN_TIPO[b.r.tipo] || String(a.atleta.nombre).localeCompare(String(b.atleta.nombre), 'es'));
    resto.forEach((f) => (f.puesto = null));
    return con.concat(resto);
  }

  // Clasificación general de una categoría.
  // Quien no tiene marca válida en una prueba recibe el último puesto (nº de inscritos).
  function clasificacionGeneral(atletas, pruebas, marcasDe, sistema) {
    const n = atletas.length;
    const puestos = new Map(atletas.map((a) => [a, []]));
    const conAlguna = new Set();
    const usadas = [];
    for (const p of pruebas) {
      const cl = clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida);
      if (!cl.some((f) => f.puesto)) continue; // prueba aún sin marcas: no cuenta todavía
      usadas.push(p);
      for (const f of cl) {
        puestos.get(f.atleta).push(f.puesto ?? n);
        if (f.puesto) conAlguna.add(f.atleta);
      }
    }
    const filas = atletas.map((a) => {
      const ps = puestos.get(a);
      const total = sistema === 'puntos_puesto' ? ps.reduce((s, p) => s + (n - p + 1), 0) : ps.reduce((s, p) => s + p, 0);
      return { atleta: a, puestos: ps, detalle: usadas.map((p, i) => ({ prueba: p, puesto: ps[i] })), total, tiene: conAlguna.has(a) };
    });
    const con = filas.filter((f) => f.tiene).sort((a, b) => (sistema === 'puntos_puesto' ? b.total - a.total : a.total - b.total));
    con.forEach((f, i) => (f.puesto = i > 0 && con[i - 1].total === f.total ? con[i - 1].puesto : i + 1));
    const sin = filas.filter((f) => !f.tiene).sort((a, b) => String(a.atleta.nombre).localeCompare(String(b.atleta.nombre), 'es'));
    sin.forEach((f) => (f.puesto = null));
    return con.concat(sin);
  }

  return { fmtTiempo, fmtMarca, leerMarca, resumen, clasificarPrueba, clasificacionGeneral, TEXTO_TIPO };
})();
if (typeof module !== 'undefined') module.exports = Nucleo;
