// =====================================================================
//  Interfaz · Atletismo C.E. Colivenc
// =====================================================================
const CLUB = 'Centre Esportiu Colivenc';
const N = Nucleo;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const app = $('#app');

const LS = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (e) {
      aviso('⚠️ El móvil no tiene espacio para guardar datos. Libera espacio.', 6000);
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

let toastT;
function aviso(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('ver');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('ver'), ms);
}

async function api(ruta, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  let res;
  try {
    res = await fetch('/api/' + ruta, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, cache: 'no-store' });
  } catch (e) {
    const err = new Error('Sin conexión');
    err.red = true;
    throw err;
  }
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) {
    const err = new Error(data.error || `Error ${res.status}`);
    err.status = res.status;
    err.data = data;
    // Errores del servidor: se reintentan, pero NO se presentan como «sin conexión»
    if (res.status >= 500 || res.status === 408 || res.status === 429) err.reintentable = true;
    if ([502, 504, 408, 522, 524].includes(res.status)) err.red = true;
    throw err;
  }
  return data;
}

const fechaBonita = (f) => {
  if (!f) return '';
  const [y, m, d] = f.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};
const SEXO = { masculino: 'Masculino', femenino: 'Femenino', mixto: 'Mixto' };
const ESTADO_COMP = { preparacion: ['En preparación', 'gris'], en_curso: ['En curso', 'verde'], finalizada: ['Finalizada', 'gris'] };
const anios = (c) => (c.anio_desde && c.anio_hasta ? (c.anio_desde === c.anio_hasta ? `${c.anio_desde}` : `${c.anio_desde}–${c.anio_hasta}`) : c.anio_desde || c.anio_hasta || '');
const nombreCompleto = (a) => [a.nombre, a.apellidos].filter(Boolean).join(' ');

// ---------------------------------------------------------------------
//  Hoja inferior (modal)
// ---------------------------------------------------------------------
let alCerrarHoja = null;
let generacionHoja = 0;
function abrirHoja(html, alCerrar) {
  generacionHoja++;
  const h = $('#hoja');
  h.innerHTML = '<div class="asa"></div>' + html;
  $('#fondo-hoja').style.display = 'block';
  requestAnimationFrame(() => h.classList.add('abierta'));
  alCerrarHoja = alCerrar || null;
  return h;
}
function cerrarHoja() {
  const h = $('#hoja');
  if (!h.classList.contains('abierta')) return;
  h.classList.remove('abierta');
  $('#fondo-hoja').style.display = 'none';
  const f = alCerrarHoja;
  alCerrarHoja = null;
  const gen = generacionHoja;
  setTimeout(() => {
    if (gen === generacionHoja && !h.classList.contains('abierta')) h.innerHTML = '';
  }, 250);
  if (f) f();
}
const hojaAbierta = () => $('#hoja').classList.contains('abierta');
$('#fondo-hoja').addEventListener('click', cerrarHoja);

function confirmar(titulo, texto, { si = 'Sí', no = 'Cancelar', peligro = false } = {}) {
  return new Promise((ok) => {
    let respondido = false;
    const h = abrirHoja(
      `<h3>${esc(titulo)}</h3><p class="suave">${texto}</p>
       <div class="grid2"><button class="btn" data-r="0">${esc(no)}</button><button class="btn ${peligro ? 'peligro' : 'prim'}" data-r="1">${esc(si)}</button></div>`,
      () => !respondido && ok(false)
    );
    $$('[data-r]', h).forEach((b) =>
      b.addEventListener('click', () => {
        respondido = true;
        cerrarHoja();
        ok(b.dataset.r === '1');
      })
    );
  });
}

// ---------------------------------------------------------------------
//  Cabecera y navegación
// ---------------------------------------------------------------------
let destinoAtras = null;
function cabecera(titulo, atras) {
  $('#titulo').textContent = titulo;
  document.title = titulo === 'Atletismo' ? 'Atletismo · C.E. Colivenc' : `${titulo} · Atletismo`;
  destinoAtras = atras || null;
  $('#btn-atras').hidden = !atras;
}
$('#btn-atras').addEventListener('click', () => {
  if (hojaAbierta()) return cerrarHoja();
  if (destinoAtras) location.hash = destinoAtras;
});

let temporizador = null;
function cadaRato(fn, ms) {
  clearInterval(temporizador);
  temporizador = setInterval(() => {
    if (document.visibilityState === 'visible') fn();
  }, ms);
}

function router() {
  clearInterval(temporizador);
  if (hojaAbierta()) cerrarHoja();
  const partes = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
  $('#estado-sync').hidden = partes[0] !== 'juez';
  window.scrollTo(0, 0);
  const [a, b, c, d] = partes;
  if (!a) return vistaInicio();
  if (a === 'directo') return b ? (c === 'imprimir' ? vistaImprimir(+b) : vistaDirecto(+b)) : vistaListaDirecto();
  if (a === 'juez') {
    if (b === 'cat' && c) return vistaJuezCategoria(+c, d);
    if (b === 'cats') return vistaJuezCategorias();
    return vistaJuezLogin();
  }
  if (a === 'admin') {
    if (b === 'c' && c) return vistaAdminCompeticion(+c);
    if (b === 'pruebas') return vistaAdminPruebas();
    return vistaAdminInicio();
  }
  location.hash = '#/';
}
window.addEventListener('hashchange', router);

// ---------------------------------------------------------------------
//  Inicio
// ---------------------------------------------------------------------
function vistaInicio() {
  cabecera('Atletismo');
  app.innerHTML = `
    <div class="portada">
      <img class="logo" src="/icono.svg" alt="">
      <h2>${esc(CLUB)}</h2>
      <p class="suave">Resultados de las competiciones del club</p>
    </div>
    <a class="opcion-grande" href="#/directo"><span class="ico">📣</span><span><b>Resultados en directo</b><span class="suave">Para familias y atletas</span></span></a>
    <a class="opcion-grande" href="#/juez"><span class="ico">📝</span><span><b>Soy juez</b><span class="suave">Apuntar niños y marcas</span></span></a>
    <a class="opcion-grande" href="#/admin"><span class="ico">⚙️</span><span><b>Administración</b><span class="suave">Crear y preparar competiciones</span></span></a>`;
}

// =====================================================================
//  RESULTADOS EN DIRECTO (padres)
// =====================================================================
async function vistaListaDirecto() {
  cabecera('Resultados', '#/');
  app.innerHTML = '<div class="cargando">Cargando competiciones…</div>';
  let lista;
  try {
    lista = await api('publico/competiciones');
    LS.set('cache_publico_lista', lista);
  } catch (e) {
    lista = LS.get('cache_publico_lista', null);
    if (!lista) return (app.innerHTML = `<div class="aviso mal">No se pudieron cargar las competiciones. ${esc(e.message)}</div>`);
  }
  if (!lista.length) return (app.innerHTML = '<div class="vacio">Todavía no hay competiciones.</div>');
  app.innerHTML = lista
    .map((c) => {
      const [t, cl] = ESTADO_COMP[c.estado];
      return `<a class="lista-item" href="#/directo/${c.id}">
        <div class="crece"><div class="nom">${esc(c.nombre)}</div><div class="peq suave">${esc(fechaBonita(c.fecha))}${c.lugar ? ' · ' + esc(c.lugar) : ''}</div></div>
        <span class="etq ${cl}">${c.estado === 'en_curso' ? '● En directo' : t}</span></a>`;
    })
    .join('');
}

// Construye la vista de resultados para una categoría a partir de los datos públicos
function prepararDatos(d) {
  const marcasPor = new Map();
  for (const m of d.marcas) {
    const k = m.inscripcion_id + '|' + m.categoria_prueba_id;
    if (!marcasPor.has(k)) marcasPor.set(k, []);
    marcasPor.get(k).push(m);
  }
  const atletasDe = (catId) => d.atletas.filter((a) => a.categoria_id === catId).map((a) => ({ ...a, id: a.inscripcion_id }));
  const marcasDe = (a, p) => marcasPor.get(a.id + '|' + p.cp_id) || [];
  const seriesPor = new Map((d.series || []).map((x) => [x.inscripcion_id + '|' + x.categoria_prueba_id, x]));
  const serieDe = (a, p) => seriesPor.get(a.id + '|' + p.cp_id) || null;
  return { atletasDe, marcasDe, serieDe };
}

const filaPos = (p) => `<div class="pos ${p && p <= 3 ? 'p' + p : ''}">${p || '–'}</div>`;

// Casillas de intentos (como en las hojas oficiales): una por intento, la mejor resaltada.
// En altura: una casilla por altura con sus O / X / –.
function casillasIntentos(p, ms, mejor) {
  if (p.medida === 'altura') {
    const info = N.infoAltura(ms);
    if (!info.alts.length) return '<div class="peq suave">Sin saltos todavía</div>';
    return `<div class="casillas">${info.alts
      .map((f) => {
        const chips = f.detalle
          .split('')
          .map((c) => `<span class="ch ${c === 'O' ? 'o' : c === 'X' ? 'x' : 'p'}">${c === '-' ? '–' : c}</span>`)
          .join('');
        return `<div class="casilla ${info.mejor !== null && Math.abs(f.altura - info.mejor) < 1e-9 ? 'mejor' : ''}"><b>${f.altura.toFixed(2)}</b><span class="chips-int">${chips}</span></div>`;
      })
      .join('')}</div>`;
  }
  const porIntento = new Map(ms.map((m) => [m.intento, m]));
  let marcada = false;
  return `<div class="casillas">${Array.from({ length: p.intentos }, (_, k) => {
    const m = porIntento.get(k + 1);
    let txt = '·';
    let cls = '';
    if (m) {
      if (m.estado === 'valida') {
        txt = N.fmtMarca(m.valor, p.medida, false);
        if (!marcada && mejor !== null && Math.abs(Number(m.valor) - mejor) < 1e-9) {
          cls = 'mejor';
          marcada = true;
        }
      } else {
        txt = m.estado === 'nulo' ? 'X' : m.estado === 'no_presentado' ? 'NP' : 'DQ';
        cls = 'nul';
      }
    }
    return `<div class="casilla ${cls} ${m ? '' : 'vacia'}"><span class="minitxt">${k >= 3 ? 'Mejora ' : ''}${k + 1}º</span><b>${esc(txt)}</b></div>`;
  }).join('')}</div>`;
}

function htmlPrueba(atletas, p, marcasDe, medallas, buscar, cfg, op = {}) {
  const cl = N.clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida, cfg);
  if (!cl.length) return '<div class="vacio">Aún no hay niños inscritos.</div>';
  const hayAlgo = cl.some((f) => f.r.tipo !== 'pendiente');
  const conDetalle = p.medida === 'altura' || p.intentos > 1;
  return (
    (hayAlgo ? '' : '<div class="aviso info">Esta prueba todavía no ha empezado.</div>') +
    (conDetalle && hayAlgo && !op.imprimir ? `<div class="fila no-imp" style="justify-content:flex-end;margin-bottom:8px"><button class="btn mini" data-detalles="1">${op.detalles ? 'Cerrar detalles' : 'Ver detalles'}</button></div>` : '') +
    cl
      .map((f) => {
        const ms = marcasDe(f.atleta, p).slice().sort((a, b) => a.intento - b.intento);
        const k = `${p.cp_id}:${f.atleta.id}`;
        const abierto = conDetalle && (op.detalles || (op.abiertos && op.abiertos.has(k)));
        const sc = op.serieDe ? op.serieDe(f.atleta, p) : null;
        const det = sc ? `Serie ${sc.serie} · calle ${sc.calle}` : '';
        const marca = f.r.tipo === 'marca' ? N.fmtMarca(f.r.valor, p.medida) : N.TEXTO_TIPO[f.r.tipo];
        const res = buscar && normaliza(f.atleta.nombre).includes(buscar);
        return `<div class="res ${res ? 'resaltado' : ''} ${conDetalle ? 'tocable' : ''} ${abierto ? 'abierto' : ''}" ${conDetalle ? `data-abrir="${k}"` : ''}>${filaPos(f.puesto)}
          <div class="crece"><div class="nom">${esc(f.atleta.nombre)}${f.atleta.dorsal ? ` <span class="minitxt">#${esc(f.atleta.dorsal)}</span>` : ''}</div>${det ? `<div class="det">${det}</div>` : ''}</div>
          <div style="text-align:right"><div class="marca ${f.r.tipo !== 'marca' ? 'suave' : ''}" style="${f.r.tipo !== 'marca' ? 'font-size:13px;font-weight:600' : ''}">${esc(marca)}</div>${cfg && f.puntos ? `<div class="det" style="font-weight:700;color:var(--azul2)">${f.puntos} pts</div>` : ''}</div>
          ${conDetalle ? `<span class="flecha no-imp">${abierto ? '▴' : '▾'}</span>` : ''}</div>
          ${abierto ? `<div class="det-int">${casillasIntentos(p, ms, f.r.tipo === 'marca' ? f.r.valor : null)}</div>` : ''}`;
      })
      .join('')
  );
}

function htmlGeneral(cat, atletas, marcasDe, buscar) {
  const cfg = N.cfgPuntos(cat);
  const g = N.clasificacionGeneral(atletas, cat.pruebas, marcasDe, cat.puntuacion_general, cfg);
  if (!g.length) return '<div class="vacio">Aún no hay niños inscritos.</div>';
  const sistema = cfg
    ? `Puntos del club: ${cfg.max} al 1º, ${cfg.max - 1} al 2º… y mínimo ${cfg.min} por prueba. Gana quien más suma`
    : cat.puntuacion_general === 'puntos_puesto'
      ? 'Puntos por puesto (gana quien más suma). Si falta una prueba, cuenta como último puesto'
      : 'Suma de puestos (gana quien menos suma). Si falta una prueba, cuenta como último puesto';
  if (!g.some((f) => f.tiene)) return '<div class="aviso info">La clasificación general aparecerá cuando haya marcas.</div>';
  return (
    `<div class="aviso info peq">${sistema}.</div>` +
    g
      .map((f) => {
        const res = buscar && normaliza(f.atleta.nombre).includes(buscar);
        const det = f.detalle.map((x) => `${esc(x.prueba.nombre)}: ${cfg ? (x.real ? x.real + 'º · ' : '') + x.puntos + ' pts' : x.puesto + 'º'}`).join(' · ');
        return `<div class="res ${res ? 'resaltado' : ''}">${filaPos(f.puesto)}
        <div class="crece"><div class="nom">${esc(f.atleta.nombre)}</div><div class="det">${det}</div></div>
        <div class="marca">${f.tiene ? f.total + (cfg || cat.puntuacion_general === 'puntos_puesto' ? ' pts' : '') : '—'}</div></div>`;
      })
      .join('')
  );
}

const normaliza = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

async function vistaDirecto(id) {
  cabecera('Resultados', '#/directo');
  app.innerHTML = '<div class="cargando">Cargando resultados…</div>';
  const estado = LS.get('directo_sel_' + id, {});
  let datos = null;
  let ultima = null;
  let buscar = '';
  const abiertos = new Set();
  let detalles = false;

  async function cargar() {
    try {
      datos = await api('publico/competicion/' + id);
      ultima = new Date();
      LS.set('cache_directo_' + id, datos);
    } catch (e) {
      if (!datos) datos = LS.get('cache_directo_' + id, null);
      if (!datos) {
        app.innerHTML = `<div class="aviso mal">No se pudieron cargar los resultados. ${esc(e.message)}</div>`;
        return;
      }
    }
    pintar();
  }

  function pintar() {
    const d = datos;
    cabecera(d.competicion.nombre, '#/directo');
    if (!d.categorias.length) {
      app.innerHTML = `<div class="tarjeta"><b>${esc(d.competicion.nombre)}</b><div class="suave">${esc(fechaBonita(d.competicion.fecha))}</div></div><div class="vacio">Todavía no hay categorías preparadas.</div>`;
      return;
    }
    if (!d.categorias.find((c) => c.id === estado.cat)) estado.cat = d.categorias[0].id;
    const cat = d.categorias.find((c) => c.id === estado.cat);
    const conGeneral = cat.clasificacion !== 'prueba' && cat.pruebas.length > 1;
    const tabs = [...(conGeneral ? [{ k: 'g', t: '🏆 General' }] : []), ...cat.pruebas.map((p) => ({ k: 'p' + p.cp_id, t: p.nombre }))];
    if (!tabs.find((t) => t.k === estado.tab)) estado.tab = tabs[0] && tabs[0].k;
    LS.set('directo_sel_' + id, estado);
    const { atletasDe, marcasDe, serieDe } = prepararDatos(d);
    const atletas = atletasDe(cat.id);
    let cuerpoHtml = '<div class="vacio">Esta categoría aún no tiene pruebas.</div>';
    if (estado.tab === 'g') cuerpoHtml = htmlGeneral(cat, atletas, marcasDe, buscar);
    else if (estado.tab) {
      const p = cat.pruebas.find((x) => 'p' + x.cp_id === estado.tab);
      cuerpoHtml = htmlPrueba(atletas, p, marcasDe, cat.clasificacion !== 'general', buscar, N.cfgPuntos(cat), { abiertos, detalles, serieDe });
    }
    const enDirecto = d.competicion.estado === 'en_curso';
    const yBuscar = document.activeElement && document.activeElement.id === 'buscar';
    // Resumen del niño buscado: todas sus pruebas de un vistazo
    let resumenBusqueda = '';
    if (buscar.length >= 3) {
      const encontrados = d.atletas.filter((a) => normaliza(a.nombre).includes(buscar)).slice(0, 4);
      for (const a0 of encontrados) {
        const c = d.categorias.find((k) => k.id === a0.categoria_id);
        if (!c) continue;
        const ats = atletasDe(c.id);
        const yo = ats.find((x) => x.id === a0.inscripcion_id);
        const cfg = N.cfgPuntos(c);
        const lineas = c.pruebas.map((p) => {
          const f = N.clasificarPrueba(ats, (x) => marcasDe(x, p), p.medida, cfg).find((x) => x.atleta === yo);
          const m = f.r.tipo === 'marca' ? N.fmtMarca(f.r.valor, p.medida) : f.r.tipo === 'pendiente' ? '—' : N.TEXTO_TIPO[f.r.tipo];
          return `<div class="fila" style="padding:5px 0;border-bottom:1px solid #eef1f5"><span class="crece">${esc(p.nombre)}</span><b>${esc(m)}</b><span class="etq gris" style="min-width:44px;text-align:center">${f.puesto ? f.puesto + 'º' : '–'}</span>${cfg ? `<span class="etq" style="min-width:52px;text-align:center">${f.puntos} pts</span>` : ''}</div>`;
        });
        let general = '';
        if (c.clasificacion !== 'prueba' && c.pruebas.length > 1) {
          const g = N.clasificacionGeneral(ats, c.pruebas, marcasDe, c.puntuacion_general, cfg).find((x) => x.atleta === yo);
          if (g && g.tiene) general = `<div class="fila" style="padding-top:8px"><b class="crece">🏆 General</b><b>${g.puesto}º</b><span class="etq verde">${g.total}${cfg || c.puntuacion_general === 'puntos_puesto' ? ' pts' : ''}</span></div>`;
        }
        resumenBusqueda += `<div class="tarjeta" style="border:2px solid var(--amarillo)"><div class="fila"><b class="crece">${esc(yo.nombre)}</b><span class="etq">${esc(c.nombre)}</span></div>${lineas.join('')}${general}</div>`;
      }
    }
    app.innerHTML = `
      <div class="fila no-imp" style="margin-bottom:10px">
        <div class="crece peq suave">${esc(fechaBonita(d.competicion.fecha))}${d.competicion.lugar ? ' · ' + esc(d.competicion.lugar) : ''}</div>
        ${enDirecto ? '<span class="etq verde">● En directo</span>' : `<span class="etq gris">${ESTADO_COMP[d.competicion.estado][0]}</span>`}
      </div>
      <input class="ent no-imp" id="buscar" type="search" placeholder="🔍 Buscar a mi hijo/a por nombre" value="${esc(buscar)}" style="margin-bottom:10px" autocomplete="off">
      ${resumenBusqueda}
      <div class="chips">${d.categorias.map((c) => `<button class="chip ${c.id === cat.id ? 'on' : ''}" data-cat="${c.id}">${esc(c.nombre)}${c.sexo !== 'mixto' ? ' ' + (c.sexo === 'masculino' ? '♂' : '♀') : ''}</button>`).join('')}</div>
      <div class="chips">${tabs.map((t) => `<button class="chip ${t.k === estado.tab ? 'on' : ''}" data-tab="${t.k}">${esc(t.t)}</button>`).join('')}</div>
      <div class="peq suave" style="margin:0 0 8px">${esc(cat.nombre)}${anios(cat) ? ' · ' + esc(anios(cat)) : ''} · ${SEXO[cat.sexo]} · ${atletas.length} niño(s)</div>
      ${cuerpoHtml}
      <div class="peq suave no-imp" style="text-align:center;margin-top:16px">${ultima ? 'Actualizado a las ' + ultima.toLocaleTimeString('es-ES') : 'Sin conexión: mostrando lo último guardado'}${enDirecto ? ' · se actualiza solo' : ''}</div>
      <div class="fila no-imp" style="margin-top:12px"><button class="btn crece" id="compartir">📤 Compartir enlace</button><a class="btn crece" href="#/directo/${id}/imprimir">🖨️ Imprimir</a></div>`;
    $$('[data-cat]').forEach((b) => b.addEventListener('click', () => ((estado.cat = +b.dataset.cat), (estado.tab = null), pintar())));
    $$('[data-tab]').forEach((b) => b.addEventListener('click', () => ((estado.tab = b.dataset.tab), pintar())));
    $$('[data-abrir]').forEach((b) =>
      b.addEventListener('click', () => {
        const k = b.dataset.abrir;
        abiertos.has(k) ? abiertos.delete(k) : abiertos.add(k);
        pintar();
      })
    );
    $$('[data-detalles]').forEach((b) => b.addEventListener('click', () => ((detalles = !detalles), abiertos.clear(), pintar())));
    const inp = $('#buscar');
    inp.addEventListener('input', () => {
      buscar = normaliza(inp.value.trim());
      // si el niño está en otra categoría, saltar a ella
      if (buscar.length >= 3) {
        const enEsta = atletas.some((a) => normaliza(a.nombre).includes(buscar));
        if (!enEsta) {
          const otro = d.atletas.find((a) => normaliza(a.nombre).includes(buscar));
          if (otro) {
            estado.cat = otro.categoria_id;
            estado.tab = null;
          }
        }
      }
      pintar();
    });
    if (yBuscar) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
    $('#compartir').addEventListener('click', async () => {
      const url = location.origin + '/#/directo/' + id;
      try {
        if (navigator.share) await navigator.share({ title: d.competicion.nombre, text: 'Resultados en directo', url });
        else {
          await navigator.clipboard.writeText(url);
          aviso('Enlace copiado');
        }
      } catch {}
    });
  }

  await cargar();
  cadaRato(cargar, 15000);
}

async function vistaImprimir(id) {
  cabecera('Imprimir', '#/directo/' + id);
  app.innerHTML = '<div class="cargando">Preparando…</div>';
  let d;
  try {
    d = await api('publico/competicion/' + id);
  } catch (e) {
    return (app.innerHTML = `<div class="aviso mal">${esc(e.message)}</div>`);
  }
  const { atletasDe, marcasDe, serieDe } = prepararDatos(d);
  let html = `<div class="no-imp fila" style="margin-bottom:12px"><button class="btn prim crece" onclick="window.print()">🖨️ Imprimir o guardar en PDF</button></div>
    <h2 style="margin:0">${esc(d.competicion.nombre)}</h2><p class="suave">${esc(CLUB)} · ${esc(fechaBonita(d.competicion.fecha))}${d.competicion.lugar ? ' · ' + esc(d.competicion.lugar) : ''}</p>`;
  for (const cat of d.categorias) {
    const atletas = atletasDe(cat.id);
    html += `<section class="imp-cat"><h2>${esc(cat.nombre)} <span class="suave peq">${esc(anios(cat))} · ${SEXO[cat.sexo]}</span></h2>`;
    if (cat.clasificacion !== 'prueba' && cat.pruebas.length > 1) html += `<h3>🏆 Clasificación general</h3>` + htmlGeneral(cat, atletas, marcasDe, '');
    for (const p of cat.pruebas) html += `<h3 style="margin-top:14px">${esc(p.nombre)}</h3>` + htmlPrueba(atletas, p, marcasDe, true, '', N.cfgPuntos(cat), { detalles: true, imprimir: true, serieDe });
    html += '</section>';
  }
  app.innerHTML = html;
}

// =====================================================================
//  JUECES
// =====================================================================
const SJ = () => LS.get('juez_sesion', null); // {token, competicion, nombre, dispositivo}
const dispositivo = () => {
  const s = SJ();
  return s ? `${s.nombre} (${s.dispositivo})` : 'desconocido';
};

// ---- Cola de envíos: todo lo que apunta un juez se guarda primero en el móvil ----
const COLA = 'juez_cola_v1';
const leerCola = () => LS.get(COLA, []);
const escribirCola = (c) => LS.set(COLA, c);
function actualizarOp(oid, cambios) {
  const c = leerCola();
  const op = c.find((o) => o.oid === oid);
  if (op) Object.assign(op, cambios);
  escribirCola(c);
}
const quitarOp = (oid) => escribirCola(leerCola().filter((o) => o.oid !== oid));

let enviando = null; // oid en vuelo
let generacion = 0; // cambia cada vez que se confirma algo en el servidor
let reintentoT = null;
let sesionCaducada = false;

const cacheCat = (id) => LS.get('juez_cat_' + id, null);
const guardarCacheCat = (id, d) => LS.set('juez_cat_' + id, d);
const claveCelda = (ref, cp, intento) => `${ref}|${cp}|${intento}`;

function encolarInscripcion(comp, catId, datos) {
  const client_uuid = uuid();
  const op = {
    oid: uuid(),
    tipo: 'inscribir',
    comp,
    cat: catId,
    ref: 'u' + client_uuid,
    body: { categoria_id: catId, client_uuid, dorsal: datos.dorsal || null },
    local: { nombre: datos.nombre, apellidos: datos.apellidos, anio_nacimiento: datos.anio_nacimiento, sexo: datos.sexo, dorsal: datos.dorsal, atleta_id: datos.atleta_id || null },
    creado: Date.now(),
  };
  if (datos.atleta_id) op.body.atleta_id = datos.atleta_id;
  else op.body.atleta = { client_uuid: uuid(), nombre: datos.nombre, apellidos: datos.apellidos, anio_nacimiento: datos.anio_nacimiento, sexo: datos.sexo };
  const c = leerCola();
  c.push(op);
  if (!escribirCola(c)) return null;
  procesarCola();
  return op;
}

// deseado: null = vacío, {estado, valor}
function encolarMarca(comp, catId, ref, cp, intento, deseado) {
  const key = claveCelda(ref, cp, intento);
  const c = leerCola();
  const servidor = (cacheCat(catId)?.marcas || []).find((m) => claveCelda('i' + m.inscripcion_id, m.categoria_prueba_id, m.intento) === key);
  const pendiente = c.find((o) => o.tipo === 'marca' && o.key === key && o.oid !== enviando);
  const enVuelo = c.find((o) => o.tipo === 'marca' && o.key === key && o.oid === enviando);
  if (pendiente) {
    if (!deseado && pendiente.version === 0 && !pendiente.conflicto && !enVuelo) {
      escribirCola(c.filter((o) => o.oid !== pendiente.oid)); // nunca llegó al servidor: se cancela
    } else {
      Object.assign(pendiente, deseado ? { borrar: false, estado: deseado.estado, valor: deseado.valor, detalle: deseado.detalle || null } : { borrar: true, estado: null, valor: null, detalle: null }, { error: null, editado: Date.now() });
      escribirCola(c);
    }
  } else {
    const version = enVuelo ? enVuelo.version : servidor ? servidor.version : 0;
    if (!deseado && !servidor && !enVuelo) return; // nada que borrar
    c.push({
      oid: uuid(),
      tipo: 'marca',
      comp,
      cat: catId,
      key,
      ref,
      cp,
      intento,
      version,
      borrar: !deseado,
      estado: deseado ? deseado.estado : null,
      valor: deseado ? deseado.valor : null,
      detalle: deseado ? deseado.detalle || null : null,
      creado: Date.now(),
    });
    if (!escribirCola(c)) return;
  }
  procesarCola();
}

function encolarAlturas(comp, catId, cp, alturas) {
  const c = leerCola();
  c.push({ oid: uuid(), tipo: 'alturas', comp, cat: catId, cp, anadir: alturas, creado: Date.now() });
  if (!escribirCola(c)) return;
  procesarCola();
}

function aplicarAlturas(op, alturas) {
  const cache = cacheCat(op.cat);
  if (cache) {
    const p = cache.pruebas.find((x) => x.cp_id === op.cp);
    if (p) p.alturas = alturas;
    guardarCacheCat(op.cat, cache);
  }
  quitarOp(op.oid);
}

function aplicarInscripcion(op, ins) {
  const nuevaRef = 'i' + ins.inscripcion_id;
  const cache = cacheCat(op.cat);
  if (cache && !cache.inscritos.find((x) => x.inscripcion_id === ins.inscripcion_id)) {
    cache.inscritos.push(ins);
    guardarCacheCat(op.cat, cache);
  }
  // Las marcas que esperaban a este niño pasan a apuntar a su inscripción real
  const c = leerCola().filter((o) => o.oid !== op.oid);
  for (const o of c) {
    if (o.tipo === 'marca' && o.ref === op.ref) {
      o.ref = nuevaRef;
      o.key = claveCelda(nuevaRef, o.cp, o.intento);
      if (o.version === 0 && cache) {
        const srv = cache.marcas.find((m) => m.inscripcion_id === ins.inscripcion_id && m.categoria_prueba_id === o.cp && m.intento === o.intento);
        if (srv) o.version = srv.version;
      }
    }
  }
  escribirCola(c);
}

function aplicarMarca(op, r) {
  const insId = r.inscripcion_id;
  const cache = cacheCat(op.cat);
  if (cache) {
    cache.marcas = cache.marcas.filter((m) => !(m.inscripcion_id === insId && m.categoria_prueba_id === op.cp && m.intento === op.intento));
    if (r.marca) cache.marcas.push(r.marca);
    guardarCacheCat(op.cat, cache);
  }
  const nuevaVersion = r.marca ? r.marca.version : 0;
  const c = leerCola().filter((o) => o.oid !== op.oid);
  for (const o of c) if (o.tipo === 'marca' && o.key === op.key && o.version === op.version) o.version = nuevaVersion;
  escribirCola(c);
}

async function procesarCola() {
  if (enviando) return;
  const s = SJ();
  if (!s || sesionCaducada) return pintarEstadoSync();
  clearTimeout(reintentoT);
  try {
    for (let vueltas = 0; vueltas < 500; vueltas++) {
      const op = leerCola().find((o) => o.comp === s.competicion.id && !o.conflicto && !o.error);
      if (!op) break;
      enviando = op.oid;
      pintarEstadoSync();
      try {
        if (op.tipo === 'inscribir') {
          const r = await api('juez/inscribir', { method: 'POST', body: op.body, token: s.token });
          aplicarInscripcion(op, r.inscripcion);
        } else if (op.tipo === 'alturas') {
          const r = await api('juez/alturas', { method: 'PUT', body: { categoria_prueba_id: op.cp, anadir: op.anadir }, token: s.token });
          aplicarAlturas(op, r.alturas);
        } else {
          const body = { categoria_prueba_id: op.cp, intento: op.intento, version: op.version, dispositivo: dispositivo() };
          if (op.ref[0] === 'i') body.inscripcion_id = +op.ref.slice(1);
          else body.inscripcion_uuid = op.ref.slice(1);
          if (op.borrar) body.borrar = true;
          else {
            body.estado = op.estado;
            body.valor = op.valor;
            if (op.detalle) body.detalle = op.detalle;
          }
          const r = await api('juez/marca', { method: 'PUT', body, token: s.token });
          // si el juez editó esta casilla mientras se enviaba, la edición nueva queda en otra operación
          aplicarMarca(op, r);
        }
        generacion++;
      } catch (e) {
        if (e.red || e.reintentable) {
          reintentoT = setTimeout(procesarCola, 5000);
          break;
        }
        if (e.status === 401) {
          sesionCaducada = true;
          break;
        }
        if (e.status === 409 && e.data && e.data.conflicto) {
          actualizarOp(op.oid, { conflicto: { actual: e.data.actual }, ref: e.data.inscripcion_id ? 'i' + e.data.inscripcion_id : op.ref });
          const o2 = leerCola().find((o) => o.oid === op.oid);
          if (o2) actualizarOp(op.oid, { key: claveCelda(o2.ref, o2.cp, o2.intento) });
          aviso('⚠️ Otro juez cambió una marca que tú también tocaste. Revisa el aviso arriba.', 5000);
          continue;
        }
        actualizarOp(op.oid, { error: e.message || 'Error' });
        continue;
      } finally {
        enviando = null;
      }
    }
  } finally {
    enviando = null;
    pintarEstadoSync();
    if (typeof refrescarVistaJuez === 'function') refrescarVistaJuez();
  }
}
let refrescarVistaJuez = null;

window.addEventListener('online', () => {
  procesarCola();
  if (refrescarVistaJuez) refrescarVistaJuez(true);
});
window.addEventListener('offline', pintarEstadoSync);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') procesarCola();
});

function pintarEstadoSync() {
  const b = $('#estado-sync');
  const s = SJ();
  if (!s || !location.hash.startsWith('#/juez')) return (b.hidden = true);
  b.hidden = false;
  const cola = leerCola().filter((o) => o.comp === s.competicion.id);
  const conflictos = cola.filter((o) => o.conflicto).length;
  const errores = cola.filter((o) => o.error).length;
  const pend = cola.length - conflictos - errores;
  let txt, cl;
  if (sesionCaducada) [txt, cl] = ['🔒 Vuelve a entrar', 's-mal'];
  else if (conflictos || errores) [txt, cl] = [`❗ ${conflictos + errores} por revisar`, 's-mal'];
  else if (pend && !navigator.onLine) [txt, cl] = [`📴 ${pend} en el móvil`, 's-off'];
  else if (pend) [txt, cl] = [`⏳ Enviando ${pend}`, 's-pend'];
  else if (!navigator.onLine) [txt, cl] = ['📴 Sin conexión', 's-off'];
  else [txt, cl] = ['✓ Todo guardado', 's-ok'];
  b.textContent = txt;
  b.className = cl;
}
$('#estado-sync').addEventListener('click', panelSync);

function textoCelda(x, medida) {
  if (!x) return 'vacía';
  if (medida === 'altura' && x.detalle) return x.detalle.replace(/-/g, '–');
  if (x.estado === 'valida') return N.fmtMarca(x.valor, medida);
  return { nulo: 'Nulo', no_presentado: 'No presentado', descalificado: 'Descalificado', pasa: 'Pasa', en_curso: 'En curso' }[x.estado] || x.estado;
}

function describirOp(o) {
  const cache = cacheCat(o.cat);
  const vista = vistaCatLocal(o.cat);
  const nino = vista ? vista.inscritos.find((x) => x.ref === o.ref) : null;
  const nombre = nino ? nombreCompleto(nino) : o.local ? nombreCompleto(o.local) : 'Niño';
  if (o.tipo === 'inscribir') return `Inscribir a <b>${esc(nombreCompleto(o.local))}</b>`;
  if (o.tipo === 'alturas') return `Añadir altura${o.anadir.length > 1 ? 's' : ''} ${o.anadir.map((h) => h.toFixed(2)).join(', ')} al listón`;
  const p = cache ? cache.pruebas.find((x) => x.cp_id === o.cp) : null;
  const medida = p ? p.medida : 'metros';
  return `<b>${esc(nombre)}</b> · ${esc(p ? p.nombre : 'Prueba')}${medida === 'altura' ? (o.intento ? ' · ' + (o.intento / 100).toFixed(2) + ' m' : '') : p && p.intentos > 1 ? ' · intento ' + o.intento : ''}<br>Tu marca: <b>${esc(textoCelda(o.borrar ? null : o, medida))}</b>`;
}

function panelSync() {
  const s = SJ();
  if (!s) return;
  if (sesionCaducada) {
    return abrirHoja(`<h3>Vuelve a entrar</h3><p class="suave">El código de la competición ha cambiado o la sesión caducó. <b>Las marcas pendientes siguen guardadas en este móvil</b> y se enviarán al volver a entrar.</p>
      <button class="btn prim blq" onclick="volverAEntrarJuez()">Volver a entrar</button>`);
  }
  const cola = leerCola().filter((o) => o.comp === s.competicion.id);
  const conflictos = cola.filter((o) => o.conflicto);
  const errores = cola.filter((o) => o.error && !o.conflicto);
  const pend = cola.filter((o) => !o.error && !o.conflicto);
  let html = '<h3>Estado de los datos</h3>';
  if (!cola.length) html += '<div class="aviso ok">✓ Todo lo apuntado en este móvil está guardado en el servidor.</div>';
  if (pend.length)
    html += `<div class="aviso ${navigator.onLine ? 'alerta' : 'alerta'}">${pend.length} cambio(s) guardados en el móvil, ${navigator.onLine ? 'enviándose…' : 'se enviarán solos cuando vuelva la conexión'}. No cierres sesión hasta que se envíen.</div>`;
  for (const o of conflictos) {
    const a = o.conflicto.actual;
    const cache = cacheCat(o.cat);
    const p = cache ? cache.pruebas.find((x) => x.cp_id === o.cp) : null;
    const txtA = !a ? 'vacía (la borraron)' : textoCelda(a, p ? p.medida : 'metros');
    html += `<div class="tarjeta" style="border:2px solid #f1b5b5"><div class="peq" style="color:var(--rojo);font-weight:700">CONFLICTO</div>
      <p style="margin:6px 0">${describirOp(o)}<br>Marca que ya estaba guardada: <b>${esc(txtA)}</b>${a && a.dispositivo ? ` <span class="minitxt">(por ${esc(a.dispositivo)}${a.hora ? ' a las ' + esc(a.hora) : ''})</span>` : ''}</p>
      <div class="grid2"><button class="btn" data-dejar="${o.oid}">Dejar la guardada</button><button class="btn prim" data-mia="${o.oid}">Poner la mía</button></div></div>`;
  }
  for (const o of errores) {
    html += `<div class="tarjeta" style="border:2px solid #f1b5b5"><div class="peq" style="color:var(--rojo);font-weight:700">NO SE PUDO GUARDAR</div>
      <p style="margin:6px 0">${describirOp(o)}<br><span class="peq" style="color:var(--rojo)">${esc(o.error)}</span></p>
      <div class="grid2"><button class="btn peligro" data-descartar="${o.oid}">Descartar</button><button class="btn prim" data-reintentar="${o.oid}">Reintentar</button></div></div>`;
  }
  if (errores.length > 1) html += `<button class="btn blq" id="reint-todo">Reintentar todo</button>`;
  html += `<button class="btn blq" style="margin-top:8px" onclick="cerrarHoja()">Cerrar</button>`;
  const h = abrirHoja(html);
  $$('[data-dejar]', h).forEach((b) =>
    b.addEventListener('click', () => {
      const o = leerCola().find((x) => x.oid === b.dataset.dejar);
      if (!o) return panelSync();
      const cache = cacheCat(o.cat);
      const a = o.conflicto.actual;
      if (cache && o.ref[0] === 'i') {
        const insId = +o.ref.slice(1);
        cache.marcas = cache.marcas.filter((m) => !(m.inscripcion_id === insId && m.categoria_prueba_id === o.cp && m.intento === o.intento));
        if (a) cache.marcas.push(a);
        guardarCacheCat(o.cat, cache);
      }
      quitarOp(o.oid);
      panelSync();
      pintarEstadoSync();
      refrescarVistaJuez && refrescarVistaJuez();
    })
  );
  $$('[data-mia]', h).forEach((b) =>
    b.addEventListener('click', () => {
      const o = leerCola().find((x) => x.oid === b.dataset.mia);
      if (!o) return panelSync();
      const a = o.conflicto.actual;
      actualizarOp(o.oid, { version: a ? a.version : 0, conflicto: null });
      cerrarHoja();
      procesarCola();
    })
  );
  $$('[data-reintentar]', h).forEach((b) =>
    b.addEventListener('click', () => {
      actualizarOp(b.dataset.reintentar, { error: null });
      cerrarHoja();
      procesarCola();
    })
  );
  $$('[data-descartar]', h).forEach((b) =>
    b.addEventListener('click', async () => {
      const oid = b.dataset.descartar;
      if (await confirmar('¿Descartar este cambio?', 'Se perderá lo que apuntaste en este cambio concreto. Esto no se puede deshacer.', { si: 'Descartar', peligro: true })) {
        const o = leerCola().find((x) => x.oid === oid);
        let quitar = [oid];
        if (o && o.tipo === 'inscribir') quitar = quitar.concat(leerCola().filter((x) => x.ref === o.ref).map((x) => x.oid));
        escribirCola(leerCola().filter((x) => !quitar.includes(x.oid)));
        pintarEstadoSync();
        refrescarVistaJuez && refrescarVistaJuez();
      }
      panelSync();
    })
  );
  const rt = $('#reint-todo', h);
  if (rt)
    rt.addEventListener('click', () => {
      const c = leerCola();
      c.forEach((o) => (o.error = null));
      escribirCola(c);
      cerrarHoja();
      procesarCola();
    });
}

window.volverAEntrarJuez = () => {
  const s = SJ();
  cerrarHoja();
  LS.set('juez_relogin', s ? { nombre: s.nombre } : {});
  LS.del('juez_sesion');
  sesionCaducada = false;
  location.hash = '#/juez';
  router();
};

// Mezcla lo último que dio el servidor con lo que hay pendiente en el móvil
function vistaCatLocal(catId) {
  const c = cacheCat(catId);
  if (!c) return null;
  const cola = leerCola().filter((o) => o.cat === catId);
  const inscritos = c.inscritos.map((i) => ({ ...i, ref: 'i' + i.inscripcion_id, pendiente: false }));
  for (const o of cola)
    if (o.tipo === 'inscribir' && !inscritos.find((x) => x.ref === o.ref))
      inscritos.push({ ...o.local, ref: o.ref, pendiente: true, error: o.error });
  const celdas = new Map();
  for (const m of c.marcas) celdas.set(claveCelda('i' + m.inscripcion_id, m.categoria_prueba_id, m.intento), { ...m, pendiente: false });
  for (const o of cola) {
    if (o.tipo !== 'marca') continue;
    if (o.borrar) celdas.set(o.key, { borrada: true, pendiente: true, conflicto: o.conflicto, error: o.error, intento: o.intento });
    else celdas.set(o.key, { valor: o.valor, estado: o.estado, detalle: o.detalle, intento: o.intento, pendiente: true, conflicto: o.conflicto, error: o.error });
  }
  const pruebas = c.pruebas.map((p) => {
    if (p.medida !== 'altura') return p;
    const set = new Set((p.alturas || []).map((h) => Math.round(h * 100)));
    for (const o of cola) if (o.tipo === 'alturas' && o.cp === p.cp_id) o.anadir.forEach((h) => set.add(Math.round(h * 100)));
    for (const [k, x] of celdas) if (!x.borrada && k.split('|')[1] == p.cp_id && x.intento > 0) set.add(x.intento);
    return { ...p, alturas: [...set].sort((a, b) => a - b).map((x) => x / 100), alturasPend: cola.some((o) => o.tipo === 'alturas' && o.cp === p.cp_id) };
  });
  return { ...c, pruebas, inscritos, celdas };
}

function celdasDe(v, ref, p) {
  const r = [];
  if (p.medida === 'altura') {
    const pre = `${ref}|${p.cp_id}|`;
    for (const [k, x] of v.celdas) if (k.startsWith(pre) && !x.borrada) r.push({ ...x, intento: +k.slice(pre.length) });
    return r;
  }
  for (let i = 1; i <= p.intentos; i++) {
    const x = v.celdas.get(claveCelda(ref, p.cp_id, i));
    if (x && !x.borrada) r.push({ ...x, intento: i });
  }
  return r;
}

// ---- Pantallas de juez ----
function vistaJuezLogin() {
  const s = SJ();
  if (s) return (location.hash = '#/juez/cats');
  cabecera('Jueces', '#/');
  const previo = LS.get('juez_relogin', {});
  app.innerHTML = `
    <div class="tarjeta">
      <h2>Entrar como juez</h2>
      <p class="suave">Pide el código de la competición al responsable.</p>
      <form id="f">
        <label class="campo"><span>Código de la competición</span><input class="ent" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase;letter-spacing:3px;font-weight:700;font-size:22px;text-align:center" required></label>
        <label class="campo"><span>Tu nombre</span><input class="ent" name="nombre" value="${esc(previo.nombre || LS.get('juez_nombre', ''))}" placeholder="Ej.: Marta" required maxlength="30"></label>
        <div id="err"></div>
        <button class="btn prim blq">Entrar</button>
      </form>
    </div>
    <p class="peq suave" style="text-align:center">Tu nombre se guarda junto a cada marca que apuntes, por si hay que consultarlo después.</p>`;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const btn = $('button', f);
    btn.disabled = true;
    $('#err').innerHTML = '';
    try {
      const r = await api('juez/login', { method: 'POST', body: { codigo: f.codigo.value } });
      const anterior = LS.get('juez_dispositivo', null) || uuid().slice(0, 4).toUpperCase();
      LS.set('juez_dispositivo', anterior);
      LS.set('juez_nombre', f.nombre.value.trim());
      LS.set('juez_sesion', { token: r.token, competicion: r.competicion, nombre: f.nombre.value.trim(), dispositivo: anterior });
      LS.del('juez_relogin');
      sesionCaducada = false;
      try {
        navigator.storage && navigator.storage.persist && navigator.storage.persist();
      } catch {}
      location.hash = '#/juez/cats';
      procesarCola();
    } catch (err) {
      $('#err').innerHTML = `<div class="aviso mal">${esc(err.red ? 'No hay conexión. Para entrar la primera vez hace falta internet.' : err.message)}</div>`;
      btn.disabled = false;
    }
  });
}

async function vistaJuezCategorias() {
  const s = SJ();
  if (!s) return (location.hash = '#/juez');
  cabecera(s.competicion.nombre, '#/');
  pintarEstadoSync();
  let d = LS.get('juez_comp_' + s.competicion.id, null);
  const pintar = (sinRed) => {
    if (!d) {
      app.innerHTML = '<div class="cargando">Cargando…</div>';
      return;
    }
    app.innerHTML = `
      ${sinRed ? '<div class="aviso alerta">📴 Sin conexión. Puedes seguir apuntando: se guarda en el móvil.</div>' : ''}
      ${d.competicion.estado === 'finalizada' ? '<div class="aviso mal">Esta competición está finalizada: no se pueden hacer cambios.</div>' : ''}
      <p class="suave" style="margin-top:0">Hola, <b>${esc(s.nombre)}</b>. Elige la categoría que te ha tocado:</p>
      ${
        d.categorias.length
          ? d.categorias
              .map(
                (c) => `<a class="opcion-grande" href="#/juez/cat/${c.id}" style="padding:14px">
          <span class="ico" style="font-size:16px;font-weight:800;color:var(--azul2)">${esc(c.nombre.slice(0, 3).toUpperCase())}</span>
          <span class="crece"><b>${esc(c.nombre)}</b><span class="peq suave">${anios(c) ? esc(anios(c)) + ' · ' : ''}${SEXO[c.sexo]} · ${c.n_inscritos || 0} niño(s)</span><br><span class="peq">${c.pruebas.map((p) => esc(p.nombre)).join(' · ') || '<i>sin pruebas</i>'}</span></span></a>`
              )
              .join('')
          : '<div class="vacio">El admin todavía no ha creado categorías en esta competición.</div>'
      }
      <div class="separador"></div>
      <button class="btn blq" id="salir">Salir</button>`;
    $('#salir').addEventListener('click', async () => {
      const pend = leerCola().filter((o) => o.comp === s.competicion.id).length;
      if (pend) return aviso(`Hay ${pend} cambio(s) sin enviar. Espera a que se guarden antes de salir.`, 4000);
      if (await confirmar('¿Salir?', 'Para volver a entrar necesitarás el código de la competición.', { si: 'Salir' })) {
        LS.del('juez_sesion');
        location.hash = '#/';
      }
    });
  };
  pintar(false);
  const cargar = async () => {
    try {
      const r = await api('juez/competicion', { token: s.token });
      d = r;
      LS.set('juez_comp_' + s.competicion.id, d);
      const s2 = SJ();
      if (s2) LS.set('juez_sesion', { ...s2, competicion: r.competicion });
      pintar(false);
    } catch (e) {
      if (e.status === 401) {
        sesionCaducada = true;
        pintarEstadoSync();
        if (!d) app.innerHTML = `<div class="aviso mal">${esc(e.message)}</div><button class="btn prim blq" onclick="volverAEntrarJuez()">Volver a entrar</button>`;
        return;
      }
      pintar(true);
    }
  };
  await cargar();
  cadaRato(cargar, 20000);
}

async function vistaJuezCategoria(catId, tabInicial) {
  const s = SJ();
  if (!s) return (location.hash = '#/juez');
  cabecera('Categoría', '#/juez/cats');
  pintarEstadoSync();
  let tab = tabInicial || LS.get('juez_tab_' + catId, 'ninos');
  let modoClasif = false;
  let ordenando = null; // lista de refs mientras se cambia el orden de actuación
  const aplazadosPorPrueba = new Map(); // cp -> {clave, refs:Set}
  const ultimaAccion = new Map(); // cp -> {ref, intento, previo, texto}
  let sinRed = false;

  const cargar = async (forzar) => {
    const gen = generacion;
    try {
      const r = await api('juez/categoria/' + catId, { token: s.token });
      if (gen !== generacion && !forzar) return setTimeout(() => cargar(), 800); // llegó algo más nuevo mientras tanto
      guardarCacheCat(catId, r);
      sinRed = false;
    } catch (e) {
      if (e.status === 401) {
        sesionCaducada = true;
        pintarEstadoSync();
      } else if (e.status === 404) {
        app.innerHTML = `<div class="aviso mal">${esc(e.message)}</div>`;
        return;
      } else if (e.red) sinRed = true;
      else aviso('⚠️ ' + e.message, 5000);
    }
    if (!hojaAbierta()) pintar();
  };

  function pintar() {
    const v = vistaCatLocal(catId);
    if (!v) {
      app.innerHTML = sinRed ? '<div class="aviso alerta">📴 Sin conexión y esta categoría aún no se había abierto en este móvil. Busca cobertura un momento.</div>' : '<div class="cargando">Cargando…</div>';
      return;
    }
    cabecera(v.categoria.nombre, '#/juez/cats');
    if (tab !== 'ninos' && !v.pruebas.find((p) => 'p' + p.cp_id === tab)) tab = 'ninos';
    LS.set('juez_tab_' + catId, tab);
    const tabs = [{ k: 'ninos', t: `👥 Niños (${v.inscritos.length})` }, ...v.pruebas.map((p) => ({ k: 'p' + p.cp_id, t: p.nombre }))];
    let html = `${sinRed ? '<div class="aviso alerta peq">📴 Sin conexión: lo que apuntes se guarda en el móvil y se enviará solo.</div>' : ''}
      <div class="chips">${tabs.map((t) => `<button class="chip ${t.k === tab ? 'on' : ''}" data-tab="${t.k}">${esc(t.t)}</button>`).join('')}</div>`;
    if (tab === 'ninos' && ordenando) {
      html += `<div class="aviso info peq">Orden en el que saltan o lanzan. Usa ↑ ↓ y guarda.</div>`;
      html += ordenando
        .map((ref, i) => {
          const a = v.inscritos.find((x) => x.ref === ref);
          return `<div class="juez-item" style="cursor:default"><span class="num">${i + 1}</span><span class="crece nom">${esc(nombreCompleto(a))}</span>
            <button class="btn mini" data-sube="${i}" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn mini" data-baja="${i}" ${i === ordenando.length - 1 ? 'disabled' : ''}>↓</button></div>`;
        })
        .join('');
      html += `<div class="grid2" style="margin-top:12px"><button class="btn" id="orden-cancelar">Cancelar</button><button class="btn prim" id="orden-guardar">Guardar orden</button></div>`;
    } else if (tab === 'ninos') {
      html += `<button class="btn prim blq" id="anadir" style="margin-bottom:12px">＋ Añadir niño</button>`;
      if (v.inscritos.length > 1) html += `<button class="btn blq" id="ordenar" style="margin-bottom:12px">↕ Orden de actuación</button>`;
      if (!v.inscritos.length) html += '<div class="vacio">Todavía no hay niños. Llámalos y ve añadiéndolos.</div>';
      html += v.inscritos
        .map(
          (a, i) => `<button class="juez-item" data-nino="${esc(a.ref)}"><span class="num">${i + 1}</span>
          <span class="crece"><span class="nom">${esc(nombreCompleto(a))}</span><br><span class="peq suave">${a.anio_nacimiento || 's/a'}${a.sexo ? ' · ' + (a.sexo === 'masculino' ? 'chico' : 'chica') : ''}${a.dorsal ? ' · #' + esc(a.dorsal) : ''}</span></span>
          ${iconoSync(a)}</button>`
        )
        .join('');
    } else {
      const p = v.pruebas.find((x) => 'p' + x.cp_id === tab);
      const esCarrera = p.medida === 'tiempo';
      const modoS = esCarrera ? LS.get('juez_modo_' + p.cp_id, 'series') : null;
      if (esCarrera)
        html += `<div class="grid2" style="margin-bottom:10px"><button class="btn mini ${modoS === 'series' ? 'prim' : ''}" data-modo="series">⏱ Por series</button><button class="btn mini ${modoS === 'lista' ? 'prim' : ''}" data-modo="lista">📋 Lista completa</button></div>`;
      const usaT = p.medida === 'altura' || p.intentos > 1;
      const modoP = usaT ? LS.get('juez_modo_' + p.cp_id, 'turnos') : 'lista';
      if (usaT)
        html += `<div class="grid2" style="margin-bottom:10px"><button class="btn mini ${modoP === 'turnos' ? 'prim' : ''}" data-modo="turnos">▶ Por turnos</button><button class="btn mini ${modoP === 'lista' ? 'prim' : ''}" data-modo="lista">📋 Lista completa</button></div>`;
      if (modoS === 'series') html += htmlSeries(v, p) + `<button class="btn blq" id="anadir" style="margin-top:12px">＋ Añadir niño que llega tarde</button>`;
      else if (modoP === 'turnos') html += htmlTurno(v, p) + `<button class="btn blq" id="anadir" style="margin-top:12px">＋ Añadir niño que llega tarde</button>`;
      else if (p.medida === 'altura') html += htmlAlturaJuez(v, p) + `<button class="btn blq" id="anadir" style="margin-top:12px">＋ Añadir niño que llega tarde</button>`;
      else {
      const p = v.pruebas.find((x) => 'p' + x.cp_id === tab);
      html += `<div class="fila" style="margin-bottom:10px"><div class="crece peq suave">${p.medida === 'tiempo' ? '⏱️ Tiempo' : '📏 Metros'} · ${p.intentos} intento(s)${p.intentos === 6 ? ' (3 + mejora)' : ''}</div>
        <button class="btn mini" id="modo">${modoClasif ? '📋 Orden de lista' : '🏆 Ver clasificación'}</button></div>`;
      let filas = v.inscritos.map((a, i) => ({ a, i }));
      let puestos = new Map();
      const puntosJ = new Map();
      if (modoClasif) {
        const cl = N.clasificarPrueba(v.inscritos, (a) => celdasDe(v, a.ref, p), p.medida, N.cfgPuntos(v.categoria));
        cl.forEach((f) => puntosJ.set(f.atleta, f.puntos));
        filas = cl.map((f) => ({ a: f.atleta, i: v.inscritos.indexOf(f.atleta) }));
        cl.forEach((f) => puestos.set(f.atleta, f.puesto));
      }
      if (!filas.length) html += '<div class="vacio">Primero añade a los niños.</div>';
      html += filas
        .map(({ a, i }) => {
          const cs = celdasDe(v, a.ref, p);
          const r = N.resumen(cs, p.medida);
          let marca = '<span class="marca vacia">Apuntar</span>';
          if (r.tipo === 'marca') marca = `<span class="marca">${esc(N.fmtMarca(r.valor, p.medida))}</span>`;
          else if (r.tipo !== 'pendiente') marca = `<span class="marca" style="font-size:14px;color:var(--rojo)">${esc(N.TEXTO_TIPO[r.tipo])}</span>`;
          const det =
            p.intentos > 1 && cs.length
              ? `<br><span class="peq suave">${Array.from({ length: p.intentos }, (_, k) => {
                  const c = cs.find((x) => x.intento === k + 1);
                  return !c ? '·' : c.estado === 'valida' ? N.fmtMarca(c.valor, p.medida, false) : c.estado === 'nulo' ? 'X' : c.estado === 'no_presentado' ? 'NP' : 'DQ';
                }).join('  ')}</span>`
              : '';
          const todasCeldas = Array.from({ length: p.intentos }, (_, k) => v.celdas.get(claveCelda(a.ref, p.cp_id, k + 1))).filter(Boolean);
          return `<button class="juez-item" data-marca="${esc(a.ref)}"><span class="num">${modoClasif ? (puestos.get(a) ? puestos.get(a) + 'º' : '–') : i + 1}</span>
            <span class="crece"><span class="nom">${esc(nombreCompleto(a))}</span>${det}</span>${marca}${modoClasif && puntosJ.get(a) != null ? `<span class="etq">${puntosJ.get(a)} pts</span>` : ''}${iconoSync({ pendiente: a.pendiente || todasCeldas.some((c) => c.pendiente), conflicto: todasCeldas.some((c) => c.conflicto), error: a.error || todasCeldas.some((c) => c.error) }, todasCeldas.length > 0)}</button>`;
        })
        .join('');
      html += `<button class="btn blq" id="anadir" style="margin-top:12px">＋ Añadir niño que llega tarde</button>`;
      }
    }
    app.innerHTML = html;
    $$('[data-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        tab = b.dataset.tab;
        modoClasif = false;
        pintar();
      })
    );
    const m = $('#modo');
    if (m) m.addEventListener('click', () => ((modoClasif = !modoClasif), pintar()));
    const btnAnadir = $('#anadir');
    if (btnAnadir) btnAnadir.addEventListener('click', () => hojaAnadirNino(v));
    $$('[data-nino]').forEach((b) => b.addEventListener('click', () => hojaNino(v, b.dataset.nino)));
    $$('[data-marca]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = v.pruebas.find((x) => 'p' + x.cp_id === tab);
        hojaMarca(catId, p, b.dataset.marca, modoClasif);
      })
    );
    const pa = tab !== 'ninos' && v.pruebas.find((x) => 'p' + x.cp_id === tab);
    $$('[data-modo]').forEach((b) =>
      b.addEventListener('click', () => {
        LS.set('juez_modo_' + pa.cp_id, b.dataset.modo);
        pintar();
      })
    );
    const modoActual = pa && (pa.medida === 'altura' || pa.intentos > 1) ? LS.get('juez_modo_' + pa.cp_id, 'turnos') : 'lista';
    const modoSerie = pa && pa.medida === 'tiempo' ? LS.get('juez_modo_' + pa.cp_id, 'series') : null;
    if (modoSerie === 'series') enlazarSeries(v, pa);
    else if (pa && modoActual === 'turnos') enlazarTurno(v, pa);
    else if (pa && pa.medida === 'altura') enlazarAlturaJuez(v, pa);
    // orden de actuación
    const bo = $('#ordenar');
    if (bo) bo.addEventListener('click', () => ((ordenando = v.inscritos.map((a) => a.ref)), pintar()));
    $$('[data-sube]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.sube; [ordenando[i - 1], ordenando[i]] = [ordenando[i], ordenando[i - 1]]; pintar(); }));
    $$('[data-baja]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.baja; [ordenando[i + 1], ordenando[i]] = [ordenando[i], ordenando[i + 1]]; pintar(); }));
    const oc = $('#orden-cancelar');
    if (oc) oc.addEventListener('click', () => ((ordenando = null), pintar()));
    const og = $('#orden-guardar');
    if (og)
      og.addEventListener('click', async () => {
        if (ordenando.some((r) => r[0] !== 'i')) return aviso('Hay niños aún sin enviar. Espera a que se guarden (✓) para ordenar.', 4000);
        if (!navigator.onLine) return aviso('Para guardar el orden hace falta conexión.');
        og.disabled = true;
        try {
          await api('juez/orden', { method: 'PUT', token: s.token, body: { categoria_id: catId, inscripciones: ordenando.map((r) => +r.slice(1)) } });
          const c = cacheCat(catId);
          c.inscritos.sort((x, y) => ordenando.indexOf('i' + x.inscripcion_id) - ordenando.indexOf('i' + y.inscripcion_id));
          guardarCacheCat(catId, c);
          ordenando = null;
          aviso('✓ Orden guardado');
          pintar();
        } catch (x) {
          og.disabled = false;
          aviso(x.message, 4000);
        }
      });
  }

  // ---------------- SERIES (carreras) ----------------
  function seriesDe(v, p) {
    const asig = (v.series || []).filter((x) => x.categoria_prueba_id === p.cp_id);
    const porRef = new Map(asig.map((x) => ['i' + x.inscripcion_id, x]));
    const grupos = new Map();
    for (const x of asig) {
      const a = v.inscritos.find((y) => y.ref === 'i' + x.inscripcion_id);
      if (!a) continue;
      if (!grupos.has(x.serie)) grupos.set(x.serie, []);
      grupos.get(x.serie).push({ a, calle: x.calle });
    }
    for (const g of grupos.values()) g.sort((m, n) => m.calle - n.calle);
    const sin = v.inscritos.filter((a) => !porRef.has(a.ref));
    return { grupos: [...grupos.entries()].sort((m, n) => m[0] - n[0]), sin, porRef };
  }
  const tieneResultado = (v, a, p) => celdasDe(v, a.ref, p).length > 0;
  // Calles disponibles en la pista para esta prueba (0 = todos juntos, sin calles)
  const callesDisp = (p) => LS.get('juez_calles_' + p.cp_id, p.por_serie ?? 8);
  const tamSerie = (p) => callesDisp(p) || 99;

  function htmlSeries(v, p) {
    if (!v.inscritos.length) return '<div class="vacio">Primero añade a los niños.</div>';
    const { grupos, sin } = seriesDe(v, p);
    const C = callesDisp(p);
    const K = tamSerie(p);
    const selK = `<select class="ent" id="s-tam" style="width:auto;min-height:40px;font-size:15px"><option value="0" ${C === 0 ? 'selected' : ''}>Todos juntos</option>${[3, 4, 5, 6, 7, 8, 9, 10, 12].map((n) => `<option value="${n}" ${n === C ? 'selected' : ''}>${n} calles</option>`).join('')}</select>`;
    if (!grupos.length) {
      const prev = N.hacerSeries(v.inscritos, K);
      const nS = prev.length ? prev[prev.length - 1].serie : 0;
      const tams = [...new Set(prev.map((x) => x.serie))].map((sn) => prev.filter((x) => x.serie === sn).length);
      return `<div class="tarjeta" style="text-align:center"><h3>Series de ${esc(p.nombre)}</h3>
        <p class="suave">${v.inscritos.length} niños</p>
        <div class="fila" style="justify-content:center;margin-bottom:10px"><span>Calles disponibles</span>${selK}</div>
        <div class="aviso info peq">${C === 0 ? 'Corren <b>todos juntos</b> en una sola salida' : `En automático saldrán <b>${nS} serie${nS > 1 ? 's' : ''}</b> (${tams.join(' + ')} niños), por orden de actuación`}</div>
        <div class="grid2"><button class="btn prim" id="s-hacer">⚡ Automático</button><button class="btn" id="s-manual">✋ Manual</button></div></div>`;
    }
    const primeraPend = grupos.find(([, g]) => g.some((x) => !tieneResultado(v, x.a, p)));
    let html = '';
    for (const [num, g] of grupos) {
      const hechos = g.filter((x) => tieneResultado(v, x.a, p)).length;
      const actual = primeraPend && primeraPend[0] === num;
      html += `<div class="tarjeta" style="${actual ? 'border:2px solid var(--azul)' : ''}">
        <div class="fila"><b class="crece">Serie ${num}</b>${hechos === g.length ? '<span class="etq verde">✓ Terminada</span>' : actual ? '<span class="etq">Siguiente</span>' : `<span class="etq gris">${hechos}/${g.length}</span>`}</div>
        ${g
          .map((x) => {
            const r = N.resumen(celdasDe(v, x.a.ref, p), p.medida);
            const txt = r.tipo === 'marca' ? N.fmtMarca(r.valor, p.medida) : r.tipo === 'pendiente' ? '' : N.TEXTO_TIPO[r.tipo];
            const cs = celdasDe(v, x.a.ref, p);
            const pend = cs.some((c) => c.pendiente);
            return `<div class="fila" style="padding:7px 0;border-bottom:1px solid #eef1f5"><span class="etq gris" style="min-width:58px;text-align:center">Calle ${x.calle}</span>
              <span class="crece nom">${esc(nombreCompleto(x.a))}</span><b style="font-variant-numeric:tabular-nums">${esc(txt)}</b>${pend ? '⏳' : ''}
              <button class="btn mini" data-mover="${esc(x.a.ref)}" title="Cambiar de serie">⇄</button></div>`;
          })
          .join('')}
        <button class="btn ${actual ? 'prim' : ''} blq" data-apuntar-serie="${num}" style="margin-top:10px">${hechos === g.length ? '✏️ Corregir tiempos' : '⏱ Apuntar serie ' + num}</button></div>`;
    }
    if (sin.length) {
      html += `<div class="tarjeta" style="border:2px dashed var(--naranja)"><b>Sin serie (${sin.length})</b>
        <div class="peq suave" style="margin:4px 0 8px">${sin.map((a) => esc(nombreCompleto(a))).join(', ')}</div>
        <button class="btn prim blq" id="s-colocar">Colocarlos en las series</button></div>`;
    }
    html += `<div class="tarjeta"><div class="fila" style="margin-bottom:8px"><span class="peq suave crece">Calles disponibles</span>${selK}</div>
      <div class="grid2"><button class="btn mini" id="s-rehacer">⚡ Rehacer automático</button><button class="btn mini" id="s-manual">✋ Cambiar a mano</button></div></div>`;
    return html;
  }

  async function guardarSeries(p, cuerpoPet, ok) {
    if (!navigator.onLine) return aviso('Para hacer o cambiar las series hace falta conexión (los tiempos sí se pueden apuntar sin ella).', 4500);
    try {
      const r = await api('juez/series', { method: 'PUT', token: s.token, body: { categoria_prueba_id: p.cp_id, ...cuerpoPet } });
      const c = cacheCat(catId);
      c.series = (c.series || []).filter((x) => x.categoria_prueba_id !== p.cp_id).concat(r.series);
      guardarCacheCat(catId, c);
      if (ok) aviso(ok);
      pintar();
    } catch (x) {
      aviso(x.red ? 'Sin conexión' : x.message, 4500);
    }
  }

  function enlazarSeries(v, p) {
    const sk = $('#s-tam');
    if (sk) sk.addEventListener('change', () => (LS.set('juez_calles_' + p.cp_id, +sk.value), pintar()));
    const bm = $('#s-manual');
    if (bm) bm.addEventListener('click', () => hojaSeriesManual(v, p));
    const hacer = (lista) => {
      const pend = lista.filter((a) => a.ref[0] !== 'i');
      if (pend.length) return aviso('Hay niños que aún no se han enviado (⏳). Espera a que se guarden.', 4000);
      const asig = N.hacerSeries(lista, tamSerie(p)).map((x) => ({ inscripcion_id: +x.item.ref.slice(1), serie: x.serie, calle: x.calle }));
      guardarSeries(p, { reemplazar: true, ...(callesDisp(p) ? { por_serie: callesDisp(p) } : {}), asignaciones: asig }, '✓ Series hechas');
    };
    const bh = $('#s-hacer');
    if (bh) bh.addEventListener('click', () => hacer(v.inscritos));
    const br = $('#s-rehacer');
    if (br)
      br.addEventListener('click', async () => {
        if (!(await confirmar('¿Rehacer las series?', 'Se volverán a repartir todos los niños según el orden de actuación. Los tiempos ya apuntados no se borran.', { si: 'Rehacer' }))) return pintar();
        hacer(v.inscritos);
      });
    const bc = $('#s-colocar');
    if (bc)
      bc.addEventListener('click', () => {
        const { grupos, sin } = seriesDe(v, p);
        const K = tamSerie(p);
        const listos = sin.filter((a) => a.ref[0] === 'i');
        if (!listos.length) return aviso('Espera a que se guarden los niños nuevos (⏳).');
        const asig = [];
        let [num, g] = grupos[grupos.length - 1];
        let ocupadas = new Set(g.map((x) => x.calle));
        for (const a of listos) {
          if (ocupadas.size >= K || grupos.find(([n]) => n === num)[1].some((x) => tieneResultado(v, x.a, p))) {
            num = num + 1;
            ocupadas = new Set();
            grupos.push([num, []]);
          }
          let calle = 1;
          while (ocupadas.has(calle)) calle++;
          ocupadas.add(calle);
          asig.push({ inscripcion_id: +a.ref.slice(1), serie: num, calle });
        }
        guardarSeries(p, { asignaciones: asig }, '✓ Colocados');
      });
    $$('[data-mover]').forEach((b) => b.addEventListener('click', () => hojaMoverSerie(v, p, b.dataset.mover)));
    $$('[data-apuntar-serie]').forEach((b) => b.addEventListener('click', () => hojaSerie(p.cp_id, +b.dataset.apuntarSerie)));
  }

  // Montar las series a mano: se toca una calle (opcional) y luego al niño
  function hojaSeriesManual(v, p) {
    if (v.inscritos.some((a) => a.ref[0] !== 'i')) return aviso('Hay niños que aún no se han enviado (⏳). Espera a que se guarden.', 4000);
    const C = callesDisp(p);
    const max = C || 99;
    const { grupos } = seriesDe(v, p);
    // series[k] = Map(calle -> ref)
    let series = grupos.length ? grupos.map(([, g]) => new Map(g.map((x) => [x.calle, x.a.ref]))) : [new Map()];
    let cur = 0;
    let calleSel = null;
    const nombre = (ref) => v.inscritos.find((a) => a.ref === ref).nombre;
    const asignados = () => new Set(series.flatMap((m) => [...m.values()]));
    const dibujar = () => {
      const m = series[cur];
      const usados = asignados();
      const libres = v.inscritos.filter((a) => !usados.has(a.ref));
      const ncalles = C ? C : Math.max(m.size + 1, ...[...m.keys()], 1);
      const h = abrirHoja(`<h3>Series a mano · ${esc(p.nombre)}</h3>
        <p class="peq suave" style="margin-top:0">${C ? C + ' calles disponibles' : 'Todos juntos (sin límite de calles)'}. Toca un niño para ponerlo en la primera calle libre, o toca antes una calle para elegirla.</p>
        <div class="chips">${series.map((_, k) => `<button class="chip ${k === cur ? 'on' : ''}" data-ser="${k}">Serie ${k + 1} (${series[k].size})</button>`).join('')}<button class="chip" id="mn-nueva" style="border-style:dashed">＋ Serie</button></div>
        ${Array.from({ length: ncalles }, (_, i) => {
          const c = i + 1;
          const ref = m.get(c);
          return `<div class="fila" style="padding:6px 0;border-bottom:1px solid #eef1f5"><button class="btn mini ${calleSel === c ? 'prim' : ''}" data-calle="${c}" style="min-width:76px">Calle ${c}</button>
            <span class="crece nom">${ref ? esc(nombre(ref)) : '<span class="suave">—</span>'}</span>${ref ? `<button class="btn mini peligro" data-quitar="${c}">✕</button>` : ''}</div>`;
        }).join('')}
        <div class="peq suave" style="margin:12px 0 6px">Sin serie (${libres.length}):</div>
        <div class="fila envolver">${libres.map((a) => `<button class="chip" data-nino="${esc(a.ref)}">${esc(a.nombre)}</button>`).join('') || '<span class="peq">Todos colocados ✓</span>'}</div>
        <button class="btn mini blq" id="mn-vaciar" style="margin-top:14px">Empezar de cero</button>
        <div class="grid2" style="margin-top:8px"><button class="btn" id="mn-cancelar">Cancelar</button><button class="btn prim" id="mn-guardar">Guardar series</button></div>`, pintar);
      $('#mn-vaciar', h).addEventListener('click', () => ((series = [new Map()]), (cur = 0), (calleSel = null), dibujar()));
      $$('[data-ser]', h).forEach((b) => b.addEventListener('click', () => ((cur = +b.dataset.ser), (calleSel = null), dibujar())));
      $('#mn-nueva', h).addEventListener('click', () => (series.push(new Map()), (cur = series.length - 1), (calleSel = null), dibujar()));
      $$('[data-calle]', h).forEach((b) => b.addEventListener('click', () => ((calleSel = calleSel === +b.dataset.calle ? null : +b.dataset.calle), dibujar())));
      $$('[data-quitar]', h).forEach((b) => b.addEventListener('click', () => (series[cur].delete(+b.dataset.quitar), dibujar())));
      $$('[data-nino]', h).forEach((b) =>
        b.addEventListener('click', () => {
          const m2 = series[cur];
          let c = calleSel;
          if (!c) {
            c = 1;
            while (m2.has(c)) c++;
          }
          if (c > max) return aviso(`La serie ${cur + 1} está llena (${max} calles). Crea otra serie.`);
          m2.set(c, b.dataset.nino);
          calleSel = null;
          dibujar();
        })
      );
      $('#mn-cancelar', h).addEventListener('click', cerrarHoja);
      $('#mn-guardar', h).addEventListener('click', () => {
        const asig = [];
        let num = 0;
        for (const m2 of series) {
          if (!m2.size) continue;
          num++;
          for (const [c, ref] of m2) asig.push({ inscripcion_id: +ref.slice(1), serie: num, calle: c });
        }
        if (!asig.length) return aviso('No has puesto a nadie en ninguna serie');
        cerrarHoja();
        guardarSeries(p, { reemplazar: true, ...(C ? { por_serie: C } : {}), asignaciones: asig }, '✓ Series guardadas');
      });
    };
    dibujar();
  }

  function hojaMoverSerie(v, p, ref) {
    const { grupos, porRef } = seriesDe(v, p);
    const yo = porRef.get(ref);
    const a = v.inscritos.find((x) => x.ref === ref);
    const max = grupos.length + 1;
    const h = abrirHoja(`<h3>Cambiar de serie</h3><p class="suave" style="margin-top:0">${esc(nombreCompleto(a))} · ahora en serie ${yo.serie}, calle ${yo.calle}</p>
      <div class="grid2"><label class="campo"><span>Serie</span><select class="ent" id="m-serie">${Array.from({ length: max }, (_, i) => `<option value="${i + 1}" ${i + 1 === yo.serie ? 'selected' : ''}>${i + 1}${i + 1 === max ? ' (nueva)' : ''}</option>`).join('')}</select></label>
      <label class="campo"><span>Calle</span><select class="ent" id="m-calle">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i + 1 === yo.calle ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label></div>
      <div class="peq suave" style="margin-bottom:10px">Si la calle está ocupada, se intercambian.</div>
      <button class="btn prim blq" id="m-ok">Guardar</button>`, pintar);
    $('#m-ok', h).addEventListener('click', () => {
      const serie = +$('#m-serie', h).value;
      const calle = +$('#m-calle', h).value;
      const otro = (v.series || []).find((x) => x.categoria_prueba_id === p.cp_id && x.serie === serie && x.calle === calle && 'i' + x.inscripcion_id !== ref);
      const asig = [{ inscripcion_id: +ref.slice(1), serie, calle }];
      if (otro) asig.push({ inscripcion_id: otro.inscripcion_id, serie: yo.serie, calle: yo.calle });
      cerrarHoja();
      guardarSeries(p, { asignaciones: asig }, otro ? '✓ Intercambiados' : '✓ Cambiado');
    });
  }

  // Apuntar los tiempos de una serie entera de una vez
  function hojaSerie(cpId, num) {
    const v = vistaCatLocal(catId);
    const p = v.pruebas.find((x) => x.cp_id === cpId);
    const { grupos } = seriesDe(v, p);
    const idx = grupos.findIndex(([n]) => n === num);
    if (idx < 0) return;
    const g = grupos[idx][1];
    const sig = grupos.slice(idx + 1).find(([, gg]) => gg.some((x) => !tieneResultado(v, x.a, p)));
    const actual = (a) => {
      const c = v.celdas.get(claveCelda(a.ref, p.cp_id, 1));
      return c && !c.borrada ? c : null;
    };
    const h = abrirHoja(`<h3>Serie ${num} · ${esc(p.nombre)}</h3><p class="peq suave" style="margin-top:0">Escribe el tiempo de cada calle (ej. 9.85 o 1:45.30)</p>
      <form id="fs" autocomplete="off">${g
        .map((x, i) => {
          const c = actual(x.a);
          const est = c && c.estado !== 'valida' ? c.estado : '';
          return `<div class="fila" style="margin-bottom:4px"><span class="etq gris" style="min-width:34px;text-align:center">C${x.calle}</span>
            <span class="crece nom" style="font-size:15px">${esc(x.a.nombre)}</span>
            <input name="t${i}" inputmode="decimal" class="ent" style="width:112px;min-height:50px;font-size:20px;font-weight:800;text-align:center" value="${c && c.estado === 'valida' ? esc(N.fmtMarca(c.valor, 'tiempo')) : ''}" ${est ? 'disabled' : ''} placeholder="${est === 'no_presentado' ? 'NP' : est === 'descalificado' ? 'DQ' : ''}" enterkeyhint="${i < g.length - 1 ? 'next' : 'done'}">
            <select class="ent" name="e${i}" style="width:66px;min-height:50px;font-size:14px;padding:0 4px"><option value="">—</option><option value="no_presentado" ${est === 'no_presentado' ? 'selected' : ''}>NP</option><option value="descalificado" ${est === 'descalificado' ? 'selected' : ''}>DQ</option></select></div>
            <div class="err-campo" id="se${i}" style="margin:0 0 6px 40px"></div>`;
        })
        .join('')}
      <div class="${sig ? 'grid2' : ''}" style="margin-top:10px"><button class="btn ok blq" data-acc="g">Guardar serie</button>${sig ? `<button class="btn prim blq" data-acc="s">Guardar y serie ${sig[0]} ›</button>` : ''}</div></form>`, pintar);
    const f = $('#fs', h);
    g.forEach((x, i) => {
      f['e' + i].addEventListener('change', () => {
        const inp = f['t' + i];
        inp.disabled = !!f['e' + i].value;
        if (inp.disabled) inp.value = '';
      });
    });
    const inputs = $$('input', f);
    inputs.forEach((inp, k) => inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && k < inputs.length - 1) { e.preventDefault(); inputs[k + 1].focus(); } }));
    setTimeout(() => { const pr = inputs.find((x) => !x.disabled && !x.value); if (pr) pr.focus(); }, 260);
    let acc = 'g';
    $$('[data-acc]', f).forEach((b) => b.addEventListener('click', () => (acc = b.dataset.acc)));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const deseos = [];
      let error = false;
      g.forEach((x, i) => {
        $('#se' + i, f).textContent = '';
        const est = f['e' + i].value;
        if (est) return deseos.push([x.a, { estado: est, valor: null }]);
        const r = N.leerMarca(f['t' + i].value, 'tiempo');
        if (r.error) {
          $('#se' + i, f).textContent = r.error;
          error = true;
        } else deseos.push([x.a, r.vacio ? null : { estado: 'valida', valor: r.valor }]);
      });
      if (error) return;
      let n = 0;
      for (const [a, d] of deseos) {
        const c = actual(a);
        const igual = (!c && !d) || (c && d && c.estado === d.estado && (c.valor === d.valor || Math.abs(Number(c.valor) - Number(d.valor)) < 0.0005));
        if (!igual) {
          encolarMarca(s.competicion.id, catId, a.ref, p.cp_id, 1, d);
          n++;
        }
      }
      aviso(n ? `✓ Serie ${num} guardada${navigator.onLine ? '' : ' en el móvil'}` : 'Sin cambios');
      cerrarHoja();
      if (acc === 's' && sig) setTimeout(() => hojaSerie(cpId, sig[0]), 240);
    });
  }

  // ---------------- MODO POR TURNOS ----------------
  function aplazadosDe(p, clave, v) {
    let a = aplazadosPorPrueba.get(p.cp_id);
    if (!a || a.clave !== clave) {
      a = { clave, refs: new Set() };
      aplazadosPorPrueba.set(p.cp_id, a);
    }
    return new Set(v.inscritos.filter((x) => a.refs.has(x.ref)));
  }

  function calcularTurno(v, p) {
    const md = (a) => celdasDe(v, a.ref, p);
    let tr = p.medida === 'altura' ? N.turnoAltura(v.inscritos, md, p.alturas) : N.turnoIntentos(v.inscritos, md, p);
    if (tr.atleta) {
      const clave = `${tr.intento}|${tr.altura || ''}`;
      const ap = aplazadosDe(p, clave, v);
      if (ap.size) tr = p.medida === 'altura' ? N.turnoAltura(v.inscritos, md, p.alturas, ap) : N.turnoIntentos(v.inscritos, md, p, ap);
      tr.clave = clave;
    }
    return tr;
  }

  const ORD = ['', '1er', '2º', '3er', '4º', '5º', '6º'];

  function htmlTurno(v, p) {
    if (!v.inscritos.length) return '<div class="vacio">Primero añade a los niños.</div>';
    const tr = calcularTurno(v, p);
    const deshacer = ultimaAccion.get(p.cp_id);
    const btnDeshacer = deshacer ? `<button class="btn blq mini" id="t-deshacer" style="margin-top:10px">↶ Deshacer: ${esc(deshacer.texto)}</button>` : '';
    if (p.medida === 'altura' && tr.necesitaSubir) {
      const ult = tr.ultima;
      const sug = ult !== null ? [0.03, 0.05, 0.1].map((x) => Math.round((ult + x) * 100) / 100) : [];
      return `<div class="tarjeta" style="text-align:center">
        ${ult !== null ? `<div class="suave">Todos han terminado en <b>${ult.toFixed(2)} m</b></div><div style="margin:8px 0">Siguen en competición: <b>${tr.siguen.map((a) => esc(a.nombre)).join(', ')}</b></div>` : '<div class="suave" style="margin-bottom:8px">¿A qué altura empieza el listón?</div>'}
        <h3 style="margin:10px 0">${ult !== null ? 'Subir el listón a…' : 'Altura inicial'}</h3>
        ${sug.length ? `<div class="grid2" style="margin-bottom:10px">${sug.map((h, i) => `<button class="btn ${i === 1 ? 'prim' : ''}" data-subir="${h}">${h.toFixed(2)} m</button>`).join('')}</div>` : ''}
        <div class="fila"><input class="ent crece" id="t-altura" inputmode="decimal" placeholder="${ult !== null ? 'Otra altura' : 'ej. 0.70'}" style="text-align:center;font-weight:700"><button class="btn prim" id="t-poner">Poner</button></div>
      </div>${btnDeshacer}`;
    }
    if (tr.terminado)
      return `<div class="tarjeta" style="text-align:center"><div style="font-size:40px">🏁</div><h3>Prueba terminada</h3><p class="suave">Todos han hecho sus intentos.</p>
        <button class="btn prim blq" data-modo-ir="lista">Ver clasificación</button></div>${btnDeshacer}`;
    const a = tr.atleta;
    const cs = celdasDe(v, a.ref, p);
    const r = N.resumen(cs, p.medida);
    const sig = tr.cola.filter((x) => x !== a);
    let titulo, cuerpo;
    if (p.medida === 'altura') {
      const cm = Math.round(tr.altura * 100);
      const d = (v.celdas.get(claveCelda(a.ref, p.cp_id, cm)) || {}).detalle || '';
      titulo = `Listón a <b>${tr.altura.toFixed(2)} m</b> · ${ORD[tr.intento]} intento`;
      const slots = [0, 1, 2].map((k) => `<span class="slot-t ${d[k] === 'O' ? 'o' : d[k] === 'X' ? 'x' : ''}">${d[k] || '·'}</span>`).join('');
      cuerpo = `<div style="display:flex;gap:6px;justify-content:center;margin:10px 0">${slots}</div>
        <div class="grid3"><button class="btn ok t-gr" data-t="O">O<small>Supera</small></button><button class="btn peligro t-gr" data-t="X">X<small>Nulo</small></button><button class="btn t-gr" data-t="-">–<small>Pasa</small></button></div>`;
    } else {
      titulo = tr.fase === 'mejora' ? `<b>Mejora</b> · ${ORD[tr.intento]} intento de ${p.intentos}` : `${ORD[tr.intento]} intento de ${Math.min(3, p.intentos)}${p.intentos > 3 ? ' (+ mejora)' : ''}`;
      const casillas = Array.from({ length: p.intentos }, (_, k) => {
        const c = cs.find((x) => x.intento === k + 1);
        const t = !c ? '·' : c.estado === 'valida' ? N.fmtMarca(c.valor, p.medida, false) : c.estado === 'nulo' ? 'X' : c.estado === 'no_presentado' ? 'NP' : 'DQ';
        return `<span class="slot-t ${k + 1 === tr.intento ? 'actual' : ''} ${c && c.estado === 'nulo' ? 'x' : ''}" style="min-width:52px">${esc(t)}</span>`;
      }).join('');
      cuerpo = `<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:10px 0">${casillas}</div>
        <input id="t-marca" inputmode="decimal" placeholder="ej. 5.20" autocomplete="off" class="ent" style="min-height:62px;font-size:28px;font-weight:800;text-align:center;margin-bottom:6px">
        <div class="err-campo" id="t-err" style="margin:0 0 8px;text-align:center"></div>
        <div class="grid2"><button class="btn ok t-gr" data-t="guardar">✓<small>Guardar marca</small></button><button class="btn peligro t-gr" data-t="nulo">X<small>Nulo</small></button></div>`;
    }
    return `<div class="tarjeta turno">
        <div class="fila"><div class="crece peq">${titulo}</div><span class="etq gris">${tr.hechos} de ${tr.total}</span></div>
        <div class="turno-nombre">${esc(nombreCompleto(a))}</div>
        <div class="peq suave" style="text-align:center">${a.dorsal ? 'Dorsal ' + esc(a.dorsal) + ' · ' : ''}${r.tipo === 'marca' ? 'Mejor: <b>' + esc(N.fmtMarca(r.valor, p.medida)) + '</b>' : 'Sin marca todavía'}${p.medida === 'altura' && r.info && r.info.alts.length ? '<br>' + esc(N.textoAltura(cs)) : ''}</div>
        ${cuerpo}
        <div class="grid2" style="margin-top:8px"><button class="btn mini" data-t="luego">⏭ Luego (no está)</button><button class="btn mini" data-t="np">No presentado</button></div>
      </div>
      ${sig.length ? `<div class="peq suave" style="margin:2px 4px 6px">A continuación:</div><div class="chips">${sig.slice(0, 8).map((x, i) => `<span class="chip" style="cursor:default${i === 0 ? ';border-color:var(--azul);font-weight:800' : ''}">${esc(x.nombre)}</span>`).join('')}${sig.length > 8 ? `<span class="chip">+${sig.length - 8}</span>` : ''}</div>` : '<div class="peq suave" style="margin:2px 4px">Es el último de este intento.</div>'}
      ${btnDeshacer}`;
  }

  function enlazarTurno(v, p) {
    const tr = calcularTurno(v, p);
    const comp = s.competicion.id;
    const guardar = (a, intento, deseado, texto) => {
      const previa = v.celdas.get(claveCelda(a.ref, p.cp_id, intento));
      const previo = previa && !previa.borrada ? { estado: previa.estado, valor: previa.valor, detalle: previa.detalle || null } : null;
      encolarMarca(comp, catId, a.ref, p.cp_id, intento, deseado);
      ultimaAccion.set(p.cp_id, { ref: a.ref, intento, previo, texto: `${a.nombre} ${texto}` });
      if (navigator.vibrate) try { navigator.vibrate(20); } catch {}
      pintar();
      const v2 = vistaCatLocal(catId);
      const t2 = calcularTurno(v2, v2.pruebas.find((x) => x.cp_id === p.cp_id));
      aviso(`✓ ${a.nombre}: ${texto}${t2.atleta ? ' · Ahora: ' + t2.atleta.nombre : ''}`);
    };
    const des = $('#t-deshacer');
    if (des)
      des.addEventListener('click', () => {
        const u = ultimaAccion.get(p.cp_id);
        if (!u) return;
        encolarMarca(comp, catId, u.ref, p.cp_id, u.intento, u.previo);
        ultimaAccion.delete(p.cp_id);
        aviso('Deshecho');
        pintar();
      });
    const ponerAltura = (h) => {
      if (!(h > 0 && h < 10)) return aviso('Altura no válida');
      h = Math.round(h * 100) / 100;
      if (!p.alturas.some((x) => Math.abs(x - h) < 0.001)) encolarAlturas(comp, catId, p.cp_id, [h]);
      LS.set('juez_alt_' + p.cp_id, h);
      pintar();
    };
    $$('[data-subir]').forEach((b) => b.addEventListener('click', () => ponerAltura(Number(b.dataset.subir))));
    const tp = $('#t-poner');
    if (tp)
      tp.addEventListener('click', () => {
        const r = N.leerMarca($('#t-altura').value, 'altura');
        if (r.error || r.vacio) return aviso('Escribe la altura en metros, ej. 0.85');
        ponerAltura(r.valor);
      });
    $$('[data-modo-ir]').forEach((b) => b.addEventListener('click', () => { LS.set('juez_modo_' + p.cp_id, 'lista'); modoClasif = true; pintar(); }));
    if (!tr.atleta) return;
    const a = tr.atleta;
    const inp = $('#t-marca');
    if (inp) {
      setTimeout(() => inp.focus(), 50);
      inp.addEventListener('keydown', (e) => e.key === 'Enter' && (e.preventDefault(), $('[data-t="guardar"]').click()));
    }
    $$('[data-t]').forEach((b) =>
      b.addEventListener('click', async () => {
        const t = b.dataset.t;
        if (t === 'luego') {
          aplazadosPorPrueba.get(p.cp_id).refs.add(a.ref);
          aviso(`${a.nombre} saltará al final de este intento`);
          return pintar();
        }
        if (t === 'np') {
          if (!(await confirmar('¿No presentado?', `${esc(a.nombre)} no hará esta prueba y saldrá de los turnos.`, { si: 'Sí, no presentado' }))) return pintar();
          return guardar(a, p.medida === 'altura' ? 0 : 1, { estado: 'no_presentado', valor: null, detalle: null }, 'no presentado');
        }
        if (p.medida === 'altura') {
          const cm = Math.round(tr.altura * 100);
          const d = (v.celdas.get(claveCelda(a.ref, p.cp_id, cm)) || {}).detalle || '';
          const nd = d + t;
          if (!N.RE_ALTURA.test(nd)) return aviso('Combinación no válida');
          const estado = nd.includes('O') ? 'valida' : nd.endsWith('-') ? 'pasa' : nd === 'XXX' ? 'nulo' : 'en_curso';
          return guardar(a, cm, { estado, valor: tr.altura, detalle: nd }, `${tr.altura.toFixed(2)} ${t === 'O' ? 'superado' : t === 'X' ? 'nulo' : 'pasa'}`);
        }
        if (t === 'nulo') return guardar(a, tr.intento, { estado: 'nulo', valor: null }, `${ORD[tr.intento]} intento nulo`);
        const r = N.leerMarca(inp.value, p.medida);
        if (r.vacio) return ($('#t-err').textContent = 'Escribe la marca o pulsa Nulo');
        if (r.error) return ($('#t-err').textContent = r.error);
        guardar(a, tr.intento, { estado: 'valida', valor: r.valor }, N.fmtMarca(r.valor, p.medida));
      })
    );
  }

  // ---------------- ALTURA CON LISTÓN ----------------
  function alturaActual(p) {
    const guardada = LS.get('juez_alt_' + p.cp_id, null);
    if (guardada !== null && p.alturas.some((h) => Math.abs(h - guardada) < 0.001)) return guardada;
    return p.alturas.length ? p.alturas[p.alturas.length - 1] : null;
  }

  function htmlAlturaJuez(v, p) {
    const h = alturaActual(p);
    let html = `<div class="fila" style="margin-bottom:8px"><div class="crece peq suave">📶 Altura con listón · 3 intentos por altura</div>
      <button class="btn mini" id="modo">${modoClasif ? '📋 Orden de lista' : '🏆 Ver clasificación'}</button></div>
      <div class="chips" style="margin-bottom:4px">${p.alturas
        .map((x) => `<button class="chip ${h !== null && Math.abs(x - h) < 0.001 ? 'on' : ''}" data-altura="${x}">${x.toFixed(2)}</button>`)
        .join('')}<button class="chip" id="mas-altura" style="border-style:dashed">＋ Altura</button></div>`;
    if (h === null) return html + '<div class="aviso info">Pon la primera altura del listón con «＋ Altura».</div>';
    const cm = Math.round(h * 100);
    html += `<div class="aviso info peq" style="margin-bottom:10px">Listón a <b>${h.toFixed(2)} m</b>. Toca <b>O</b> si lo supera, <b>X</b> si falla, <b>–</b> si pasa a la siguiente altura. ↶ deshace.</div>`;
    let filas = v.inscritos.slice();
    const puestos = new Map();
    const puntos = new Map();
    if (modoClasif) {
      const cl = N.clasificarPrueba(v.inscritos, (a) => celdasDe(v, a.ref, p), 'altura', N.cfgPuntos(v.categoria));
      filas = cl.map((f) => f.atleta);
      cl.forEach((f) => (puestos.set(f.atleta, f.puesto), puntos.set(f.atleta, f.puntos)));
    }
    if (!filas.length) return html + '<div class="vacio">Primero añade a los niños.</div>';
    html += filas
      .map((a) => {
        const cs = celdasDe(v, a.ref, p);
        const info = N.infoAltura(cs);
        const np = cs.some((c) => c.estado === 'no_presentado');
        const celda = v.celdas.get(claveCelda(a.ref, p.cp_id, cm));
        const d = celda && !celda.borrada ? celda.detalle || '' : '';
        const termino = /[O-]$/.test(d) || d === 'XXX';
        const bloqueado = np || info.eliminado || termino;
        const slots = [0, 1, 2]
          .map((k) => {
            const ch = d[k] || '';
            const col = ch === 'O' ? 'var(--verde)' : ch === 'X' ? 'var(--rojo)' : ch === '-' ? 'var(--suave)' : '#c9d2dd';
            return `<span style="display:inline-flex;width:30px;height:30px;border-radius:8px;border:2px solid ${ch ? col : '#e1e6ec'};color:${col};font-weight:800;align-items:center;justify-content:center">${ch === '-' ? '–' : ch || '·'}</span>`;
          })
          .join('');
        const estadoTxt = np
          ? '<span class="etq rojo">No presentado</span>'
          : info.eliminado
            ? `<span class="etq rojo">Eliminado${info.mejor !== null ? ' · mejor ' + info.mejor.toFixed(2) : ''}</span>`
            : info.mejor !== null
              ? `<span class="etq verde">Mejor ${info.mejor.toFixed(2)}</span>`
              : '';
        const pend = cs.some((c) => c.pendiente) || a.pendiente;
        const malo = cs.some((c) => c.conflicto || c.error);
        const btn = (c, t, cl) => `<button class="btn ${cl}" data-alt="${esc(a.ref)}" data-c="${c}" style="min-height:44px;min-width:44px;padding:0 10px;font-size:18px" ${bloqueado && c !== 'U' ? 'disabled' : ''}>${t}</button>`;
        return `<div class="juez-item" style="display:block;cursor:default">
          <div class="fila"><span class="num">${modoClasif ? (puestos.get(a) ? puestos.get(a) + 'º' : '–') : v.inscritos.indexOf(a) + 1}</span>
            <span class="crece"><span class="nom">${esc(nombreCompleto(a))}</span> ${estadoTxt}${modoClasif && puntos.get(a) != null ? ` <span class="etq">${puntos.get(a)} pts</span>` : ''}
            ${info.alts.length ? `<br><span class="peq suave">${esc(N.textoAltura(cs))}</span>` : ''}</span>
            <span class="icono-sync">${malo ? '❗' : pend ? '⏳' : cs.length ? '<span style="color:var(--verde)">✓</span>' : ''}</span></div>
          <div class="fila" style="margin-top:8px;gap:6px"><span style="display:flex;gap:4px" class="crece">${slots}</span>
            ${btn('O', 'O', 'ok')}${btn('X', 'X', 'peligro')}${btn('-', '–', '')}${btn('U', '↶', 'mini')}</div>
          ${!cs.length ? `<div style="margin-top:6px"><button class="btn mini" data-np="${esc(a.ref)}">No presentado</button></div>` : np ? `<div style="margin-top:6px"><button class="btn mini" data-np="${esc(a.ref)}">Quitar «no presentado»</button></div>` : ''}
        </div>`;
      })
      .join('');
    return html;
  }

  function enlazarAlturaJuez(v, p) {
    $$('[data-altura]').forEach((b) =>
      b.addEventListener('click', () => {
        LS.set('juez_alt_' + p.cp_id, Number(b.dataset.altura));
        pintar();
      })
    );
    $('#mas-altura').addEventListener('click', () => hojaNuevaAltura(v, p));
    $$('[data-np]').forEach((b) =>
      b.addEventListener('click', () => {
        const ref = b.dataset.np;
        const ya = celdasDe(v, ref, p).some((c) => c.estado === 'no_presentado');
        encolarMarca(s.competicion.id, catId, ref, p.cp_id, 0, ya ? null : { estado: 'no_presentado', valor: null, detalle: null });
        pintar();
      })
    );
    $$('[data-alt]').forEach((b) =>
      b.addEventListener('click', () => {
        const v2 = vistaCatLocal(catId);
        const p2 = v2.pruebas.find((x) => x.cp_id === p.cp_id);
        const h = alturaActual(p2);
        if (h === null) return;
        const cm = Math.round(h * 100);
        const ref = b.dataset.alt;
        const celda = v2.celdas.get(claveCelda(ref, p.cp_id, cm));
        const d = celda && !celda.borrada ? celda.detalle || '' : '';
        const c = b.dataset.c;
        let nd;
        if (c === 'U') {
          if (!d) return aviso('No hay nada que deshacer en esta altura');
          nd = d.slice(0, -1);
        } else {
          if (/[O-]$/.test(d) || d === 'XXX') return aviso('Ya ha terminado en esta altura. Usa ↶ para corregir.');
          const info = N.infoAltura(celdasDe(v2, ref, p2));
          if (info.eliminado) return aviso('Este niño ya está eliminado (3 nulos seguidos).');
          nd = d + c;
          if (!N.RE_ALTURA.test(nd)) return aviso('Combinación no válida');
          const superior = celdasDe(v2, ref, p2).some((x) => x.intento > cm && x.detalle);
          if (superior) return aviso('Ya tiene saltos en una altura mayor. Revisa la altura elegida.');
        }
        const estado = !nd ? null : nd.includes('O') ? 'valida' : nd.endsWith('-') ? 'pasa' : nd === 'XXX' ? 'nulo' : 'en_curso';
        encolarMarca(s.competicion.id, catId, ref, p.cp_id, cm, nd ? { estado, valor: h, detalle: nd } : null);
        if (navigator.vibrate) try { navigator.vibrate(15); } catch {}
        pintar();
      })
    );
  }

  function hojaNuevaAltura(v, p) {
    const ultima = p.alturas.length ? p.alturas[p.alturas.length - 1] : null;
    const suger = (x) => (ultima !== null ? (Math.round((ultima + x) * 100) / 100).toFixed(2) : null);
    const h = abrirHoja(`<h3>Nueva altura del listón</h3>
      <form id="fa"><label class="campo"><span>Altura en metros</span><input class="ent" name="h" inputmode="decimal" placeholder="${ultima !== null ? suger(0.05) : 'ej. 0.70'}" value="${ultima !== null ? suger(0.05) : ''}" style="font-size:24px;font-weight:700;text-align:center"></label>
      ${ultima !== null ? `<div class="grid2" style="margin-bottom:12px">${[0.03, 0.05, 0.1].map((x) => `<button type="button" class="btn mini" data-sug="${suger(x)}">${suger(x)} (+${Math.round(x * 100)} cm)</button>`).join('')}</div>` : ''}
      <div id="err"></div><button class="btn prim blq">Poner el listón a esta altura</button></form>`, pintar);
    const f = $('#fa', h);
    $$('[data-sug]', h).forEach((b) => b.addEventListener('click', () => (f.h.value = b.dataset.sug)));
    setTimeout(() => f.h.select(), 260);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const r = N.leerMarca(f.h.value, 'altura');
      if (r.error || r.vacio || !(r.valor < 10)) return ($('#err', h).innerHTML = '<div class="aviso mal">Escribe la altura en metros, por ejemplo 0.85</div>');
      const alt = Math.round(r.valor * 100) / 100;
      if (!p.alturas.some((x) => Math.abs(x - alt) < 0.001)) encolarAlturas(s.competicion.id, catId, p.cp_id, [alt]);
      LS.set('juez_alt_' + p.cp_id, alt);
      cerrarHoja();
    });
  }

  function iconoSync(x, hayAlgo = true) {
    if (x.conflicto || x.error) return '<span class="icono-sync" title="Revisar">❗</span>';
    if (x.pendiente) return '<span class="icono-sync" title="Pendiente de enviar">⏳</span>';
    if (!hayAlgo) return '<span class="icono-sync"></span>';
    return '<span class="icono-sync" style="color:var(--verde)" title="Guardado">✓</span>';
  }

  // ---- Añadir niño ----
  function hojaAnadirNino(v) {
    const cat = v.categoria;
    const sexoFijo = cat.sexo !== 'mixto' ? (cat.sexo === 'masculino' ? 'masculino' : 'femenino') : null;
    const h = abrirHoja(`
      <h3>Añadir niño a ${esc(cat.nombre)}</h3>
      <p class="peq suave" style="margin-top:0">${esc(anios(cat))} · ${SEXO[cat.sexo]}</p>
      <form id="fn" autocomplete="off">
        <label class="campo"><span>Nombre</span><input class="ent" name="nombre" required maxlength="60" autocapitalize="words"></label>
        <div id="sugerencias"></div>
        <label class="campo"><span>Apellidos</span><input class="ent" name="apellidos" maxlength="80" autocapitalize="words"></label>
        <div class="grid2">
          <label class="campo"><span>Año de nacimiento</span><input class="ent" name="anio" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="${cat.anio_desde || ''}" value="${cat.anio_desde && cat.anio_desde === cat.anio_hasta ? cat.anio_desde : ''}"></label>
          <label class="campo"><span>Dorsal (opcional)</span><input class="ent" name="dorsal" maxlength="10" inputmode="numeric"></label>
        </div>
        ${
          sexoFijo
            ? ''
            : `<div class="campo"><span style="display:block;font-size:14px;font-weight:600;margin-bottom:5px;color:#334155">Sexo</span>
          <div class="grid2"><button type="button" class="btn" data-sexo="masculino">Chico</button><button type="button" class="btn" data-sexo="femenino">Chica</button></div></div>`
        }
        <div id="err"></div>
        <button class="btn prim blq" style="margin-top:6px">Añadir</button>
        <button type="button" class="btn blq" style="margin-top:8px" id="cancelar">Cancelar</button>
      </form>`, pintar);
    let sexo = sexoFijo;
    let elegido = null; // atleta existente
    $$('[data-sexo]', h).forEach((b) =>
      b.addEventListener('click', () => {
        sexo = b.dataset.sexo;
        $$('[data-sexo]', h).forEach((x) => x.classList.toggle('prim', x === b));
      })
    );
    $('#cancelar', h).addEventListener('click', cerrarHoja);
    const f = $('#fn', h);
    setTimeout(() => f.nombre.focus(), 250);
    let buscaT;
    const buscar = () => {
      clearTimeout(buscaT);
      elegido = null;
      const q = (f.nombre.value + ' ' + f.apellidos.value).trim();
      if (q.length < 3 || !navigator.onLine) return ($('#sugerencias', h).innerHTML = '');
      buscaT = setTimeout(async () => {
        try {
          const r = await api(`juez/buscar?categoria_id=${catId}&q=${encodeURIComponent(q)}`, { token: s.token });
          const sug = $('#sugerencias', h);
          if (!sug) return;
          sug.innerHTML = r.length
            ? `<div class="peq suave" style="margin:-4px 0 6px">¿Es alguno de estos? (ya vinieron antes)</div>` +
              r
                .map(
                  (a) => `<button type="button" class="lista-item" data-atleta='${esc(JSON.stringify(a))}' ${a.ya_inscrito ? 'disabled style="opacity:.55"' : ''}>
                <span class="crece"><span class="nom">${esc(nombreCompleto(a))}</span><br><span class="peq suave">${a.anio_nacimiento || 's/a'}${a.ya_inscrito ? ' · ya está en esta categoría' : ''}</span></span><span class="etq">Elegir</span></button>`
                )
                .join('')
            : '';
          $$('[data-atleta]', sug).forEach((b) =>
            b.addEventListener('click', () => {
              const a = JSON.parse(b.dataset.atleta);
              elegido = a;
              f.nombre.value = a.nombre;
              f.apellidos.value = a.apellidos || '';
              f.anio.value = a.anio_nacimiento || '';
              if (!sexoFijo && a.sexo) {
                sexo = a.sexo;
                $$('[data-sexo]', h).forEach((x) => x.classList.toggle('prim', x.dataset.sexo === a.sexo));
              }
              sug.innerHTML = `<div class="aviso ok peq">✓ Niño existente seleccionado: se guardará en su historial.</div>`;
            })
          );
        } catch {}
      }, 350);
    };
    f.nombre.addEventListener('input', buscar);
    f.apellidos.addEventListener('input', buscar);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nombre = f.nombre.value.trim().replace(/\s+/g, ' ');
      const apellidos = f.apellidos.value.trim().replace(/\s+/g, ' ');
      const anio = f.anio.value.trim() ? Number(f.anio.value.trim()) : null;
      const err = (m) => ($('#err', h).innerHTML = `<div class="aviso mal">${esc(m)}</div>`);
      if (!nombre) return err('Escribe el nombre');
      if (anio !== null && (!Number.isInteger(anio) || anio < 1920 || anio > new Date().getFullYear())) return err('Año de nacimiento no válido');
      // ¿ya está en la lista (aunque sea pendiente)?
      const dup = v.inscritos.find((a) => normaliza(nombreCompleto(a)) === normaliza(nombre + ' ' + apellidos) && (a.anio_nacimiento || null) === anio);
      if (dup) return err('Este niño ya está apuntado en esta categoría.');
      if (anio && ((cat.anio_desde && anio < cat.anio_desde) || (cat.anio_hasta && anio > cat.anio_hasta))) {
        const ok = await confirmar('Año fuera de la categoría', `${esc(nombre)} es de ${anio}, y ${esc(cat.nombre)} es para ${esc(anios(cat))}. ¿Inscribirlo igualmente aquí?`, { si: 'Sí, inscribir' });
        if (!ok) return hojaAnadirNino(v);
      }
      const op = encolarInscripcion(s.competicion.id, catId, {
        nombre,
        apellidos: apellidos || null,
        anio_nacimiento: anio,
        sexo: sexo || null,
        dorsal: f.dorsal.value.trim() || null,
        atleta_id: elegido ? elegido.atleta_id : null,
      });
      if (!op) return err('No se pudo guardar en el móvil');
      cerrarHoja();
      pintar();
      aviso(`✓ ${nombre} añadido`);
    });
  }

  // ---- Ficha del niño (editar dorsal/datos o quitar) ----
  function hojaNino(v, ref) {
    const a = v.inscritos.find((x) => x.ref === ref);
    if (!a) return;
    if (a.pendiente) {
      return abrirHoja(`<h3>${esc(nombreCompleto(a))}</h3><div class="aviso alerta">⏳ Todavía no se ha enviado al servidor. Podrás editarlo cuando se guarde.</div><button class="btn blq" onclick="cerrarHoja()">Cerrar</button>`);
    }
    const sexoFijo = v.categoria.sexo !== 'mixto';
    const h = abrirHoja(`
      <h3>${esc(nombreCompleto(a))}</h3>
      <form id="fe">
        <div class="grid2"><label class="campo"><span>Nombre</span><input class="ent" name="nombre" value="${esc(a.nombre)}" required></label>
        <label class="campo"><span>Apellidos</span><input class="ent" name="apellidos" value="${esc(a.apellidos || '')}"></label></div>
        <div class="grid2"><label class="campo"><span>Año</span><input class="ent" name="anio" inputmode="numeric" value="${a.anio_nacimiento || ''}"></label>
        <label class="campo"><span>Dorsal</span><input class="ent" name="dorsal" value="${esc(a.dorsal || '')}"></label></div>
        ${sexoFijo ? '' : `<label class="campo"><span>Sexo</span><select class="ent" name="sexo"><option value="">—</option><option value="masculino" ${a.sexo === 'masculino' ? 'selected' : ''}>Chico</option><option value="femenino" ${a.sexo === 'femenino' ? 'selected' : ''}>Chica</option></select></label>`}
        <div id="err"></div>
        <button class="btn prim blq">Guardar cambios</button>
      </form>
      <button class="btn peligro blq" id="quitar" style="margin-top:10px">Quitar de esta categoría</button>
      <button class="btn blq" style="margin-top:8px" onclick="cerrarHoja()">Cerrar</button>`, pintar);
    const err = (m) => ($('#err', h).innerHTML = `<div class="aviso mal">${esc(m)}</div>`);
    $('#fe', h).addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      if (!navigator.onLine) return err('Para editar datos del niño hace falta conexión.');
      try {
        await api('juez/inscripcion/' + a.inscripcion_id, {
          method: 'PUT',
          token: s.token,
          body: { nombre: f.nombre.value, apellidos: f.apellidos.value, anio_nacimiento: f.anio.value || null, dorsal: f.dorsal.value, sexo: sexoFijo ? a.sexo || v.categoria.sexo : f.sexo.value || null },
        });
        cerrarHoja();
        aviso('✓ Datos actualizados');
        cargar(true);
      } catch (x) {
        err(x.red ? 'Sin conexión' : x.message);
      }
    });
    $('#quitar', h).addEventListener('click', async () => {
      const tiene = v.pruebas.some((p) => celdasDe(v, a.ref, p).length);
      if (tiene) return err('Tiene marcas apuntadas. Si se apuntó por error en esta categoría, borra antes sus marcas.');
      if (!navigator.onLine) return err('Para quitar a un niño hace falta conexión.');
      if (!(await confirmar('¿Quitar a ' + nombreCompleto(a) + '?', 'Se quitará de esta categoría (no tiene marcas).', { si: 'Quitar', peligro: true }))) return;
      try {
        await api('juez/inscripcion/' + a.inscripcion_id, { method: 'DELETE', token: s.token });
        const c = cacheCat(catId);
        c.inscritos = c.inscritos.filter((x) => x.inscripcion_id !== a.inscripcion_id);
        guardarCacheCat(catId, c);
        aviso('Quitado');
        pintar();
      } catch (x) {
        aviso(x.red ? 'Sin conexión' : x.message, 4000);
      }
    });
  }

  // ---- Apuntar marca ----
  function hojaMarca(catId, p, ref, ordenClasif) {
    const v = vistaCatLocal(catId);
    const a = v.inscritos.find((x) => x.ref === ref);
    if (!a) return;
    const actuales = {};
    for (let i = 1; i <= p.intentos; i++) {
      const c = v.celdas.get(claveCelda(ref, p.cp_id, i));
      actuales[i] = c && !c.borrada ? { estado: c.estado, valor: c.valor } : null;
    }
    const estadoGlobal = actuales[1] && (actuales[1].estado === 'no_presentado' || actuales[1].estado === 'descalificado') ? actuales[1].estado : null;
    const ej = p.medida === 'tiempo' ? 'ej. 12.45 o 1:05.30' : 'ej. 3.45';
    const lista = v.inscritos;
    const idx = lista.indexOf(a);
    const siguiente = !ordenClasif && idx < lista.length - 1 ? lista[idx + 1] : null;
    let html = `<h3>${esc(nombreCompleto(a))}</h3>
      <p class="peq suave" style="margin:0 0 12px">${esc(p.nombre)} · ${p.medida === 'tiempo' ? 'tiempo (seg. o min:seg)' : 'metros'}${a.dorsal ? ' · #' + esc(a.dorsal) : ''}</p>
      <form id="fm" autocomplete="off">`;
    let infoMejora = '';
    if (p.intentos === 6) {
      const cl = N.clasificarPrueba(v.inscritos, (x) => celdasDe(v, x.ref, p).filter((c) => c.intento <= 3), p.medida);
      const f = cl.find((x) => x.atleta === a);
      infoMejora = f && f.puesto && f.puesto <= 8 ? `<span class="etq verde">Entra en la mejora (${f.puesto}º tras 3 intentos)</span>` : `<span class="etq gris">Ahora mismo no está entre los 8 mejores</span>`;
    }
    for (let i = 1; i <= p.intentos; i++) {
      if (i === 4) html += `<div class="fila" style="margin:14px 0 8px"><b class="crece">Mejora</b>${infoMejora}</div>`;
      const c = actuales[i];
      const esNulo = c && c.estado === 'nulo';
      const val = c && c.estado === 'valida' ? N.fmtMarca(c.valor, p.medida, false) : '';
      html += `<div class="intento">${p.intentos > 1 ? `<span class="n">${i}º</span>` : ''}
        <input name="i${i}" inputmode="decimal" placeholder="${esNulo ? 'NULO' : esc(ej)}" value="${esc(val)}" class="${esNulo ? 'nulo' : ''}" ${esNulo || estadoGlobal ? 'disabled' : ''} enterkeyhint="${i < p.intentos ? 'next' : 'done'}">
        ${p.medida === 'metros' ? `<button type="button" class="tog ${esNulo ? 'on' : ''}" data-nulo="${i}">${esNulo ? 'Nulo' : 'X'}</button>` : ''}</div>
        <div class="err-campo" id="e${i}"></div>`;
    }
    html += `<div class="grid2" style="margin:4px 0 14px">
        <button type="button" class="btn mini ${estadoGlobal === 'no_presentado' ? 'prim' : ''}" data-global="no_presentado">No presentado</button>
        ${p.medida === 'tiempo' ? `<button type="button" class="btn mini ${estadoGlobal === 'descalificado' ? 'prim' : ''}" data-global="descalificado">Descalificado</button>` : '<span></span>'}
      </div>
      <div class="${siguiente ? 'grid2' : ''}">
        <button class="btn ok blq" data-accion="guardar">Guardar</button>
        ${siguiente ? `<button class="btn prim blq" data-accion="sig">Guardar y siguiente ›</button>` : ''}
      </div>
      ${Object.values(actuales).some(Boolean) ? '<button type="button" class="btn blq peligro" id="vaciar" style="margin-top:10px">Borrar todas sus marcas en esta prueba</button>' : ''}
      </form>`;
    const h = abrirHoja(html, pintar);
    const f = $('#fm', h);
    const nulos = {};
    for (let i = 1; i <= p.intentos; i++) nulos[i] = actuales[i] && actuales[i].estado === 'nulo';
    let global = estadoGlobal;
    setTimeout(() => {
      const primero = $$('input', f).find((x) => !x.disabled && !x.value);
      if (primero && !global) primero.focus();
    }, 260);
    $$('[data-nulo]', f).forEach((b) =>
      b.addEventListener('click', () => {
        const i = +b.dataset.nulo;
        nulos[i] = !nulos[i];
        const inp = f['i' + i];
        b.classList.toggle('on', nulos[i]);
        b.textContent = nulos[i] ? 'Nulo' : 'X';
        inp.disabled = nulos[i] || !!global;
        inp.classList.toggle('nulo', nulos[i]);
        inp.placeholder = nulos[i] ? 'NULO' : ej;
        if (nulos[i]) inp.value = '';
        else inp.focus();
      })
    );
    $$('[data-global]', f).forEach((b) =>
      b.addEventListener('click', () => {
        global = global === b.dataset.global ? null : b.dataset.global;
        $$('[data-global]', f).forEach((x) => x.classList.toggle('prim', x.dataset.global === global));
        for (let i = 1; i <= p.intentos; i++) {
          const inp = f['i' + i];
          inp.disabled = !!global || nulos[i];
          if (global) inp.value = '';
        }
      })
    );
    $$('input', f).forEach((inp, k, todos) =>
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && k < todos.length - 1) {
          e.preventDefault();
          const sig = todos.slice(k + 1).find((x) => !x.disabled);
          if (sig) sig.focus();
        }
      })
    );
    const vaciar = $('#vaciar', f);
    if (vaciar)
      vaciar.addEventListener('click', async () => {
        if (!(await confirmar('¿Borrar sus marcas?', `Se borrarán todas las marcas de ${esc(nombreCompleto(a))} en ${esc(p.nombre)}. (Queda copia en el historial.)`, { si: 'Borrar', peligro: true }))) return hojaMarca(catId, p, ref, ordenClasif);
        for (let i = 1; i <= p.intentos; i++) if (actuales[i]) encolarMarca(s.competicion.id, catId, ref, p.cp_id, i, null);
        pintar();
        aviso('Marcas borradas');
      });
    let accion = 'guardar';
    $$('[data-accion]', f).forEach((b) => b.addEventListener('click', () => (accion = b.dataset.accion)));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const deseado = {};
      let hayError = false;
      for (let i = 1; i <= p.intentos; i++) {
        $('#e' + i, f).textContent = '';
        if (global) deseado[i] = i === 1 ? { estado: global, valor: null } : null;
        else if (nulos[i]) deseado[i] = { estado: 'nulo', valor: null };
        else {
          const r = N.leerMarca(f['i' + i].value, p.medida);
          if (r.error) {
            $('#e' + i, f).textContent = r.error;
            hayError = true;
          } else deseado[i] = r.vacio ? null : { estado: 'valida', valor: r.valor };
        }
      }
      if (hayError) return;
      // Avisos de marcas raras (posible error al teclear)
      const igual = (x, y) => (!x && !y) || (x && y && x.estado === y.estado && (x.valor === y.valor || Math.abs(Number(x.valor) - Number(y.valor)) < 0.0005));
      let cambios = 0;
      for (let i = 1; i <= p.intentos; i++) {
        if (!igual(actuales[i], deseado[i])) {
          encolarMarca(s.competicion.id, catId, ref, p.cp_id, i, deseado[i]);
          cambios++;
        }
      }
      if (cambios) aviso(navigator.onLine ? '✓ Guardado' : '✓ Guardado en el móvil (se enviará con cobertura)');
      if (accion === 'sig' && siguiente) {
        cerrarHoja();
        setTimeout(() => hojaMarca(catId, p, siguiente.ref, ordenClasif), 230);
      } else cerrarHoja();
    });
  }

  refrescarVistaJuez = (forzar) => {
    if (forzar === true) return cargar(true);
    if (!hojaAbierta() && location.hash.startsWith('#/juez/cat/' + catId)) pintar();
  };
  pintar();
  await cargar();
  cadaRato(() => cargar(), 15000);
}

// =====================================================================
//  ADMIN
// =====================================================================
const tokenAdmin = () => LS.get('admin_token', null);
async function apiAdmin(ruta, opts = {}) {
  try {
    return await api('admin/' + ruta, { ...opts, token: tokenAdmin() });
  } catch (e) {
    if (e.status === 401) {
      LS.del('admin_token');
      location.hash = '#/admin';
      router();
    }
    throw e;
  }
}

function vistaAdminLogin() {
  cabecera('Administración', '#/');
  app.innerHTML = `<div class="tarjeta"><h2>Entrar como admin</h2>
    <form id="f"><label class="campo"><span>Contraseña</span><input class="ent" type="password" name="password" required autocomplete="current-password"></label>
    <div id="err"></div><button class="btn prim blq">Entrar</button></form></div>`;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = $('button', e.target);
    b.disabled = true;
    try {
      const r = await api('admin/login', { method: 'POST', body: { password: e.target.password.value } });
      LS.set('admin_token', r.token);
      router();
    } catch (x) {
      $('#err').innerHTML = `<div class="aviso mal">${esc(x.red ? 'Sin conexión' : x.message)}</div>`;
      b.disabled = false;
    }
  });
}

async function vistaAdminInicio() {
  if (!tokenAdmin()) return vistaAdminLogin();
  cabecera('Administración', '#/');
  app.innerHTML = '<div class="cargando">Cargando…</div>';
  let lista;
  try {
    lista = await apiAdmin('competiciones');
  } catch (e) {
    return (app.innerHTML = `<div class="aviso mal">${esc(e.message)}</div>`);
  }
  app.innerHTML = `
    <button class="btn prim blq" id="nueva" style="margin-bottom:10px">＋ Nueva competición</button>
    <a class="btn blq" href="#/admin/pruebas" style="margin-bottom:16px">📚 Catálogo de pruebas</a>
    <h3>Competiciones</h3>
    ${
      lista.length
        ? lista
            .map((c) => {
              const [t, cl] = ESTADO_COMP[c.estado];
              return `<a class="lista-item" href="#/admin/c/${c.id}"><div class="crece"><div class="nom">${esc(c.nombre)}</div>
            <div class="peq suave">${esc(fechaBonita(c.fecha))}${c.lugar ? ' · ' + esc(c.lugar) : ''} · ${c.n_categorias} cat. · ${c.n_inscritos} niños</div></div><span class="etq ${cl}">${t}</span></a>`;
            })
            .join('')
        : '<div class="vacio">Aún no hay competiciones. Crea la primera.</div>'
    }
    <div class="separador"></div>
    <button class="btn blq" id="salir">Cerrar sesión de admin</button>`;
  $('#nueva').addEventListener('click', hojaNuevaCompeticion);
  $('#salir').addEventListener('click', () => {
    LS.del('admin_token');
    location.hash = '#/';
  });
}

function formCompeticion(c = {}) {
  return `<label class="campo"><span>Nombre</span><input class="ent" name="nombre" required maxlength="100" value="${esc(c.nombre || '')}" placeholder="Ej.: Jornada escolar de noviembre"></label>
    <div class="grid2"><label class="campo"><span>Fecha</span><input class="ent" type="date" name="fecha" required value="${esc(c.fecha || new Date().toISOString().slice(0, 10))}"></label>
    <label class="campo"><span>Hora</span><input class="ent" type="time" name="hora" value="${esc(c.hora || '')}"></label></div>
    <label class="campo"><span>Lugar</span><input class="ent" name="lugar" maxlength="100" value="${esc(c.lugar || '')}" placeholder="Ej.: Pista de atletismo de Onil"></label>`;
}

function hojaNuevaCompeticion() {
  const h = abrirHoja(`<h3>Nueva competición</h3><form id="f">${formCompeticion()}<div id="err"></div><button class="btn prim blq">Crear</button></form>`);
  $('#f', h).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try {
      const r = await apiAdmin('competiciones', { method: 'POST', body: { nombre: f.nombre.value, fecha: f.fecha.value, hora: f.hora.value || null, lugar: f.lugar.value } });
      cerrarHoja();
      location.hash = '#/admin/c/' + r.id;
    } catch (x) {
      $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
    }
  });
}

async function vistaAdminCompeticion(id) {
  if (!tokenAdmin()) return vistaAdminLogin();
  cabecera('Competición', '#/admin');
  app.innerHTML = '<div class="cargando">Cargando…</div>';
  let d, catalogo;
  try {
    [d, catalogo] = await Promise.all([apiAdmin('competiciones/' + id), apiAdmin('pruebas')]);
  } catch (e) {
    return (app.innerHTML = `<div class="aviso mal">${esc(e.message)}</div>`);
  }
  const c = d.competicion;
  cabecera(c.nombre, '#/admin');
  const enlace = location.origin + '/#/directo/' + id;
  app.innerHTML = `
    <div class="tarjeta">
      <div class="fila"><div class="crece"><h2 style="margin:0">${esc(c.nombre)}</h2><div class="suave peq">${esc(fechaBonita(c.fecha))}${c.hora ? ' · ' + esc(c.hora) : ''}${c.lugar ? ' · ' + esc(c.lugar) : ''}</div></div>
      <button class="btn mini" id="editar">Editar</button></div>
      <div class="separador"></div>
      <label class="campo"><span>Estado</span>
        <select class="ent" id="estado">${Object.entries(ESTADO_COMP).map(([k, [t]]) => `<option value="${k}" ${k === c.estado ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="peq suave" style="margin-bottom:6px">Código para los jueces</div>
      <div class="fila envolver"><span class="codigo">${esc(c.codigo_juez)}</span><button class="btn mini" id="nuevo-codigo">Cambiar</button><button class="btn mini" id="como-juez">Abrir como juez</button></div>
      <div class="separador"></div>
      <div class="peq suave" style="margin-bottom:6px">Enlace de resultados en directo (para las familias)</div>
      <div class="fila"><input class="ent crece" value="${esc(enlace)}" readonly style="font-size:14px"><button class="btn mini" id="copiar">Copiar</button></div>
      <div class="peq suave" style="margin-top:10px">${d.n_inscritos} niño(s) inscritos · ${d.n_marcas} marca(s) apuntadas</div>
    </div>

    <div class="fila" style="margin:18px 0 8px"><h3 class="crece" style="margin:0">Categorías</h3><button class="btn prim mini" id="nueva-cat">＋ Categoría</button></div>
    ${d.categorias.length ? '' : '<div class="vacio">Añade las categorías (Prebenjamín, Benjamín…) con sus pruebas.</div>'}
    ${d.categorias
      .map(
        (k, i) => `<div class="tarjeta">
        <div class="fila"><div class="crece"><b>${esc(k.nombre)}</b> <span class="etq gris">${SEXO[k.sexo]}</span><div class="peq suave">${esc(anios(k)) || 'sin años'} · ${{ prueba: 'Podio por prueba', general: 'Clasificación general', ambas: 'Por prueba + general' }[k.clasificacion]}${k.puntuacion_general === 'puntos_club' ? ` · puntos ${k.puntos_max}→${k.puntos_min}` : k.clasificacion !== 'prueba' ? ' (' + (k.puntuacion_general === 'suma_puestos' ? 'suma de puestos' : 'puntos por puesto') + ')' : ''}</div></div>
          <div class="fila"><button class="btn mini" data-subir="${k.id}" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn mini" data-bajar="${k.id}" ${i === d.categorias.length - 1 ? 'disabled' : ''}>↓</button></div></div>
        <div class="peq" style="margin:8px 0">${k.pruebas.map((p) => `<span class="etq" style="margin:2px">${esc(p.nombre)}${p.medida === 'metros' && p.intentos === 6 ? ' · con mejora' : ''}</span>`).join(' ') || '<i class="suave">Sin pruebas</i>'}</div>
        <div class="fila"><button class="btn mini crece" data-editar-cat="${k.id}">Editar</button><button class="btn mini peligro" data-borrar-cat="${k.id}">Borrar</button></div></div>`
      )
      .join('')}

    <h3 style="margin-top:22px">Resultados y exportar</h3>
    <div class="grid2" style="margin-bottom:10px">
      <a class="btn" href="#/directo/${id}">📣 Ver directo</a>
      <a class="btn" href="#/directo/${id}/imprimir">🖨️ PDF / imprimir</a>
      <button class="btn" id="csv">📊 Excel (CSV)</button>
      <button class="btn" id="historial">🕓 Historial</button>
    </div>
    <h3 style="margin-top:22px">Más</h3>
    <button class="btn blq" id="duplicar" style="margin-bottom:10px">📄 Duplicar para otra fecha</button>
    <button class="btn blq peligro" id="borrar">Borrar competición</button>`;

  const recargar = () => vistaAdminCompeticion(id);
  $('#editar').addEventListener('click', () => {
    const h = abrirHoja(`<h3>Editar competición</h3><form id="f">${formCompeticion(c)}<div id="err"></div><button class="btn prim blq">Guardar</button></form>`);
    $('#f', h).addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await apiAdmin('competiciones/' + id, { method: 'PUT', body: { nombre: f.nombre.value, fecha: f.fecha.value, hora: f.hora.value || null, lugar: f.lugar.value } });
        cerrarHoja();
        recargar();
      } catch (x) {
        $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
      }
    });
  });
  $('#estado').addEventListener('change', async (e) => {
    const nuevo = e.target.value;
    if (nuevo === 'finalizada' && !(await confirmar('¿Finalizar la competición?', 'Los jueces ya no podrán apuntar ni cambiar marcas. Asegúrate de que en todos los móviles pone «✓ Todo guardado». Podrás reabrirla si hace falta.', { si: 'Finalizar' })))
      return recargar();
    try {
      await apiAdmin('competiciones/' + id, { method: 'PUT', body: { estado: nuevo } });
      aviso('Estado actualizado');
    } catch (x) {
      aviso(x.message, 4000);
      recargar();
    }
  });
  $('#nuevo-codigo').addEventListener('click', () => {
    const h = abrirHoja(`<h3>Código de jueces</h3><p class="suave">Si lo cambias, los jueces que ya estén dentro tendrán que volver a entrar con el nuevo (lo que tengan pendiente no se pierde).</p>
      <form id="f"><label class="campo"><span>Nuevo código</span><input class="ent" name="codigo" value="${esc(c.codigo_juez)}" style="text-transform:uppercase;letter-spacing:3px;font-weight:700" minlength="4" maxlength="20" required></label><div id="err"></div><button class="btn prim blq">Guardar</button></form>`);
    $('#f', h).addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiAdmin('competiciones/' + id, { method: 'PUT', body: { codigo_juez: e.target.codigo.value } });
        cerrarHoja();
        recargar();
      } catch (x) {
        $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
      }
    });
  });
  $('#como-juez').addEventListener('click', async () => {
    const pend = leerCola().length;
    const s = SJ();
    if (s && s.competicion.id !== id && pend) return aviso('Este móvil tiene marcas de juez sin enviar de otra competición. Espera a que se envíen.', 4500);
    try {
      const r = await api('juez/login', { method: 'POST', body: { codigo: c.codigo_juez } });
      const disp = LS.get('juez_dispositivo', null) || uuid().slice(0, 4).toUpperCase();
      LS.set('juez_dispositivo', disp);
      LS.set('juez_sesion', { token: r.token, competicion: r.competicion, nombre: 'Admin', dispositivo: disp });
      sesionCaducada = false;
      location.hash = '#/juez/cats';
    } catch (x) {
      aviso(x.message, 4000);
    }
  });
  $('#copiar').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(enlace);
      aviso('Enlace copiado');
    } catch {
      aviso('Mantén pulsado el enlace para copiarlo');
    }
  });
  $('#nueva-cat').addEventListener('click', () => hojaCategoria(id, null, catalogo, recargar));
  $$('[data-editar-cat]').forEach((b) => b.addEventListener('click', () => hojaCategoria(id, d.categorias.find((k) => k.id === +b.dataset.editarCat), catalogo, recargar)));
  $$('[data-borrar-cat]').forEach((b) =>
    b.addEventListener('click', async () => {
      const k = d.categorias.find((x) => x.id === +b.dataset.borrarCat);
      if (!(await confirmar('¿Borrar ' + k.nombre + '?', 'Solo se puede borrar si no tiene niños inscritos.', { si: 'Borrar', peligro: true }))) return;
      try {
        await apiAdmin('categorias/' + k.id, { method: 'DELETE' });
        recargar();
      } catch (x) {
        aviso(x.message, 4500);
      }
    })
  );
  const mover = (dir) => async (e) => {
    try {
      await apiAdmin(`categorias/${e.currentTarget.dataset[dir === 'arriba' ? 'subir' : 'bajar']}/mover`, { method: 'POST', body: { dir } });
      recargar();
    } catch (x) {
      aviso(x.message);
    }
  };
  $$('[data-subir]').forEach((b) => b.addEventListener('click', mover('arriba')));
  $$('[data-bajar]').forEach((b) => b.addEventListener('click', mover('abajo')));
  $('#csv').addEventListener('click', () => exportarCSV(id));
  $('#historial').addEventListener('click', () => hojaHistorial(id));
  $('#duplicar').addEventListener('click', () => {
    const h = abrirHoja(`<h3>Duplicar competición</h3><p class="suave">Se copian las categorías y sus pruebas, sin niños ni marcas. Se genera un código de jueces nuevo.</p>
      <form id="f"><label class="campo"><span>Nombre</span><input class="ent" name="nombre" value="${esc(c.nombre)}" required></label>
      <label class="campo"><span>Fecha</span><input class="ent" type="date" name="fecha" required></label><div id="err"></div><button class="btn prim blq">Duplicar</button></form>`);
    $('#f', h).addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const r = await apiAdmin(`competiciones/${id}/duplicar`, { method: 'POST', body: { nombre: e.target.nombre.value, fecha: e.target.fecha.value } });
        cerrarHoja();
        location.hash = '#/admin/c/' + r.id;
      } catch (x) {
        $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
      }
    });
  });
  $('#borrar').addEventListener('click', () => {
    const h = abrirHoja(`<h3>Borrar competición</h3><div class="aviso mal">Se borrarán sus categorías, inscripciones y <b>todas sus marcas</b>. No se puede deshacer.</div>
      <form id="f"><label class="campo"><span>Escribe el nombre para confirmar: <b>${esc(c.nombre)}</b></span><input class="ent" name="confirmar" autocomplete="off"></label><div id="err"></div><button class="btn peligro blq">Borrar definitivamente</button></form>`);
    $('#f', h).addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiAdmin('competiciones/' + id, { method: 'DELETE', body: { confirmar: e.target.confirmar.value } });
        cerrarHoja();
        location.hash = '#/admin';
      } catch (x) {
        $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
      }
    });
  });
}

function hojaCategoria(compId, cat, catalogo, alGuardar) {
  const activos = catalogo.filter((p) => p.activa || (cat && cat.pruebas.some((x) => x.prueba_id === p.id)));
  let sel = cat ? cat.pruebas.map((p) => ({ prueba_id: p.prueba_id, intentos: p.intentos_propios, por_serie: p.por_serie || null })) : [];
  const h = abrirHoja(`<h3>${cat ? 'Editar' : 'Nueva'} categoría</h3>
    <form id="f">
      <label class="campo"><span>Nombre</span><input class="ent" name="nombre" required maxlength="60" value="${esc(cat ? cat.nombre : '')}" placeholder="Ej.: Prebenjamín"></label>
      <div class="grid2"><label class="campo"><span>Nacidos desde</span><input class="ent" name="anio_desde" inputmode="numeric" maxlength="4" value="${cat && cat.anio_desde ? cat.anio_desde : ''}" placeholder="2019"></label>
      <label class="campo"><span>hasta</span><input class="ent" name="anio_hasta" inputmode="numeric" maxlength="4" value="${cat && cat.anio_hasta ? cat.anio_hasta : ''}" placeholder="2021"></label></div>
      <label class="campo"><span>Se clasifica</span><select class="ent" name="sexo">${['mixto', 'masculino', 'femenino'].map((s) => `<option value="${s}" ${cat && cat.sexo === s ? 'selected' : ''}>${SEXO[s]}</option>`).join('')}</select></label>
      <label class="campo"><span>Tipo de clasificación</span><select class="ent" name="clasificacion">
        <option value="prueba" ${cat && cat.clasificacion === 'prueba' ? 'selected' : ''}>Podio en cada prueba</option>
        <option value="general" ${cat && cat.clasificacion === 'general' ? 'selected' : ''}>Clasificación general (combinada)</option>
        <option value="ambas" ${cat && cat.clasificacion === 'ambas' ? 'selected' : ''}>Las dos cosas</option></select></label>
      <label class="campo"><span>Puntuación</span><select class="ent" name="puntuacion_general">
        <option value="puntos_club" ${!cat || cat.puntuacion_general === 'puntos_club' ? 'selected' : ''}>Puntos del club (20 al 1º… mínimo 10)</option>
        <option value="suma_puestos" ${cat && cat.puntuacion_general === 'suma_puestos' ? 'selected' : ''}>Suma de puestos (gana quien menos suma)</option>
        <option value="puntos_puesto" ${cat && cat.puntuacion_general === 'puntos_puesto' ? 'selected' : ''}>Puntos según nº de participantes</option></select></label>
      <div class="grid2" id="campo-puntos"><label class="campo"><span>Puntos al 1º</span><input class="ent" name="puntos_max" inputmode="numeric" value="${cat ? cat.puntos_max ?? 20 : 20}"></label>
        <label class="campo"><span>Mínimo por prueba</span><input class="ent" name="puntos_min" inputmode="numeric" value="${cat ? cat.puntos_min ?? 10 : 10}"></label></div>
      <div class="separador"></div>
      <b>Pruebas</b>
      <div id="lista-pruebas" class="tabla-pruebas" style="margin:8px 0"></div>
      <div class="fila"><select class="ent crece" id="añadir-prueba"><option value="">＋ Añadir prueba…</option>
        <optgroup label="⏱️ Tiempo">${activos.filter((p) => p.medida === 'tiempo').map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</optgroup>
        <optgroup label="📏 Metros">${activos.filter((p) => p.medida === 'metros').map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</optgroup>
        <optgroup label="📶 Altura con listón">${activos.filter((p) => p.medida === 'altura').map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</optgroup>
        <option value="nueva">✏️ Crear prueba nueva…</option></select></div>
      <div id="nueva-prueba" class="oculto" style="margin-top:10px"></div>
      <div id="err" style="margin-top:10px"></div>
      <button class="btn prim blq" style="margin-top:12px">Guardar categoría</button>
    </form>`);
  const f = $('#f', h);
  const actualizarPunt = () => ($('#campo-puntos', h).style.display = f.puntuacion_general.value === 'puntos_club' ? '' : 'none');
  f.puntuacion_general.addEventListener('change', actualizarPunt);
  actualizarPunt();
  const pintarLista = () => {
    $('#lista-pruebas', h).innerHTML = sel.length
      ? sel
          .map((s, i) => {
            const p = catalogo.find((x) => x.id === s.prueba_id);
            return `<div class="pr" style="flex-wrap:wrap"><span class="crece">${p.medida === 'tiempo' ? '⏱️' : p.medida === 'altura' ? '📶' : '📏'} ${esc(p.nombre)}</span>
          ${
            p.medida === 'metros'
              ? `<select class="ent" style="width:auto;min-height:38px;font-size:14px" data-int="${i}"><option value="3" ${(s.intentos || 3) !== 6 ? 'selected' : ''}>3 intentos</option><option value="6" ${s.intentos === 6 ? 'selected' : ''}>Con mejora (6)</option></select>`
              : `<span class="peq suave">${p.medida === 'altura' ? '3 por altura' : '1 intento'}</span>`
          }
          <button type="button" class="btn mini" data-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="btn mini peligro" data-quitar="${i}">✕</button></div>`;
          })
          .join('')
      : '<div class="peq suave">Aún no hay pruebas.</div>';
    $$('[data-int]', h).forEach((x) =>
      x.addEventListener('change', () => {
        const s = sel[+x.dataset.int];
        const p = catalogo.find((y) => y.id === s.prueba_id);
        s.intentos = +x.value === 6 ? 6 : null;
      })
    );
    $$('[data-serie]', h).forEach((x) => x.addEventListener('change', () => (sel[+x.dataset.serie].por_serie = x.value ? +x.value : null)));
    $$('[data-up]', h).forEach((x) =>
      x.addEventListener('click', () => {
        const i = +x.dataset.up;
        [sel[i - 1], sel[i]] = [sel[i], sel[i - 1]];
        pintarLista();
      })
    );
    $$('[data-quitar]', h).forEach((x) =>
      x.addEventListener('click', () => {
        sel.splice(+x.dataset.quitar, 1);
        pintarLista();
      })
    );
  };
  pintarLista();
  const selP = $('#añadir-prueba', h);
  selP.addEventListener('change', async () => {
    const v = selP.value;
    selP.value = '';
    if (!v) return;
    if (v === 'nueva') {
      const nueva = await crearPruebaInline();
      if (nueva) {
        catalogo.push(nueva);
        sel.push({ prueba_id: nueva.id, intentos: null });
        const o = document.createElement('option');
        o.value = nueva.id;
        o.textContent = nueva.nombre;
        selP.querySelector(`optgroup[label^="${nueva.medida === 'tiempo' ? '⏱️' : nueva.medida === 'altura' ? '📶' : '📏'}"]`).appendChild(o);
        pintarLista();
      }
      return;
    }
    if (sel.some((s) => s.prueba_id === +v)) return aviso('Esa prueba ya está añadida');
    sel.push({ prueba_id: +v, intentos: null });
    pintarLista();
    const pr = catalogo.find((x) => x.id === +v);
    if (pr && pr.medida === 'metros') aviso('¿Hay mejora en ' + pr.nombre + '? Elige «Con mejora (6)» si la hay', 3500);
  });
  function crearPruebaInline() {
    return new Promise((resolver) => {
      const caja = $('#nueva-prueba', h);
      caja.classList.remove('oculto');
      caja.innerHTML = `<div class="tarjeta" style="background:var(--azul-claro)"><b>Prueba nueva</b>
        <label class="campo" style="margin-top:8px"><span>Nombre</span><input class="ent" id="np-nombre" maxlength="60" placeholder="Ej.: 50 m o Lanzamiento de vortex"></label>
        <label class="campo"><span>Se mide en</span><select class="ent" id="np-medida"><option value="tiempo">⏱️ Tiempo (gana el más rápido)</option><option value="metros">📏 Metros con intentos (lanzamientos, longitud…)</option><option value="altura">📶 Altura con listón (alturas y 3 intentos por altura)</option></select></label>
        <div id="np-err"></div>
        <div class="grid2"><button type="button" class="btn" id="np-no">Cancelar</button><button type="button" class="btn prim" id="np-si">Crear y añadir</button></div></div>`;
      setTimeout(() => $('#np-nombre', h).focus(), 50);
      const fin = (r) => {
        caja.classList.add('oculto');
        caja.innerHTML = '';
        resolver(r);
      };
      $('#np-no', h).addEventListener('click', () => fin(null));
      $('#np-si', h).addEventListener('click', async () => {
        const nombre = $('#np-nombre', h).value.trim();
        if (!nombre) return ($('#np-err', h).innerHTML = '<div class="aviso mal">Escribe el nombre</div>');
        try {
          const r = await apiAdmin('pruebas', { method: 'POST', body: { nombre, medida: $('#np-medida', h).value } });
          aviso('Prueba creada');
          fin(r);
        } catch (x) {
          $('#np-err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
        }
      });
    });
  }
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
      competicion_id: compId,
      nombre: f.nombre.value,
      anio_desde: f.anio_desde.value || null,
      anio_hasta: f.anio_hasta.value || null,
      sexo: f.sexo.value,
      clasificacion: f.clasificacion.value,
      puntuacion_general: f.puntuacion_general.value,
      puntos_max: f.puntos_max.value || 20,
      puntos_min: f.puntos_min.value || 10,
      pruebas: sel,
    };
    try {
      if (cat) await apiAdmin('categorias/' + cat.id, { method: 'PUT', body });
      else await apiAdmin('categorias', { method: 'POST', body });
      cerrarHoja();
      aviso('✓ Categoría guardada');
      alGuardar();
    } catch (x) {
      $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
    }
  });
}

async function hojaHistorial(id) {
  const h = abrirHoja('<h3>Historial de cambios</h3><div class="cargando">Cargando…</div>');
  try {
    const r = await apiAdmin(`competiciones/${id}/historial`);
    const txt = (x) => (x.estado === 'valida' ? x.valor : { nulo: 'Nulo', no_presentado: 'NP', descalificado: 'DQ' }[x.estado] || '—');
    h.innerHTML =
      '<div class="asa"></div><h3>Historial de cambios</h3><p class="peq suave">Cada vez que se apunta, cambia o borra una marca queda aquí (últimos 300).</p>' +
      (r.length
        ? r
            .map(
              (x) => `<div style="padding:8px 0;border-bottom:1px solid #eef1f5" class="peq"><b>${esc(x.nombre)} ${esc(x.apellidos || '')}</b> · ${esc(x.categoria)} · ${esc(x.prueba)} (int. ${x.intento})<br>
          <span class="etq ${x.operacion === 'borrado' ? 'rojo' : x.operacion === 'update' ? 'naranja' : 'verde'}">${{ insert: 'Nueva', update: 'Cambio', borrado: 'Borrada' }[x.operacion]}</span> ${esc(txt(x))} · ${esc(x.dispositivo || '')} · ${new Date(x.registrado_en).toLocaleString('es-ES')}</div>`
            )
            .join('')
        : '<div class="vacio">Sin cambios todavía.</div>') +
      '<button class="btn blq" style="margin-top:12px" onclick="cerrarHoja()">Cerrar</button>';
  } catch (x) {
    h.innerHTML = `<div class="asa"></div><div class="aviso mal">${esc(x.message)}</div>`;
  }
}

async function exportarCSV(id) {
  let d;
  try {
    d = await apiAdmin(`competiciones/${id}/datos`);
  } catch (x) {
    return aviso(x.message);
  }
  const { atletasDe, marcasDe } = prepararDatos(d);
  const filas = [['Categoría', 'Clasificación', 'Puesto', 'Puntos', 'Dorsal', 'Nombre', 'Apellidos', 'Año', 'Sexo', 'Marca', 'Intentos']];
  const dec = (s) => String(s).replace('.', ',');
  for (const cat of d.categorias) {
    const atletas = atletasDe(cat.id);
    if (cat.clasificacion !== 'prueba' && cat.pruebas.length > 1) {
      const cfgG = N.cfgPuntos(cat);
      for (const f of N.clasificacionGeneral(atletas, cat.pruebas, marcasDe, cat.puntuacion_general, cfgG))
        filas.push([cat.nombre, 'General', f.puesto || '', cfgG && f.tiene ? f.total : '', f.atleta.dorsal || '', f.atleta.nombre, f.atleta.apellidos || '', f.atleta.anio_nacimiento || '', f.atleta.sexo || '', f.tiene ? f.total : '', f.detalle.map((x) => x.prueba.nombre + ': ' + (x.real ? x.real + 'º' : '—') + (cfgG ? ' (' + x.puntos + ' pts)' : '')).join(' | ')]);
    }
    for (const p of cat.pruebas) {
      for (const f of N.clasificarPrueba(atletas, (a) => marcasDe(a, p), p.medida, N.cfgPuntos(cat))) {
        const ms = marcasDe(f.atleta, p).slice().sort((a, b) => a.intento - b.intento);
        filas.push([
          cat.nombre,
          p.nombre,
          f.puesto || '',
          f.puntos ?? '',
          f.atleta.dorsal || '',
          f.atleta.nombre,
          f.atleta.apellidos || '',
          f.atleta.anio_nacimiento || '',
          f.atleta.sexo || '',
          f.r.tipo === 'marca' ? dec(N.fmtMarca(f.r.valor, p.medida, false)) : f.r.tipo === 'pendiente' ? '' : N.TEXTO_TIPO[f.r.tipo],
          p.medida === 'altura' ? N.textoAltura(ms) : ms.map((m) => (m.estado === 'valida' ? dec(N.fmtMarca(m.valor, p.medida, false)) : m.estado === 'nulo' ? 'X' : m.estado === 'no_presentado' ? 'NP' : 'DQ')).join(' | '),
        ]);
      }
    }
  }
  const csv = '﻿' + filas.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `resultados-${d.competicion.fecha}-${d.competicion.nombre.replace(/[^\w\d]+/g, '-').toLowerCase()}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1000);
}

async function vistaAdminPruebas() {
  if (!tokenAdmin()) return vistaAdminLogin();
  cabecera('Catálogo de pruebas', '#/admin');
  app.innerHTML = '<div class="cargando">Cargando…</div>';
  let lista;
  try {
    lista = await apiAdmin('pruebas');
  } catch (e) {
    return (app.innerHTML = `<div class="aviso mal">${esc(e.message)}</div>`);
  }
  const bloque = (medida, titulo) => `<h3 style="margin-top:18px">${titulo}</h3>` +
    lista
      .filter((p) => p.medida === medida)
      .map(
        (p) => `<div class="lista-item" style="cursor:default ${p.activa ? '' : ';opacity:.55'}"><div class="crece"><div class="nom">${esc(p.nombre)}</div><div class="peq suave">${p.medida === 'tiempo' ? '1 intento' : p.medida === 'altura' ? '3 intentos por altura' : '3 intentos (o 6 con mejora)'} · usada ${p.usos} vez/veces${p.activa ? '' : ' · oculta'}</div></div>
      <button class="btn mini" data-ed="${p.id}">Editar</button></div>`
      )
      .join('');
  app.innerHTML = `<button class="btn prim blq" id="nueva">＋ Crear prueba</button>
    <p class="peq suave">Crea las pruebas que necesites (por ejemplo «Lanzamiento de pelota» o «Milla»). Solo hay que decir cómo se mide. Si hay mejora se decide al preparar cada competición.</p>
    ${bloque('tiempo', '⏱️ Se miden en tiempo')}${bloque('metros', '📏 Se miden en metros (con intentos)')}${bloque('altura', '📶 Altura con listón')}`;
  const form = (p = {}) => `<form id="f">
      <label class="campo"><span>Nombre</span><input class="ent" name="nombre" required maxlength="60" value="${esc(p.nombre || '')}"></label>
      ${p.id ? `<div class="peq suave" style="margin-bottom:12px">Se mide en: <b>${{ tiempo: 'tiempo', metros: 'metros con intentos', altura: 'altura con listón' }[p.medida]}</b></div>` : `<label class="campo"><span>Se mide en</span><select class="ent" name="medida"><option value="tiempo">⏱️ Tiempo (gana el más rápido, 1 intento)</option><option value="metros">📏 Metros con intentos (3, o 6 si hay mejora)</option><option value="altura">📶 Altura con listón (3 intentos por altura)</option></select></label>`}
      ${p.id ? `<label class="fila" style="margin-bottom:12px"><input type="checkbox" name="activa" ${p.activa ? 'checked' : ''} style="width:22px;height:22px"> Visible al crear categorías</label>` : ''}
      <div id="err"></div><button class="btn prim blq">Guardar</button></form>`;
  $('#nueva').addEventListener('click', () => {
    const h = abrirHoja('<h3>Nueva prueba</h3>' + form());
    const f = $('#f', h);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await apiAdmin('pruebas', { method: 'POST', body: { nombre: f.nombre.value, medida: f.medida.value } });
        cerrarHoja();
        vistaAdminPruebas();
      } catch (x) {
        $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
      }
    });
  });
  $$('[data-ed]').forEach((b) =>
    b.addEventListener('click', () => {
      const p = lista.find((x) => x.id === +b.dataset.ed);
      const h = abrirHoja('<h3>Editar prueba</h3>' + form(p));
      $('#f', h).addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = e.target;
        try {
          await apiAdmin('pruebas/' + p.id, { method: 'PUT', body: { nombre: f.nombre.value, activa: f.activa.checked } });
          cerrarHoja();
          vistaAdminPruebas();
        } catch (x) {
          $('#err', h).innerHTML = `<div class="aviso mal">${esc(x.message)}</div>`;
        }
      });
    })
  );
}

// ---------------------------------------------------------------------
//  Arranque
// ---------------------------------------------------------------------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
router();
procesarCola();
setInterval(() => {
  if (leerCola().length) procesarCola();
}, 20000);
