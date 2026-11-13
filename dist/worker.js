// =====================================================================
//  Atletismo · Centre Esportiu Colivenc
//  Worker de Cloudflare + Neon (Postgres por HTTP)
//  Secretos necesarios: NEON_URL, ADMIN_PASSWORD
// =====================================================================

const APP_VERSION = "202611132327";
const APP_HTML = "<!doctype html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<meta name=\"robots\" content=\"noindex, nofollow\">\n<meta name=\"theme-color\" content=\"#0b5cad\">\n<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n<meta name=\"apple-mobile-web-app-title\" content=\"Atletismo\">\n<link rel=\"manifest\" href=\"/manifest.webmanifest\">\n<link rel=\"icon\" href=\"/icono.svg\" type=\"image/svg+xml\">\n<link rel=\"apple-touch-icon\" href=\"/icono.svg\">\n<title>Atletismo · C.E. Colivenc</title>\n<style>\n:root{\n  --azul:#0b5cad; --azul2:#084a8c; --azul-claro:#e7f0fb; --amarillo:#ffcf33;\n  --fondo:#f4f6fa; --tarjeta:#fff; --texto:#17202c; --suave:#5d6b7d; --borde:#dde3eb;\n  --verde:#1a8f4c; --verde-claro:#e4f6ec; --rojo:#c73232; --rojo-claro:#fdeaea; --naranja:#b86a00; --naranja-claro:#fff3dd;\n  --radio:14px; --sombra:0 1px 2px rgba(16,24,40,.06),0 1px 3px rgba(16,24,40,.08);\n}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml,body{margin:0;padding:0}\nbody{font:16px/1.4 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,\"Helvetica Neue\",Arial,sans-serif;background:var(--fondo);color:var(--texto);min-height:100vh;padding-bottom:env(safe-area-inset-bottom)}\nbutton,input,select{font:inherit;color:inherit}\na{color:var(--azul)}\nheader.barra{position:sticky;top:0;z-index:20;background:var(--azul);color:#fff;padding:calc(env(safe-area-inset-top) + 10px) 12px 10px;display:flex;align-items:center;gap:8px;min-height:56px;box-shadow:0 2px 6px rgba(0,0,0,.15)}\nheader.barra h1{font-size:18px;margin:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}\nheader.barra .atras{background:rgba(255,255,255,.15);border:0;color:#fff;width:40px;height:40px;border-radius:10px;font-size:22px;line-height:1;cursor:pointer;flex:none}\nheader.barra .atras[hidden]{display:none}\n#estado-sync{border:0;border-radius:999px;padding:6px 10px;font-size:13px;font-weight:600;cursor:pointer;flex:none;max-width:52%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#estado-sync[hidden]{display:none}\n.s-ok{background:#d9f2e3;color:#0d5a2e}.s-pend{background:var(--amarillo);color:#3a2c00}.s-off{background:#ffd9a8;color:#5a3300}.s-mal{background:#ffd0d0;color:#7a0d0d}\nmain{max-width:760px;margin:0 auto;padding:14px 12px 120px}\n.tarjeta{background:var(--tarjeta);border-radius:var(--radio);box-shadow:var(--sombra);padding:14px;margin-bottom:12px}\n.tarjeta h2,.tarjeta h3{margin:0 0 8px}\nh2{font-size:20px}h3{font-size:17px}\n.suave{color:var(--suave)}.peq{font-size:13px}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:0 18px;border-radius:12px;border:1px solid var(--borde);background:#fff;font-weight:600;cursor:pointer;text-decoration:none;color:var(--texto);user-select:none}\n.btn:active{transform:scale(.98)}\n.btn[disabled]{opacity:.5;pointer-events:none}\n.btn.prim{background:var(--azul);border-color:var(--azul);color:#fff}\n.btn.peligro{background:#fff;border-color:#f1b5b5;color:var(--rojo)}\n.btn.ok{background:var(--verde);border-color:var(--verde);color:#fff}\n.btn.blq{display:flex;width:100%}\n.btn.mini{min-height:38px;padding:0 12px;font-size:14px;border-radius:10px}\n.fila{display:flex;gap:8px;align-items:center}\n.fila.envolver{flex-wrap:wrap}\n.crece{flex:1;min-width:0}\n.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}\nlabel.campo{display:block;margin-bottom:12px}\nlabel.campo>span{display:block;font-size:14px;font-weight:600;margin-bottom:5px;color:#334155}\ninput.ent,select.ent{width:100%;min-height:48px;border:1.5px solid var(--borde);border-radius:12px;padding:0 12px;background:#fff;font-size:17px}\ninput.ent:focus,select.ent:focus{outline:none;border-color:var(--azul);box-shadow:0 0 0 3px rgba(11,92,173,.15)}\n.portada{text-align:center;padding:26px 8px 8px}\n.portada .logo{width:84px;height:84px;margin:0 auto 10px}\n.portada h2{font-size:24px;margin:0}\n.opcion-grande{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;border:0;border-radius:18px;padding:18px;margin-bottom:12px;box-shadow:var(--sombra);cursor:pointer;text-decoration:none;color:var(--texto)}\n.opcion-grande .ico{font-size:30px;width:54px;height:54px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--azul-claro);flex:none}\n.opcion-grande b{display:block;font-size:18px}\n.lista-item{display:flex;align-items:center;gap:10px;background:#fff;border-radius:12px;padding:12px;margin-bottom:8px;box-shadow:var(--sombra);cursor:pointer;min-height:58px;border:0;width:100%;text-align:left}\n.lista-item .nom{font-weight:600}\n.etq{display:inline-block;font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;background:var(--azul-claro);color:var(--azul2);white-space:nowrap}\n.etq.verde{background:var(--verde-claro);color:var(--verde)}\n.etq.rojo{background:var(--rojo-claro);color:var(--rojo)}\n.etq.gris{background:#eef1f5;color:var(--suave)}\n.etq.naranja{background:var(--naranja-claro);color:var(--naranja)}\n.chips{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin:0 -12px 6px;padding-left:12px;padding-right:12px;scrollbar-width:none}\n.chips::-webkit-scrollbar{display:none}\n.chip{flex:none;border:1.5px solid var(--borde);background:#fff;border-radius:999px;padding:9px 14px;font-weight:600;font-size:15px;cursor:pointer;white-space:nowrap}\n.chip.on{background:var(--azul);border-color:var(--azul);color:#fff}\n.vacio{text-align:center;color:var(--suave);padding:30px 10px}\n.res{display:flex;align-items:center;gap:10px;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:6px;box-shadow:var(--sombra)}\n.res .pos{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;background:#eef1f5;flex:none;font-size:15px}\n.res .pos.p1{background:#ffd84d}.res .pos.p2{background:#d9dee5}.res .pos.p3{background:#f0c39a}\n.res .marca{font-weight:800;font-size:18px;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}\n.res .det{font-size:12px;color:var(--suave)}\n.res.resaltado{outline:3px solid var(--amarillo)}\n.juez-item{display:flex;align-items:center;gap:10px;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:8px;box-shadow:var(--sombra);cursor:pointer;min-height:62px;width:100%;border:0;text-align:left}\n.juez-item .num{width:34px;text-align:center;font-weight:700;color:var(--suave);flex:none;font-size:14px}\n.juez-item .marca{font-weight:800;font-size:19px;font-variant-numeric:tabular-nums;white-space:nowrap}\n.juez-item .marca.vacia{color:#b6c0cc;font-weight:600;font-size:15px}\n.icono-sync{font-size:15px;width:20px;text-align:center;flex:none}\n.aviso{border-radius:12px;padding:12px;margin-bottom:12px;font-size:15px}\n.aviso.info{background:var(--azul-claro);color:var(--azul2)}\n.aviso.mal{background:var(--rojo-claro);color:#7a0d0d}\n.aviso.alerta{background:var(--naranja-claro);color:#6b3d00}\n.aviso.ok{background:var(--verde-claro);color:#0d5a2e}\n#fondo-hoja{position:fixed;inset:0;background:rgba(15,23,42,.45);z-index:40;display:none}\n#hoja{position:fixed;left:0;right:0;bottom:0;z-index:41;background:#fff;border-radius:20px 20px 0 0;max-height:92vh;overflow-y:auto;padding:8px 16px calc(16px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .22s ease;max-width:760px;margin:0 auto;box-shadow:0 -6px 24px rgba(0,0,0,.18)}\n#hoja.abierta{transform:none}\n#hoja .asa{width:44px;height:5px;border-radius:3px;background:#d4dae2;margin:4px auto 12px}\n#hoja h3{margin:0 0 4px;font-size:19px}\n.intento{display:flex;gap:8px;align-items:center;margin-bottom:10px}\n.intento .n{width:26px;font-weight:700;color:var(--suave);text-align:center;flex:none}\n.intento input{flex:1;min-width:0;min-height:56px;font-size:24px;font-weight:700;text-align:center;border:2px solid var(--borde);border-radius:12px;font-variant-numeric:tabular-nums}\n.intento input:focus{outline:none;border-color:var(--azul)}\n.intento input.nulo{background:var(--rojo-claro);border-color:#f1b5b5;color:var(--rojo)}\n.intento .tog{min-width:64px;min-height:56px;border-radius:12px;border:2px solid var(--borde);background:#fff;font-weight:800;cursor:pointer}\n.intento .tog.on{background:var(--rojo);border-color:var(--rojo);color:#fff}\n.err-campo{color:var(--rojo);font-size:14px;font-weight:600;margin:-4px 0 10px 34px}\n.turno{border:2px solid var(--azul);padding:16px}\n.turno-nombre{font-size:30px;font-weight:800;text-align:center;margin:10px 0 2px;line-height:1.15}\n.slot-t{display:inline-flex;align-items:center;justify-content:center;min-width:40px;height:40px;padding:0 6px;border-radius:10px;border:2px solid var(--borde);font-weight:800;font-size:17px;color:#9aa6b5;font-variant-numeric:tabular-nums}\n.slot-t.o{border-color:var(--verde);color:var(--verde)}.slot-t.x{border-color:var(--rojo);color:var(--rojo)}\n.slot-t.actual{border-color:var(--azul);color:var(--azul);background:var(--azul-claro)}\n.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}\n.t-gr{min-height:76px;font-size:30px;font-weight:900;flex-direction:column;gap:0;line-height:1}\n.t-gr small{font-size:12px;font-weight:700;margin-top:4px}\n#toast{position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top));transform:translateX(-50%) translateY(-220%);background:#17202c;color:#fff;padding:12px 18px;border-radius:12px;z-index:60;transition:transform .2s,opacity .2s;max-width:92vw;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,.25)}\n#toast{opacity:0;pointer-events:none}\n#toast.ver{transform:translateX(-50%) translateY(0);opacity:1}\n.flotante{position:fixed;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:30;border-radius:999px;box-shadow:0 6px 18px rgba(11,92,173,.35)}\n.cargando{text-align:center;padding:40px;color:var(--suave)}\n.separador{height:1px;background:var(--borde);margin:14px 0}\n.tabla-pruebas .pr{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid #eef1f5}\n.codigo{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:26px;font-weight:800;letter-spacing:3px;background:var(--azul-claro);color:var(--azul2);padding:8px 14px;border-radius:12px;display:inline-block}\n.minitxt{font-size:12px;color:var(--suave)}\n.oculto{display:none!important}\n@media print{\n  header.barra,.no-imp,#toast,.flotante{display:none!important}\n  body{background:#fff}\n  main{padding:0;max-width:none}\n  .tarjeta,.res{box-shadow:none;border:1px solid #ddd;break-inside:avoid}\n  .imp-cat{break-before:page}\n  .imp-cat:first-of-type{break-before:auto}\n}\n</style>\n</head>\n<body>\n<header class=\"barra\">\n  <button class=\"atras\" id=\"btn-atras\" hidden aria-label=\"Atrás\">‹</button>\n  <h1 id=\"titulo\">Atletismo</h1>\n  <button id=\"estado-sync\" hidden></button>\n</header>\n<main id=\"app\"><div class=\"cargando\">Cargando…</div></main>\n<div id=\"fondo-hoja\"></div>\n<div id=\"hoja\" role=\"dialog\" aria-modal=\"true\"></div>\n<div id=\"toast\"></div>\n<script>\n// ---------------------------------------------------------------------\n//  Núcleo compartido: formato de marcas y clasificaciones\n//  (se usa en el navegador y en las pruebas automáticas)\n// ---------------------------------------------------------------------\nconst Nucleo = (() => {\n  function fmtTiempo(v) {\n    v = Number(v);\n    if (!Number.isFinite(v)) return '';\n    v = Math.round(v * 100) / 100;\n    if (v >= 3600) {\n      const h = Math.floor(v / 3600);\n      const m = Math.floor((v - h * 3600) / 60);\n      const s = v - h * 3600 - m * 60;\n      return `${h}:${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;\n    }\n    if (v >= 60) {\n      const m = Math.floor(v / 60);\n      const s = Math.round((v - m * 60) * 100) / 100;\n      if (s >= 60) return `${m + 1}:00.00`;\n      return `${m}:${s.toFixed(2).padStart(5, '0')}`;\n    }\n    return v.toFixed(2);\n  }\n\n  const fmtMetros = (v) => Number(v).toFixed(2);\n\n  function fmtMarca(v, medida, unidad = true) {\n    if (v === null || v === undefined || v === '') return '';\n    return medida === 'tiempo' ? fmtTiempo(v) : fmtMetros(v) + (unidad ? ' m' : ''); // metros y altura\n  }\n\n  // Convierte lo que teclea el juez en un número (segundos o metros). Devuelve {valor} o {error}\n  function leerMarca(txt, medida) {\n    let t = String(txt || '').trim().toLowerCase().replace(/,/g, '.').replace(/\\s+/g, '').replace(/[\"”″]$/, '').replace(/(m|s|seg)$/, '');\n    if (!t) return { vacio: true };\n    if (medida === 'metros' || medida === 'altura') {\n      if (!/^\\d{1,3}(\\.\\d{1,3})?$/.test(t)) return { error: 'Escribe los metros, por ejemplo 3.45' };\n      const v = Number(t);\n      if (!(v > 0 && v < 200)) return { error: 'Marca fuera de rango' };\n      return { valor: Math.round(v * 1000) / 1000 };\n    }\n    // Tiempo: 12.34 · 1:05.30 · 1.05.30 · 1'05\"30 · 1:02:03.4\n    t = t.replace(/['’]/g, ':').replace(/[\"”]/g, '.');\n    let partes;\n    if (t.includes(':')) {\n      partes = t.split(':');\n    } else {\n      const puntos = t.split('.');\n      if (puntos.length === 3) partes = [puntos[0], puntos[1] + '.' + puntos[2]];\n      else partes = [t];\n    }\n    if (partes.length > 3 || partes.some((p) => p === '')) return { error: 'Formato de tiempo no válido. Ejemplos: 12.45 o 1:05.30' };\n    const seg = partes[partes.length - 1];\n    if (!/^\\d{1,5}(\\.\\d{1,3})?$/.test(seg)) return { error: 'Formato de tiempo no válido. Ejemplos: 12.45 o 1:05.30' };\n    let total = Number(seg);\n    if (partes.length >= 2) {\n      if (total >= 60) return { error: 'Los segundos deben ser menores de 60' };\n      const min = partes[partes.length - 2];\n      if (!/^\\d{1,3}$/.test(min)) return { error: 'Formato de tiempo no válido' };\n      if (partes.length === 3 && Number(min) >= 60) return { error: 'Los minutos deben ser menores de 60' };\n      total += Number(min) * 60;\n    }\n    if (partes.length === 3) {\n      if (!/^\\d{1,2}$/.test(partes[0])) return { error: 'Formato de tiempo no válido' };\n      total += Number(partes[0]) * 3600;\n    }\n    if (!(total > 0 && total < 86400)) return { error: 'Tiempo fuera de rango' };\n    return { valor: Math.round(total * 1000) / 1000 };\n  }\n\n  // Altura con listón: cada fila es una altura (valor) con sus intentos en «detalle» (O, XO, XXO, X, XX, XXX, -, X-, XX-)\n  const RE_ALTURA = /^(X{0,2}O|X{1,3}|X{0,2}-)$/;\n  function infoAltura(filas) {\n    const alts = filas\n      .filter((f) => f.detalle && f.valor !== null && f.valor !== undefined)\n      .map((f) => ({ altura: Number(f.valor), detalle: f.detalle }))\n      .sort((a, b) => a.altura - b.altura);\n    let mejor = null;\n    let fallosTotal = 0;\n    let fallosEnMejor = 0;\n    let fallosHastaMejor = 0;\n    for (const f of alts) {\n      const x = (f.detalle.match(/X/g) || []).length;\n      fallosTotal += x;\n      if (f.detalle.includes('O')) {\n        mejor = f.altura;\n        fallosEnMejor = x;\n        fallosHastaMejor = fallosTotal;\n      }\n    }\n    const secuencia = alts.map((f) => f.detalle).join('').replace(/-/g, '');\n    const seguidos = (secuencia.match(/X*$/) || [''])[0].length;\n    return { alts, mejor, fallosEnMejor, fallosHastaMejor, fallosTotal, eliminado: seguidos >= 3, seguidos };\n  }\n\n  // Resumen de las marcas de un atleta en una prueba\n  function resumen(marcas, medida) {\n    if (medida === 'altura') {\n      const i = infoAltura(marcas);\n      if (i.mejor !== null) return { tipo: 'marca', valor: i.mejor, orden: [i.mejor], fe: i.fallosEnMejor, fh: i.fallosHastaMejor, info: i };\n      if (marcas.some((m) => m.estado === 'no_presentado')) return { tipo: 'NP', info: i };\n      if (marcas.some((m) => m.estado === 'descalificado')) return { tipo: 'DQ', info: i };\n      if (i.alts.some((f) => f.detalle.includes('X'))) return { tipo: i.eliminado ? 'NM' : 'pendiente', info: i };\n      return { tipo: 'pendiente', info: i };\n    }\n    const validas = marcas.filter((m) => m.estado === 'valida' && m.valor !== null && m.valor !== undefined).map((m) => Number(m.valor));\n    if (validas.length) {\n      const orden = validas.sort((a, b) => (medida === 'tiempo' ? a - b : b - a));\n      return { tipo: 'marca', valor: orden[0], orden };\n    }\n    if (marcas.some((m) => m.estado === 'descalificado')) return { tipo: 'DQ' };\n    if (marcas.some((m) => m.estado === 'no_presentado')) return { tipo: 'NP' };\n    if (marcas.some((m) => m.estado === 'nulo')) return { tipo: 'NM' };\n    return { tipo: 'pendiente' };\n  }\n\n  const TEXTO_TIPO = { DQ: 'Descalificado', NP: 'No presentado', NM: 'Sin marca válida', pendiente: '—' };\n  const ORDEN_TIPO = { marca: 0, NM: 1, DQ: 2, NP: 3, pendiente: 4 };\n\n  function comparar(a, b, medida) {\n    // Tiempo: menor es mejor. Metros: mayor es mejor y se desempata con la 2ª, 3ª… mejor marca.\n    // Altura: mayor altura; empate → menos nulos en esa altura → menos nulos en total hasta ella.\n    if (medida === 'tiempo') return a.orden[0] - b.orden[0];\n    if (medida === 'altura') {\n      if (Math.abs(a.valor - b.valor) > 1e-9) return b.valor - a.valor;\n      return a.fe - b.fe || a.fh - b.fh;\n    }\n    const n = Math.max(a.orden.length, b.orden.length);\n    for (let i = 0; i < n; i++) {\n      const x = a.orden[i] ?? -Infinity;\n      const y = b.orden[i] ?? -Infinity;\n      if (Math.abs(x - y) > 1e-9) return y - x;\n    }\n    return 0;\n  }\n\n  // Puntos del club: 1º = máximo (20), 2º = 19… y nunca menos del mínimo (10) si ha competido.\n  // Sin marca válida (nulos o descalificado) = mínimo. No presentado o sin empezar = 0.\n  function puntosDe(f, cfg) {\n    if (!cfg) return null;\n    if (f.puesto) return Math.max(cfg.min, cfg.max - (f.puesto - 1));\n    if (f.r.tipo === 'NM' || f.r.tipo === 'DQ') return cfg.min;\n    return 0;\n  }\n  const cfgPuntos = (cat) => (cat && cat.puntuacion_general === 'puntos_club' ? { max: cat.puntos_max ?? 20, min: cat.puntos_min ?? 10 } : null);\n\n  // atletas: [{id, nombre, ...}] · marcasDe(atleta) -> [{intento, valor, estado}]\n  function clasificarPrueba(atletas, marcasDe, medida, cfg) {\n    const filas = atletas.map((a) => ({ atleta: a, r: resumen(marcasDe(a), medida) }));\n    const con = filas.filter((f) => f.r.tipo === 'marca').sort((a, b) => comparar(a.r, b.r, medida));\n    con.forEach((f, i) => {\n      f.puesto = i > 0 && comparar(con[i - 1].r, f.r, medida) === 0 ? con[i - 1].puesto : i + 1;\n    });\n    const resto = filas\n      .filter((f) => f.r.tipo !== 'marca')\n      .sort((a, b) => ORDEN_TIPO[a.r.tipo] - ORDEN_TIPO[b.r.tipo] || String(a.atleta.nombre).localeCompare(String(b.atleta.nombre), 'es'));\n    resto.forEach((f) => (f.puesto = null));\n    const todas = con.concat(resto);\n    if (cfg) todas.forEach((f) => (f.puntos = puntosDe(f, cfg)));\n    return todas;\n  }\n\n  // Clasificación general de una categoría.\n  // Quien no tiene marca válida en una prueba recibe el último puesto (nº de inscritos).\n  function clasificacionGeneral(atletas, pruebas, marcasDe, sistema, cfg) {\n    const n = atletas.length;\n    const det = new Map(atletas.map((a) => [a, []]));\n    const conAlguna = new Set();\n    const usadas = [];\n    const club = sistema === 'puntos_club';\n    if (club && !cfg) cfg = { max: 20, min: 10 };\n    for (const p of pruebas) {\n      const cl = clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida, club ? cfg : null);\n      if (!cl.some((f) => f.puesto)) continue; // prueba aún sin marcas: no cuenta todavía\n      usadas.push(p);\n      for (const f of cl) {\n        det.get(f.atleta).push({ prueba: p, puesto: f.puesto ?? n, real: f.puesto, puntos: f.puntos, tipo: f.r.tipo });\n        if (f.puesto || (club && f.puntos > 0)) conAlguna.add(f.atleta);\n      }\n    }\n    const filas = atletas.map((a) => {\n      const d = det.get(a);\n      let total;\n      if (club) total = d.reduce((s, x) => s + x.puntos, 0);\n      else if (sistema === 'puntos_puesto') total = d.reduce((s, x) => s + (n - x.puesto + 1), 0);\n      else total = d.reduce((s, x) => s + x.puesto, 0);\n      return { atleta: a, puestos: d.map((x) => x.puesto), detalle: d, total, tiene: conAlguna.has(a) };\n    });\n    const mayorMejor = club || sistema === 'puntos_puesto';\n    const con = filas.filter((f) => f.tiene).sort((a, b) => (mayorMejor ? b.total - a.total : a.total - b.total));\n    con.forEach((f, i) => (f.puesto = i > 0 && con[i - 1].total === f.total ? con[i - 1].puesto : i + 1));\n    const sin = filas.filter((f) => !f.tiene).sort((a, b) => String(a.atleta.nombre).localeCompare(String(b.atleta.nombre), 'es'));\n    sin.forEach((f) => (f.puesto = null));\n    return con.concat(sin);\n  }\n\n  // Texto corto de los intentos de altura: «0.80 O · 0.85 XO · 0.90 XXX»\n  const textoAltura = (filas) =>\n    infoAltura(filas)\n      .alts.map((f) => `${f.altura.toFixed(2)} ${f.detalle}`)\n      .join(' · ');\n\n\n  // ---------------------------------------------------------------------\n  //  TURNOS: a quién le toca, calculado SOLO a partir de lo apuntado.\n  //  Así, aunque se recargue la app o cambie de juez, el orden no se pierde.\n  // ---------------------------------------------------------------------\n  const fuera = (ms) => ms.some((m) => m.estado === 'no_presentado' || m.estado === 'descalificado');\n\n  // Concursos con intentos: ronda 1 para todos, luego ronda 2, luego 3.\n  // Con mejora (6 intentos): solo los 8 mejores tras 3 intentos, del 8º al 1º.\n  function turnoIntentos(atletas, marcasDe, p, aplazados = new Set()) {\n    const activos = atletas.filter((a) => !fuera(marcasDe(a)));\n    const base = Math.min(3, p.intentos);\n    const ordenar = (lista) => lista.filter((a) => !aplazados.has(a)).concat(lista.filter((a) => aplazados.has(a)));\n    for (let r = 1; r <= base; r++) {\n      const pend = activos.filter((a) => !marcasDe(a).some((m) => m.intento === r));\n      if (pend.length) return { fase: 'normal', intento: r, cola: ordenar(pend), atleta: ordenar(pend)[0], hechos: activos.length - pend.length, total: activos.length };\n    }\n    if (p.intentos > 3) {\n      const cl = clasificarPrueba(activos, (a) => marcasDe(a).filter((m) => m.intento <= 3), p.medida);\n      const finalistas = cl.filter((f) => f.puesto && f.puesto <= 8).map((f) => f.atleta).reverse();\n      for (let r = 4; r <= p.intentos; r++) {\n        const pend = finalistas.filter((a) => !marcasDe(a).some((m) => m.intento === r));\n        if (pend.length) return { fase: 'mejora', intento: r, cola: ordenar(pend), atleta: ordenar(pend)[0], hechos: finalistas.length - pend.length, total: finalistas.length, finalistas };\n      }\n    }\n    return { terminado: true, total: activos.length };\n  }\n\n  // Altura: en cada altura, 1er intento de todos (en orden), luego el 2º de los que fallaron, luego el 3º.\n  // Cuando nadie tiene saltos pendientes en el listón, toca subirlo.\n  function turnoAltura(atletas, marcasDe, alturas, aplazados = new Set()) {\n    const hs = (alturas || []).slice().sort((a, b) => a - b);\n    const datos = atletas.map((a) => {\n      const ms = marcasDe(a);\n      const info = infoAltura(ms);\n      const por = new Map(info.alts.map((f) => [Math.round(f.altura * 100), f.detalle]));\n      return { a, np: fuera(ms), info, por, max: info.alts.length ? Math.round(info.alts[info.alts.length - 1].altura * 100) : null };\n    });\n    const maxGlobal = Math.max(-1, ...datos.map((x) => (x.max === null ? -1 : x.max)));\n    const ordenar = (lista) => lista.filter((a) => !aplazados.has(a)).concat(lista.filter((a) => aplazados.has(a)));\n    for (const h of hs) {\n      const cm = Math.round(h * 100);\n      for (let r = 1; r <= 3; r++) {\n        const pend = datos\n          .filter((x) => {\n            if (x.np || x.info.eliminado) return false;\n            const d = x.por.get(cm) || '';\n            if (!d && x.max !== null && x.max > cm) return false; // ya saltó más alto\n            if (!d && maxGlobal > cm) return false; // el listón ya está más alto: no empieza aquí\n            if (/[O-]$/.test(d) || d === 'XXX') return false;\n            return d.length === r - 1;\n          })\n          .map((x) => x.a);\n        if (pend.length) {\n          const enAltura = datos.filter((x) => !x.np && (x.por.has(cm) || (!x.info.eliminado && (x.max === null || x.max <= cm)))).length;\n          return { altura: h, intento: r, cola: ordenar(pend), atleta: ordenar(pend)[0], hechos: enAltura - pend.length, total: enAltura };\n        }\n      }\n    }\n    const siguen = datos.filter((x) => !x.np && !x.info.eliminado).map((x) => x.a);\n    if (!hs.length || siguen.length) return { necesitaSubir: true, ultima: hs.length ? hs[hs.length - 1] : null, siguen };\n    return { terminado: true };\n  }\n\n  return { turnoIntentos, turnoAltura, fmtTiempo, fmtMarca, leerMarca, resumen, clasificarPrueba, clasificacionGeneral, TEXTO_TIPO, infoAltura, RE_ALTURA, textoAltura, puntosDe, cfgPuntos };\n})();\nif (typeof module !== 'undefined') module.exports = Nucleo;\n\n// =====================================================================\n//  Interfaz · Atletismo C.E. Colivenc\n// =====================================================================\nconst CLUB = 'Centre Esportiu Colivenc';\nconst N = Nucleo;\nconst $ = (s, el = document) => el.querySelector(s);\nconst $$ = (s, el = document) => Array.from(el.querySelectorAll(s));\nconst esc = (s) => String(s ?? '').replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' })[c]);\nconst app = $('#app');\n\nconst LS = {\n  get(k, d) {\n    try {\n      const v = localStorage.getItem(k);\n      return v ? JSON.parse(v) : d;\n    } catch {\n      return d;\n    }\n  },\n  set(k, v) {\n    try {\n      localStorage.setItem(k, JSON.stringify(v));\n      return true;\n    } catch (e) {\n      aviso('⚠️ El móvil no tiene espacio para guardar datos. Libera espacio.', 6000);\n      return false;\n    }\n  },\n  del(k) {\n    try {\n      localStorage.removeItem(k);\n    } catch {}\n  },\n};\n\nfunction uuid() {\n  if (crypto.randomUUID) return crypto.randomUUID();\n  const b = crypto.getRandomValues(new Uint8Array(16));\n  b[6] = (b[6] & 0x0f) | 0x40;\n  b[8] = (b[8] & 0x3f) | 0x80;\n  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');\n  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;\n}\n\nlet toastT;\nfunction aviso(msg, ms = 2600) {\n  const t = $('#toast');\n  t.textContent = msg;\n  t.classList.add('ver');\n  clearTimeout(toastT);\n  toastT = setTimeout(() => t.classList.remove('ver'), ms);\n}\n\nasync function api(ruta, { method = 'GET', body, token } = {}) {\n  const headers = { 'Content-Type': 'application/json' };\n  if (token) headers.Authorization = 'Bearer ' + token;\n  let res;\n  try {\n    res = await fetch('/api/' + ruta, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, cache: 'no-store' });\n  } catch (e) {\n    const err = new Error('Sin conexión');\n    err.red = true;\n    throw err;\n  }\n  let data = {};\n  try {\n    data = await res.json();\n  } catch {}\n  if (!res.ok) {\n    const err = new Error(data.error || `Error ${res.status}`);\n    err.status = res.status;\n    err.data = data;\n    // Errores del servidor: se reintentan, pero NO se presentan como «sin conexión»\n    if (res.status >= 500 || res.status === 408 || res.status === 429) err.reintentable = true;\n    if ([502, 504, 408, 522, 524].includes(res.status)) err.red = true;\n    throw err;\n  }\n  return data;\n}\n\nconst fechaBonita = (f) => {\n  if (!f) return '';\n  const [y, m, d] = f.split('-').map(Number);\n  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });\n};\nconst SEXO = { masculino: 'Masculino', femenino: 'Femenino', mixto: 'Mixto' };\nconst ESTADO_COMP = { preparacion: ['En preparación', 'gris'], en_curso: ['En curso', 'verde'], finalizada: ['Finalizada', 'gris'] };\nconst anios = (c) => (c.anio_desde && c.anio_hasta ? (c.anio_desde === c.anio_hasta ? `${c.anio_desde}` : `${c.anio_desde}–${c.anio_hasta}`) : c.anio_desde || c.anio_hasta || '');\nconst nombreCompleto = (a) => [a.nombre, a.apellidos].filter(Boolean).join(' ');\n\n// ---------------------------------------------------------------------\n//  Hoja inferior (modal)\n// ---------------------------------------------------------------------\nlet alCerrarHoja = null;\nfunction abrirHoja(html, alCerrar) {\n  const h = $('#hoja');\n  h.innerHTML = '<div class=\"asa\"></div>' + html;\n  $('#fondo-hoja').style.display = 'block';\n  requestAnimationFrame(() => h.classList.add('abierta'));\n  alCerrarHoja = alCerrar || null;\n  return h;\n}\nfunction cerrarHoja() {\n  const h = $('#hoja');\n  if (!h.classList.contains('abierta')) return;\n  h.classList.remove('abierta');\n  $('#fondo-hoja').style.display = 'none';\n  const f = alCerrarHoja;\n  alCerrarHoja = null;\n  setTimeout(() => {\n    if (!h.classList.contains('abierta')) h.innerHTML = '';\n  }, 250);\n  if (f) f();\n}\nconst hojaAbierta = () => $('#hoja').classList.contains('abierta');\n$('#fondo-hoja').addEventListener('click', cerrarHoja);\n\nfunction confirmar(titulo, texto, { si = 'Sí', no = 'Cancelar', peligro = false } = {}) {\n  return new Promise((ok) => {\n    let respondido = false;\n    const h = abrirHoja(\n      `<h3>${esc(titulo)}</h3><p class=\"suave\">${texto}</p>\n       <div class=\"grid2\"><button class=\"btn\" data-r=\"0\">${esc(no)}</button><button class=\"btn ${peligro ? 'peligro' : 'prim'}\" data-r=\"1\">${esc(si)}</button></div>`,\n      () => !respondido && ok(false)\n    );\n    $$('[data-r]', h).forEach((b) =>\n      b.addEventListener('click', () => {\n        respondido = true;\n        cerrarHoja();\n        ok(b.dataset.r === '1');\n      })\n    );\n  });\n}\n\n// ---------------------------------------------------------------------\n//  Cabecera y navegación\n// ---------------------------------------------------------------------\nlet destinoAtras = null;\nfunction cabecera(titulo, atras) {\n  $('#titulo').textContent = titulo;\n  document.title = titulo === 'Atletismo' ? 'Atletismo · C.E. Colivenc' : `${titulo} · Atletismo`;\n  destinoAtras = atras || null;\n  $('#btn-atras').hidden = !atras;\n}\n$('#btn-atras').addEventListener('click', () => {\n  if (hojaAbierta()) return cerrarHoja();\n  if (destinoAtras) location.hash = destinoAtras;\n});\n\nlet temporizador = null;\nfunction cadaRato(fn, ms) {\n  clearInterval(temporizador);\n  temporizador = setInterval(() => {\n    if (document.visibilityState === 'visible') fn();\n  }, ms);\n}\n\nfunction router() {\n  clearInterval(temporizador);\n  if (hojaAbierta()) cerrarHoja();\n  const partes = (location.hash.replace(/^#\\/?/, '') || '').split('/').filter(Boolean);\n  $('#estado-sync').hidden = partes[0] !== 'juez';\n  window.scrollTo(0, 0);\n  const [a, b, c, d] = partes;\n  if (!a) return vistaInicio();\n  if (a === 'directo') return b ? (c === 'imprimir' ? vistaImprimir(+b) : vistaDirecto(+b)) : vistaListaDirecto();\n  if (a === 'juez') {\n    if (b === 'cat' && c) return vistaJuezCategoria(+c, d);\n    if (b === 'cats') return vistaJuezCategorias();\n    return vistaJuezLogin();\n  }\n  if (a === 'admin') {\n    if (b === 'c' && c) return vistaAdminCompeticion(+c);\n    if (b === 'pruebas') return vistaAdminPruebas();\n    return vistaAdminInicio();\n  }\n  location.hash = '#/';\n}\nwindow.addEventListener('hashchange', router);\n\n// ---------------------------------------------------------------------\n//  Inicio\n// ---------------------------------------------------------------------\nfunction vistaInicio() {\n  cabecera('Atletismo');\n  app.innerHTML = `\n    <div class=\"portada\">\n      <img class=\"logo\" src=\"/icono.svg\" alt=\"\">\n      <h2>${esc(CLUB)}</h2>\n      <p class=\"suave\">Resultados de las competiciones del club</p>\n    </div>\n    <a class=\"opcion-grande\" href=\"#/directo\"><span class=\"ico\">📣</span><span><b>Resultados en directo</b><span class=\"suave\">Para familias y atletas</span></span></a>\n    <a class=\"opcion-grande\" href=\"#/juez\"><span class=\"ico\">📝</span><span><b>Soy juez</b><span class=\"suave\">Apuntar niños y marcas</span></span></a>\n    <a class=\"opcion-grande\" href=\"#/admin\"><span class=\"ico\">⚙️</span><span><b>Administración</b><span class=\"suave\">Crear y preparar competiciones</span></span></a>`;\n}\n\n// =====================================================================\n//  RESULTADOS EN DIRECTO (padres)\n// =====================================================================\nasync function vistaListaDirecto() {\n  cabecera('Resultados', '#/');\n  app.innerHTML = '<div class=\"cargando\">Cargando competiciones…</div>';\n  let lista;\n  try {\n    lista = await api('publico/competiciones');\n    LS.set('cache_publico_lista', lista);\n  } catch (e) {\n    lista = LS.get('cache_publico_lista', null);\n    if (!lista) return (app.innerHTML = `<div class=\"aviso mal\">No se pudieron cargar las competiciones. ${esc(e.message)}</div>`);\n  }\n  if (!lista.length) return (app.innerHTML = '<div class=\"vacio\">Todavía no hay competiciones.</div>');\n  app.innerHTML = lista\n    .map((c) => {\n      const [t, cl] = ESTADO_COMP[c.estado];\n      return `<a class=\"lista-item\" href=\"#/directo/${c.id}\">\n        <div class=\"crece\"><div class=\"nom\">${esc(c.nombre)}</div><div class=\"peq suave\">${esc(fechaBonita(c.fecha))}${c.lugar ? ' · ' + esc(c.lugar) : ''}</div></div>\n        <span class=\"etq ${cl}\">${c.estado === 'en_curso' ? '● En directo' : t}</span></a>`;\n    })\n    .join('');\n}\n\n// Construye la vista de resultados para una categoría a partir de los datos públicos\nfunction prepararDatos(d) {\n  const marcasPor = new Map();\n  for (const m of d.marcas) {\n    const k = m.inscripcion_id + '|' + m.categoria_prueba_id;\n    if (!marcasPor.has(k)) marcasPor.set(k, []);\n    marcasPor.get(k).push(m);\n  }\n  const atletasDe = (catId) => d.atletas.filter((a) => a.categoria_id === catId).map((a) => ({ ...a, id: a.inscripcion_id }));\n  const marcasDe = (a, p) => marcasPor.get(a.id + '|' + p.cp_id) || [];\n  return { atletasDe, marcasDe };\n}\n\nconst filaPos = (p) => `<div class=\"pos ${p && p <= 3 ? 'p' + p : ''}\">${p || '–'}</div>`;\n\nfunction htmlPrueba(atletas, p, marcasDe, medallas, buscar, cfg) {\n  const cl = N.clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida, cfg);\n  if (!cl.length) return '<div class=\"vacio\">Aún no hay niños inscritos.</div>';\n  const hayAlgo = cl.some((f) => f.r.tipo !== 'pendiente');\n  return (\n    (hayAlgo ? '' : '<div class=\"aviso info\">Esta prueba todavía no ha empezado.</div>') +\n    cl\n      .map((f) => {\n        const ms = marcasDe(f.atleta, p).slice().sort((a, b) => a.intento - b.intento);\n        const det =\n          p.medida === 'altura'\n            ? esc(N.textoAltura(ms))\n            : p.intentos > 1 && ms.length\n            ? ms.map((m) => (m.estado === 'valida' ? N.fmtMarca(m.valor, p.medida, false) : m.estado === 'nulo' ? 'X' : m.estado === 'no_presentado' ? 'NP' : 'DQ')).join(' · ')\n            : '';\n        const marca = f.r.tipo === 'marca' ? N.fmtMarca(f.r.valor, p.medida) : N.TEXTO_TIPO[f.r.tipo];\n        const res = buscar && normaliza(f.atleta.nombre).includes(buscar);\n        return `<div class=\"res ${res ? 'resaltado' : ''}\">${medallas ? filaPos(f.puesto) : filaPos(f.puesto)}\n          <div class=\"crece\"><div class=\"nom\">${esc(f.atleta.nombre)}${f.atleta.dorsal ? ` <span class=\"minitxt\">#${esc(f.atleta.dorsal)}</span>` : ''}</div>${det ? `<div class=\"det\">${det}</div>` : ''}</div>\n          <div style=\"text-align:right\"><div class=\"marca ${f.r.tipo !== 'marca' ? 'suave' : ''}\" style=\"${f.r.tipo !== 'marca' ? 'font-size:13px;font-weight:600' : ''}\">${esc(marca)}</div>${cfg && f.puntos ? `<div class=\"det\" style=\"font-weight:700;color:var(--azul2)\">${f.puntos} pts</div>` : ''}</div></div>`;\n      })\n      .join('')\n  );\n}\n\nfunction htmlGeneral(cat, atletas, marcasDe, buscar) {\n  const cfg = N.cfgPuntos(cat);\n  const g = N.clasificacionGeneral(atletas, cat.pruebas, marcasDe, cat.puntuacion_general, cfg);\n  if (!g.length) return '<div class=\"vacio\">Aún no hay niños inscritos.</div>';\n  const sistema = cfg\n    ? `Puntos del club: ${cfg.max} al 1º, ${cfg.max - 1} al 2º… y mínimo ${cfg.min} por prueba. Gana quien más suma`\n    : cat.puntuacion_general === 'puntos_puesto'\n      ? 'Puntos por puesto (gana quien más suma). Si falta una prueba, cuenta como último puesto'\n      : 'Suma de puestos (gana quien menos suma). Si falta una prueba, cuenta como último puesto';\n  if (!g.some((f) => f.tiene)) return '<div class=\"aviso info\">La clasificación general aparecerá cuando haya marcas.</div>';\n  return (\n    `<div class=\"aviso info peq\">${sistema}.</div>` +\n    g\n      .map((f) => {\n        const res = buscar && normaliza(f.atleta.nombre).includes(buscar);\n        const det = f.detalle.map((x) => `${esc(x.prueba.nombre)}: ${cfg ? (x.real ? x.real + 'º · ' : '') + x.puntos + ' pts' : x.puesto + 'º'}`).join(' · ');\n        return `<div class=\"res ${res ? 'resaltado' : ''}\">${filaPos(f.puesto)}\n        <div class=\"crece\"><div class=\"nom\">${esc(f.atleta.nombre)}</div><div class=\"det\">${det}</div></div>\n        <div class=\"marca\">${f.tiene ? f.total + (cfg || cat.puntuacion_general === 'puntos_puesto' ? ' pts' : '') : '—'}</div></div>`;\n      })\n      .join('')\n  );\n}\n\nconst normaliza = (s) =>\n  String(s || '')\n    .toLowerCase()\n    .normalize('NFD')\n    .replace(/[̀-ͯ]/g, '');\n\nasync function vistaDirecto(id) {\n  cabecera('Resultados', '#/directo');\n  app.innerHTML = '<div class=\"cargando\">Cargando resultados…</div>';\n  const estado = LS.get('directo_sel_' + id, {});\n  let datos = null;\n  let ultima = null;\n  let buscar = '';\n\n  async function cargar() {\n    try {\n      datos = await api('publico/competicion/' + id);\n      ultima = new Date();\n      LS.set('cache_directo_' + id, datos);\n    } catch (e) {\n      if (!datos) datos = LS.get('cache_directo_' + id, null);\n      if (!datos) {\n        app.innerHTML = `<div class=\"aviso mal\">No se pudieron cargar los resultados. ${esc(e.message)}</div>`;\n        return;\n      }\n    }\n    pintar();\n  }\n\n  function pintar() {\n    const d = datos;\n    cabecera(d.competicion.nombre, '#/directo');\n    if (!d.categorias.length) {\n      app.innerHTML = `<div class=\"tarjeta\"><b>${esc(d.competicion.nombre)}</b><div class=\"suave\">${esc(fechaBonita(d.competicion.fecha))}</div></div><div class=\"vacio\">Todavía no hay categorías preparadas.</div>`;\n      return;\n    }\n    if (!d.categorias.find((c) => c.id === estado.cat)) estado.cat = d.categorias[0].id;\n    const cat = d.categorias.find((c) => c.id === estado.cat);\n    const conGeneral = cat.clasificacion !== 'prueba' && cat.pruebas.length > 1;\n    const tabs = [...(conGeneral ? [{ k: 'g', t: '🏆 General' }] : []), ...cat.pruebas.map((p) => ({ k: 'p' + p.cp_id, t: p.nombre }))];\n    if (!tabs.find((t) => t.k === estado.tab)) estado.tab = tabs[0] && tabs[0].k;\n    LS.set('directo_sel_' + id, estado);\n    const { atletasDe, marcasDe } = prepararDatos(d);\n    const atletas = atletasDe(cat.id);\n    let cuerpoHtml = '<div class=\"vacio\">Esta categoría aún no tiene pruebas.</div>';\n    if (estado.tab === 'g') cuerpoHtml = htmlGeneral(cat, atletas, marcasDe, buscar);\n    else if (estado.tab) {\n      const p = cat.pruebas.find((x) => 'p' + x.cp_id === estado.tab);\n      cuerpoHtml = htmlPrueba(atletas, p, marcasDe, cat.clasificacion !== 'general', buscar, N.cfgPuntos(cat));\n    }\n    const enDirecto = d.competicion.estado === 'en_curso';\n    const yBuscar = document.activeElement && document.activeElement.id === 'buscar';\n    // Resumen del niño buscado: todas sus pruebas de un vistazo\n    let resumenBusqueda = '';\n    if (buscar.length >= 3) {\n      const encontrados = d.atletas.filter((a) => normaliza(a.nombre).includes(buscar)).slice(0, 4);\n      for (const a0 of encontrados) {\n        const c = d.categorias.find((k) => k.id === a0.categoria_id);\n        if (!c) continue;\n        const ats = atletasDe(c.id);\n        const yo = ats.find((x) => x.id === a0.inscripcion_id);\n        const cfg = N.cfgPuntos(c);\n        const lineas = c.pruebas.map((p) => {\n          const f = N.clasificarPrueba(ats, (x) => marcasDe(x, p), p.medida, cfg).find((x) => x.atleta === yo);\n          const m = f.r.tipo === 'marca' ? N.fmtMarca(f.r.valor, p.medida) : f.r.tipo === 'pendiente' ? '—' : N.TEXTO_TIPO[f.r.tipo];\n          return `<div class=\"fila\" style=\"padding:5px 0;border-bottom:1px solid #eef1f5\"><span class=\"crece\">${esc(p.nombre)}</span><b>${esc(m)}</b><span class=\"etq gris\" style=\"min-width:44px;text-align:center\">${f.puesto ? f.puesto + 'º' : '–'}</span>${cfg ? `<span class=\"etq\" style=\"min-width:52px;text-align:center\">${f.puntos} pts</span>` : ''}</div>`;\n        });\n        let general = '';\n        if (c.clasificacion !== 'prueba' && c.pruebas.length > 1) {\n          const g = N.clasificacionGeneral(ats, c.pruebas, marcasDe, c.puntuacion_general, cfg).find((x) => x.atleta === yo);\n          if (g && g.tiene) general = `<div class=\"fila\" style=\"padding-top:8px\"><b class=\"crece\">🏆 General</b><b>${g.puesto}º</b><span class=\"etq verde\">${g.total}${cfg || c.puntuacion_general === 'puntos_puesto' ? ' pts' : ''}</span></div>`;\n        }\n        resumenBusqueda += `<div class=\"tarjeta\" style=\"border:2px solid var(--amarillo)\"><div class=\"fila\"><b class=\"crece\">${esc(yo.nombre)}</b><span class=\"etq\">${esc(c.nombre)}</span></div>${lineas.join('')}${general}</div>`;\n      }\n    }\n    app.innerHTML = `\n      <div class=\"fila no-imp\" style=\"margin-bottom:10px\">\n        <div class=\"crece peq suave\">${esc(fechaBonita(d.competicion.fecha))}${d.competicion.lugar ? ' · ' + esc(d.competicion.lugar) : ''}</div>\n        ${enDirecto ? '<span class=\"etq verde\">● En directo</span>' : `<span class=\"etq gris\">${ESTADO_COMP[d.competicion.estado][0]}</span>`}\n      </div>\n      <input class=\"ent no-imp\" id=\"buscar\" type=\"search\" placeholder=\"🔍 Buscar a mi hijo/a por nombre\" value=\"${esc(buscar)}\" style=\"margin-bottom:10px\" autocomplete=\"off\">\n      ${resumenBusqueda}\n      <div class=\"chips\">${d.categorias.map((c) => `<button class=\"chip ${c.id === cat.id ? 'on' : ''}\" data-cat=\"${c.id}\">${esc(c.nombre)}${c.sexo !== 'mixto' ? ' ' + (c.sexo === 'masculino' ? '♂' : '♀') : ''}</button>`).join('')}</div>\n      <div class=\"chips\">${tabs.map((t) => `<button class=\"chip ${t.k === estado.tab ? 'on' : ''}\" data-tab=\"${t.k}\">${esc(t.t)}</button>`).join('')}</div>\n      <div class=\"peq suave\" style=\"margin:0 0 8px\">${esc(cat.nombre)} · ${esc(anios(cat))} · ${SEXO[cat.sexo]} · ${atletas.length} niño(s)</div>\n      ${cuerpoHtml}\n      <div class=\"peq suave no-imp\" style=\"text-align:center;margin-top:16px\">${ultima ? 'Actualizado a las ' + ultima.toLocaleTimeString('es-ES') : 'Sin conexión: mostrando lo último guardado'}${enDirecto ? ' · se actualiza solo' : ''}</div>\n      <div class=\"fila no-imp\" style=\"margin-top:12px\"><button class=\"btn crece\" id=\"compartir\">📤 Compartir enlace</button><a class=\"btn crece\" href=\"#/directo/${id}/imprimir\">🖨️ Imprimir</a></div>`;\n    $$('[data-cat]').forEach((b) => b.addEventListener('click', () => ((estado.cat = +b.dataset.cat), (estado.tab = null), pintar())));\n    $$('[data-tab]').forEach((b) => b.addEventListener('click', () => ((estado.tab = b.dataset.tab), pintar())));\n    const inp = $('#buscar');\n    inp.addEventListener('input', () => {\n      buscar = normaliza(inp.value.trim());\n      // si el niño está en otra categoría, saltar a ella\n      if (buscar.length >= 3) {\n        const enEsta = atletas.some((a) => normaliza(a.nombre).includes(buscar));\n        if (!enEsta) {\n          const otro = d.atletas.find((a) => normaliza(a.nombre).includes(buscar));\n          if (otro) {\n            estado.cat = otro.categoria_id;\n            estado.tab = null;\n          }\n        }\n      }\n      pintar();\n    });\n    if (yBuscar) {\n      inp.focus();\n      inp.setSelectionRange(inp.value.length, inp.value.length);\n    }\n    $('#compartir').addEventListener('click', async () => {\n      const url = location.origin + '/#/directo/' + id;\n      try {\n        if (navigator.share) await navigator.share({ title: d.competicion.nombre, text: 'Resultados en directo', url });\n        else {\n          await navigator.clipboard.writeText(url);\n          aviso('Enlace copiado');\n        }\n      } catch {}\n    });\n  }\n\n  await cargar();\n  cadaRato(cargar, 15000);\n}\n\nasync function vistaImprimir(id) {\n  cabecera('Imprimir', '#/directo/' + id);\n  app.innerHTML = '<div class=\"cargando\">Preparando…</div>';\n  let d;\n  try {\n    d = await api('publico/competicion/' + id);\n  } catch (e) {\n    return (app.innerHTML = `<div class=\"aviso mal\">${esc(e.message)}</div>`);\n  }\n  const { atletasDe, marcasDe } = prepararDatos(d);\n  let html = `<div class=\"no-imp fila\" style=\"margin-bottom:12px\"><button class=\"btn prim crece\" onclick=\"window.print()\">🖨️ Imprimir o guardar en PDF</button></div>\n    <h2 style=\"margin:0\">${esc(d.competicion.nombre)}</h2><p class=\"suave\">${esc(CLUB)} · ${esc(fechaBonita(d.competicion.fecha))}${d.competicion.lugar ? ' · ' + esc(d.competicion.lugar) : ''}</p>`;\n  for (const cat of d.categorias) {\n    const atletas = atletasDe(cat.id);\n    html += `<section class=\"imp-cat\"><h2>${esc(cat.nombre)} <span class=\"suave peq\">${esc(anios(cat))} · ${SEXO[cat.sexo]}</span></h2>`;\n    if (cat.clasificacion !== 'prueba' && cat.pruebas.length > 1) html += `<h3>🏆 Clasificación general</h3>` + htmlGeneral(cat, atletas, marcasDe, '');\n    for (const p of cat.pruebas) html += `<h3 style=\"margin-top:14px\">${esc(p.nombre)}</h3>` + htmlPrueba(atletas, p, marcasDe, true, '', N.cfgPuntos(cat));\n    html += '</section>';\n  }\n  app.innerHTML = html;\n}\n\n// =====================================================================\n//  JUECES\n// =====================================================================\nconst SJ = () => LS.get('juez_sesion', null); // {token, competicion, nombre, dispositivo}\nconst dispositivo = () => {\n  const s = SJ();\n  return s ? `${s.nombre} (${s.dispositivo})` : 'desconocido';\n};\n\n// ---- Cola de envíos: todo lo que apunta un juez se guarda primero en el móvil ----\nconst COLA = 'juez_cola_v1';\nconst leerCola = () => LS.get(COLA, []);\nconst escribirCola = (c) => LS.set(COLA, c);\nfunction actualizarOp(oid, cambios) {\n  const c = leerCola();\n  const op = c.find((o) => o.oid === oid);\n  if (op) Object.assign(op, cambios);\n  escribirCola(c);\n}\nconst quitarOp = (oid) => escribirCola(leerCola().filter((o) => o.oid !== oid));\n\nlet enviando = null; // oid en vuelo\nlet generacion = 0; // cambia cada vez que se confirma algo en el servidor\nlet reintentoT = null;\nlet sesionCaducada = false;\n\nconst cacheCat = (id) => LS.get('juez_cat_' + id, null);\nconst guardarCacheCat = (id, d) => LS.set('juez_cat_' + id, d);\nconst claveCelda = (ref, cp, intento) => `${ref}|${cp}|${intento}`;\n\nfunction encolarInscripcion(comp, catId, datos) {\n  const client_uuid = uuid();\n  const op = {\n    oid: uuid(),\n    tipo: 'inscribir',\n    comp,\n    cat: catId,\n    ref: 'u' + client_uuid,\n    body: { categoria_id: catId, client_uuid, dorsal: datos.dorsal || null },\n    local: { nombre: datos.nombre, apellidos: datos.apellidos, anio_nacimiento: datos.anio_nacimiento, sexo: datos.sexo, dorsal: datos.dorsal, atleta_id: datos.atleta_id || null },\n    creado: Date.now(),\n  };\n  if (datos.atleta_id) op.body.atleta_id = datos.atleta_id;\n  else op.body.atleta = { client_uuid: uuid(), nombre: datos.nombre, apellidos: datos.apellidos, anio_nacimiento: datos.anio_nacimiento, sexo: datos.sexo };\n  const c = leerCola();\n  c.push(op);\n  if (!escribirCola(c)) return null;\n  procesarCola();\n  return op;\n}\n\n// deseado: null = vacío, {estado, valor}\nfunction encolarMarca(comp, catId, ref, cp, intento, deseado) {\n  const key = claveCelda(ref, cp, intento);\n  const c = leerCola();\n  const servidor = (cacheCat(catId)?.marcas || []).find((m) => claveCelda('i' + m.inscripcion_id, m.categoria_prueba_id, m.intento) === key);\n  const pendiente = c.find((o) => o.tipo === 'marca' && o.key === key && o.oid !== enviando);\n  const enVuelo = c.find((o) => o.tipo === 'marca' && o.key === key && o.oid === enviando);\n  if (pendiente) {\n    if (!deseado && pendiente.version === 0 && !pendiente.conflicto && !enVuelo) {\n      escribirCola(c.filter((o) => o.oid !== pendiente.oid)); // nunca llegó al servidor: se cancela\n    } else {\n      Object.assign(pendiente, deseado ? { borrar: false, estado: deseado.estado, valor: deseado.valor, detalle: deseado.detalle || null } : { borrar: true, estado: null, valor: null, detalle: null }, { error: null, editado: Date.now() });\n      escribirCola(c);\n    }\n  } else {\n    const version = enVuelo ? enVuelo.version : servidor ? servidor.version : 0;\n    if (!deseado && !servidor && !enVuelo) return; // nada que borrar\n    c.push({\n      oid: uuid(),\n      tipo: 'marca',\n      comp,\n      cat: catId,\n      key,\n      ref,\n      cp,\n      intento,\n      version,\n      borrar: !deseado,\n      estado: deseado ? deseado.estado : null,\n      valor: deseado ? deseado.valor : null,\n      detalle: deseado ? deseado.detalle || null : null,\n      creado: Date.now(),\n    });\n    if (!escribirCola(c)) return;\n  }\n  procesarCola();\n}\n\nfunction encolarAlturas(comp, catId, cp, alturas) {\n  const c = leerCola();\n  c.push({ oid: uuid(), tipo: 'alturas', comp, cat: catId, cp, anadir: alturas, creado: Date.now() });\n  if (!escribirCola(c)) return;\n  procesarCola();\n}\n\nfunction aplicarAlturas(op, alturas) {\n  const cache = cacheCat(op.cat);\n  if (cache) {\n    const p = cache.pruebas.find((x) => x.cp_id === op.cp);\n    if (p) p.alturas = alturas;\n    guardarCacheCat(op.cat, cache);\n  }\n  quitarOp(op.oid);\n}\n\nfunction aplicarInscripcion(op, ins) {\n  const nuevaRef = 'i' + ins.inscripcion_id;\n  const cache = cacheCat(op.cat);\n  if (cache && !cache.inscritos.find((x) => x.inscripcion_id === ins.inscripcion_id)) {\n    cache.inscritos.push(ins);\n    guardarCacheCat(op.cat, cache);\n  }\n  // Las marcas que esperaban a este niño pasan a apuntar a su inscripción real\n  const c = leerCola().filter((o) => o.oid !== op.oid);\n  for (const o of c) {\n    if (o.tipo === 'marca' && o.ref === op.ref) {\n      o.ref = nuevaRef;\n      o.key = claveCelda(nuevaRef, o.cp, o.intento);\n      if (o.version === 0 && cache) {\n        const srv = cache.marcas.find((m) => m.inscripcion_id === ins.inscripcion_id && m.categoria_prueba_id === o.cp && m.intento === o.intento);\n        if (srv) o.version = srv.version;\n      }\n    }\n  }\n  escribirCola(c);\n}\n\nfunction aplicarMarca(op, r) {\n  const insId = r.inscripcion_id;\n  const cache = cacheCat(op.cat);\n  if (cache) {\n    cache.marcas = cache.marcas.filter((m) => !(m.inscripcion_id === insId && m.categoria_prueba_id === op.cp && m.intento === op.intento));\n    if (r.marca) cache.marcas.push(r.marca);\n    guardarCacheCat(op.cat, cache);\n  }\n  const nuevaVersion = r.marca ? r.marca.version : 0;\n  const c = leerCola().filter((o) => o.oid !== op.oid);\n  for (const o of c) if (o.tipo === 'marca' && o.key === op.key && o.version === op.version) o.version = nuevaVersion;\n  escribirCola(c);\n}\n\nasync function procesarCola() {\n  if (enviando) return;\n  const s = SJ();\n  if (!s || sesionCaducada) return pintarEstadoSync();\n  clearTimeout(reintentoT);\n  try {\n    for (let vueltas = 0; vueltas < 500; vueltas++) {\n      const op = leerCola().find((o) => o.comp === s.competicion.id && !o.conflicto && !o.error);\n      if (!op) break;\n      enviando = op.oid;\n      pintarEstadoSync();\n      try {\n        if (op.tipo === 'inscribir') {\n          const r = await api('juez/inscribir', { method: 'POST', body: op.body, token: s.token });\n          aplicarInscripcion(op, r.inscripcion);\n        } else if (op.tipo === 'alturas') {\n          const r = await api('juez/alturas', { method: 'PUT', body: { categoria_prueba_id: op.cp, anadir: op.anadir }, token: s.token });\n          aplicarAlturas(op, r.alturas);\n        } else {\n          const body = { categoria_prueba_id: op.cp, intento: op.intento, version: op.version, dispositivo: dispositivo() };\n          if (op.ref[0] === 'i') body.inscripcion_id = +op.ref.slice(1);\n          else body.inscripcion_uuid = op.ref.slice(1);\n          if (op.borrar) body.borrar = true;\n          else {\n            body.estado = op.estado;\n            body.valor = op.valor;\n            if (op.detalle) body.detalle = op.detalle;\n          }\n          const r = await api('juez/marca', { method: 'PUT', body, token: s.token });\n          // si el juez editó esta casilla mientras se enviaba, la edición nueva queda en otra operación\n          aplicarMarca(op, r);\n        }\n        generacion++;\n      } catch (e) {\n        if (e.red || e.reintentable) {\n          reintentoT = setTimeout(procesarCola, 5000);\n          break;\n        }\n        if (e.status === 401) {\n          sesionCaducada = true;\n          break;\n        }\n        if (e.status === 409 && e.data && e.data.conflicto) {\n          actualizarOp(op.oid, { conflicto: { actual: e.data.actual }, ref: e.data.inscripcion_id ? 'i' + e.data.inscripcion_id : op.ref });\n          const o2 = leerCola().find((o) => o.oid === op.oid);\n          if (o2) actualizarOp(op.oid, { key: claveCelda(o2.ref, o2.cp, o2.intento) });\n          aviso('⚠️ Otro juez cambió una marca que tú también tocaste. Revisa el aviso arriba.', 5000);\n          continue;\n        }\n        actualizarOp(op.oid, { error: e.message || 'Error' });\n        continue;\n      } finally {\n        enviando = null;\n      }\n    }\n  } finally {\n    enviando = null;\n    pintarEstadoSync();\n    if (typeof refrescarVistaJuez === 'function') refrescarVistaJuez();\n  }\n}\nlet refrescarVistaJuez = null;\n\nwindow.addEventListener('online', () => {\n  procesarCola();\n  if (refrescarVistaJuez) refrescarVistaJuez(true);\n});\nwindow.addEventListener('offline', pintarEstadoSync);\ndocument.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'visible') procesarCola();\n});\n\nfunction pintarEstadoSync() {\n  const b = $('#estado-sync');\n  const s = SJ();\n  if (!s || !location.hash.startsWith('#/juez')) return (b.hidden = true);\n  b.hidden = false;\n  const cola = leerCola().filter((o) => o.comp === s.competicion.id);\n  const conflictos = cola.filter((o) => o.conflicto).length;\n  const errores = cola.filter((o) => o.error).length;\n  const pend = cola.length - conflictos - errores;\n  let txt, cl;\n  if (sesionCaducada) [txt, cl] = ['🔒 Vuelve a entrar', 's-mal'];\n  else if (conflictos || errores) [txt, cl] = [`❗ ${conflictos + errores} por revisar`, 's-mal'];\n  else if (pend && !navigator.onLine) [txt, cl] = [`📴 ${pend} en el móvil`, 's-off'];\n  else if (pend) [txt, cl] = [`⏳ Enviando ${pend}`, 's-pend'];\n  else if (!navigator.onLine) [txt, cl] = ['📴 Sin conexión', 's-off'];\n  else [txt, cl] = ['✓ Todo guardado', 's-ok'];\n  b.textContent = txt;\n  b.className = cl;\n}\n$('#estado-sync').addEventListener('click', panelSync);\n\nfunction textoCelda(x, medida) {\n  if (!x) return 'vacía';\n  if (medida === 'altura' && x.detalle) return x.detalle.replace(/-/g, '–');\n  if (x.estado === 'valida') return N.fmtMarca(x.valor, medida);\n  return { nulo: 'Nulo', no_presentado: 'No presentado', descalificado: 'Descalificado', pasa: 'Pasa', en_curso: 'En curso' }[x.estado] || x.estado;\n}\n\nfunction describirOp(o) {\n  const cache = cacheCat(o.cat);\n  const vista = vistaCatLocal(o.cat);\n  const nino = vista ? vista.inscritos.find((x) => x.ref === o.ref) : null;\n  const nombre = nino ? nombreCompleto(nino) : o.local ? nombreCompleto(o.local) : 'Niño';\n  if (o.tipo === 'inscribir') return `Inscribir a <b>${esc(nombreCompleto(o.local))}</b>`;\n  if (o.tipo === 'alturas') return `Añadir altura${o.anadir.length > 1 ? 's' : ''} ${o.anadir.map((h) => h.toFixed(2)).join(', ')} al listón`;\n  const p = cache ? cache.pruebas.find((x) => x.cp_id === o.cp) : null;\n  const medida = p ? p.medida : 'metros';\n  return `<b>${esc(nombre)}</b> · ${esc(p ? p.nombre : 'Prueba')}${medida === 'altura' ? (o.intento ? ' · ' + (o.intento / 100).toFixed(2) + ' m' : '') : p && p.intentos > 1 ? ' · intento ' + o.intento : ''}<br>Tu marca: <b>${esc(textoCelda(o.borrar ? null : o, medida))}</b>`;\n}\n\nfunction panelSync() {\n  const s = SJ();\n  if (!s) return;\n  if (sesionCaducada) {\n    return abrirHoja(`<h3>Vuelve a entrar</h3><p class=\"suave\">El código de la competición ha cambiado o la sesión caducó. <b>Las marcas pendientes siguen guardadas en este móvil</b> y se enviarán al volver a entrar.</p>\n      <button class=\"btn prim blq\" onclick=\"volverAEntrarJuez()\">Volver a entrar</button>`);\n  }\n  const cola = leerCola().filter((o) => o.comp === s.competicion.id);\n  const conflictos = cola.filter((o) => o.conflicto);\n  const errores = cola.filter((o) => o.error && !o.conflicto);\n  const pend = cola.filter((o) => !o.error && !o.conflicto);\n  let html = '<h3>Estado de los datos</h3>';\n  if (!cola.length) html += '<div class=\"aviso ok\">✓ Todo lo apuntado en este móvil está guardado en el servidor.</div>';\n  if (pend.length)\n    html += `<div class=\"aviso ${navigator.onLine ? 'alerta' : 'alerta'}\">${pend.length} cambio(s) guardados en el móvil, ${navigator.onLine ? 'enviándose…' : 'se enviarán solos cuando vuelva la conexión'}. No cierres sesión hasta que se envíen.</div>`;\n  for (const o of conflictos) {\n    const a = o.conflicto.actual;\n    const cache = cacheCat(o.cat);\n    const p = cache ? cache.pruebas.find((x) => x.cp_id === o.cp) : null;\n    const txtA = !a ? 'vacía (la borraron)' : textoCelda(a, p ? p.medida : 'metros');\n    html += `<div class=\"tarjeta\" style=\"border:2px solid #f1b5b5\"><div class=\"peq\" style=\"color:var(--rojo);font-weight:700\">CONFLICTO</div>\n      <p style=\"margin:6px 0\">${describirOp(o)}<br>Marca que ya estaba guardada: <b>${esc(txtA)}</b>${a && a.dispositivo ? ` <span class=\"minitxt\">(por ${esc(a.dispositivo)}${a.hora ? ' a las ' + esc(a.hora) : ''})</span>` : ''}</p>\n      <div class=\"grid2\"><button class=\"btn\" data-dejar=\"${o.oid}\">Dejar la guardada</button><button class=\"btn prim\" data-mia=\"${o.oid}\">Poner la mía</button></div></div>`;\n  }\n  for (const o of errores) {\n    html += `<div class=\"tarjeta\" style=\"border:2px solid #f1b5b5\"><div class=\"peq\" style=\"color:var(--rojo);font-weight:700\">NO SE PUDO GUARDAR</div>\n      <p style=\"margin:6px 0\">${describirOp(o)}<br><span class=\"peq\" style=\"color:var(--rojo)\">${esc(o.error)}</span></p>\n      <div class=\"grid2\"><button class=\"btn peligro\" data-descartar=\"${o.oid}\">Descartar</button><button class=\"btn prim\" data-reintentar=\"${o.oid}\">Reintentar</button></div></div>`;\n  }\n  if (errores.length > 1) html += `<button class=\"btn blq\" id=\"reint-todo\">Reintentar todo</button>`;\n  html += `<button class=\"btn blq\" style=\"margin-top:8px\" onclick=\"cerrarHoja()\">Cerrar</button>`;\n  const h = abrirHoja(html);\n  $$('[data-dejar]', h).forEach((b) =>\n    b.addEventListener('click', () => {\n      const o = leerCola().find((x) => x.oid === b.dataset.dejar);\n      if (!o) return panelSync();\n      const cache = cacheCat(o.cat);\n      const a = o.conflicto.actual;\n      if (cache && o.ref[0] === 'i') {\n        const insId = +o.ref.slice(1);\n        cache.marcas = cache.marcas.filter((m) => !(m.inscripcion_id === insId && m.categoria_prueba_id === o.cp && m.intento === o.intento));\n        if (a) cache.marcas.push(a);\n        guardarCacheCat(o.cat, cache);\n      }\n      quitarOp(o.oid);\n      panelSync();\n      pintarEstadoSync();\n      refrescarVistaJuez && refrescarVistaJuez();\n    })\n  );\n  $$('[data-mia]', h).forEach((b) =>\n    b.addEventListener('click', () => {\n      const o = leerCola().find((x) => x.oid === b.dataset.mia);\n      if (!o) return panelSync();\n      const a = o.conflicto.actual;\n      actualizarOp(o.oid, { version: a ? a.version : 0, conflicto: null });\n      cerrarHoja();\n      procesarCola();\n    })\n  );\n  $$('[data-reintentar]', h).forEach((b) =>\n    b.addEventListener('click', () => {\n      actualizarOp(b.dataset.reintentar, { error: null });\n      cerrarHoja();\n      procesarCola();\n    })\n  );\n  $$('[data-descartar]', h).forEach((b) =>\n    b.addEventListener('click', async () => {\n      const oid = b.dataset.descartar;\n      if (await confirmar('¿Descartar este cambio?', 'Se perderá lo que apuntaste en este cambio concreto. Esto no se puede deshacer.', { si: 'Descartar', peligro: true })) {\n        const o = leerCola().find((x) => x.oid === oid);\n        let quitar = [oid];\n        if (o && o.tipo === 'inscribir') quitar = quitar.concat(leerCola().filter((x) => x.ref === o.ref).map((x) => x.oid));\n        escribirCola(leerCola().filter((x) => !quitar.includes(x.oid)));\n        pintarEstadoSync();\n        refrescarVistaJuez && refrescarVistaJuez();\n      }\n      panelSync();\n    })\n  );\n  const rt = $('#reint-todo', h);\n  if (rt)\n    rt.addEventListener('click', () => {\n      const c = leerCola();\n      c.forEach((o) => (o.error = null));\n      escribirCola(c);\n      cerrarHoja();\n      procesarCola();\n    });\n}\n\nwindow.volverAEntrarJuez = () => {\n  const s = SJ();\n  cerrarHoja();\n  LS.set('juez_relogin', s ? { nombre: s.nombre } : {});\n  LS.del('juez_sesion');\n  sesionCaducada = false;\n  location.hash = '#/juez';\n  router();\n};\n\n// Mezcla lo último que dio el servidor con lo que hay pendiente en el móvil\nfunction vistaCatLocal(catId) {\n  const c = cacheCat(catId);\n  if (!c) return null;\n  const cola = leerCola().filter((o) => o.cat === catId);\n  const inscritos = c.inscritos.map((i) => ({ ...i, ref: 'i' + i.inscripcion_id, pendiente: false }));\n  for (const o of cola)\n    if (o.tipo === 'inscribir' && !inscritos.find((x) => x.ref === o.ref))\n      inscritos.push({ ...o.local, ref: o.ref, pendiente: true, error: o.error });\n  const celdas = new Map();\n  for (const m of c.marcas) celdas.set(claveCelda('i' + m.inscripcion_id, m.categoria_prueba_id, m.intento), { ...m, pendiente: false });\n  for (const o of cola) {\n    if (o.tipo !== 'marca') continue;\n    if (o.borrar) celdas.set(o.key, { borrada: true, pendiente: true, conflicto: o.conflicto, error: o.error, intento: o.intento });\n    else celdas.set(o.key, { valor: o.valor, estado: o.estado, detalle: o.detalle, intento: o.intento, pendiente: true, conflicto: o.conflicto, error: o.error });\n  }\n  const pruebas = c.pruebas.map((p) => {\n    if (p.medida !== 'altura') return p;\n    const set = new Set((p.alturas || []).map((h) => Math.round(h * 100)));\n    for (const o of cola) if (o.tipo === 'alturas' && o.cp === p.cp_id) o.anadir.forEach((h) => set.add(Math.round(h * 100)));\n    for (const [k, x] of celdas) if (!x.borrada && k.split('|')[1] == p.cp_id && x.intento > 0) set.add(x.intento);\n    return { ...p, alturas: [...set].sort((a, b) => a - b).map((x) => x / 100), alturasPend: cola.some((o) => o.tipo === 'alturas' && o.cp === p.cp_id) };\n  });\n  return { ...c, pruebas, inscritos, celdas };\n}\n\nfunction celdasDe(v, ref, p) {\n  const r = [];\n  if (p.medida === 'altura') {\n    const pre = `${ref}|${p.cp_id}|`;\n    for (const [k, x] of v.celdas) if (k.startsWith(pre) && !x.borrada) r.push({ ...x, intento: +k.slice(pre.length) });\n    return r;\n  }\n  for (let i = 1; i <= p.intentos; i++) {\n    const x = v.celdas.get(claveCelda(ref, p.cp_id, i));\n    if (x && !x.borrada) r.push({ ...x, intento: i });\n  }\n  return r;\n}\n\n// ---- Pantallas de juez ----\nfunction vistaJuezLogin() {\n  const s = SJ();\n  if (s) return (location.hash = '#/juez/cats');\n  cabecera('Jueces', '#/');\n  const previo = LS.get('juez_relogin', {});\n  app.innerHTML = `\n    <div class=\"tarjeta\">\n      <h2>Entrar como juez</h2>\n      <p class=\"suave\">Pide el código de la competición al responsable.</p>\n      <form id=\"f\">\n        <label class=\"campo\"><span>Código de la competición</span><input class=\"ent\" name=\"codigo\" autocomplete=\"off\" autocapitalize=\"characters\" spellcheck=\"false\" style=\"text-transform:uppercase;letter-spacing:3px;font-weight:700;font-size:22px;text-align:center\" required></label>\n        <label class=\"campo\"><span>Tu nombre</span><input class=\"ent\" name=\"nombre\" value=\"${esc(previo.nombre || LS.get('juez_nombre', ''))}\" placeholder=\"Ej.: Marta\" required maxlength=\"30\"></label>\n        <div id=\"err\"></div>\n        <button class=\"btn prim blq\">Entrar</button>\n      </form>\n    </div>\n    <p class=\"peq suave\" style=\"text-align:center\">Tu nombre se guarda junto a cada marca que apuntes, por si hay que consultarlo después.</p>`;\n  $('#f').addEventListener('submit', async (e) => {\n    e.preventDefault();\n    const f = e.target;\n    const btn = $('button', f);\n    btn.disabled = true;\n    $('#err').innerHTML = '';\n    try {\n      const r = await api('juez/login', { method: 'POST', body: { codigo: f.codigo.value } });\n      const anterior = LS.get('juez_dispositivo', null) || uuid().slice(0, 4).toUpperCase();\n      LS.set('juez_dispositivo', anterior);\n      LS.set('juez_nombre', f.nombre.value.trim());\n      LS.set('juez_sesion', { token: r.token, competicion: r.competicion, nombre: f.nombre.value.trim(), dispositivo: anterior });\n      LS.del('juez_relogin');\n      sesionCaducada = false;\n      try {\n        navigator.storage && navigator.storage.persist && navigator.storage.persist();\n      } catch {}\n      location.hash = '#/juez/cats';\n      procesarCola();\n    } catch (err) {\n      $('#err').innerHTML = `<div class=\"aviso mal\">${esc(err.red ? 'No hay conexión. Para entrar la primera vez hace falta internet.' : err.message)}</div>`;\n      btn.disabled = false;\n    }\n  });\n}\n\nasync function vistaJuezCategorias() {\n  const s = SJ();\n  if (!s) return (location.hash = '#/juez');\n  cabecera(s.competicion.nombre, '#/');\n  pintarEstadoSync();\n  let d = LS.get('juez_comp_' + s.competicion.id, null);\n  const pintar = (sinRed) => {\n    if (!d) {\n      app.innerHTML = '<div class=\"cargando\">Cargando…</div>';\n      return;\n    }\n    app.innerHTML = `\n      ${sinRed ? '<div class=\"aviso alerta\">📴 Sin conexión. Puedes seguir apuntando: se guarda en el móvil.</div>' : ''}\n      ${d.competicion.estado === 'finalizada' ? '<div class=\"aviso mal\">Esta competición está finalizada: no se pueden hacer cambios.</div>' : ''}\n      <p class=\"suave\" style=\"margin-top:0\">Hola, <b>${esc(s.nombre)}</b>. Elige la categoría que te ha tocado:</p>\n      ${\n        d.categorias.length\n          ? d.categorias\n              .map(\n                (c) => `<a class=\"opcion-grande\" href=\"#/juez/cat/${c.id}\" style=\"padding:14px\">\n          <span class=\"ico\" style=\"font-size:16px;font-weight:800;color:var(--azul2)\">${esc(c.nombre.slice(0, 3).toUpperCase())}</span>\n          <span class=\"crece\"><b>${esc(c.nombre)}</b><span class=\"peq suave\">${esc(anios(c))} · ${SEXO[c.sexo]} · ${c.n_inscritos || 0} niño(s)</span><br><span class=\"peq\">${c.pruebas.map((p) => esc(p.nombre)).join(' · ') || '<i>sin pruebas</i>'}</span></span></a>`\n              )\n              .join('')\n          : '<div class=\"vacio\">El admin todavía no ha creado categorías en esta competición.</div>'\n      }\n      <div class=\"separador\"></div>\n      <button class=\"btn blq\" id=\"salir\">Salir</button>`;\n    $('#salir').addEventListener('click', async () => {\n      const pend = leerCola().filter((o) => o.comp === s.competicion.id).length;\n      if (pend) return aviso(`Hay ${pend} cambio(s) sin enviar. Espera a que se guarden antes de salir.`, 4000);\n      if (await confirmar('¿Salir?', 'Para volver a entrar necesitarás el código de la competición.', { si: 'Salir' })) {\n        LS.del('juez_sesion');\n        location.hash = '#/';\n      }\n    });\n  };\n  pintar(false);\n  const cargar = async () => {\n    try {\n      const r = await api('juez/competicion', { token: s.token });\n      d = r;\n      LS.set('juez_comp_' + s.competicion.id, d);\n      const s2 = SJ();\n      if (s2) LS.set('juez_sesion', { ...s2, competicion: r.competicion });\n      pintar(false);\n    } catch (e) {\n      if (e.status === 401) {\n        sesionCaducada = true;\n        pintarEstadoSync();\n        if (!d) app.innerHTML = `<div class=\"aviso mal\">${esc(e.message)}</div><button class=\"btn prim blq\" onclick=\"volverAEntrarJuez()\">Volver a entrar</button>`;\n        return;\n      }\n      pintar(true);\n    }\n  };\n  await cargar();\n  cadaRato(cargar, 20000);\n}\n\nasync function vistaJuezCategoria(catId, tabInicial) {\n  const s = SJ();\n  if (!s) return (location.hash = '#/juez');\n  cabecera('Categoría', '#/juez/cats');\n  pintarEstadoSync();\n  let tab = tabInicial || LS.get('juez_tab_' + catId, 'ninos');\n  let modoClasif = false;\n  let ordenando = null; // lista de refs mientras se cambia el orden de actuación\n  const aplazadosPorPrueba = new Map(); // cp -> {clave, refs:Set}\n  const ultimaAccion = new Map(); // cp -> {ref, intento, previo, texto}\n  let sinRed = false;\n\n  const cargar = async (forzar) => {\n    const gen = generacion;\n    try {\n      const r = await api('juez/categoria/' + catId, { token: s.token });\n      if (gen !== generacion && !forzar) return setTimeout(() => cargar(), 800); // llegó algo más nuevo mientras tanto\n      guardarCacheCat(catId, r);\n      sinRed = false;\n    } catch (e) {\n      if (e.status === 401) {\n        sesionCaducada = true;\n        pintarEstadoSync();\n      } else if (e.status === 404) {\n        app.innerHTML = `<div class=\"aviso mal\">${esc(e.message)}</div>`;\n        return;\n      } else if (e.red) sinRed = true;\n      else aviso('⚠️ ' + e.message, 5000);\n    }\n    if (!hojaAbierta()) pintar();\n  };\n\n  function pintar() {\n    const v = vistaCatLocal(catId);\n    if (!v) {\n      app.innerHTML = sinRed ? '<div class=\"aviso alerta\">📴 Sin conexión y esta categoría aún no se había abierto en este móvil. Busca cobertura un momento.</div>' : '<div class=\"cargando\">Cargando…</div>';\n      return;\n    }\n    cabecera(v.categoria.nombre, '#/juez/cats');\n    if (tab !== 'ninos' && !v.pruebas.find((p) => 'p' + p.cp_id === tab)) tab = 'ninos';\n    LS.set('juez_tab_' + catId, tab);\n    const tabs = [{ k: 'ninos', t: `👥 Niños (${v.inscritos.length})` }, ...v.pruebas.map((p) => ({ k: 'p' + p.cp_id, t: p.nombre }))];\n    let html = `${sinRed ? '<div class=\"aviso alerta peq\">📴 Sin conexión: lo que apuntes se guarda en el móvil y se enviará solo.</div>' : ''}\n      <div class=\"chips\">${tabs.map((t) => `<button class=\"chip ${t.k === tab ? 'on' : ''}\" data-tab=\"${t.k}\">${esc(t.t)}</button>`).join('')}</div>`;\n    if (tab === 'ninos' && ordenando) {\n      html += `<div class=\"aviso info peq\">Orden en el que saltan o lanzan. Usa ↑ ↓ y guarda.</div>`;\n      html += ordenando\n        .map((ref, i) => {\n          const a = v.inscritos.find((x) => x.ref === ref);\n          return `<div class=\"juez-item\" style=\"cursor:default\"><span class=\"num\">${i + 1}</span><span class=\"crece nom\">${esc(nombreCompleto(a))}</span>\n            <button class=\"btn mini\" data-sube=\"${i}\" ${i === 0 ? 'disabled' : ''}>↑</button><button class=\"btn mini\" data-baja=\"${i}\" ${i === ordenando.length - 1 ? 'disabled' : ''}>↓</button></div>`;\n        })\n        .join('');\n      html += `<div class=\"grid2\" style=\"margin-top:12px\"><button class=\"btn\" id=\"orden-cancelar\">Cancelar</button><button class=\"btn prim\" id=\"orden-guardar\">Guardar orden</button></div>`;\n    } else if (tab === 'ninos') {\n      html += `<button class=\"btn prim blq\" id=\"anadir\" style=\"margin-bottom:12px\">＋ Añadir niño</button>`;\n      if (v.inscritos.length > 1) html += `<button class=\"btn blq\" id=\"ordenar\" style=\"margin-bottom:12px\">↕ Orden de actuación</button>`;\n      if (!v.inscritos.length) html += '<div class=\"vacio\">Todavía no hay niños. Llámalos y ve añadiéndolos.</div>';\n      html += v.inscritos\n        .map(\n          (a, i) => `<button class=\"juez-item\" data-nino=\"${esc(a.ref)}\"><span class=\"num\">${i + 1}</span>\n          <span class=\"crece\"><span class=\"nom\">${esc(nombreCompleto(a))}</span><br><span class=\"peq suave\">${a.anio_nacimiento || 's/a'}${a.sexo ? ' · ' + (a.sexo === 'masculino' ? 'chico' : 'chica') : ''}${a.dorsal ? ' · #' + esc(a.dorsal) : ''}</span></span>\n          ${iconoSync(a)}</button>`\n        )\n        .join('');\n    } else {\n      const p = v.pruebas.find((x) => 'p' + x.cp_id === tab);\n      const usaT = p.medida === 'altura' || p.intentos > 1;\n      const modoP = usaT ? LS.get('juez_modo_' + p.cp_id, 'turnos') : 'lista';\n      if (usaT)\n        html += `<div class=\"grid2\" style=\"margin-bottom:10px\"><button class=\"btn mini ${modoP === 'turnos' ? 'prim' : ''}\" data-modo=\"turnos\">▶ Por turnos</button><button class=\"btn mini ${modoP === 'lista' ? 'prim' : ''}\" data-modo=\"lista\">📋 Lista completa</button></div>`;\n      if (modoP === 'turnos') html += htmlTurno(v, p) + `<button class=\"btn blq\" id=\"anadir\" style=\"margin-top:12px\">＋ Añadir niño que llega tarde</button>`;\n      else if (p.medida === 'altura') html += htmlAlturaJuez(v, p) + `<button class=\"btn blq\" id=\"anadir\" style=\"margin-top:12px\">＋ Añadir niño que llega tarde</button>`;\n      else {\n      const p = v.pruebas.find((x) => 'p' + x.cp_id === tab);\n      html += `<div class=\"fila\" style=\"margin-bottom:10px\"><div class=\"crece peq suave\">${p.medida === 'tiempo' ? '⏱️ Tiempo' : '📏 Metros'} · ${p.intentos} intento(s)${p.intentos === 6 ? ' (3 + mejora)' : ''}</div>\n        <button class=\"btn mini\" id=\"modo\">${modoClasif ? '📋 Orden de lista' : '🏆 Ver clasificación'}</button></div>`;\n      let filas = v.inscritos.map((a, i) => ({ a, i }));\n      let puestos = new Map();\n      const puntosJ = new Map();\n      if (modoClasif) {\n        const cl = N.clasificarPrueba(v.inscritos, (a) => celdasDe(v, a.ref, p), p.medida, N.cfgPuntos(v.categoria));\n        cl.forEach((f) => puntosJ.set(f.atleta, f.puntos));\n        filas = cl.map((f) => ({ a: f.atleta, i: v.inscritos.indexOf(f.atleta) }));\n        cl.forEach((f) => puestos.set(f.atleta, f.puesto));\n      }\n      if (!filas.length) html += '<div class=\"vacio\">Primero añade a los niños.</div>';\n      html += filas\n        .map(({ a, i }) => {\n          const cs = celdasDe(v, a.ref, p);\n          const r = N.resumen(cs, p.medida);\n          let marca = '<span class=\"marca vacia\">Apuntar</span>';\n          if (r.tipo === 'marca') marca = `<span class=\"marca\">${esc(N.fmtMarca(r.valor, p.medida))}</span>`;\n          else if (r.tipo !== 'pendiente') marca = `<span class=\"marca\" style=\"font-size:14px;color:var(--rojo)\">${esc(N.TEXTO_TIPO[r.tipo])}</span>`;\n          const det =\n            p.intentos > 1 && cs.length\n              ? `<br><span class=\"peq suave\">${Array.from({ length: p.intentos }, (_, k) => {\n                  const c = cs.find((x) => x.intento === k + 1);\n                  return !c ? '·' : c.estado === 'valida' ? N.fmtMarca(c.valor, p.medida, false) : c.estado === 'nulo' ? 'X' : c.estado === 'no_presentado' ? 'NP' : 'DQ';\n                }).join('  ')}</span>`\n              : '';\n          const todasCeldas = Array.from({ length: p.intentos }, (_, k) => v.celdas.get(claveCelda(a.ref, p.cp_id, k + 1))).filter(Boolean);\n          return `<button class=\"juez-item\" data-marca=\"${esc(a.ref)}\"><span class=\"num\">${modoClasif ? (puestos.get(a) ? puestos.get(a) + 'º' : '–') : i + 1}</span>\n            <span class=\"crece\"><span class=\"nom\">${esc(nombreCompleto(a))}</span>${det}</span>${marca}${modoClasif && puntosJ.get(a) != null ? `<span class=\"etq\">${puntosJ.get(a)} pts</span>` : ''}${iconoSync({ pendiente: a.pendiente || todasCeldas.some((c) => c.pendiente), conflicto: todasCeldas.some((c) => c.conflicto), error: a.error || todasCeldas.some((c) => c.error) }, todasCeldas.length > 0)}</button>`;\n        })\n        .join('');\n      html += `<button class=\"btn blq\" id=\"anadir\" style=\"margin-top:12px\">＋ Añadir niño que llega tarde</button>`;\n      }\n    }\n    app.innerHTML = html;\n    $$('[data-tab]').forEach((b) =>\n      b.addEventListener('click', () => {\n        tab = b.dataset.tab;\n        modoClasif = false;\n        pintar();\n      })\n    );\n    const m = $('#modo');\n    if (m) m.addEventListener('click', () => ((modoClasif = !modoClasif), pintar()));\n    const btnAnadir = $('#anadir');\n    if (btnAnadir) btnAnadir.addEventListener('click', () => hojaAnadirNino(v));\n    $$('[data-nino]').forEach((b) => b.addEventListener('click', () => hojaNino(v, b.dataset.nino)));\n    $$('[data-marca]').forEach((b) =>\n      b.addEventListener('click', () => {\n        const p = v.pruebas.find((x) => 'p' + x.cp_id === tab);\n        hojaMarca(catId, p, b.dataset.marca, modoClasif);\n      })\n    );\n    const pa = tab !== 'ninos' && v.pruebas.find((x) => 'p' + x.cp_id === tab);\n    $$('[data-modo]').forEach((b) =>\n      b.addEventListener('click', () => {\n        LS.set('juez_modo_' + pa.cp_id, b.dataset.modo);\n        pintar();\n      })\n    );\n    const modoActual = pa && (pa.medida === 'altura' || pa.intentos > 1) ? LS.get('juez_modo_' + pa.cp_id, 'turnos') : 'lista';\n    if (pa && modoActual === 'turnos') enlazarTurno(v, pa);\n    else if (pa && pa.medida === 'altura') enlazarAlturaJuez(v, pa);\n    // orden de actuación\n    const bo = $('#ordenar');\n    if (bo) bo.addEventListener('click', () => ((ordenando = v.inscritos.map((a) => a.ref)), pintar()));\n    $$('[data-sube]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.sube; [ordenando[i - 1], ordenando[i]] = [ordenando[i], ordenando[i - 1]]; pintar(); }));\n    $$('[data-baja]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.baja; [ordenando[i + 1], ordenando[i]] = [ordenando[i], ordenando[i + 1]]; pintar(); }));\n    const oc = $('#orden-cancelar');\n    if (oc) oc.addEventListener('click', () => ((ordenando = null), pintar()));\n    const og = $('#orden-guardar');\n    if (og)\n      og.addEventListener('click', async () => {\n        if (ordenando.some((r) => r[0] !== 'i')) return aviso('Hay niños aún sin enviar. Espera a que se guarden (✓) para ordenar.', 4000);\n        if (!navigator.onLine) return aviso('Para guardar el orden hace falta conexión.');\n        og.disabled = true;\n        try {\n          await api('juez/orden', { method: 'PUT', token: s.token, body: { categoria_id: catId, inscripciones: ordenando.map((r) => +r.slice(1)) } });\n          const c = cacheCat(catId);\n          c.inscritos.sort((x, y) => ordenando.indexOf('i' + x.inscripcion_id) - ordenando.indexOf('i' + y.inscripcion_id));\n          guardarCacheCat(catId, c);\n          ordenando = null;\n          aviso('✓ Orden guardado');\n          pintar();\n        } catch (x) {\n          og.disabled = false;\n          aviso(x.message, 4000);\n        }\n      });\n  }\n\n  // ---------------- MODO POR TURNOS ----------------\n  function aplazadosDe(p, clave, v) {\n    let a = aplazadosPorPrueba.get(p.cp_id);\n    if (!a || a.clave !== clave) {\n      a = { clave, refs: new Set() };\n      aplazadosPorPrueba.set(p.cp_id, a);\n    }\n    return new Set(v.inscritos.filter((x) => a.refs.has(x.ref)));\n  }\n\n  function calcularTurno(v, p) {\n    const md = (a) => celdasDe(v, a.ref, p);\n    let tr = p.medida === 'altura' ? N.turnoAltura(v.inscritos, md, p.alturas) : N.turnoIntentos(v.inscritos, md, p);\n    if (tr.atleta) {\n      const clave = `${tr.intento}|${tr.altura || ''}`;\n      const ap = aplazadosDe(p, clave, v);\n      if (ap.size) tr = p.medida === 'altura' ? N.turnoAltura(v.inscritos, md, p.alturas, ap) : N.turnoIntentos(v.inscritos, md, p, ap);\n      tr.clave = clave;\n    }\n    return tr;\n  }\n\n  const ORD = ['', '1er', '2º', '3er', '4º', '5º', '6º'];\n\n  function htmlTurno(v, p) {\n    if (!v.inscritos.length) return '<div class=\"vacio\">Primero añade a los niños.</div>';\n    const tr = calcularTurno(v, p);\n    const deshacer = ultimaAccion.get(p.cp_id);\n    const btnDeshacer = deshacer ? `<button class=\"btn blq mini\" id=\"t-deshacer\" style=\"margin-top:10px\">↶ Deshacer: ${esc(deshacer.texto)}</button>` : '';\n    if (p.medida === 'altura' && tr.necesitaSubir) {\n      const ult = tr.ultima;\n      const sug = ult !== null ? [0.03, 0.05, 0.1].map((x) => Math.round((ult + x) * 100) / 100) : [];\n      return `<div class=\"tarjeta\" style=\"text-align:center\">\n        ${ult !== null ? `<div class=\"suave\">Todos han terminado en <b>${ult.toFixed(2)} m</b></div><div style=\"margin:8px 0\">Siguen en competición: <b>${tr.siguen.map((a) => esc(a.nombre)).join(', ')}</b></div>` : '<div class=\"suave\" style=\"margin-bottom:8px\">¿A qué altura empieza el listón?</div>'}\n        <h3 style=\"margin:10px 0\">${ult !== null ? 'Subir el listón a…' : 'Altura inicial'}</h3>\n        ${sug.length ? `<div class=\"grid2\" style=\"margin-bottom:10px\">${sug.map((h, i) => `<button class=\"btn ${i === 1 ? 'prim' : ''}\" data-subir=\"${h}\">${h.toFixed(2)} m</button>`).join('')}</div>` : ''}\n        <div class=\"fila\"><input class=\"ent crece\" id=\"t-altura\" inputmode=\"decimal\" placeholder=\"${ult !== null ? 'Otra altura' : 'ej. 0.70'}\" style=\"text-align:center;font-weight:700\"><button class=\"btn prim\" id=\"t-poner\">Poner</button></div>\n      </div>${btnDeshacer}`;\n    }\n    if (tr.terminado)\n      return `<div class=\"tarjeta\" style=\"text-align:center\"><div style=\"font-size:40px\">🏁</div><h3>Prueba terminada</h3><p class=\"suave\">Todos han hecho sus intentos.</p>\n        <button class=\"btn prim blq\" data-modo-ir=\"lista\">Ver clasificación</button></div>${btnDeshacer}`;\n    const a = tr.atleta;\n    const cs = celdasDe(v, a.ref, p);\n    const r = N.resumen(cs, p.medida);\n    const sig = tr.cola.filter((x) => x !== a);\n    let titulo, cuerpo;\n    if (p.medida === 'altura') {\n      const cm = Math.round(tr.altura * 100);\n      const d = (v.celdas.get(claveCelda(a.ref, p.cp_id, cm)) || {}).detalle || '';\n      titulo = `Listón a <b>${tr.altura.toFixed(2)} m</b> · ${ORD[tr.intento]} intento`;\n      const slots = [0, 1, 2].map((k) => `<span class=\"slot-t ${d[k] === 'O' ? 'o' : d[k] === 'X' ? 'x' : ''}\">${d[k] || '·'}</span>`).join('');\n      cuerpo = `<div style=\"display:flex;gap:6px;justify-content:center;margin:10px 0\">${slots}</div>\n        <div class=\"grid3\"><button class=\"btn ok t-gr\" data-t=\"O\">O<small>Supera</small></button><button class=\"btn peligro t-gr\" data-t=\"X\">X<small>Nulo</small></button><button class=\"btn t-gr\" data-t=\"-\">–<small>Pasa</small></button></div>`;\n    } else {\n      titulo = tr.fase === 'mejora' ? `<b>Mejora</b> · ${ORD[tr.intento]} intento de ${p.intentos}` : `${ORD[tr.intento]} intento de ${Math.min(3, p.intentos)}${p.intentos > 3 ? ' (+ mejora)' : ''}`;\n      const casillas = Array.from({ length: p.intentos }, (_, k) => {\n        const c = cs.find((x) => x.intento === k + 1);\n        const t = !c ? '·' : c.estado === 'valida' ? N.fmtMarca(c.valor, p.medida, false) : c.estado === 'nulo' ? 'X' : c.estado === 'no_presentado' ? 'NP' : 'DQ';\n        return `<span class=\"slot-t ${k + 1 === tr.intento ? 'actual' : ''} ${c && c.estado === 'nulo' ? 'x' : ''}\" style=\"min-width:52px\">${esc(t)}</span>`;\n      }).join('');\n      cuerpo = `<div style=\"display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:10px 0\">${casillas}</div>\n        <input id=\"t-marca\" inputmode=\"decimal\" placeholder=\"ej. 5.20\" autocomplete=\"off\" class=\"ent\" style=\"min-height:62px;font-size:28px;font-weight:800;text-align:center;margin-bottom:6px\">\n        <div class=\"err-campo\" id=\"t-err\" style=\"margin:0 0 8px;text-align:center\"></div>\n        <div class=\"grid2\"><button class=\"btn ok t-gr\" data-t=\"guardar\">✓<small>Guardar marca</small></button><button class=\"btn peligro t-gr\" data-t=\"nulo\">X<small>Nulo</small></button></div>`;\n    }\n    return `<div class=\"tarjeta turno\">\n        <div class=\"fila\"><div class=\"crece peq\">${titulo}</div><span class=\"etq gris\">${tr.hechos} de ${tr.total}</span></div>\n        <div class=\"turno-nombre\">${esc(nombreCompleto(a))}</div>\n        <div class=\"peq suave\" style=\"text-align:center\">${a.dorsal ? 'Dorsal ' + esc(a.dorsal) + ' · ' : ''}${r.tipo === 'marca' ? 'Mejor: <b>' + esc(N.fmtMarca(r.valor, p.medida)) + '</b>' : 'Sin marca todavía'}${p.medida === 'altura' && r.info && r.info.alts.length ? '<br>' + esc(N.textoAltura(cs)) : ''}</div>\n        ${cuerpo}\n        <div class=\"grid2\" style=\"margin-top:8px\"><button class=\"btn mini\" data-t=\"luego\">⏭ Luego (no está)</button><button class=\"btn mini\" data-t=\"np\">No presentado</button></div>\n      </div>\n      ${sig.length ? `<div class=\"peq suave\" style=\"margin:2px 4px 6px\">A continuación:</div><div class=\"chips\">${sig.slice(0, 8).map((x, i) => `<span class=\"chip\" style=\"cursor:default${i === 0 ? ';border-color:var(--azul);font-weight:800' : ''}\">${esc(x.nombre)}</span>`).join('')}${sig.length > 8 ? `<span class=\"chip\">+${sig.length - 8}</span>` : ''}</div>` : '<div class=\"peq suave\" style=\"margin:2px 4px\">Es el último de este intento.</div>'}\n      ${btnDeshacer}`;\n  }\n\n  function enlazarTurno(v, p) {\n    const tr = calcularTurno(v, p);\n    const comp = s.competicion.id;\n    const guardar = (a, intento, deseado, texto) => {\n      const previa = v.celdas.get(claveCelda(a.ref, p.cp_id, intento));\n      const previo = previa && !previa.borrada ? { estado: previa.estado, valor: previa.valor, detalle: previa.detalle || null } : null;\n      encolarMarca(comp, catId, a.ref, p.cp_id, intento, deseado);\n      ultimaAccion.set(p.cp_id, { ref: a.ref, intento, previo, texto: `${a.nombre} ${texto}` });\n      if (navigator.vibrate) try { navigator.vibrate(20); } catch {}\n      pintar();\n      const v2 = vistaCatLocal(catId);\n      const t2 = calcularTurno(v2, v2.pruebas.find((x) => x.cp_id === p.cp_id));\n      aviso(`✓ ${a.nombre}: ${texto}${t2.atleta ? ' · Ahora: ' + t2.atleta.nombre : ''}`);\n    };\n    const des = $('#t-deshacer');\n    if (des)\n      des.addEventListener('click', () => {\n        const u = ultimaAccion.get(p.cp_id);\n        if (!u) return;\n        encolarMarca(comp, catId, u.ref, p.cp_id, u.intento, u.previo);\n        ultimaAccion.delete(p.cp_id);\n        aviso('Deshecho');\n        pintar();\n      });\n    const ponerAltura = (h) => {\n      if (!(h > 0 && h < 10)) return aviso('Altura no válida');\n      h = Math.round(h * 100) / 100;\n      if (!p.alturas.some((x) => Math.abs(x - h) < 0.001)) encolarAlturas(comp, catId, p.cp_id, [h]);\n      LS.set('juez_alt_' + p.cp_id, h);\n      pintar();\n    };\n    $$('[data-subir]').forEach((b) => b.addEventListener('click', () => ponerAltura(Number(b.dataset.subir))));\n    const tp = $('#t-poner');\n    if (tp)\n      tp.addEventListener('click', () => {\n        const r = N.leerMarca($('#t-altura').value, 'altura');\n        if (r.error || r.vacio) return aviso('Escribe la altura en metros, ej. 0.85');\n        ponerAltura(r.valor);\n      });\n    $$('[data-modo-ir]').forEach((b) => b.addEventListener('click', () => { LS.set('juez_modo_' + p.cp_id, 'lista'); modoClasif = true; pintar(); }));\n    if (!tr.atleta) return;\n    const a = tr.atleta;\n    const inp = $('#t-marca');\n    if (inp) {\n      setTimeout(() => inp.focus(), 50);\n      inp.addEventListener('keydown', (e) => e.key === 'Enter' && (e.preventDefault(), $('[data-t=\"guardar\"]').click()));\n    }\n    $$('[data-t]').forEach((b) =>\n      b.addEventListener('click', async () => {\n        const t = b.dataset.t;\n        if (t === 'luego') {\n          aplazadosPorPrueba.get(p.cp_id).refs.add(a.ref);\n          aviso(`${a.nombre} saltará al final de este intento`);\n          return pintar();\n        }\n        if (t === 'np') {\n          if (!(await confirmar('¿No presentado?', `${esc(a.nombre)} no hará esta prueba y saldrá de los turnos.`, { si: 'Sí, no presentado' }))) return pintar();\n          return guardar(a, p.medida === 'altura' ? 0 : 1, { estado: 'no_presentado', valor: null, detalle: null }, 'no presentado');\n        }\n        if (p.medida === 'altura') {\n          const cm = Math.round(tr.altura * 100);\n          const d = (v.celdas.get(claveCelda(a.ref, p.cp_id, cm)) || {}).detalle || '';\n          const nd = d + t;\n          if (!N.RE_ALTURA.test(nd)) return aviso('Combinación no válida');\n          const estado = nd.includes('O') ? 'valida' : nd.endsWith('-') ? 'pasa' : nd === 'XXX' ? 'nulo' : 'en_curso';\n          return guardar(a, cm, { estado, valor: tr.altura, detalle: nd }, `${tr.altura.toFixed(2)} ${t === 'O' ? 'superado' : t === 'X' ? 'nulo' : 'pasa'}`);\n        }\n        if (t === 'nulo') return guardar(a, tr.intento, { estado: 'nulo', valor: null }, `${ORD[tr.intento]} intento nulo`);\n        const r = N.leerMarca(inp.value, p.medida);\n        if (r.vacio) return ($('#t-err').textContent = 'Escribe la marca o pulsa Nulo');\n        if (r.error) return ($('#t-err').textContent = r.error);\n        guardar(a, tr.intento, { estado: 'valida', valor: r.valor }, N.fmtMarca(r.valor, p.medida));\n      })\n    );\n  }\n\n  // ---------------- ALTURA CON LISTÓN ----------------\n  function alturaActual(p) {\n    const guardada = LS.get('juez_alt_' + p.cp_id, null);\n    if (guardada !== null && p.alturas.some((h) => Math.abs(h - guardada) < 0.001)) return guardada;\n    return p.alturas.length ? p.alturas[p.alturas.length - 1] : null;\n  }\n\n  function htmlAlturaJuez(v, p) {\n    const h = alturaActual(p);\n    let html = `<div class=\"fila\" style=\"margin-bottom:8px\"><div class=\"crece peq suave\">📶 Altura con listón · 3 intentos por altura</div>\n      <button class=\"btn mini\" id=\"modo\">${modoClasif ? '📋 Orden de lista' : '🏆 Ver clasificación'}</button></div>\n      <div class=\"chips\" style=\"margin-bottom:4px\">${p.alturas\n        .map((x) => `<button class=\"chip ${h !== null && Math.abs(x - h) < 0.001 ? 'on' : ''}\" data-altura=\"${x}\">${x.toFixed(2)}</button>`)\n        .join('')}<button class=\"chip\" id=\"mas-altura\" style=\"border-style:dashed\">＋ Altura</button></div>`;\n    if (h === null) return html + '<div class=\"aviso info\">Pon la primera altura del listón con «＋ Altura».</div>';\n    const cm = Math.round(h * 100);\n    html += `<div class=\"aviso info peq\" style=\"margin-bottom:10px\">Listón a <b>${h.toFixed(2)} m</b>. Toca <b>O</b> si lo supera, <b>X</b> si falla, <b>–</b> si pasa a la siguiente altura. ↶ deshace.</div>`;\n    let filas = v.inscritos.slice();\n    const puestos = new Map();\n    const puntos = new Map();\n    if (modoClasif) {\n      const cl = N.clasificarPrueba(v.inscritos, (a) => celdasDe(v, a.ref, p), 'altura', N.cfgPuntos(v.categoria));\n      filas = cl.map((f) => f.atleta);\n      cl.forEach((f) => (puestos.set(f.atleta, f.puesto), puntos.set(f.atleta, f.puntos)));\n    }\n    if (!filas.length) return html + '<div class=\"vacio\">Primero añade a los niños.</div>';\n    html += filas\n      .map((a) => {\n        const cs = celdasDe(v, a.ref, p);\n        const info = N.infoAltura(cs);\n        const np = cs.some((c) => c.estado === 'no_presentado');\n        const celda = v.celdas.get(claveCelda(a.ref, p.cp_id, cm));\n        const d = celda && !celda.borrada ? celda.detalle || '' : '';\n        const termino = /[O-]$/.test(d) || d === 'XXX';\n        const bloqueado = np || info.eliminado || termino;\n        const slots = [0, 1, 2]\n          .map((k) => {\n            const ch = d[k] || '';\n            const col = ch === 'O' ? 'var(--verde)' : ch === 'X' ? 'var(--rojo)' : ch === '-' ? 'var(--suave)' : '#c9d2dd';\n            return `<span style=\"display:inline-flex;width:30px;height:30px;border-radius:8px;border:2px solid ${ch ? col : '#e1e6ec'};color:${col};font-weight:800;align-items:center;justify-content:center\">${ch === '-' ? '–' : ch || '·'}</span>`;\n          })\n          .join('');\n        const estadoTxt = np\n          ? '<span class=\"etq rojo\">No presentado</span>'\n          : info.eliminado\n            ? `<span class=\"etq rojo\">Eliminado${info.mejor !== null ? ' · mejor ' + info.mejor.toFixed(2) : ''}</span>`\n            : info.mejor !== null\n              ? `<span class=\"etq verde\">Mejor ${info.mejor.toFixed(2)}</span>`\n              : '';\n        const pend = cs.some((c) => c.pendiente) || a.pendiente;\n        const malo = cs.some((c) => c.conflicto || c.error);\n        const btn = (c, t, cl) => `<button class=\"btn ${cl}\" data-alt=\"${esc(a.ref)}\" data-c=\"${c}\" style=\"min-height:44px;min-width:44px;padding:0 10px;font-size:18px\" ${bloqueado && c !== 'U' ? 'disabled' : ''}>${t}</button>`;\n        return `<div class=\"juez-item\" style=\"display:block;cursor:default\">\n          <div class=\"fila\"><span class=\"num\">${modoClasif ? (puestos.get(a) ? puestos.get(a) + 'º' : '–') : v.inscritos.indexOf(a) + 1}</span>\n            <span class=\"crece\"><span class=\"nom\">${esc(nombreCompleto(a))}</span> ${estadoTxt}${modoClasif && puntos.get(a) != null ? ` <span class=\"etq\">${puntos.get(a)} pts</span>` : ''}\n            ${info.alts.length ? `<br><span class=\"peq suave\">${esc(N.textoAltura(cs))}</span>` : ''}</span>\n            <span class=\"icono-sync\">${malo ? '❗' : pend ? '⏳' : cs.length ? '<span style=\"color:var(--verde)\">✓</span>' : ''}</span></div>\n          <div class=\"fila\" style=\"margin-top:8px;gap:6px\"><span style=\"display:flex;gap:4px\" class=\"crece\">${slots}</span>\n            ${btn('O', 'O', 'ok')}${btn('X', 'X', 'peligro')}${btn('-', '–', '')}${btn('U', '↶', 'mini')}</div>\n          ${!cs.length ? `<div style=\"margin-top:6px\"><button class=\"btn mini\" data-np=\"${esc(a.ref)}\">No presentado</button></div>` : np ? `<div style=\"margin-top:6px\"><button class=\"btn mini\" data-np=\"${esc(a.ref)}\">Quitar «no presentado»</button></div>` : ''}\n        </div>`;\n      })\n      .join('');\n    return html;\n  }\n\n  function enlazarAlturaJuez(v, p) {\n    $$('[data-altura]').forEach((b) =>\n      b.addEventListener('click', () => {\n        LS.set('juez_alt_' + p.cp_id, Number(b.dataset.altura));\n        pintar();\n      })\n    );\n    $('#mas-altura').addEventListener('click', () => hojaNuevaAltura(v, p));\n    $$('[data-np]').forEach((b) =>\n      b.addEventListener('click', () => {\n        const ref = b.dataset.np;\n        const ya = celdasDe(v, ref, p).some((c) => c.estado === 'no_presentado');\n        encolarMarca(s.competicion.id, catId, ref, p.cp_id, 0, ya ? null : { estado: 'no_presentado', valor: null, detalle: null });\n        pintar();\n      })\n    );\n    $$('[data-alt]').forEach((b) =>\n      b.addEventListener('click', () => {\n        const v2 = vistaCatLocal(catId);\n        const p2 = v2.pruebas.find((x) => x.cp_id === p.cp_id);\n        const h = alturaActual(p2);\n        if (h === null) return;\n        const cm = Math.round(h * 100);\n        const ref = b.dataset.alt;\n        const celda = v2.celdas.get(claveCelda(ref, p.cp_id, cm));\n        const d = celda && !celda.borrada ? celda.detalle || '' : '';\n        const c = b.dataset.c;\n        let nd;\n        if (c === 'U') {\n          if (!d) return aviso('No hay nada que deshacer en esta altura');\n          nd = d.slice(0, -1);\n        } else {\n          if (/[O-]$/.test(d) || d === 'XXX') return aviso('Ya ha terminado en esta altura. Usa ↶ para corregir.');\n          const info = N.infoAltura(celdasDe(v2, ref, p2));\n          if (info.eliminado) return aviso('Este niño ya está eliminado (3 nulos seguidos).');\n          nd = d + c;\n          if (!N.RE_ALTURA.test(nd)) return aviso('Combinación no válida');\n          const superior = celdasDe(v2, ref, p2).some((x) => x.intento > cm && x.detalle);\n          if (superior) return aviso('Ya tiene saltos en una altura mayor. Revisa la altura elegida.');\n        }\n        const estado = !nd ? null : nd.includes('O') ? 'valida' : nd.endsWith('-') ? 'pasa' : nd === 'XXX' ? 'nulo' : 'en_curso';\n        encolarMarca(s.competicion.id, catId, ref, p.cp_id, cm, nd ? { estado, valor: h, detalle: nd } : null);\n        if (navigator.vibrate) try { navigator.vibrate(15); } catch {}\n        pintar();\n      })\n    );\n  }\n\n  function hojaNuevaAltura(v, p) {\n    const ultima = p.alturas.length ? p.alturas[p.alturas.length - 1] : null;\n    const suger = (x) => (ultima !== null ? (Math.round((ultima + x) * 100) / 100).toFixed(2) : null);\n    const h = abrirHoja(`<h3>Nueva altura del listón</h3>\n      <form id=\"fa\"><label class=\"campo\"><span>Altura en metros</span><input class=\"ent\" name=\"h\" inputmode=\"decimal\" placeholder=\"${ultima !== null ? suger(0.05) : 'ej. 0.70'}\" value=\"${ultima !== null ? suger(0.05) : ''}\" style=\"font-size:24px;font-weight:700;text-align:center\"></label>\n      ${ultima !== null ? `<div class=\"grid2\" style=\"margin-bottom:12px\">${[0.03, 0.05, 0.1].map((x) => `<button type=\"button\" class=\"btn mini\" data-sug=\"${suger(x)}\">${suger(x)} (+${Math.round(x * 100)} cm)</button>`).join('')}</div>` : ''}\n      <div id=\"err\"></div><button class=\"btn prim blq\">Poner el listón a esta altura</button></form>`, pintar);\n    const f = $('#fa', h);\n    $$('[data-sug]', h).forEach((b) => b.addEventListener('click', () => (f.h.value = b.dataset.sug)));\n    setTimeout(() => f.h.select(), 260);\n    f.addEventListener('submit', (e) => {\n      e.preventDefault();\n      const r = N.leerMarca(f.h.value, 'altura');\n      if (r.error || r.vacio || !(r.valor < 10)) return ($('#err', h).innerHTML = '<div class=\"aviso mal\">Escribe la altura en metros, por ejemplo 0.85</div>');\n      const alt = Math.round(r.valor * 100) / 100;\n      if (!p.alturas.some((x) => Math.abs(x - alt) < 0.001)) encolarAlturas(s.competicion.id, catId, p.cp_id, [alt]);\n      LS.set('juez_alt_' + p.cp_id, alt);\n      cerrarHoja();\n    });\n  }\n\n  function iconoSync(x, hayAlgo = true) {\n    if (x.conflicto || x.error) return '<span class=\"icono-sync\" title=\"Revisar\">❗</span>';\n    if (x.pendiente) return '<span class=\"icono-sync\" title=\"Pendiente de enviar\">⏳</span>';\n    if (!hayAlgo) return '<span class=\"icono-sync\"></span>';\n    return '<span class=\"icono-sync\" style=\"color:var(--verde)\" title=\"Guardado\">✓</span>';\n  }\n\n  // ---- Añadir niño ----\n  function hojaAnadirNino(v) {\n    const cat = v.categoria;\n    const sexoFijo = cat.sexo !== 'mixto' ? (cat.sexo === 'masculino' ? 'masculino' : 'femenino') : null;\n    const h = abrirHoja(`\n      <h3>Añadir niño a ${esc(cat.nombre)}</h3>\n      <p class=\"peq suave\" style=\"margin-top:0\">${esc(anios(cat))} · ${SEXO[cat.sexo]}</p>\n      <form id=\"fn\" autocomplete=\"off\">\n        <label class=\"campo\"><span>Nombre</span><input class=\"ent\" name=\"nombre\" required maxlength=\"60\" autocapitalize=\"words\"></label>\n        <div id=\"sugerencias\"></div>\n        <label class=\"campo\"><span>Apellidos</span><input class=\"ent\" name=\"apellidos\" maxlength=\"80\" autocapitalize=\"words\"></label>\n        <div class=\"grid2\">\n          <label class=\"campo\"><span>Año de nacimiento</span><input class=\"ent\" name=\"anio\" inputmode=\"numeric\" pattern=\"[0-9]*\" maxlength=\"4\" placeholder=\"${cat.anio_desde || ''}\" value=\"${cat.anio_desde && cat.anio_desde === cat.anio_hasta ? cat.anio_desde : ''}\"></label>\n          <label class=\"campo\"><span>Dorsal (opcional)</span><input class=\"ent\" name=\"dorsal\" maxlength=\"10\" inputmode=\"numeric\"></label>\n        </div>\n        ${\n          sexoFijo\n            ? ''\n            : `<div class=\"campo\"><span style=\"display:block;font-size:14px;font-weight:600;margin-bottom:5px;color:#334155\">Sexo</span>\n          <div class=\"grid2\"><button type=\"button\" class=\"btn\" data-sexo=\"masculino\">Chico</button><button type=\"button\" class=\"btn\" data-sexo=\"femenino\">Chica</button></div></div>`\n        }\n        <div id=\"err\"></div>\n        <button class=\"btn prim blq\" style=\"margin-top:6px\">Añadir</button>\n        <button type=\"button\" class=\"btn blq\" style=\"margin-top:8px\" id=\"cancelar\">Cancelar</button>\n      </form>`, pintar);\n    let sexo = sexoFijo;\n    let elegido = null; // atleta existente\n    $$('[data-sexo]', h).forEach((b) =>\n      b.addEventListener('click', () => {\n        sexo = b.dataset.sexo;\n        $$('[data-sexo]', h).forEach((x) => x.classList.toggle('prim', x === b));\n      })\n    );\n    $('#cancelar', h).addEventListener('click', cerrarHoja);\n    const f = $('#fn', h);\n    setTimeout(() => f.nombre.focus(), 250);\n    let buscaT;\n    const buscar = () => {\n      clearTimeout(buscaT);\n      elegido = null;\n      const q = (f.nombre.value + ' ' + f.apellidos.value).trim();\n      if (q.length < 3 || !navigator.onLine) return ($('#sugerencias', h).innerHTML = '');\n      buscaT = setTimeout(async () => {\n        try {\n          const r = await api(`juez/buscar?categoria_id=${catId}&q=${encodeURIComponent(q)}`, { token: s.token });\n          const sug = $('#sugerencias', h);\n          if (!sug) return;\n          sug.innerHTML = r.length\n            ? `<div class=\"peq suave\" style=\"margin:-4px 0 6px\">¿Es alguno de estos? (ya vinieron antes)</div>` +\n              r\n                .map(\n                  (a) => `<button type=\"button\" class=\"lista-item\" data-atleta='${esc(JSON.stringify(a))}' ${a.ya_inscrito ? 'disabled style=\"opacity:.55\"' : ''}>\n                <span class=\"crece\"><span class=\"nom\">${esc(nombreCompleto(a))}</span><br><span class=\"peq suave\">${a.anio_nacimiento || 's/a'}${a.ya_inscrito ? ' · ya está en esta categoría' : ''}</span></span><span class=\"etq\">Elegir</span></button>`\n                )\n                .join('')\n            : '';\n          $$('[data-atleta]', sug).forEach((b) =>\n            b.addEventListener('click', () => {\n              const a = JSON.parse(b.dataset.atleta);\n              elegido = a;\n              f.nombre.value = a.nombre;\n              f.apellidos.value = a.apellidos || '';\n              f.anio.value = a.anio_nacimiento || '';\n              if (!sexoFijo && a.sexo) {\n                sexo = a.sexo;\n                $$('[data-sexo]', h).forEach((x) => x.classList.toggle('prim', x.dataset.sexo === a.sexo));\n              }\n              sug.innerHTML = `<div class=\"aviso ok peq\">✓ Niño existente seleccionado: se guardará en su historial.</div>`;\n            })\n          );\n        } catch {}\n      }, 350);\n    };\n    f.nombre.addEventListener('input', buscar);\n    f.apellidos.addEventListener('input', buscar);\n    f.addEventListener('submit', async (e) => {\n      e.preventDefault();\n      const nombre = f.nombre.value.trim().replace(/\\s+/g, ' ');\n      const apellidos = f.apellidos.value.trim().replace(/\\s+/g, ' ');\n      const anio = f.anio.value.trim() ? Number(f.anio.value.trim()) : null;\n      const err = (m) => ($('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(m)}</div>`);\n      if (!nombre) return err('Escribe el nombre');\n      if (anio !== null && (!Number.isInteger(anio) || anio < 1920 || anio > new Date().getFullYear())) return err('Año de nacimiento no válido');\n      // ¿ya está en la lista (aunque sea pendiente)?\n      const dup = v.inscritos.find((a) => normaliza(nombreCompleto(a)) === normaliza(nombre + ' ' + apellidos) && (a.anio_nacimiento || null) === anio);\n      if (dup) return err('Este niño ya está apuntado en esta categoría.');\n      if (anio && ((cat.anio_desde && anio < cat.anio_desde) || (cat.anio_hasta && anio > cat.anio_hasta))) {\n        const ok = await confirmar('Año fuera de la categoría', `${esc(nombre)} es de ${anio}, y ${esc(cat.nombre)} es para ${esc(anios(cat))}. ¿Inscribirlo igualmente aquí?`, { si: 'Sí, inscribir' });\n        if (!ok) return hojaAnadirNino(v);\n      }\n      const op = encolarInscripcion(s.competicion.id, catId, {\n        nombre,\n        apellidos: apellidos || null,\n        anio_nacimiento: anio,\n        sexo: sexo || null,\n        dorsal: f.dorsal.value.trim() || null,\n        atleta_id: elegido ? elegido.atleta_id : null,\n      });\n      if (!op) return err('No se pudo guardar en el móvil');\n      cerrarHoja();\n      pintar();\n      aviso(`✓ ${nombre} añadido`);\n    });\n  }\n\n  // ---- Ficha del niño (editar dorsal/datos o quitar) ----\n  function hojaNino(v, ref) {\n    const a = v.inscritos.find((x) => x.ref === ref);\n    if (!a) return;\n    if (a.pendiente) {\n      return abrirHoja(`<h3>${esc(nombreCompleto(a))}</h3><div class=\"aviso alerta\">⏳ Todavía no se ha enviado al servidor. Podrás editarlo cuando se guarde.</div><button class=\"btn blq\" onclick=\"cerrarHoja()\">Cerrar</button>`);\n    }\n    const sexoFijo = v.categoria.sexo !== 'mixto';\n    const h = abrirHoja(`\n      <h3>${esc(nombreCompleto(a))}</h3>\n      <form id=\"fe\">\n        <div class=\"grid2\"><label class=\"campo\"><span>Nombre</span><input class=\"ent\" name=\"nombre\" value=\"${esc(a.nombre)}\" required></label>\n        <label class=\"campo\"><span>Apellidos</span><input class=\"ent\" name=\"apellidos\" value=\"${esc(a.apellidos || '')}\"></label></div>\n        <div class=\"grid2\"><label class=\"campo\"><span>Año</span><input class=\"ent\" name=\"anio\" inputmode=\"numeric\" value=\"${a.anio_nacimiento || ''}\"></label>\n        <label class=\"campo\"><span>Dorsal</span><input class=\"ent\" name=\"dorsal\" value=\"${esc(a.dorsal || '')}\"></label></div>\n        ${sexoFijo ? '' : `<label class=\"campo\"><span>Sexo</span><select class=\"ent\" name=\"sexo\"><option value=\"\">—</option><option value=\"masculino\" ${a.sexo === 'masculino' ? 'selected' : ''}>Chico</option><option value=\"femenino\" ${a.sexo === 'femenino' ? 'selected' : ''}>Chica</option></select></label>`}\n        <div id=\"err\"></div>\n        <button class=\"btn prim blq\">Guardar cambios</button>\n      </form>\n      <button class=\"btn peligro blq\" id=\"quitar\" style=\"margin-top:10px\">Quitar de esta categoría</button>\n      <button class=\"btn blq\" style=\"margin-top:8px\" onclick=\"cerrarHoja()\">Cerrar</button>`, pintar);\n    const err = (m) => ($('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(m)}</div>`);\n    $('#fe', h).addEventListener('submit', async (e) => {\n      e.preventDefault();\n      const f = e.target;\n      if (!navigator.onLine) return err('Para editar datos del niño hace falta conexión.');\n      try {\n        await api('juez/inscripcion/' + a.inscripcion_id, {\n          method: 'PUT',\n          token: s.token,\n          body: { nombre: f.nombre.value, apellidos: f.apellidos.value, anio_nacimiento: f.anio.value || null, dorsal: f.dorsal.value, sexo: sexoFijo ? a.sexo || v.categoria.sexo : f.sexo.value || null },\n        });\n        cerrarHoja();\n        aviso('✓ Datos actualizados');\n        cargar(true);\n      } catch (x) {\n        err(x.red ? 'Sin conexión' : x.message);\n      }\n    });\n    $('#quitar', h).addEventListener('click', async () => {\n      const tiene = v.pruebas.some((p) => celdasDe(v, a.ref, p).length);\n      if (tiene) return err('Tiene marcas apuntadas. Si se apuntó por error en esta categoría, borra antes sus marcas.');\n      if (!navigator.onLine) return err('Para quitar a un niño hace falta conexión.');\n      if (!(await confirmar('¿Quitar a ' + nombreCompleto(a) + '?', 'Se quitará de esta categoría (no tiene marcas).', { si: 'Quitar', peligro: true }))) return;\n      try {\n        await api('juez/inscripcion/' + a.inscripcion_id, { method: 'DELETE', token: s.token });\n        const c = cacheCat(catId);\n        c.inscritos = c.inscritos.filter((x) => x.inscripcion_id !== a.inscripcion_id);\n        guardarCacheCat(catId, c);\n        aviso('Quitado');\n        pintar();\n      } catch (x) {\n        aviso(x.red ? 'Sin conexión' : x.message, 4000);\n      }\n    });\n  }\n\n  // ---- Apuntar marca ----\n  function hojaMarca(catId, p, ref, ordenClasif) {\n    const v = vistaCatLocal(catId);\n    const a = v.inscritos.find((x) => x.ref === ref);\n    if (!a) return;\n    const actuales = {};\n    for (let i = 1; i <= p.intentos; i++) {\n      const c = v.celdas.get(claveCelda(ref, p.cp_id, i));\n      actuales[i] = c && !c.borrada ? { estado: c.estado, valor: c.valor } : null;\n    }\n    const estadoGlobal = actuales[1] && (actuales[1].estado === 'no_presentado' || actuales[1].estado === 'descalificado') ? actuales[1].estado : null;\n    const ej = p.medida === 'tiempo' ? 'ej. 12.45 o 1:05.30' : 'ej. 3.45';\n    const lista = v.inscritos;\n    const idx = lista.indexOf(a);\n    const siguiente = !ordenClasif && idx < lista.length - 1 ? lista[idx + 1] : null;\n    let html = `<h3>${esc(nombreCompleto(a))}</h3>\n      <p class=\"peq suave\" style=\"margin:0 0 12px\">${esc(p.nombre)} · ${p.medida === 'tiempo' ? 'tiempo (seg. o min:seg)' : 'metros'}${a.dorsal ? ' · #' + esc(a.dorsal) : ''}</p>\n      <form id=\"fm\" autocomplete=\"off\">`;\n    let infoMejora = '';\n    if (p.intentos === 6) {\n      const cl = N.clasificarPrueba(v.inscritos, (x) => celdasDe(v, x.ref, p).filter((c) => c.intento <= 3), p.medida);\n      const f = cl.find((x) => x.atleta === a);\n      infoMejora = f && f.puesto && f.puesto <= 8 ? `<span class=\"etq verde\">Entra en la mejora (${f.puesto}º tras 3 intentos)</span>` : `<span class=\"etq gris\">Ahora mismo no está entre los 8 mejores</span>`;\n    }\n    for (let i = 1; i <= p.intentos; i++) {\n      if (i === 4) html += `<div class=\"fila\" style=\"margin:14px 0 8px\"><b class=\"crece\">Mejora</b>${infoMejora}</div>`;\n      const c = actuales[i];\n      const esNulo = c && c.estado === 'nulo';\n      const val = c && c.estado === 'valida' ? N.fmtMarca(c.valor, p.medida, false) : '';\n      html += `<div class=\"intento\">${p.intentos > 1 ? `<span class=\"n\">${i}º</span>` : ''}\n        <input name=\"i${i}\" inputmode=\"decimal\" placeholder=\"${esNulo ? 'NULO' : esc(ej)}\" value=\"${esc(val)}\" class=\"${esNulo ? 'nulo' : ''}\" ${esNulo || estadoGlobal ? 'disabled' : ''} enterkeyhint=\"${i < p.intentos ? 'next' : 'done'}\">\n        ${p.medida === 'metros' ? `<button type=\"button\" class=\"tog ${esNulo ? 'on' : ''}\" data-nulo=\"${i}\">${esNulo ? 'Nulo' : 'X'}</button>` : ''}</div>\n        <div class=\"err-campo\" id=\"e${i}\"></div>`;\n    }\n    html += `<div class=\"grid2\" style=\"margin:4px 0 14px\">\n        <button type=\"button\" class=\"btn mini ${estadoGlobal === 'no_presentado' ? 'prim' : ''}\" data-global=\"no_presentado\">No presentado</button>\n        ${p.medida === 'tiempo' ? `<button type=\"button\" class=\"btn mini ${estadoGlobal === 'descalificado' ? 'prim' : ''}\" data-global=\"descalificado\">Descalificado</button>` : '<span></span>'}\n      </div>\n      <div class=\"${siguiente ? 'grid2' : ''}\">\n        <button class=\"btn ok blq\" data-accion=\"guardar\">Guardar</button>\n        ${siguiente ? `<button class=\"btn prim blq\" data-accion=\"sig\">Guardar y siguiente ›</button>` : ''}\n      </div>\n      ${Object.values(actuales).some(Boolean) ? '<button type=\"button\" class=\"btn blq peligro\" id=\"vaciar\" style=\"margin-top:10px\">Borrar todas sus marcas en esta prueba</button>' : ''}\n      </form>`;\n    const h = abrirHoja(html, pintar);\n    const f = $('#fm', h);\n    const nulos = {};\n    for (let i = 1; i <= p.intentos; i++) nulos[i] = actuales[i] && actuales[i].estado === 'nulo';\n    let global = estadoGlobal;\n    setTimeout(() => {\n      const primero = $$('input', f).find((x) => !x.disabled && !x.value);\n      if (primero && !global) primero.focus();\n    }, 260);\n    $$('[data-nulo]', f).forEach((b) =>\n      b.addEventListener('click', () => {\n        const i = +b.dataset.nulo;\n        nulos[i] = !nulos[i];\n        const inp = f['i' + i];\n        b.classList.toggle('on', nulos[i]);\n        b.textContent = nulos[i] ? 'Nulo' : 'X';\n        inp.disabled = nulos[i] || !!global;\n        inp.classList.toggle('nulo', nulos[i]);\n        inp.placeholder = nulos[i] ? 'NULO' : ej;\n        if (nulos[i]) inp.value = '';\n        else inp.focus();\n      })\n    );\n    $$('[data-global]', f).forEach((b) =>\n      b.addEventListener('click', () => {\n        global = global === b.dataset.global ? null : b.dataset.global;\n        $$('[data-global]', f).forEach((x) => x.classList.toggle('prim', x.dataset.global === global));\n        for (let i = 1; i <= p.intentos; i++) {\n          const inp = f['i' + i];\n          inp.disabled = !!global || nulos[i];\n          if (global) inp.value = '';\n        }\n      })\n    );\n    $$('input', f).forEach((inp, k, todos) =>\n      inp.addEventListener('keydown', (e) => {\n        if (e.key === 'Enter' && k < todos.length - 1) {\n          e.preventDefault();\n          const sig = todos.slice(k + 1).find((x) => !x.disabled);\n          if (sig) sig.focus();\n        }\n      })\n    );\n    const vaciar = $('#vaciar', f);\n    if (vaciar)\n      vaciar.addEventListener('click', async () => {\n        if (!(await confirmar('¿Borrar sus marcas?', `Se borrarán todas las marcas de ${esc(nombreCompleto(a))} en ${esc(p.nombre)}. (Queda copia en el historial.)`, { si: 'Borrar', peligro: true }))) return hojaMarca(catId, p, ref, ordenClasif);\n        for (let i = 1; i <= p.intentos; i++) if (actuales[i]) encolarMarca(s.competicion.id, catId, ref, p.cp_id, i, null);\n        pintar();\n        aviso('Marcas borradas');\n      });\n    let accion = 'guardar';\n    $$('[data-accion]', f).forEach((b) => b.addEventListener('click', () => (accion = b.dataset.accion)));\n    f.addEventListener('submit', (e) => {\n      e.preventDefault();\n      const deseado = {};\n      let hayError = false;\n      for (let i = 1; i <= p.intentos; i++) {\n        $('#e' + i, f).textContent = '';\n        if (global) deseado[i] = i === 1 ? { estado: global, valor: null } : null;\n        else if (nulos[i]) deseado[i] = { estado: 'nulo', valor: null };\n        else {\n          const r = N.leerMarca(f['i' + i].value, p.medida);\n          if (r.error) {\n            $('#e' + i, f).textContent = r.error;\n            hayError = true;\n          } else deseado[i] = r.vacio ? null : { estado: 'valida', valor: r.valor };\n        }\n      }\n      if (hayError) return;\n      // Avisos de marcas raras (posible error al teclear)\n      const igual = (x, y) => (!x && !y) || (x && y && x.estado === y.estado && (x.valor === y.valor || Math.abs(Number(x.valor) - Number(y.valor)) < 0.0005));\n      let cambios = 0;\n      for (let i = 1; i <= p.intentos; i++) {\n        if (!igual(actuales[i], deseado[i])) {\n          encolarMarca(s.competicion.id, catId, ref, p.cp_id, i, deseado[i]);\n          cambios++;\n        }\n      }\n      if (cambios) aviso(navigator.onLine ? '✓ Guardado' : '✓ Guardado en el móvil (se enviará con cobertura)');\n      if (accion === 'sig' && siguiente) {\n        cerrarHoja();\n        setTimeout(() => hojaMarca(catId, p, siguiente.ref, ordenClasif), 230);\n      } else cerrarHoja();\n    });\n  }\n\n  refrescarVistaJuez = (forzar) => {\n    if (forzar === true) return cargar(true);\n    if (!hojaAbierta() && location.hash.startsWith('#/juez/cat/' + catId)) pintar();\n  };\n  pintar();\n  await cargar();\n  cadaRato(() => cargar(), 15000);\n}\n\n// =====================================================================\n//  ADMIN\n// =====================================================================\nconst tokenAdmin = () => LS.get('admin_token', null);\nasync function apiAdmin(ruta, opts = {}) {\n  try {\n    return await api('admin/' + ruta, { ...opts, token: tokenAdmin() });\n  } catch (e) {\n    if (e.status === 401) {\n      LS.del('admin_token');\n      location.hash = '#/admin';\n      router();\n    }\n    throw e;\n  }\n}\n\nfunction vistaAdminLogin() {\n  cabecera('Administración', '#/');\n  app.innerHTML = `<div class=\"tarjeta\"><h2>Entrar como admin</h2>\n    <form id=\"f\"><label class=\"campo\"><span>Contraseña</span><input class=\"ent\" type=\"password\" name=\"password\" required autocomplete=\"current-password\"></label>\n    <div id=\"err\"></div><button class=\"btn prim blq\">Entrar</button></form></div>`;\n  $('#f').addEventListener('submit', async (e) => {\n    e.preventDefault();\n    const b = $('button', e.target);\n    b.disabled = true;\n    try {\n      const r = await api('admin/login', { method: 'POST', body: { password: e.target.password.value } });\n      LS.set('admin_token', r.token);\n      router();\n    } catch (x) {\n      $('#err').innerHTML = `<div class=\"aviso mal\">${esc(x.red ? 'Sin conexión' : x.message)}</div>`;\n      b.disabled = false;\n    }\n  });\n}\n\nasync function vistaAdminInicio() {\n  if (!tokenAdmin()) return vistaAdminLogin();\n  cabecera('Administración', '#/');\n  app.innerHTML = '<div class=\"cargando\">Cargando…</div>';\n  let lista;\n  try {\n    lista = await apiAdmin('competiciones');\n  } catch (e) {\n    return (app.innerHTML = `<div class=\"aviso mal\">${esc(e.message)}</div>`);\n  }\n  app.innerHTML = `\n    <button class=\"btn prim blq\" id=\"nueva\" style=\"margin-bottom:10px\">＋ Nueva competición</button>\n    <a class=\"btn blq\" href=\"#/admin/pruebas\" style=\"margin-bottom:16px\">📚 Catálogo de pruebas</a>\n    <h3>Competiciones</h3>\n    ${\n      lista.length\n        ? lista\n            .map((c) => {\n              const [t, cl] = ESTADO_COMP[c.estado];\n              return `<a class=\"lista-item\" href=\"#/admin/c/${c.id}\"><div class=\"crece\"><div class=\"nom\">${esc(c.nombre)}</div>\n            <div class=\"peq suave\">${esc(fechaBonita(c.fecha))}${c.lugar ? ' · ' + esc(c.lugar) : ''} · ${c.n_categorias} cat. · ${c.n_inscritos} niños</div></div><span class=\"etq ${cl}\">${t}</span></a>`;\n            })\n            .join('')\n        : '<div class=\"vacio\">Aún no hay competiciones. Crea la primera.</div>'\n    }\n    <div class=\"separador\"></div>\n    <button class=\"btn blq\" id=\"salir\">Cerrar sesión de admin</button>`;\n  $('#nueva').addEventListener('click', hojaNuevaCompeticion);\n  $('#salir').addEventListener('click', () => {\n    LS.del('admin_token');\n    location.hash = '#/';\n  });\n}\n\nfunction formCompeticion(c = {}) {\n  return `<label class=\"campo\"><span>Nombre</span><input class=\"ent\" name=\"nombre\" required maxlength=\"100\" value=\"${esc(c.nombre || '')}\" placeholder=\"Ej.: Jornada escolar de noviembre\"></label>\n    <div class=\"grid2\"><label class=\"campo\"><span>Fecha</span><input class=\"ent\" type=\"date\" name=\"fecha\" required value=\"${esc(c.fecha || new Date().toISOString().slice(0, 10))}\"></label>\n    <label class=\"campo\"><span>Hora</span><input class=\"ent\" type=\"time\" name=\"hora\" value=\"${esc(c.hora || '')}\"></label></div>\n    <label class=\"campo\"><span>Lugar</span><input class=\"ent\" name=\"lugar\" maxlength=\"100\" value=\"${esc(c.lugar || '')}\" placeholder=\"Ej.: Pista de atletismo de Onil\"></label>`;\n}\n\nfunction hojaNuevaCompeticion() {\n  const h = abrirHoja(`<h3>Nueva competición</h3><form id=\"f\">${formCompeticion()}<div id=\"err\"></div><button class=\"btn prim blq\">Crear</button></form>`);\n  $('#f', h).addEventListener('submit', async (e) => {\n    e.preventDefault();\n    const f = e.target;\n    try {\n      const r = await apiAdmin('competiciones', { method: 'POST', body: { nombre: f.nombre.value, fecha: f.fecha.value, hora: f.hora.value || null, lugar: f.lugar.value } });\n      cerrarHoja();\n      location.hash = '#/admin/c/' + r.id;\n    } catch (x) {\n      $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n    }\n  });\n}\n\nasync function vistaAdminCompeticion(id) {\n  if (!tokenAdmin()) return vistaAdminLogin();\n  cabecera('Competición', '#/admin');\n  app.innerHTML = '<div class=\"cargando\">Cargando…</div>';\n  let d, catalogo;\n  try {\n    [d, catalogo] = await Promise.all([apiAdmin('competiciones/' + id), apiAdmin('pruebas')]);\n  } catch (e) {\n    return (app.innerHTML = `<div class=\"aviso mal\">${esc(e.message)}</div>`);\n  }\n  const c = d.competicion;\n  cabecera(c.nombre, '#/admin');\n  const enlace = location.origin + '/#/directo/' + id;\n  app.innerHTML = `\n    <div class=\"tarjeta\">\n      <div class=\"fila\"><div class=\"crece\"><h2 style=\"margin:0\">${esc(c.nombre)}</h2><div class=\"suave peq\">${esc(fechaBonita(c.fecha))}${c.hora ? ' · ' + esc(c.hora) : ''}${c.lugar ? ' · ' + esc(c.lugar) : ''}</div></div>\n      <button class=\"btn mini\" id=\"editar\">Editar</button></div>\n      <div class=\"separador\"></div>\n      <label class=\"campo\"><span>Estado</span>\n        <select class=\"ent\" id=\"estado\">${Object.entries(ESTADO_COMP).map(([k, [t]]) => `<option value=\"${k}\" ${k === c.estado ? 'selected' : ''}>${t}</option>`).join('')}</select></label>\n      <div class=\"peq suave\" style=\"margin-bottom:6px\">Código para los jueces</div>\n      <div class=\"fila envolver\"><span class=\"codigo\">${esc(c.codigo_juez)}</span><button class=\"btn mini\" id=\"nuevo-codigo\">Cambiar</button><button class=\"btn mini\" id=\"como-juez\">Abrir como juez</button></div>\n      <div class=\"separador\"></div>\n      <div class=\"peq suave\" style=\"margin-bottom:6px\">Enlace de resultados en directo (para las familias)</div>\n      <div class=\"fila\"><input class=\"ent crece\" value=\"${esc(enlace)}\" readonly style=\"font-size:14px\"><button class=\"btn mini\" id=\"copiar\">Copiar</button></div>\n      <div class=\"peq suave\" style=\"margin-top:10px\">${d.n_inscritos} niño(s) inscritos · ${d.n_marcas} marca(s) apuntadas</div>\n    </div>\n\n    <div class=\"fila\" style=\"margin:18px 0 8px\"><h3 class=\"crece\" style=\"margin:0\">Categorías</h3><button class=\"btn prim mini\" id=\"nueva-cat\">＋ Categoría</button></div>\n    ${d.categorias.length ? '' : '<div class=\"vacio\">Añade las categorías (Prebenjamín, Benjamín…) con sus pruebas.</div>'}\n    ${d.categorias\n      .map(\n        (k, i) => `<div class=\"tarjeta\">\n        <div class=\"fila\"><div class=\"crece\"><b>${esc(k.nombre)}</b> <span class=\"etq gris\">${SEXO[k.sexo]}</span><div class=\"peq suave\">${esc(anios(k)) || 'sin años'} · ${{ prueba: 'Podio por prueba', general: 'Clasificación general', ambas: 'Por prueba + general' }[k.clasificacion]}${k.puntuacion_general === 'puntos_club' ? ` · puntos ${k.puntos_max}→${k.puntos_min}` : k.clasificacion !== 'prueba' ? ' (' + (k.puntuacion_general === 'suma_puestos' ? 'suma de puestos' : 'puntos por puesto') + ')' : ''}</div></div>\n          <div class=\"fila\"><button class=\"btn mini\" data-subir=\"${k.id}\" ${i === 0 ? 'disabled' : ''}>↑</button><button class=\"btn mini\" data-bajar=\"${k.id}\" ${i === d.categorias.length - 1 ? 'disabled' : ''}>↓</button></div></div>\n        <div class=\"peq\" style=\"margin:8px 0\">${k.pruebas.map((p) => `<span class=\"etq\" style=\"margin:2px\">${esc(p.nombre)}${p.medida === 'metros' && p.intentos === 6 ? ' · con mejora' : ''}</span>`).join(' ') || '<i class=\"suave\">Sin pruebas</i>'}</div>\n        <div class=\"fila\"><button class=\"btn mini crece\" data-editar-cat=\"${k.id}\">Editar</button><button class=\"btn mini peligro\" data-borrar-cat=\"${k.id}\">Borrar</button></div></div>`\n      )\n      .join('')}\n\n    <h3 style=\"margin-top:22px\">Resultados y exportar</h3>\n    <div class=\"grid2\" style=\"margin-bottom:10px\">\n      <a class=\"btn\" href=\"#/directo/${id}\">📣 Ver directo</a>\n      <a class=\"btn\" href=\"#/directo/${id}/imprimir\">🖨️ PDF / imprimir</a>\n      <button class=\"btn\" id=\"csv\">📊 Excel (CSV)</button>\n      <button class=\"btn\" id=\"historial\">🕓 Historial</button>\n    </div>\n    <h3 style=\"margin-top:22px\">Más</h3>\n    <button class=\"btn blq\" id=\"duplicar\" style=\"margin-bottom:10px\">📄 Duplicar para otra fecha</button>\n    <button class=\"btn blq peligro\" id=\"borrar\">Borrar competición</button>`;\n\n  const recargar = () => vistaAdminCompeticion(id);\n  $('#editar').addEventListener('click', () => {\n    const h = abrirHoja(`<h3>Editar competición</h3><form id=\"f\">${formCompeticion(c)}<div id=\"err\"></div><button class=\"btn prim blq\">Guardar</button></form>`);\n    $('#f', h).addEventListener('submit', async (e) => {\n      e.preventDefault();\n      const f = e.target;\n      try {\n        await apiAdmin('competiciones/' + id, { method: 'PUT', body: { nombre: f.nombre.value, fecha: f.fecha.value, hora: f.hora.value || null, lugar: f.lugar.value } });\n        cerrarHoja();\n        recargar();\n      } catch (x) {\n        $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n      }\n    });\n  });\n  $('#estado').addEventListener('change', async (e) => {\n    const nuevo = e.target.value;\n    if (nuevo === 'finalizada' && !(await confirmar('¿Finalizar la competición?', 'Los jueces ya no podrán apuntar ni cambiar marcas. Asegúrate de que en todos los móviles pone «✓ Todo guardado». Podrás reabrirla si hace falta.', { si: 'Finalizar' })))\n      return recargar();\n    try {\n      await apiAdmin('competiciones/' + id, { method: 'PUT', body: { estado: nuevo } });\n      aviso('Estado actualizado');\n    } catch (x) {\n      aviso(x.message, 4000);\n      recargar();\n    }\n  });\n  $('#nuevo-codigo').addEventListener('click', () => {\n    const h = abrirHoja(`<h3>Código de jueces</h3><p class=\"suave\">Si lo cambias, los jueces que ya estén dentro tendrán que volver a entrar con el nuevo (lo que tengan pendiente no se pierde).</p>\n      <form id=\"f\"><label class=\"campo\"><span>Nuevo código</span><input class=\"ent\" name=\"codigo\" value=\"${esc(c.codigo_juez)}\" style=\"text-transform:uppercase;letter-spacing:3px;font-weight:700\" minlength=\"4\" maxlength=\"20\" required></label><div id=\"err\"></div><button class=\"btn prim blq\">Guardar</button></form>`);\n    $('#f', h).addEventListener('submit', async (e) => {\n      e.preventDefault();\n      try {\n        await apiAdmin('competiciones/' + id, { method: 'PUT', body: { codigo_juez: e.target.codigo.value } });\n        cerrarHoja();\n        recargar();\n      } catch (x) {\n        $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n      }\n    });\n  });\n  $('#como-juez').addEventListener('click', async () => {\n    const pend = leerCola().length;\n    const s = SJ();\n    if (s && s.competicion.id !== id && pend) return aviso('Este móvil tiene marcas de juez sin enviar de otra competición. Espera a que se envíen.', 4500);\n    try {\n      const r = await api('juez/login', { method: 'POST', body: { codigo: c.codigo_juez } });\n      const disp = LS.get('juez_dispositivo', null) || uuid().slice(0, 4).toUpperCase();\n      LS.set('juez_dispositivo', disp);\n      LS.set('juez_sesion', { token: r.token, competicion: r.competicion, nombre: 'Admin', dispositivo: disp });\n      sesionCaducada = false;\n      location.hash = '#/juez/cats';\n    } catch (x) {\n      aviso(x.message, 4000);\n    }\n  });\n  $('#copiar').addEventListener('click', async () => {\n    try {\n      await navigator.clipboard.writeText(enlace);\n      aviso('Enlace copiado');\n    } catch {\n      aviso('Mantén pulsado el enlace para copiarlo');\n    }\n  });\n  $('#nueva-cat').addEventListener('click', () => hojaCategoria(id, null, catalogo, recargar));\n  $$('[data-editar-cat]').forEach((b) => b.addEventListener('click', () => hojaCategoria(id, d.categorias.find((k) => k.id === +b.dataset.editarCat), catalogo, recargar)));\n  $$('[data-borrar-cat]').forEach((b) =>\n    b.addEventListener('click', async () => {\n      const k = d.categorias.find((x) => x.id === +b.dataset.borrarCat);\n      if (!(await confirmar('¿Borrar ' + k.nombre + '?', 'Solo se puede borrar si no tiene niños inscritos.', { si: 'Borrar', peligro: true }))) return;\n      try {\n        await apiAdmin('categorias/' + k.id, { method: 'DELETE' });\n        recargar();\n      } catch (x) {\n        aviso(x.message, 4500);\n      }\n    })\n  );\n  const mover = (dir) => async (e) => {\n    try {\n      await apiAdmin(`categorias/${e.currentTarget.dataset[dir === 'arriba' ? 'subir' : 'bajar']}/mover`, { method: 'POST', body: { dir } });\n      recargar();\n    } catch (x) {\n      aviso(x.message);\n    }\n  };\n  $$('[data-subir]').forEach((b) => b.addEventListener('click', mover('arriba')));\n  $$('[data-bajar]').forEach((b) => b.addEventListener('click', mover('abajo')));\n  $('#csv').addEventListener('click', () => exportarCSV(id));\n  $('#historial').addEventListener('click', () => hojaHistorial(id));\n  $('#duplicar').addEventListener('click', () => {\n    const h = abrirHoja(`<h3>Duplicar competición</h3><p class=\"suave\">Se copian las categorías y sus pruebas, sin niños ni marcas. Se genera un código de jueces nuevo.</p>\n      <form id=\"f\"><label class=\"campo\"><span>Nombre</span><input class=\"ent\" name=\"nombre\" value=\"${esc(c.nombre)}\" required></label>\n      <label class=\"campo\"><span>Fecha</span><input class=\"ent\" type=\"date\" name=\"fecha\" required></label><div id=\"err\"></div><button class=\"btn prim blq\">Duplicar</button></form>`);\n    $('#f', h).addEventListener('submit', async (e) => {\n      e.preventDefault();\n      try {\n        const r = await apiAdmin(`competiciones/${id}/duplicar`, { method: 'POST', body: { nombre: e.target.nombre.value, fecha: e.target.fecha.value } });\n        cerrarHoja();\n        location.hash = '#/admin/c/' + r.id;\n      } catch (x) {\n        $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n      }\n    });\n  });\n  $('#borrar').addEventListener('click', () => {\n    const h = abrirHoja(`<h3>Borrar competición</h3><div class=\"aviso mal\">Se borrarán sus categorías, inscripciones y <b>todas sus marcas</b>. No se puede deshacer.</div>\n      <form id=\"f\"><label class=\"campo\"><span>Escribe el nombre para confirmar: <b>${esc(c.nombre)}</b></span><input class=\"ent\" name=\"confirmar\" autocomplete=\"off\"></label><div id=\"err\"></div><button class=\"btn peligro blq\">Borrar definitivamente</button></form>`);\n    $('#f', h).addEventListener('submit', async (e) => {\n      e.preventDefault();\n      try {\n        await apiAdmin('competiciones/' + id, { method: 'DELETE', body: { confirmar: e.target.confirmar.value } });\n        cerrarHoja();\n        location.hash = '#/admin';\n      } catch (x) {\n        $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n      }\n    });\n  });\n}\n\nfunction hojaCategoria(compId, cat, catalogo, alGuardar) {\n  const activos = catalogo.filter((p) => p.activa || (cat && cat.pruebas.some((x) => x.prueba_id === p.id)));\n  let sel = cat ? cat.pruebas.map((p) => ({ prueba_id: p.prueba_id, intentos: p.intentos_propios })) : [];\n  const h = abrirHoja(`<h3>${cat ? 'Editar' : 'Nueva'} categoría</h3>\n    <form id=\"f\">\n      <label class=\"campo\"><span>Nombre</span><input class=\"ent\" name=\"nombre\" required maxlength=\"60\" value=\"${esc(cat ? cat.nombre : '')}\" placeholder=\"Ej.: Prebenjamín\"></label>\n      <div class=\"grid2\"><label class=\"campo\"><span>Nacidos desde</span><input class=\"ent\" name=\"anio_desde\" inputmode=\"numeric\" maxlength=\"4\" value=\"${cat && cat.anio_desde ? cat.anio_desde : ''}\" placeholder=\"2019\"></label>\n      <label class=\"campo\"><span>hasta</span><input class=\"ent\" name=\"anio_hasta\" inputmode=\"numeric\" maxlength=\"4\" value=\"${cat && cat.anio_hasta ? cat.anio_hasta : ''}\" placeholder=\"2021\"></label></div>\n      <label class=\"campo\"><span>Se clasifica</span><select class=\"ent\" name=\"sexo\">${['mixto', 'masculino', 'femenino'].map((s) => `<option value=\"${s}\" ${cat && cat.sexo === s ? 'selected' : ''}>${SEXO[s]}</option>`).join('')}</select></label>\n      <label class=\"campo\"><span>Tipo de clasificación</span><select class=\"ent\" name=\"clasificacion\">\n        <option value=\"prueba\" ${cat && cat.clasificacion === 'prueba' ? 'selected' : ''}>Podio en cada prueba</option>\n        <option value=\"general\" ${cat && cat.clasificacion === 'general' ? 'selected' : ''}>Clasificación general (combinada)</option>\n        <option value=\"ambas\" ${cat && cat.clasificacion === 'ambas' ? 'selected' : ''}>Las dos cosas</option></select></label>\n      <label class=\"campo\"><span>Puntuación</span><select class=\"ent\" name=\"puntuacion_general\">\n        <option value=\"puntos_club\" ${!cat || cat.puntuacion_general === 'puntos_club' ? 'selected' : ''}>Puntos del club (20 al 1º… mínimo 10)</option>\n        <option value=\"suma_puestos\" ${cat && cat.puntuacion_general === 'suma_puestos' ? 'selected' : ''}>Suma de puestos (gana quien menos suma)</option>\n        <option value=\"puntos_puesto\" ${cat && cat.puntuacion_general === 'puntos_puesto' ? 'selected' : ''}>Puntos según nº de participantes</option></select></label>\n      <div class=\"grid2\" id=\"campo-puntos\"><label class=\"campo\"><span>Puntos al 1º</span><input class=\"ent\" name=\"puntos_max\" inputmode=\"numeric\" value=\"${cat ? cat.puntos_max ?? 20 : 20}\"></label>\n        <label class=\"campo\"><span>Mínimo por prueba</span><input class=\"ent\" name=\"puntos_min\" inputmode=\"numeric\" value=\"${cat ? cat.puntos_min ?? 10 : 10}\"></label></div>\n      <div class=\"separador\"></div>\n      <b>Pruebas</b>\n      <div id=\"lista-pruebas\" class=\"tabla-pruebas\" style=\"margin:8px 0\"></div>\n      <div class=\"fila\"><select class=\"ent crece\" id=\"añadir-prueba\"><option value=\"\">＋ Añadir prueba…</option>\n        <optgroup label=\"⏱️ Tiempo\">${activos.filter((p) => p.medida === 'tiempo').map((p) => `<option value=\"${p.id}\">${esc(p.nombre)}</option>`).join('')}</optgroup>\n        <optgroup label=\"📏 Metros\">${activos.filter((p) => p.medida === 'metros').map((p) => `<option value=\"${p.id}\">${esc(p.nombre)}</option>`).join('')}</optgroup>\n        <optgroup label=\"📶 Altura con listón\">${activos.filter((p) => p.medida === 'altura').map((p) => `<option value=\"${p.id}\">${esc(p.nombre)}</option>`).join('')}</optgroup>\n        <option value=\"nueva\">✏️ Crear prueba nueva…</option></select></div>\n      <div id=\"nueva-prueba\" class=\"oculto\" style=\"margin-top:10px\"></div>\n      <div id=\"err\" style=\"margin-top:10px\"></div>\n      <button class=\"btn prim blq\" style=\"margin-top:12px\">Guardar categoría</button>\n    </form>`);\n  const f = $('#f', h);\n  const actualizarPunt = () => ($('#campo-puntos', h).style.display = f.puntuacion_general.value === 'puntos_club' ? '' : 'none');\n  f.puntuacion_general.addEventListener('change', actualizarPunt);\n  actualizarPunt();\n  const pintarLista = () => {\n    $('#lista-pruebas', h).innerHTML = sel.length\n      ? sel\n          .map((s, i) => {\n            const p = catalogo.find((x) => x.id === s.prueba_id);\n            return `<div class=\"pr\" style=\"flex-wrap:wrap\"><span class=\"crece\">${p.medida === 'tiempo' ? '⏱️' : p.medida === 'altura' ? '📶' : '📏'} ${esc(p.nombre)}</span>\n          ${\n            p.medida === 'metros'\n              ? `<select class=\"ent\" style=\"width:auto;min-height:38px;font-size:14px\" data-int=\"${i}\"><option value=\"3\" ${(s.intentos || 3) !== 6 ? 'selected' : ''}>3 intentos</option><option value=\"6\" ${s.intentos === 6 ? 'selected' : ''}>Con mejora (6)</option></select>`\n              : `<span class=\"peq suave\">${p.medida === 'altura' ? '3 por altura' : '1 intento'}</span>`\n          }\n          <button type=\"button\" class=\"btn mini\" data-up=\"${i}\" ${i === 0 ? 'disabled' : ''}>↑</button>\n          <button type=\"button\" class=\"btn mini peligro\" data-quitar=\"${i}\">✕</button></div>`;\n          })\n          .join('')\n      : '<div class=\"peq suave\">Aún no hay pruebas.</div>';\n    $$('[data-int]', h).forEach((x) =>\n      x.addEventListener('change', () => {\n        const s = sel[+x.dataset.int];\n        const p = catalogo.find((y) => y.id === s.prueba_id);\n        s.intentos = +x.value === 6 ? 6 : null;\n      })\n    );\n    $$('[data-up]', h).forEach((x) =>\n      x.addEventListener('click', () => {\n        const i = +x.dataset.up;\n        [sel[i - 1], sel[i]] = [sel[i], sel[i - 1]];\n        pintarLista();\n      })\n    );\n    $$('[data-quitar]', h).forEach((x) =>\n      x.addEventListener('click', () => {\n        sel.splice(+x.dataset.quitar, 1);\n        pintarLista();\n      })\n    );\n  };\n  pintarLista();\n  const selP = $('#añadir-prueba', h);\n  selP.addEventListener('change', async () => {\n    const v = selP.value;\n    selP.value = '';\n    if (!v) return;\n    if (v === 'nueva') {\n      const nueva = await crearPruebaInline();\n      if (nueva) {\n        catalogo.push(nueva);\n        sel.push({ prueba_id: nueva.id, intentos: null });\n        const o = document.createElement('option');\n        o.value = nueva.id;\n        o.textContent = nueva.nombre;\n        selP.querySelector(`optgroup[label^=\"${nueva.medida === 'tiempo' ? '⏱️' : nueva.medida === 'altura' ? '📶' : '📏'}\"]`).appendChild(o);\n        pintarLista();\n      }\n      return;\n    }\n    if (sel.some((s) => s.prueba_id === +v)) return aviso('Esa prueba ya está añadida');\n    sel.push({ prueba_id: +v, intentos: null });\n    pintarLista();\n    const pr = catalogo.find((x) => x.id === +v);\n    if (pr && pr.medida === 'metros') aviso('¿Hay mejora en ' + pr.nombre + '? Elige «Con mejora (6)» si la hay', 3500);\n  });\n  function crearPruebaInline() {\n    return new Promise((resolver) => {\n      const caja = $('#nueva-prueba', h);\n      caja.classList.remove('oculto');\n      caja.innerHTML = `<div class=\"tarjeta\" style=\"background:var(--azul-claro)\"><b>Prueba nueva</b>\n        <label class=\"campo\" style=\"margin-top:8px\"><span>Nombre</span><input class=\"ent\" id=\"np-nombre\" maxlength=\"60\" placeholder=\"Ej.: 50 m o Lanzamiento de vortex\"></label>\n        <label class=\"campo\"><span>Se mide en</span><select class=\"ent\" id=\"np-medida\"><option value=\"tiempo\">⏱️ Tiempo (gana el más rápido)</option><option value=\"metros\">📏 Metros con intentos (lanzamientos, longitud…)</option><option value=\"altura\">📶 Altura con listón (alturas y 3 intentos por altura)</option></select></label>\n        <div id=\"np-err\"></div>\n        <div class=\"grid2\"><button type=\"button\" class=\"btn\" id=\"np-no\">Cancelar</button><button type=\"button\" class=\"btn prim\" id=\"np-si\">Crear y añadir</button></div></div>`;\n      setTimeout(() => $('#np-nombre', h).focus(), 50);\n      const fin = (r) => {\n        caja.classList.add('oculto');\n        caja.innerHTML = '';\n        resolver(r);\n      };\n      $('#np-no', h).addEventListener('click', () => fin(null));\n      $('#np-si', h).addEventListener('click', async () => {\n        const nombre = $('#np-nombre', h).value.trim();\n        if (!nombre) return ($('#np-err', h).innerHTML = '<div class=\"aviso mal\">Escribe el nombre</div>');\n        try {\n          const r = await apiAdmin('pruebas', { method: 'POST', body: { nombre, medida: $('#np-medida', h).value } });\n          aviso('Prueba creada');\n          fin(r);\n        } catch (x) {\n          $('#np-err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n        }\n      });\n    });\n  }\n  f.addEventListener('submit', async (e) => {\n    e.preventDefault();\n    const body = {\n      competicion_id: compId,\n      nombre: f.nombre.value,\n      anio_desde: f.anio_desde.value || null,\n      anio_hasta: f.anio_hasta.value || null,\n      sexo: f.sexo.value,\n      clasificacion: f.clasificacion.value,\n      puntuacion_general: f.puntuacion_general.value,\n      puntos_max: f.puntos_max.value || 20,\n      puntos_min: f.puntos_min.value || 10,\n      pruebas: sel,\n    };\n    try {\n      if (cat) await apiAdmin('categorias/' + cat.id, { method: 'PUT', body });\n      else await apiAdmin('categorias', { method: 'POST', body });\n      cerrarHoja();\n      aviso('✓ Categoría guardada');\n      alGuardar();\n    } catch (x) {\n      $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n    }\n  });\n}\n\nasync function hojaHistorial(id) {\n  const h = abrirHoja('<h3>Historial de cambios</h3><div class=\"cargando\">Cargando…</div>');\n  try {\n    const r = await apiAdmin(`competiciones/${id}/historial`);\n    const txt = (x) => (x.estado === 'valida' ? x.valor : { nulo: 'Nulo', no_presentado: 'NP', descalificado: 'DQ' }[x.estado] || '—');\n    h.innerHTML =\n      '<div class=\"asa\"></div><h3>Historial de cambios</h3><p class=\"peq suave\">Cada vez que se apunta, cambia o borra una marca queda aquí (últimos 300).</p>' +\n      (r.length\n        ? r\n            .map(\n              (x) => `<div style=\"padding:8px 0;border-bottom:1px solid #eef1f5\" class=\"peq\"><b>${esc(x.nombre)} ${esc(x.apellidos || '')}</b> · ${esc(x.categoria)} · ${esc(x.prueba)} (int. ${x.intento})<br>\n          <span class=\"etq ${x.operacion === 'borrado' ? 'rojo' : x.operacion === 'update' ? 'naranja' : 'verde'}\">${{ insert: 'Nueva', update: 'Cambio', borrado: 'Borrada' }[x.operacion]}</span> ${esc(txt(x))} · ${esc(x.dispositivo || '')} · ${new Date(x.registrado_en).toLocaleString('es-ES')}</div>`\n            )\n            .join('')\n        : '<div class=\"vacio\">Sin cambios todavía.</div>') +\n      '<button class=\"btn blq\" style=\"margin-top:12px\" onclick=\"cerrarHoja()\">Cerrar</button>';\n  } catch (x) {\n    h.innerHTML = `<div class=\"asa\"></div><div class=\"aviso mal\">${esc(x.message)}</div>`;\n  }\n}\n\nasync function exportarCSV(id) {\n  let d;\n  try {\n    d = await apiAdmin(`competiciones/${id}/datos`);\n  } catch (x) {\n    return aviso(x.message);\n  }\n  const { atletasDe, marcasDe } = prepararDatos(d);\n  const filas = [['Categoría', 'Clasificación', 'Puesto', 'Puntos', 'Dorsal', 'Nombre', 'Apellidos', 'Año', 'Sexo', 'Marca', 'Intentos']];\n  const dec = (s) => String(s).replace('.', ',');\n  for (const cat of d.categorias) {\n    const atletas = atletasDe(cat.id);\n    if (cat.clasificacion !== 'prueba' && cat.pruebas.length > 1) {\n      const cfgG = N.cfgPuntos(cat);\n      for (const f of N.clasificacionGeneral(atletas, cat.pruebas, marcasDe, cat.puntuacion_general, cfgG))\n        filas.push([cat.nombre, 'General', f.puesto || '', cfgG && f.tiene ? f.total : '', f.atleta.dorsal || '', f.atleta.nombre, f.atleta.apellidos || '', f.atleta.anio_nacimiento || '', f.atleta.sexo || '', f.tiene ? f.total : '', f.detalle.map((x) => x.prueba.nombre + ': ' + (x.real ? x.real + 'º' : '—') + (cfgG ? ' (' + x.puntos + ' pts)' : '')).join(' | ')]);\n    }\n    for (const p of cat.pruebas) {\n      for (const f of N.clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida, N.cfgPuntos(cat))) {\n        const ms = marcasDe(f.atleta, p).slice().sort((a, b) => a.intento - b.intento);\n        filas.push([\n          cat.nombre,\n          p.nombre,\n          f.puesto || '',\n          f.puntos ?? '',\n          f.atleta.dorsal || '',\n          f.atleta.nombre,\n          f.atleta.apellidos || '',\n          f.atleta.anio_nacimiento || '',\n          f.atleta.sexo || '',\n          f.r.tipo === 'marca' ? dec(N.fmtMarca(f.r.valor, p.medida, false)) : f.r.tipo === 'pendiente' ? '' : N.TEXTO_TIPO[f.r.tipo],\n          p.medida === 'altura' ? N.textoAltura(ms) : ms.map((m) => (m.estado === 'valida' ? dec(N.fmtMarca(m.valor, p.medida, false)) : m.estado === 'nulo' ? 'X' : m.estado === 'no_presentado' ? 'NP' : 'DQ')).join(' | '),\n        ]);\n      }\n    }\n  }\n  const csv = '﻿' + filas.map((r) => r.map((v) => `\"${String(v).replace(/\"/g, '\"\"')}\"`).join(';')).join('\\r\\n');\n  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });\n  const a = document.createElement('a');\n  a.href = URL.createObjectURL(blob);\n  a.download = `resultados-${d.competicion.fecha}-${d.competicion.nombre.replace(/[^\\w\\d]+/g, '-').toLowerCase()}.csv`;\n  document.body.appendChild(a);\n  a.click();\n  setTimeout(() => {\n    URL.revokeObjectURL(a.href);\n    a.remove();\n  }, 1000);\n}\n\nasync function vistaAdminPruebas() {\n  if (!tokenAdmin()) return vistaAdminLogin();\n  cabecera('Catálogo de pruebas', '#/admin');\n  app.innerHTML = '<div class=\"cargando\">Cargando…</div>';\n  let lista;\n  try {\n    lista = await apiAdmin('pruebas');\n  } catch (e) {\n    return (app.innerHTML = `<div class=\"aviso mal\">${esc(e.message)}</div>`);\n  }\n  const bloque = (medida, titulo) => `<h3 style=\"margin-top:18px\">${titulo}</h3>` +\n    lista\n      .filter((p) => p.medida === medida)\n      .map(\n        (p) => `<div class=\"lista-item\" style=\"cursor:default ${p.activa ? '' : ';opacity:.55'}\"><div class=\"crece\"><div class=\"nom\">${esc(p.nombre)}</div><div class=\"peq suave\">${p.medida === 'tiempo' ? '1 intento' : p.medida === 'altura' ? '3 intentos por altura' : '3 intentos (o 6 con mejora)'} · usada ${p.usos} vez/veces${p.activa ? '' : ' · oculta'}</div></div>\n      <button class=\"btn mini\" data-ed=\"${p.id}\">Editar</button></div>`\n      )\n      .join('');\n  app.innerHTML = `<button class=\"btn prim blq\" id=\"nueva\">＋ Crear prueba</button>\n    <p class=\"peq suave\">Crea las pruebas que necesites (por ejemplo «Lanzamiento de pelota» o «Milla»). Solo hay que decir cómo se mide. Si hay mejora se decide al preparar cada competición.</p>\n    ${bloque('tiempo', '⏱️ Se miden en tiempo')}${bloque('metros', '📏 Se miden en metros (con intentos)')}${bloque('altura', '📶 Altura con listón')}`;\n  const form = (p = {}) => `<form id=\"f\">\n      <label class=\"campo\"><span>Nombre</span><input class=\"ent\" name=\"nombre\" required maxlength=\"60\" value=\"${esc(p.nombre || '')}\"></label>\n      ${p.id ? `<div class=\"peq suave\" style=\"margin-bottom:12px\">Se mide en: <b>${{ tiempo: 'tiempo', metros: 'metros con intentos', altura: 'altura con listón' }[p.medida]}</b></div>` : `<label class=\"campo\"><span>Se mide en</span><select class=\"ent\" name=\"medida\"><option value=\"tiempo\">⏱️ Tiempo (gana el más rápido, 1 intento)</option><option value=\"metros\">📏 Metros con intentos (3, o 6 si hay mejora)</option><option value=\"altura\">📶 Altura con listón (3 intentos por altura)</option></select></label>`}\n      ${p.id ? `<label class=\"fila\" style=\"margin-bottom:12px\"><input type=\"checkbox\" name=\"activa\" ${p.activa ? 'checked' : ''} style=\"width:22px;height:22px\"> Visible al crear categorías</label>` : ''}\n      <div id=\"err\"></div><button class=\"btn prim blq\">Guardar</button></form>`;\n  $('#nueva').addEventListener('click', () => {\n    const h = abrirHoja('<h3>Nueva prueba</h3>' + form());\n    const f = $('#f', h);\n    f.addEventListener('submit', async (e) => {\n      e.preventDefault();\n      try {\n        await apiAdmin('pruebas', { method: 'POST', body: { nombre: f.nombre.value, medida: f.medida.value } });\n        cerrarHoja();\n        vistaAdminPruebas();\n      } catch (x) {\n        $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n      }\n    });\n  });\n  $$('[data-ed]').forEach((b) =>\n    b.addEventListener('click', () => {\n      const p = lista.find((x) => x.id === +b.dataset.ed);\n      const h = abrirHoja('<h3>Editar prueba</h3>' + form(p));\n      $('#f', h).addEventListener('submit', async (e) => {\n        e.preventDefault();\n        const f = e.target;\n        try {\n          await apiAdmin('pruebas/' + p.id, { method: 'PUT', body: { nombre: f.nombre.value, activa: f.activa.checked } });\n          cerrarHoja();\n          vistaAdminPruebas();\n        } catch (x) {\n          $('#err', h).innerHTML = `<div class=\"aviso mal\">${esc(x.message)}</div>`;\n        }\n      });\n    })\n  );\n}\n\n// ---------------------------------------------------------------------\n//  Arranque\n// ---------------------------------------------------------------------\nif ('serviceWorker' in navigator) {\n  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));\n}\nrouter();\nprocesarCola();\nsetInterval(() => {\n  if (leerCola().length) procesarCola();\n}, 20000);\n\n</script>\n</body>\n</html>\n";


// ---------------------------------------------------------------------
//  Base de datos
// ---------------------------------------------------------------------
class HttpError extends Error {
  constructor(status, message, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const NUM_TYPES = new Set([20, 21, 23, 700, 701, 1700]);

function normalizar(data) {
  const rows = data.rows || [];
  const fields = data.fields || [];
  const numericos = fields.filter((f) => NUM_TYPES.has(f.dataTypeID)).map((f) => f.name);
  if (numericos.length) {
    for (const r of rows) for (const k of numericos) if (r[k] != null && typeof r[k] === 'string') r[k] = Number(r[k]);
  }
  return rows;
}

function conexion(env) {
  const url = env.NEON_URL || env.DATABASE_URL;
  if (!url) throw new HttpError(500, 'La base de datos no está configurada (falta el secreto NEON_URL)');
  const clean = url.replace(/^postgresql:\/\//, 'postgres://').replace('-pooler', '').split('?')[0];
  const host = clean.split('@')[1].split('/')[0];
  return { clean, host };
}

async function sql(env, query, params = []) {
  const p = params.map((v) => (v === undefined || v === null ? null : typeof v === 'object' ? JSON.stringify(v) : String(v)));
  if (env.__sql) return normalizar(await env.__sql(query, p)); // pruebas locales
  const { clean, host } = conexion(env);
  let res;
  try {
    res = await fetch(`https://${host}/sql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': clean },
      body: JSON.stringify({ query, params: p }),
    });
  } catch (e) {
    throw new HttpError(503, 'No se pudo conectar con la base de datos');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Error de base de datos (${res.status})`);
    err.pgCode = data.code;
    throw err;
  }
  return normalizar(data);
}

const uno = async (env, q, p) => (await sql(env, q, p))[0] || null;
const leerAlturas = (txt) => (txt ? String(txt).split(',').map(Number).filter((x) => Number.isFinite(x)) : []);
const RE_ALTURA = /^(X{0,2}O|X{1,3}|X{0,2}-)$/;

// ---------------------------------------------------------------------
//  Utilidades HTTP
// ---------------------------------------------------------------------
const CABECERAS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: CABECERAS });

async function cuerpo(req) {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, 'Datos no válidos');
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function texto(v, max = 120, obligatorio = false, campo = 'campo') {
  if (v === undefined || v === null) v = '';
  v = String(v).trim().replace(/\s+/g, ' ');
  if (obligatorio && !v) throw new HttpError(400, `Falta ${campo}`);
  return v.slice(0, max) || null;
}

function entero(v, { min = -2147483648, max = 2147483647, campo = 'número', nulo = true } = {}) {
  if (v === undefined || v === null || v === '') {
    if (nulo) return null;
    throw new HttpError(400, `Falta ${campo}`);
  }
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) throw new HttpError(400, `${campo} no válido`);
  return n;
}

function opcion(v, opciones, def) {
  if (v === undefined || v === null || v === '') return def;
  if (!opciones.includes(v)) throw new HttpError(400, `Valor no válido: ${v}`);
  return v;
}

function generarCodigo() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => letras[b % letras.length]).join('');
}

// ---------------------------------------------------------------------
//  Sesiones firmadas (sin tabla): payload.firma con HMAC-SHA256
// ---------------------------------------------------------------------
const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64urlTexto = (s) => b64url(new TextEncoder().encode(s));
const desdeB64url = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));

// La firma de las sesiones no depende de la contraseña de admin: así los jueces
// pueden entrar aunque esa contraseña falte o se cambie.
async function clave(env) {
  const base = env.SESSION_SECRET || env.NEON_URL || env.DATABASE_URL || env.ADMIN_PASSWORD;
  if (!base) throw new HttpError(500, 'El Worker no está configurado (falta NEON_URL)');
  return crypto.subtle.importKey('raw', new TextEncoder().encode('atletismo-sesion:' + base), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function huellaAdmin(env) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('admin:' + (env.ADMIN_PASSWORD || '')));
  return b64url(h).slice(0, 12);
}

async function firmar(env, payload) {
  const p = b64urlTexto(JSON.stringify(payload));
  const sig = await crypto.subtle.sign('HMAC', await clave(env), new TextEncoder().encode(p));
  return `${p}.${b64url(sig)}`;
}

async function verificar(env, token) {
  if (!token || !token.includes('.')) return null;
  const [p, s] = token.split('.');
  const esperado = await crypto.subtle.sign('HMAC', await clave(env), new TextEncoder().encode(p));
  if (b64url(esperado) !== s) return null;
  try {
    const payload = JSON.parse(desdeB64url(p));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

async function sesion(req, env, rol) {
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const s = await verificar(env, token);
  if (!s || (rol && s.r !== rol)) throw new HttpError(401, 'Sesión caducada. Vuelve a entrar.');
  if (s.r === 'admin' && (!env.ADMIN_PASSWORD || s.h !== (await huellaAdmin(env)))) throw new HttpError(401, 'Sesión caducada. Vuelve a entrar.');
  return s;
}

function igualSeguro(a, b) {
  a = String(a);
  b = String(b);
  let r = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return r === 0;
}

// ---------------------------------------------------------------------
//  Consultas compartidas
// ---------------------------------------------------------------------
async function categoriasDe(env, competicionId) {
  const cats = await sql(env, `SELECT * FROM categorias WHERE competicion_id = $1::int ORDER BY orden, id`, [competicionId]);
  const pruebas = await sql(
    env,
    `SELECT cp.id AS cp_id, cp.categoria_id, cp.orden, p.id AS prueba_id, p.nombre, p.medida,
            COALESCE(cp.intentos, p.intentos) AS intentos, cp.intentos AS intentos_propios,
            array_to_string(cp.alturas, ',') AS alturas_txt
       FROM categoria_pruebas cp
       JOIN pruebas p ON p.id = cp.prueba_id
       JOIN categorias c ON c.id = cp.categoria_id
      WHERE c.competicion_id = $1::int
      ORDER BY cp.orden, cp.id`,
    [competicionId]
  );
  for (const p of pruebas) {
    p.alturas = leerAlturas(p.alturas_txt);
    delete p.alturas_txt;
  }
  for (const c of cats) c.pruebas = pruebas.filter((p) => p.categoria_id === c.id);
  return cats;
}

async function datosCompeticion(env, id, completo) {
  const competicion = await uno(
    env,
    `SELECT id, nombre, to_char(fecha,'YYYY-MM-DD') AS fecha, to_char(hora,'HH24:MI') AS hora, lugar, estado
       ${completo ? ', codigo_juez' : ''} FROM competiciones WHERE id = $1::int`,
    [id]
  );
  if (!competicion) throw new HttpError(404, 'Competición no encontrada');
  const categorias = await categoriasDe(env, id);
  const atletas = await sql(
    env,
    `SELECT i.id AS inscripcion_id, i.categoria_id, i.dorsal, a.id AS atleta_id, a.nombre, a.apellidos,
            a.anio_nacimiento, a.sexo
       FROM inscripciones i
       JOIN atletas a ON a.id = i.atleta_id
       JOIN categorias c ON c.id = i.categoria_id
      WHERE c.competicion_id = $1::int
      ORDER BY a.nombre, a.apellidos`,
    [id]
  );
  if (!completo) {
    for (const a of atletas) {
      const ini = (a.apellidos || '')
        .split(' ')
        .filter(Boolean)
        .map((x) => x[0].toUpperCase() + '.')
        .join(' ');
      a.nombre = ini ? `${a.nombre} ${ini}` : a.nombre;
      delete a.apellidos;
      delete a.atleta_id;
      delete a.anio_nacimiento;
    }
  }
  const marcas = await sql(
    env,
    `SELECT m.inscripcion_id, m.categoria_prueba_id, m.intento, m.valor, m.estado, m.detalle
       FROM marcas m
       JOIN inscripciones i ON i.id = m.inscripcion_id
       JOIN categorias c ON c.id = i.categoria_id
      WHERE c.competicion_id = $1::int`,
    [id]
  );
  return { competicion, categorias, atletas, marcas, generado: new Date().toISOString() };
}

// ---------------------------------------------------------------------
//  API pública (padres)
// ---------------------------------------------------------------------
async function apiPublica(req, env, ruta) {
  if (req.method !== 'GET') throw new HttpError(405, 'Método no permitido');
  if (ruta === 'competiciones') {
    return json(
      await sql(
        env,
        `SELECT id, nombre, to_char(fecha,'YYYY-MM-DD') AS fecha, to_char(hora,'HH24:MI') AS hora, lugar, estado
           FROM competiciones ORDER BY fecha DESC, id DESC LIMIT 60`
      )
    );
  }
  const m = ruta.match(/^competicion\/(\d+)$/);
  if (m) return json(await datosCompeticion(env, Number(m[1]), false));
  throw new HttpError(404, 'No encontrado');
}

// ---------------------------------------------------------------------
//  API admin
// ---------------------------------------------------------------------
async function codigoLibre(env, codigo, excluirId = 0) {
  const r = await uno(
    env,
    `SELECT id FROM competiciones WHERE upper(codigo_juez) = upper($1) AND estado <> 'finalizada' AND id <> $2::int`,
    [codigo, excluirId]
  );
  return !r;
}

async function nuevoCodigo(env) {
  for (let i = 0; i < 20; i++) {
    const c = generarCodigo();
    if (await codigoLibre(env, c)) return c;
  }
  throw new HttpError(500, 'No se pudo generar un código');
}

async function guardarPruebasCategoria(env, categoriaId, pruebas) {
  if (!Array.isArray(pruebas)) pruebas = [];
  const limpias = [];
  const vistos = new Set();
  pruebas.forEach((p, i) => {
    const pid = entero(p.prueba_id, { min: 1, campo: 'prueba', nulo: false });
    if (vistos.has(pid)) return;
    vistos.add(pid);
    limpias.push({ prueba_id: pid, intentos: entero(p.intentos, { min: 1, max: 10, campo: 'intentos' }), orden: i });
  });
  const actuales = await sql(
    env,
    `SELECT cp.id, cp.prueba_id, p.nombre, p.medida, p.intentos AS intentos_base,
            (SELECT count(*)::int FROM marcas m WHERE m.categoria_prueba_id = cp.id) AS n_marcas,
            (SELECT COALESCE(max(m.intento),0) FROM marcas m WHERE m.categoria_prueba_id = cp.id) AS max_intento
       FROM categoria_pruebas cp JOIN pruebas p ON p.id = cp.prueba_id
      WHERE cp.categoria_id = $1::int`,
    [categoriaId]
  );
  // 1) Validar antes de tocar nada: nunca se borran marcas desde aquí
  for (const a of actuales) {
    const nueva = limpias.find((l) => l.prueba_id === a.prueba_id);
    if (!nueva && a.n_marcas > 0)
      throw new HttpError(409, `No se puede quitar «${a.nombre}»: ya tiene ${a.n_marcas} marca(s) apuntada(s).`);
    if (nueva && a.medida !== 'altura') {
      const efectivos = nueva.intentos || a.intentos_base;
      if (efectivos < a.max_intento)
        throw new HttpError(409, `«${a.nombre}» ya tiene marcas en el intento ${a.max_intento}; no se pueden bajar los intentos a ${efectivos}.`);
    }
  }
  // 2) Aplicar
  for (const a of actuales) {
    if (!limpias.find((l) => l.prueba_id === a.prueba_id)) {
      await sql(env, `DELETE FROM categoria_pruebas cp WHERE cp.id = $1::int AND NOT EXISTS (SELECT 1 FROM marcas m WHERE m.categoria_prueba_id = cp.id)`, [a.id]);
    }
  }
  for (const l of limpias) {
    await sql(
      env,
      `INSERT INTO categoria_pruebas (categoria_id, prueba_id, intentos, orden) VALUES ($1::int, $2::int, $3::int, $4::int)
       ON CONFLICT (categoria_id, prueba_id) DO UPDATE SET intentos = EXCLUDED.intentos, orden = EXCLUDED.orden`,
      [categoriaId, l.prueba_id, l.intentos, l.orden]
    );
  }
}

function datosCategoria(b) {
  const anioDesde = entero(b.anio_desde, { min: 1900, max: 2100, campo: 'año desde' });
  const anioHasta = entero(b.anio_hasta, { min: 1900, max: 2100, campo: 'año hasta' });
  return {
    nombre: texto(b.nombre, 60, true, 'el nombre de la categoría'),
    anio_desde: anioDesde !== null && anioHasta !== null ? Math.min(anioDesde, anioHasta) : anioDesde,
    anio_hasta: anioDesde !== null && anioHasta !== null ? Math.max(anioDesde, anioHasta) : anioHasta,
    sexo: opcion(b.sexo, ['masculino', 'femenino', 'mixto'], 'mixto'),
    clasificacion: opcion(b.clasificacion, ['prueba', 'general', 'ambas'], 'prueba'),
    puntuacion_general: opcion(b.puntuacion_general, ['puntos_club', 'suma_puestos', 'puntos_puesto'], 'puntos_club'),
    puntos_max: entero(b.puntos_max, { min: 1, max: 1000, campo: 'puntos del 1º' }) ?? 20,
    puntos_min: entero(b.puntos_min, { min: 0, max: 1000, campo: 'puntos mínimos' }) ?? 10,
  };
}

async function apiAdmin(req, env, ruta) {
  const metodo = req.method;

  if (ruta === 'login' && metodo === 'POST') {
    const b = await cuerpo(req);
    await new Promise((r) => setTimeout(r, 400));
    if (!env.ADMIN_PASSWORD)
      throw new HttpError(503, 'Falta configurar la contraseña de admin (secreto ADMIN_PASSWORD en Cloudflare, de tipo «Secret»).');
    if (!igualSeguro(b.password || '', env.ADMIN_PASSWORD)) throw new HttpError(401, 'Contraseña incorrecta');
    return json({ token: await firmar(env, { r: 'admin', h: await huellaAdmin(env), exp: Date.now() + 30 * 864e5 }) });
  }

  await sesion(req, env, 'admin');
  let m;

  // ---- Catálogo de pruebas ----
  if (ruta === 'pruebas' && metodo === 'GET') {
    return json(
      await sql(
        env,
        `SELECT p.*, (SELECT count(*)::int FROM categoria_pruebas cp WHERE cp.prueba_id = p.id) AS usos
           FROM pruebas p ORDER BY p.medida DESC, p.id`
      )
    );
  }
  if (ruta === 'pruebas' && metodo === 'POST') {
    const b = await cuerpo(req);
    const nombre = texto(b.nombre, 60, true, 'el nombre de la prueba');
    const medida = opcion(b.medida, ['tiempo', 'metros', 'altura'], null);
    if (!medida) throw new HttpError(400, 'Elige cómo se mide: tiempo, metros o altura con listón');
    const intentos = medida === 'tiempo' ? 1 : 3;
    try {
      return json(await uno(env, `INSERT INTO pruebas (nombre, medida, intentos) VALUES ($1,$2,$3::int) RETURNING *`, [nombre, medida, intentos]), 201);
    } catch (e) {
      if (e.pgCode === '23505') throw new HttpError(409, `Ya existe una prueba llamada «${nombre}»`);
      throw e;
    }
  }
  if ((m = ruta.match(/^pruebas\/(\d+)$/)) && metodo === 'PUT') {
    const b = await cuerpo(req);
    const id = Number(m[1]);
    const actual = await uno(env, `SELECT * FROM pruebas WHERE id = $1::int`, [id]);
    if (!actual) throw new HttpError(404, 'Prueba no encontrada');
    const nombre = b.nombre !== undefined ? texto(b.nombre, 60, true, 'el nombre') : actual.nombre;
    const intentos = b.intentos !== undefined ? entero(b.intentos, { min: 1, max: 10, campo: 'intentos', nulo: false }) : actual.intentos;
    const activa = b.activa !== undefined ? !!b.activa : actual.activa;
    try {
      return json(await uno(env, `UPDATE pruebas SET nombre=$2, intentos=$3::int, activa=$4::boolean WHERE id=$1::int RETURNING *`, [id, nombre, intentos, activa]));
    } catch (e) {
      if (e.pgCode === '23505') throw new HttpError(409, `Ya existe una prueba llamada «${nombre}»`);
      throw e;
    }
  }

  // ---- Competiciones ----
  if (ruta === 'competiciones' && metodo === 'GET') {
    return json(
      await sql(
        env,
        `SELECT c.id, c.nombre, to_char(c.fecha,'YYYY-MM-DD') AS fecha, to_char(c.hora,'HH24:MI') AS hora, c.lugar, c.estado, c.codigo_juez,
                (SELECT count(*)::int FROM categorias k WHERE k.competicion_id = c.id) AS n_categorias,
                (SELECT count(*)::int FROM inscripciones i JOIN categorias k ON k.id=i.categoria_id WHERE k.competicion_id = c.id) AS n_inscritos
           FROM competiciones c ORDER BY c.fecha DESC, c.id DESC`
      )
    );
  }
  if (ruta === 'competiciones' && metodo === 'POST') {
    const b = await cuerpo(req);
    const nombre = texto(b.nombre, 100, true, 'el nombre');
    const fecha = texto(b.fecha, 10, true, 'la fecha');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new HttpError(400, 'Fecha no válida');
    const hora = texto(b.hora, 5);
    if (hora && !/^\d{2}:\d{2}$/.test(hora)) throw new HttpError(400, 'Hora no válida');
    const c = await uno(
      env,
      `INSERT INTO competiciones (nombre, fecha, hora, lugar, codigo_juez) VALUES ($1, $2::date, $3::time, $4, $5) RETURNING id`,
      [nombre, fecha, hora, texto(b.lugar, 100), await nuevoCodigo(env)]
    );
    return json(c, 201);
  }
  if ((m = ruta.match(/^competiciones\/(\d+)$/))) {
    const id = Number(m[1]);
    if (metodo === 'GET') {
      const d = await datosCompeticion(env, id, true);
      return json({ competicion: d.competicion, categorias: d.categorias, n_inscritos: d.atletas.length, n_marcas: d.marcas.length });
    }
    if (metodo === 'PUT') {
      const b = await cuerpo(req);
      const actual = await uno(env, `SELECT * FROM competiciones WHERE id=$1::int`, [id]);
      if (!actual) throw new HttpError(404, 'Competición no encontrada');
      const nombre = b.nombre !== undefined ? texto(b.nombre, 100, true, 'el nombre') : actual.nombre;
      const fecha = b.fecha !== undefined ? texto(b.fecha, 10, true, 'la fecha') : null;
      if (fecha && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new HttpError(400, 'Fecha no válida');
      const hora = b.hora !== undefined ? texto(b.hora, 5) : undefined;
      if (hora && !/^\d{2}:\d{2}$/.test(hora)) throw new HttpError(400, 'Hora no válida');
      const estado = opcion(b.estado, ['preparacion', 'en_curso', 'finalizada'], actual.estado);
      let codigo = b.codigo_juez !== undefined ? texto(b.codigo_juez, 20, true, 'el código') : actual.codigo_juez;
      codigo = codigo.toUpperCase().replace(/\s/g, '');
      if (codigo.length < 4) throw new HttpError(400, 'El código de jueces debe tener al menos 4 caracteres');
      if (estado !== 'finalizada' && !(await codigoLibre(env, codigo, id)))
        throw new HttpError(409, 'Ese código ya lo usa otra competición activa');
      await sql(
        env,
        `UPDATE competiciones SET nombre=$2, fecha=COALESCE($3::date, fecha),
                hora = CASE WHEN $8::boolean THEN $4::time ELSE hora END,
                lugar = CASE WHEN $9::boolean THEN $5::text ELSE lugar END,
                estado=$6, codigo_juez=$7 WHERE id=$1::int`,
        [id, nombre, fecha, hora ?? null, texto(b.lugar, 100), estado, codigo, hora !== undefined, b.lugar !== undefined]
      );
      return json({ ok: true });
    }
    if (metodo === 'DELETE') {
      const b = await cuerpo(req);
      const actual = await uno(env, `SELECT nombre FROM competiciones WHERE id=$1::int`, [id]);
      if (!actual) throw new HttpError(404, 'Competición no encontrada');
      if ((b.confirmar || '').trim() !== actual.nombre.trim()) throw new HttpError(400, 'Escribe el nombre exacto de la competición para confirmar');
      await sql(env, `DELETE FROM competiciones WHERE id=$1::int`, [id]);
      return json({ ok: true });
    }
  }
  if ((m = ruta.match(/^competiciones\/(\d+)\/duplicar$/)) && metodo === 'POST') {
    const id = Number(m[1]);
    const b = await cuerpo(req);
    const orig = await uno(env, `SELECT * FROM competiciones WHERE id=$1::int`, [id]);
    if (!orig) throw new HttpError(404, 'Competición no encontrada');
    const fecha = texto(b.fecha, 10, true, 'la fecha');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new HttpError(400, 'Fecha no válida');
    const nueva = await uno(
      env,
      `INSERT INTO competiciones (nombre, fecha, hora, lugar, codigo_juez) SELECT $2, $3::date, hora, lugar, $4 FROM competiciones WHERE id=$1::int RETURNING id`,
      [id, texto(b.nombre, 100) || orig.nombre, fecha, await nuevoCodigo(env)]
    );
    const cats = await sql(env, `SELECT * FROM categorias WHERE competicion_id=$1::int ORDER BY orden, id`, [id]);
    for (const c of cats) {
      const nc = await uno(
        env,
        `INSERT INTO categorias (competicion_id, nombre, anio_desde, anio_hasta, sexo, clasificacion, puntuacion_general, puntos_max, puntos_min, orden)
         VALUES ($1::int,$2,$3::int,$4::int,$5,$6,$7,$8::int,$9::int,$10::int) RETURNING id`,
        [nueva.id, c.nombre, c.anio_desde, c.anio_hasta, c.sexo, c.clasificacion, c.puntuacion_general, c.puntos_max, c.puntos_min, c.orden]
      );
      await sql(
        env,
        `INSERT INTO categoria_pruebas (categoria_id, prueba_id, intentos, orden, alturas) SELECT $2::int, prueba_id, intentos, orden, alturas FROM categoria_pruebas WHERE categoria_id=$1::int`,
        [c.id, nc.id]
      );
    }
    return json(nueva, 201);
  }
  if ((m = ruta.match(/^competiciones\/(\d+)\/datos$/)) && metodo === 'GET') {
    return json(await datosCompeticion(env, Number(m[1]), true));
  }

  // ---- Categorías ----
  if (ruta === 'categorias' && metodo === 'POST') {
    const b = await cuerpo(req);
    const compId = entero(b.competicion_id, { min: 1, campo: 'competición', nulo: false });
    if (!(await uno(env, `SELECT id FROM competiciones WHERE id=$1::int`, [compId]))) throw new HttpError(404, 'Competición no encontrada');
    const d = datosCategoria(b);
    const cat = await uno(
      env,
      `INSERT INTO categorias (competicion_id, nombre, anio_desde, anio_hasta, sexo, clasificacion, puntuacion_general, puntos_max, puntos_min, orden)
       VALUES ($1::int,$2,$3::int,$4::int,$5,$6,$7,$8::int,$9::int,(SELECT COALESCE(max(orden),0)+1 FROM categorias WHERE competicion_id=$1::int)) RETURNING id`,
      [compId, d.nombre, d.anio_desde, d.anio_hasta, d.sexo, d.clasificacion, d.puntuacion_general, d.puntos_max, d.puntos_min]
    );
    await guardarPruebasCategoria(env, cat.id, b.pruebas);
    return json(cat, 201);
  }
  if ((m = ruta.match(/^categorias\/(\d+)$/))) {
    const id = Number(m[1]);
    if (!(await uno(env, `SELECT id FROM categorias WHERE id=$1::int`, [id]))) throw new HttpError(404, 'Categoría no encontrada');
    if (metodo === 'PUT') {
      const b = await cuerpo(req);
      const d = datosCategoria(b);
      await guardarPruebasCategoria(env, id, b.pruebas); // valida primero, puede lanzar 409
      await sql(
        env,
        `UPDATE categorias SET nombre=$2, anio_desde=$3::int, anio_hasta=$4::int, sexo=$5, clasificacion=$6, puntuacion_general=$7, puntos_max=$8::int, puntos_min=$9::int WHERE id=$1::int`,
        [id, d.nombre, d.anio_desde, d.anio_hasta, d.sexo, d.clasificacion, d.puntuacion_general, d.puntos_max, d.puntos_min]
      );
      return json({ ok: true });
    }
    if (metodo === 'DELETE') {
      const n = await uno(env, `SELECT count(*)::int AS n FROM inscripciones WHERE categoria_id=$1::int`, [id]);
      if (n.n > 0) throw new HttpError(409, `No se puede borrar: la categoría ya tiene ${n.n} niño(s) inscrito(s).`);
      await sql(env, `DELETE FROM categorias WHERE id=$1::int`, [id]);
      return json({ ok: true });
    }
  }
  if ((m = ruta.match(/^categorias\/(\d+)\/mover$/)) && metodo === 'POST') {
    const b = await cuerpo(req);
    const id = Number(m[1]);
    const c = await uno(env, `SELECT * FROM categorias WHERE id=$1::int`, [id]);
    if (!c) throw new HttpError(404, 'Categoría no encontrada');
    const lista = await sql(env, `SELECT id FROM categorias WHERE competicion_id=$1::int ORDER BY orden, id`, [c.competicion_id]);
    const ids = lista.map((x) => x.id);
    const i = ids.indexOf(id);
    const j = b.dir === 'arriba' ? i - 1 : i + 1;
    if (j >= 0 && j < ids.length) [ids[i], ids[j]] = [ids[j], ids[i]];
    for (let k = 0; k < ids.length; k++) await sql(env, `UPDATE categorias SET orden=$2::int WHERE id=$1::int`, [ids[k], k]);
    return json({ ok: true });
  }

  // ---- Historial de una competición (auditoría) ----
  if ((m = ruta.match(/^competiciones\/(\d+)\/historial$/)) && metodo === 'GET') {
    return json(
      await sql(
        env,
        `SELECT h.registrado_en, h.operacion, h.intento, h.valor, h.estado, h.detalle, h.dispositivo, a.nombre, a.apellidos, p.nombre AS prueba, c.nombre AS categoria
           FROM marcas_historial h
           JOIN inscripciones i ON i.id = h.inscripcion_id
           JOIN atletas a ON a.id = i.atleta_id
           JOIN categoria_pruebas cp ON cp.id = h.categoria_prueba_id
           JOIN pruebas p ON p.id = cp.prueba_id
           JOIN categorias c ON c.id = i.categoria_id
          WHERE c.competicion_id = $1::int
          ORDER BY h.id DESC LIMIT 300`,
        [Number(m[1])]
      )
    );
  }

  throw new HttpError(404, 'No encontrado');
}

// ---------------------------------------------------------------------
//  API jueces
// ---------------------------------------------------------------------
async function competicionDelJuez(env, s) {
  const c = await uno(
    env,
    `SELECT id, nombre, to_char(fecha,'YYYY-MM-DD') AS fecha, to_char(hora,'HH24:MI') AS hora, lugar, estado, codigo_juez FROM competiciones WHERE id=$1::int`,
    [s.c]
  );
  if (!c || !igualSeguro(c.codigo_juez.toUpperCase(), String(s.k).toUpperCase()))
    throw new HttpError(401, 'El código de esta competición ha cambiado. Vuelve a entrar.');
  delete c.codigo_juez;
  return c;
}

function exigirAbierta(comp) {
  if (comp.estado === 'finalizada')
    throw new HttpError(423, 'La competición está finalizada. Pide a un admin que la reabra para hacer cambios.');
}

async function categoriaDelJuez(env, comp, categoriaId) {
  const cat = await uno(env, `SELECT * FROM categorias WHERE id=$1::int AND competicion_id=$2::int`, [categoriaId, comp.id]);
  if (!cat) throw new HttpError(404, 'Esa categoría no pertenece a esta competición');
  return cat;
}

const normal = (col) => `translate(lower(${col}),'áéíóúàèìòùäëïöüâêîôûñç','aeiouaeiouaeiouaeiounc')`;

async function apiJuez(req, env, ruta) {
  const metodo = req.method;

  if (ruta === 'login' && metodo === 'POST') {
    const b = await cuerpo(req);
    await new Promise((r) => setTimeout(r, 500));
    const codigo = String(b.codigo || '').toUpperCase().replace(/\s/g, '');
    if (codigo.length < 4) throw new HttpError(400, 'Escribe el código de la competición');
    const c = await uno(
      env,
      `SELECT id, nombre, to_char(fecha,'YYYY-MM-DD') AS fecha, to_char(hora,'HH24:MI') AS hora, lugar, estado, codigo_juez
         FROM competiciones WHERE upper(codigo_juez)=$1 AND estado <> 'finalizada' ORDER BY id DESC LIMIT 1`,
      [codigo]
    );
    if (!c) throw new HttpError(401, 'Código incorrecto o competición finalizada');
    const token = await firmar(env, { r: 'juez', c: c.id, k: c.codigo_juez, exp: Date.now() + 3 * 864e5 });
    delete c.codigo_juez;
    return json({ token, competicion: c });
  }

  const s = await sesion(req, env, 'juez');
  const comp = await competicionDelJuez(env, s);
  let m;

  if (ruta === 'competicion' && metodo === 'GET') {
    const categorias = await categoriasDe(env, comp.id);
    const cuentas = await sql(
      env,
      `SELECT i.categoria_id, count(*)::int AS n FROM inscripciones i JOIN categorias c ON c.id=i.categoria_id WHERE c.competicion_id=$1::int GROUP BY 1`,
      [comp.id]
    );
    for (const c of categorias) c.n_inscritos = (cuentas.find((x) => x.categoria_id === c.id) || {}).n || 0;
    return json({ competicion: comp, categorias });
  }

  if ((m = ruta.match(/^categoria\/(\d+)$/)) && metodo === 'GET') {
    const cat = await categoriaDelJuez(env, comp, Number(m[1]));
    const pruebas = await sql(
      env,
      `SELECT cp.id AS cp_id, p.id AS prueba_id, p.nombre, p.medida, COALESCE(cp.intentos, p.intentos) AS intentos,
              array_to_string(cp.alturas, ',') AS alturas_txt
         FROM categoria_pruebas cp JOIN pruebas p ON p.id=cp.prueba_id WHERE cp.categoria_id=$1::int ORDER BY cp.orden, cp.id`,
      [cat.id]
    );
    for (const p of pruebas) {
      p.alturas = leerAlturas(p.alturas_txt);
      delete p.alturas_txt;
    }
    const inscritos = await sql(
      env,
      `SELECT i.id AS inscripcion_id, i.client_uuid, i.dorsal, a.id AS atleta_id, a.nombre, a.apellidos, a.anio_nacimiento, a.sexo
         FROM inscripciones i JOIN atletas a ON a.id=i.atleta_id WHERE i.categoria_id=$1::int ORDER BY i.orden NULLS LAST, i.id`,
      [cat.id]
    );
    const marcas = await sql(
      env,
      `SELECT m.inscripcion_id, m.categoria_prueba_id, m.intento, m.valor, m.estado, m.detalle, m.version, m.dispositivo
         FROM marcas m JOIN inscripciones i ON i.id=m.inscripcion_id WHERE i.categoria_id=$1::int`,
      [cat.id]
    );
    return json({ competicion: comp, categoria: cat, pruebas, inscritos, marcas, generado: new Date().toISOString() });
  }

  if (ruta === 'buscar' && metodo === 'GET') {
    const url = new URL(req.url);
    const q = texto(url.searchParams.get('q'), 60);
    const catId = entero(url.searchParams.get('categoria_id'), { min: 1, campo: 'categoría', nulo: false });
    await categoriaDelJuez(env, comp, catId);
    if (!q || q.length < 2) return json([]);
    const partes = q
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 4);
    const conds = partes.map((_, i) => `${normal("a.nombre || ' ' || COALESCE(a.apellidos,'')")} LIKE '%' || $${i + 2} || '%'`).join(' AND ');
    return json(
      await sql(
        env,
        `SELECT a.id AS atleta_id, a.nombre, a.apellidos, a.anio_nacimiento, a.sexo,
                EXISTS (SELECT 1 FROM inscripciones i WHERE i.atleta_id=a.id AND i.categoria_id=$1::int) AS ya_inscrito
           FROM atletas a WHERE ${conds} ORDER BY a.nombre, a.apellidos LIMIT 8`,
        [catId, ...partes]
      )
    );
  }

  if (ruta === 'inscribir' && metodo === 'POST') {
    exigirAbierta(comp);
    const b = await cuerpo(req);
    const cat = await categoriaDelJuez(env, comp, entero(b.categoria_id, { min: 1, campo: 'categoría', nulo: false }));
    if (!UUID_RE.test(b.client_uuid || '')) throw new HttpError(400, 'Falta el identificador de la inscripción');
    const dorsal = texto(b.dorsal, 10);
    const devolver = async (where, params) =>
      uno(
        env,
        `SELECT i.id AS inscripcion_id, i.client_uuid, i.dorsal, i.categoria_id, a.id AS atleta_id, a.nombre, a.apellidos, a.anio_nacimiento, a.sexo
           FROM inscripciones i JOIN atletas a ON a.id=i.atleta_id WHERE ${where}`,
        params
      );

    // 1) Reintento de la misma petición: devolver lo que ya se guardó
    const previa = await devolver(`i.client_uuid=$1::uuid`, [b.client_uuid]);
    if (previa) {
      if (previa.categoria_id !== cat.id) throw new HttpError(409, 'Identificador de inscripción repetido');
      return json({ inscripcion: previa, repetida: true });
    }

    // 2) Atleta: existente, o nuevo (evitando duplicados por nombre + año)
    let atletaId;
    if (b.atleta_id) {
      atletaId = entero(b.atleta_id, { min: 1, campo: 'atleta', nulo: false });
      if (!(await uno(env, `SELECT id FROM atletas WHERE id=$1::int`, [atletaId]))) throw new HttpError(404, 'Atleta no encontrado');
    } else {
      const a = b.atleta || {};
      const nombre = texto(a.nombre, 60, true, 'el nombre');
      const apellidos = texto(a.apellidos, 80);
      const anio = entero(a.anio_nacimiento, { min: 1900, max: 2100, campo: 'año de nacimiento' });
      const sexo = opcion(a.sexo, ['masculino', 'femenino'], cat.sexo === 'mixto' ? null : cat.sexo);
      const aUuid = UUID_RE.test(a.client_uuid || '') ? a.client_uuid : b.client_uuid;
      // Un mismo niño (nombre + apellidos + año) solo existe una vez: lo garantiza un índice único,
      // así dos jueces que lo apuntan a la vez no crean dos fichas.
      const nuevo = await uno(
        env,
        `INSERT INTO atletas (nombre, apellidos, anio_nacimiento, sexo, client_uuid) VALUES ($1,$2,$3::int,$4,$5::uuid)
         ON CONFLICT DO NOTHING RETURNING id`,
        [nombre, apellidos, anio, sexo, aUuid]
      );
      if (nuevo) atletaId = nuevo.id;
      else {
        const igual = await uno(
          env,
          `SELECT id FROM atletas a
            WHERE a.client_uuid = $4::uuid
               OR (${normal('a.nombre')} = ${normal('$1::text')}
                   AND ${normal("COALESCE(a.apellidos,'')")} = ${normal("COALESCE($2::text,'')")}
                   AND COALESCE(a.anio_nacimiento, 0) = COALESCE($3::int, 0))
            ORDER BY (a.client_uuid = $4::uuid) DESC NULLS LAST, id LIMIT 1`,
          [nombre, apellidos, anio, aUuid]
        );
        if (!igual) throw new HttpError(500, 'No se pudo guardar el atleta');
        atletaId = igual.id;
      }
    }

    // 3) Inscripción (si otro juez ya lo inscribió, se devuelve esa)
    try {
      await sql(
        env,
        `INSERT INTO inscripciones (categoria_id, atleta_id, dorsal, client_uuid, orden)
         VALUES ($1::int,$2::int,$3,$4::uuid,(SELECT max(orden)+1 FROM inscripciones WHERE categoria_id=$1::int))
         ON CONFLICT (categoria_id, atleta_id) DO UPDATE SET dorsal = COALESCE(inscripciones.dorsal, EXCLUDED.dorsal)`,
        [cat.id, atletaId, dorsal, b.client_uuid]
      );
    } catch (e) {
      if (e.pgCode !== '23505') throw e; // carrera con el mismo client_uuid: se resuelve abajo
    }
    const fila = (await devolver(`i.client_uuid=$1::uuid`, [b.client_uuid])) || (await devolver(`i.categoria_id=$1::int AND i.atleta_id=$2::int`, [cat.id, atletaId]));
    return json({ inscripcion: fila, fusionada: fila.client_uuid !== b.client_uuid });
  }

  if ((m = ruta.match(/^inscripcion\/(\d+)$/))) {
    exigirAbierta(comp);
    const id = Number(m[1]);
    const ins = await uno(
      env,
      `SELECT i.*, c.competicion_id FROM inscripciones i JOIN categorias c ON c.id=i.categoria_id WHERE i.id=$1::int`,
      [id]
    );
    if (!ins || ins.competicion_id !== comp.id) throw new HttpError(404, 'Inscripción no encontrada');
    if (metodo === 'DELETE') {
      const n = await uno(env, `SELECT count(*)::int AS n FROM marcas WHERE inscripcion_id=$1::int`, [id]);
      if (n.n > 0) throw new HttpError(409, `No se puede quitar: ya tiene ${n.n} marca(s). Borra antes sus marcas.`);
      await sql(env, `DELETE FROM inscripciones i WHERE i.id=$1::int AND NOT EXISTS (SELECT 1 FROM marcas m WHERE m.inscripcion_id=i.id)`, [id]);
      return json({ ok: true });
    }
    if (metodo === 'PUT') {
      const b = await cuerpo(req);
      await sql(env, `UPDATE inscripciones SET dorsal=$2 WHERE id=$1::int`, [id, texto(b.dorsal, 10)]);
      if (b.nombre !== undefined) {
        await sql(
          env,
          `UPDATE atletas SET nombre=$2, apellidos=$3, anio_nacimiento=$4::int, sexo=$5 WHERE id=$1::int`,
          [
            ins.atleta_id,
            texto(b.nombre, 60, true, 'el nombre'),
            texto(b.apellidos, 80),
            entero(b.anio_nacimiento, { min: 1900, max: 2100, campo: 'año de nacimiento' }),
            opcion(b.sexo, ['masculino', 'femenino'], null),
          ]
        );
      }
      return json({ ok: true });
    }
  }

  if (ruta === 'orden' && metodo === 'PUT') {
    exigirAbierta(comp);
    const b = await cuerpo(req);
    const cat = await categoriaDelJuez(env, comp, entero(b.categoria_id, { min: 1, campo: 'categoría', nulo: false }));
    const ids = (Array.isArray(b.inscripciones) ? b.inscripciones : []).map((x) => entero(x, { min: 1, campo: 'inscripción', nulo: false }));
    if (new Set(ids).size !== ids.length) throw new HttpError(400, 'Orden con niños repetidos');
    await sql(
      env,
      `UPDATE inscripciones i SET orden = x.pos FROM unnest($2::int[]) WITH ORDINALITY AS x(id, pos) WHERE i.id = x.id AND i.categoria_id = $1::int`,
      [cat.id, '{' + ids.join(',') + '}']
    );
    return json({ ok: true });
  }

  if (ruta === 'alturas' && metodo === 'PUT') {
    exigirAbierta(comp);
    const b = await cuerpo(req);
    const cpId = entero(b.categoria_prueba_id, { min: 1, campo: 'prueba', nulo: false });
    const cp = await uno(
      env,
      `SELECT cp.id, p.medida, c.competicion_id FROM categoria_pruebas cp JOIN pruebas p ON p.id=cp.prueba_id JOIN categorias c ON c.id=cp.categoria_id WHERE cp.id=$1::int`,
      [cpId]
    );
    if (!cp || cp.competicion_id !== comp.id) throw new HttpError(404, 'Prueba no encontrada en esta competición');
    if (cp.medida !== 'altura') throw new HttpError(400, 'Esta prueba no es de altura');
    const anadir = (Array.isArray(b.anadir) ? b.anadir : []).map(Number);
    for (const h of anadir) if (!(h > 0 && h < 10)) throw new HttpError(400, 'Altura no válida');
    if (anadir.length) {
      await sql(
        env,
        `UPDATE categoria_pruebas SET alturas = (SELECT COALESCE(array_agg(DISTINCT x ORDER BY x), '{}') FROM unnest(alturas || $2::numeric(5,2)[]) x) WHERE id=$1::int`,
        [cpId, '{' + anadir.map((h) => (Math.round(h * 100) / 100).toFixed(2)).join(',') + '}']
      );
    }
    if (b.quitar !== undefined && b.quitar !== null) {
      const h = Math.round(Number(b.quitar) * 100) / 100;
      const n = await uno(env, `SELECT count(*)::int AS n FROM marcas WHERE categoria_prueba_id=$1::int AND intento=$2::int`, [cpId, Math.round(h * 100)]);
      if (n.n > 0) throw new HttpError(409, `No se puede quitar ${h.toFixed(2)}: ya hay saltos apuntados en esa altura.`);
      await sql(env, `UPDATE categoria_pruebas SET alturas = array_remove(alturas, $2::numeric(5,2)) WHERE id=$1::int`, [cpId, h.toFixed(2)]);
    }
    const r = await uno(env, `SELECT array_to_string(alturas, ',') AS t FROM categoria_pruebas WHERE id=$1::int`, [cpId]);
    return json({ ok: true, alturas: leerAlturas(r.t) });
  }

  if (ruta === 'marca' && metodo === 'PUT') {
    exigirAbierta(comp);
    const b = await cuerpo(req);
    const cpId = entero(b.categoria_prueba_id, { min: 1, campo: 'prueba', nulo: false });
    let intento = entero(b.intento, { min: 0, max: 1000, campo: 'intento', nulo: false });
    const version = entero(b.version, { min: 0, campo: 'versión', nulo: false });
    const borrar = !!b.borrar;
    let estado = borrar ? null : opcion(b.estado, ['valida', 'nulo', 'no_presentado', 'descalificado', 'pasa', 'en_curso'], 'valida');
    let valor = null;
    let detalle = null;
    const dispositivo = texto(b.dispositivo, 60);

    // Resolver la inscripción (por id o por el identificador del móvil) y comprobar que todo encaja
    let insId = entero(b.inscripcion_id, { min: 1, campo: 'inscripción' });
    if (!insId) {
      if (!UUID_RE.test(b.inscripcion_uuid || '')) throw new HttpError(400, 'Falta la inscripción');
      const r = await uno(env, `SELECT id FROM inscripciones WHERE client_uuid=$1::uuid`, [b.inscripcion_uuid]);
      if (!r) throw new HttpError(404, 'La inscripción de este niño aún no está guardada');
      insId = r.id;
    }
    const chk = await uno(
      env,
      `SELECT i.id, c.competicion_id, COALESCE(cp.intentos, p.intentos) AS intentos, p.medida
         FROM inscripciones i
         JOIN categorias c ON c.id = i.categoria_id
         JOIN categoria_pruebas cp ON cp.categoria_id = i.categoria_id AND cp.id = $2::int
         JOIN pruebas p ON p.id = cp.prueba_id
        WHERE i.id = $1::int`,
      [insId, cpId]
    );
    if (!chk || chk.competicion_id !== comp.id) throw new HttpError(400, 'Ese niño no está en la categoría de esta prueba');
    if (chk.medida === 'altura') {
      // intento = altura en centímetros · detalle = O, XO, XXO, X, XX, XXX, -, X-, XX-
      if (!borrar) {
        if (estado === 'no_presentado' || estado === 'descalificado') {
          if (intento !== 0) throw new HttpError(400, 'No presentado/descalificado va sin altura');
        } else {
          detalle = String(b.detalle || '').toUpperCase();
          if (!RE_ALTURA.test(detalle)) throw new HttpError(400, 'Intentos de altura no válidos');
          valor = Math.round(Number(b.valor) * 100) / 100;
          if (!(valor > 0 && valor < 10)) throw new HttpError(400, 'Altura no válida');
          if (intento !== Math.round(valor * 100)) throw new HttpError(400, 'La altura no coincide');
          estado = detalle.includes('O') ? 'valida' : detalle.endsWith('-') ? 'pasa' : detalle === 'XXX' ? 'nulo' : 'en_curso';
        }
      }
    } else {
      if (intento < 1 || intento > chk.intentos) throw new HttpError(400, `Esta prueba solo tiene ${chk.intentos} intento(s)`);
      if (!borrar && !['valida', 'nulo', 'no_presentado', 'descalificado'].includes(estado)) throw new HttpError(400, 'Estado no válido');
      if (!borrar && estado === 'valida') {
        valor = Number(b.valor);
        if (!Number.isFinite(valor) || valor <= 0 || valor >= 100000) throw new HttpError(400, 'Marca no válida');
        valor = Math.round(valor * 1000) / 1000;
      }
    }

    const COLS = `inscripcion_id, categoria_prueba_id, intento, valor, estado, detalle, version, dispositivo, to_char(actualizado_en,'HH24:MI:SS') AS hora`;
    const actual = () => uno(env, `SELECT ${COLS} FROM marcas WHERE inscripcion_id=$1::int AND categoria_prueba_id=$2::int AND intento=$3::int`, [insId, cpId, intento]);
    const igual = (f) =>
      f && f.estado === estado && (f.detalle || null) === detalle && (f.valor === null ? valor === null : valor !== null && Math.abs(Number(f.valor) - valor) < 0.0005);
    const conflicto = (f) => json({ conflicto: true, actual: f, inscripcion_id: insId }, 409);

    if (borrar) {
      const r = await uno(
        env,
        `DELETE FROM marcas WHERE inscripcion_id=$1::int AND categoria_prueba_id=$2::int AND intento=$3::int AND version=$4::int RETURNING id`,
        [insId, cpId, intento, version]
      );
      if (r) return json({ ok: true, marca: null, inscripcion_id: insId });
      const f = await actual();
      if (!f) return json({ ok: true, marca: null, inscripcion_id: insId }); // ya estaba borrada
      return conflicto(f);
    }

    if (version === 0) {
      const r = await uno(
        env,
        `INSERT INTO marcas (inscripcion_id, categoria_prueba_id, intento, valor, estado, dispositivo, detalle)
         VALUES ($1::int,$2::int,$3::int,$4::numeric,$5,$6,$7)
         ON CONFLICT (inscripcion_id, categoria_prueba_id, intento) DO NOTHING
         RETURNING ${COLS}`,
        [insId, cpId, intento, valor, estado, dispositivo, detalle]
      );
      if (r) return json({ ok: true, marca: r, inscripcion_id: insId });
    } else {
      const r = await uno(
        env,
        `UPDATE marcas SET valor=$4::numeric, estado=$5, dispositivo=$6, detalle=$8, version=version+1, actualizado_en=now()
          WHERE inscripcion_id=$1::int AND categoria_prueba_id=$2::int AND intento=$3::int AND version=$7::int
          RETURNING ${COLS}`,
        [insId, cpId, intento, valor, estado, dispositivo, version, detalle]
      );
      if (r) return json({ ok: true, marca: r, inscripcion_id: insId });
    }
    // No se aplicó: alguien cambió esa casilla antes.
    const f = await actual();
    if (igual(f)) return json({ ok: true, marca: f, inscripcion_id: insId }); // reintento de lo mismo
    return conflicto(f);
  }

  throw new HttpError(404, 'No encontrado');
}

// ---------------------------------------------------------------------
//  Recursos estáticos: manifest, icono, service worker
// ---------------------------------------------------------------------
const ICONO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="#0b5cad"/><path d="M96 352c40-96 112-160 208-176" stroke="#fff" stroke-width="28" fill="none" stroke-linecap="round"/><circle cx="352" cy="160" r="44" fill="#ffcf33"/><path d="M96 400h320" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-dasharray="40 28"/></svg>`;

const MANIFEST = {
  name: 'Atletismo · C.E. Colivenc',
  short_name: 'Atletismo',
  start_url: '/',
  display: 'standalone',
  background_color: '#f4f6fa',
  theme_color: '#0b5cad',
  lang: 'es',
  icons: [{ src: '/icono.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
};

const SW = `
const CACHE = 'atletismo-v__VERSION__';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/icono.svg', '/manifest.webmanifest'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r.ok && (url.pathname === '/' || url.pathname === '/icono.svg' || url.pathname === '/manifest.webmanifest')) {
        const copia = r.clone();
        caches.open(CACHE).then((c) => c.put(url.pathname, copia));
      }
      return r;
    }).catch(() => caches.match(url.pathname === '/' || url.pathname === '/index.html' ? '/' : e.request).then((r) => r || caches.match('/')))
  );
});
`;

// ---------------------------------------------------------------------
//  Entrada
// ---------------------------------------------------------------------
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p.startsWith('/api/')) {
        const resto = p.slice(5).replace(/\/+$/, '');
        if (resto.startsWith('publico/')) return await apiPublica(req, env, resto.slice(8));
        if (resto.startsWith('admin/')) return await apiAdmin(req, env, resto.slice(6));
        if (resto.startsWith('juez/')) return await apiJuez(req, env, resto.slice(5));
        if (resto === 'salud') {
          await sql(env, 'SELECT 1');
          return json({ ok: true, version: APP_VERSION });
        }
        throw new HttpError(404, 'No encontrado');
      }
      if (p === '/manifest.webmanifest')
        return new Response(JSON.stringify(MANIFEST), { headers: { 'Content-Type': 'application/manifest+json' } });
      if (p === '/icono.svg')
        return new Response(ICONO, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' } });
      if (p === '/sw.js')
        return new Response(SW.replace('__VERSION__', APP_VERSION), { headers: { 'Content-Type': 'application/javascript', 'Cache-Control': 'no-cache' } });
      if (p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
      return new Response(APP_HTML, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Robots-Tag': 'noindex',
          'Referrer-Policy': 'same-origin',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message, ...(err.extra || {}) }, err.status);
      console.error('Error interno:', err);
      const msg = err.pgCode === '23505' ? 'Ese dato ya existe' : err.pgCode === '22P02' ? 'Dato con formato no válido' : 'Error interno del servidor';
      return json({ error: msg }, 500);
    }
  },
};
