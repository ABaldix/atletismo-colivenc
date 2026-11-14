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
    return medida === 'tiempo' ? fmtTiempo(v) : fmtMetros(v) + (unidad ? ' m' : ''); // metros y altura
  }

  // Convierte lo que teclea el juez en un número (segundos o metros). Devuelve {valor} o {error}
  function leerMarca(txt, medida) {
    let t = String(txt || '').trim().toLowerCase().replace(/,/g, '.').replace(/\s+/g, '').replace(/["”″]$/, '').replace(/(m|s|seg)$/, '');
    if (!t) return { vacio: true };
    if (medida === 'metros' || medida === 'altura') {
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

  // Altura con listón: cada fila es una altura (valor) con sus intentos en «detalle» (O, XO, XXO, X, XX, XXX, -, X-, XX-)
  const RE_ALTURA = /^(X{0,2}O|X{1,3}|X{0,2}-)$/;
  function infoAltura(filas) {
    const alts = filas
      .filter((f) => f.detalle && f.valor !== null && f.valor !== undefined)
      .map((f) => ({ altura: Number(f.valor), detalle: f.detalle }))
      .sort((a, b) => a.altura - b.altura);
    let mejor = null;
    let fallosTotal = 0;
    let fallosEnMejor = 0;
    let fallosHastaMejor = 0;
    for (const f of alts) {
      const x = (f.detalle.match(/X/g) || []).length;
      fallosTotal += x;
      if (f.detalle.includes('O')) {
        mejor = f.altura;
        fallosEnMejor = x;
        fallosHastaMejor = fallosTotal;
      }
    }
    const secuencia = alts.map((f) => f.detalle).join('').replace(/-/g, '');
    const seguidos = (secuencia.match(/X*$/) || [''])[0].length;
    return { alts, mejor, fallosEnMejor, fallosHastaMejor, fallosTotal, eliminado: seguidos >= 3, seguidos };
  }

  // Resumen de las marcas de un atleta en una prueba
  function resumen(marcas, medida) {
    if (medida === 'altura') {
      const i = infoAltura(marcas);
      if (i.mejor !== null) return { tipo: 'marca', valor: i.mejor, orden: [i.mejor], fe: i.fallosEnMejor, fh: i.fallosHastaMejor, info: i };
      if (marcas.some((m) => m.estado === 'no_presentado')) return { tipo: 'NP', info: i };
      if (marcas.some((m) => m.estado === 'descalificado')) return { tipo: 'DQ', info: i };
      if (i.alts.some((f) => f.detalle.includes('X'))) return { tipo: i.eliminado ? 'NM' : 'pendiente', info: i };
      return { tipo: 'pendiente', info: i };
    }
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
    // Altura: mayor altura; empate → menos nulos en esa altura → menos nulos en total hasta ella.
    if (medida === 'tiempo') return a.orden[0] - b.orden[0];
    if (medida === 'altura') {
      if (Math.abs(a.valor - b.valor) > 1e-9) return b.valor - a.valor;
      return a.fe - b.fe || a.fh - b.fh;
    }
    const n = Math.max(a.orden.length, b.orden.length);
    for (let i = 0; i < n; i++) {
      const x = a.orden[i] ?? -Infinity;
      const y = b.orden[i] ?? -Infinity;
      if (Math.abs(x - y) > 1e-9) return y - x;
    }
    return 0;
  }

  // Puntos del club: 1º = máximo (20), 2º = 19… y nunca menos del mínimo (10) si ha competido.
  // Sin marca válida (nulos o descalificado) = mínimo. No presentado o sin empezar = 0.
  function puntosDe(f, cfg) {
    if (!cfg) return null;
    if (f.puesto) return Math.max(cfg.min, cfg.max - (f.puesto - 1));
    if (f.r.tipo === 'NM' || f.r.tipo === 'DQ') return cfg.min;
    return 0;
  }
  const cfgPuntos = (cat) => (cat && cat.puntuacion_general === 'puntos_club' ? { max: cat.puntos_max ?? 20, min: cat.puntos_min ?? 10 } : null);

  // atletas: [{id, nombre, ...}] · marcasDe(atleta) -> [{intento, valor, estado}]
  function clasificarPrueba(atletas, marcasDe, medida, cfg) {
    const filas = atletas.map((a) => ({ atleta: a, r: resumen(marcasDe(a), medida) }));
    const con = filas.filter((f) => f.r.tipo === 'marca').sort((a, b) => comparar(a.r, b.r, medida));
    con.forEach((f, i) => {
      f.puesto = i > 0 && comparar(con[i - 1].r, f.r, medida) === 0 ? con[i - 1].puesto : i + 1;
    });
    const resto = filas
      .filter((f) => f.r.tipo !== 'marca')
      .sort((a, b) => ORDEN_TIPO[a.r.tipo] - ORDEN_TIPO[b.r.tipo] || String(a.atleta.nombre).localeCompare(String(b.atleta.nombre), 'es'));
    resto.forEach((f) => (f.puesto = null));
    const todas = con.concat(resto);
    if (cfg) todas.forEach((f) => (f.puntos = puntosDe(f, cfg)));
    return todas;
  }

  // Clasificación general de una categoría.
  // Quien no tiene marca válida en una prueba recibe el último puesto (nº de inscritos).
  function clasificacionGeneral(atletas, pruebas, marcasDe, sistema, cfg) {
    const n = atletas.length;
    const det = new Map(atletas.map((a) => [a, []]));
    const conAlguna = new Set();
    const usadas = [];
    const club = sistema === 'puntos_club';
    if (club && !cfg) cfg = { max: 20, min: 10 };
    for (const p of pruebas) {
      const cl = clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida, club ? cfg : null);
      if (!cl.some((f) => f.puesto)) continue; // prueba aún sin marcas: no cuenta todavía
      usadas.push(p);
      for (const f of cl) {
        det.get(f.atleta).push({ prueba: p, puesto: f.puesto ?? n, real: f.puesto, puntos: f.puntos, tipo: f.r.tipo });
        if (f.puesto || (club && f.puntos > 0)) conAlguna.add(f.atleta);
      }
    }
    const filas = atletas.map((a) => {
      const d = det.get(a);
      let total;
      if (club) total = d.reduce((s, x) => s + x.puntos, 0);
      else if (sistema === 'puntos_puesto') total = d.reduce((s, x) => s + (n - x.puesto + 1), 0);
      else total = d.reduce((s, x) => s + x.puesto, 0);
      return { atleta: a, puestos: d.map((x) => x.puesto), detalle: d, total, tiene: conAlguna.has(a) };
    });
    const mayorMejor = club || sistema === 'puntos_puesto';
    const con = filas.filter((f) => f.tiene).sort((a, b) => (mayorMejor ? b.total - a.total : a.total - b.total));
    con.forEach((f, i) => (f.puesto = i > 0 && con[i - 1].total === f.total ? con[i - 1].puesto : i + 1));
    const sin = filas.filter((f) => !f.tiene).sort((a, b) => String(a.atleta.nombre).localeCompare(String(b.atleta.nombre), 'es'));
    sin.forEach((f) => (f.puesto = null));
    return con.concat(sin);
  }

  // Texto corto de los intentos de altura: «0.80 O · 0.85 XO · 0.90 XXX»
  const textoAltura = (filas) =>
    infoAltura(filas)
      .alts.map((f) => `${f.altura.toFixed(2)} ${f.detalle}`)
      .join(' · ');


  // ---------------------------------------------------------------------
  //  TURNOS: a quién le toca, calculado SOLO a partir de lo apuntado.
  //  Así, aunque se recargue la app o cambie de juez, el orden no se pierde.
  // ---------------------------------------------------------------------
  const fuera = (ms) => ms.some((m) => m.estado === 'no_presentado' || m.estado === 'descalificado');

  // Concursos con intentos: ronda 1 para todos, luego ronda 2, luego 3.
  // Con mejora (6 intentos): solo los 8 mejores tras 3 intentos, del 8º al 1º.
  function turnoIntentos(atletas, marcasDe, p, aplazados = new Set()) {
    const activos = atletas.filter((a) => !fuera(marcasDe(a)));
    const base = Math.min(3, p.intentos);
    const ordenar = (lista) => lista.filter((a) => !aplazados.has(a)).concat(lista.filter((a) => aplazados.has(a)));
    for (let r = 1; r <= base; r++) {
      const pend = activos.filter((a) => !marcasDe(a).some((m) => m.intento === r));
      if (pend.length) return { fase: 'normal', intento: r, cola: ordenar(pend), atleta: ordenar(pend)[0], hechos: activos.length - pend.length, total: activos.length };
    }
    if (p.intentos > 3) {
      const cl = clasificarPrueba(activos, (a) => marcasDe(a).filter((m) => m.intento <= 3), p.medida);
      const finalistas = cl.filter((f) => f.puesto && f.puesto <= 8).map((f) => f.atleta).reverse();
      for (let r = 4; r <= p.intentos; r++) {
        const pend = finalistas.filter((a) => !marcasDe(a).some((m) => m.intento === r));
        if (pend.length) return { fase: 'mejora', intento: r, cola: ordenar(pend), atleta: ordenar(pend)[0], hechos: finalistas.length - pend.length, total: finalistas.length, finalistas };
      }
    }
    return { terminado: true, total: activos.length };
  }

  // Altura: en cada altura, 1er intento de todos (en orden), luego el 2º de los que fallaron, luego el 3º.
  // Cuando nadie tiene saltos pendientes en el listón, toca subirlo.
  function turnoAltura(atletas, marcasDe, alturas, aplazados = new Set()) {
    const hs = (alturas || []).slice().sort((a, b) => a - b);
    const datos = atletas.map((a) => {
      const ms = marcasDe(a);
      const info = infoAltura(ms);
      const por = new Map(info.alts.map((f) => [Math.round(f.altura * 100), f.detalle]));
      return { a, np: fuera(ms), info, por, max: info.alts.length ? Math.round(info.alts[info.alts.length - 1].altura * 100) : null };
    });
    const maxGlobal = Math.max(-1, ...datos.map((x) => (x.max === null ? -1 : x.max)));
    const ordenar = (lista) => lista.filter((a) => !aplazados.has(a)).concat(lista.filter((a) => aplazados.has(a)));
    for (const h of hs) {
      const cm = Math.round(h * 100);
      for (let r = 1; r <= 3; r++) {
        const pend = datos
          .filter((x) => {
            if (x.np || x.info.eliminado) return false;
            const d = x.por.get(cm) || '';
            if (!d && x.max !== null && x.max > cm) return false; // ya saltó más alto
            if (!d && maxGlobal > cm) return false; // el listón ya está más alto: no empieza aquí
            if (/[O-]$/.test(d) || d === 'XXX') return false;
            return d.length === r - 1;
          })
          .map((x) => x.a);
        if (pend.length) {
          const enAltura = datos.filter((x) => !x.np && (x.por.has(cm) || (!x.info.eliminado && (x.max === null || x.max <= cm)))).length;
          return { altura: h, intento: r, cola: ordenar(pend), atleta: ordenar(pend)[0], hechos: enAltura - pend.length, total: enAltura };
        }
      }
    }
    const siguen = datos.filter((x) => !x.np && !x.info.eliminado).map((x) => x.a);
    if (!hs.length || siguen.length) return { necesitaSubir: true, ultima: hs.length ? hs[hs.length - 1] : null, siguen };
    return { terminado: true };
  }


  // Reparte una lista en series equilibradas de como mucho «max» (10 niños, máx. 8 -> 5 + 5)
  function hacerSeries(lista, max) {
    const n = lista.length;
    if (!n) return [];
    const num = Math.ceil(n / max);
    const base = Math.floor(n / num);
    const resto = n % num;
    const r = [];
    let k = 0;
    for (let s = 1; s <= num; s++) {
      const tam = base + (s <= resto ? 1 : 0);
      for (let c = 1; c <= tam; c++) r.push({ item: lista[k++], serie: s, calle: c });
    }
    return r;
  }

  return { hacerSeries, turnoIntentos, turnoAltura, fmtTiempo, fmtMarca, leerMarca, resumen, clasificarPrueba, clasificacionGeneral, TEXTO_TIPO, infoAltura, RE_ALTURA, textoAltura, puntosDe, cfgPuntos };
})();
if (typeof module !== 'undefined') module.exports = Nucleo;
