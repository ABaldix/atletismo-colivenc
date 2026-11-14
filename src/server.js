// =====================================================================
//  Atletismo · Centre Esportiu Colivenc
//  Worker de Cloudflare + Neon (Postgres por HTTP)
//  Secretos necesarios: NEON_URL, ADMIN_PASSWORD
// =====================================================================

/* __APP_HTML__ */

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
            array_to_string(cp.alturas, ',') AS alturas_txt, cp.por_serie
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
  const series = await sql(
    env,
    `SELECT s.categoria_prueba_id, s.inscripcion_id, s.serie, s.calle
       FROM series s JOIN categoria_pruebas cp ON cp.id = s.categoria_prueba_id JOIN categorias c ON c.id = cp.categoria_id
      WHERE c.competicion_id = $1::int`,
    [id]
  );
  return { competicion, categorias, atletas, marcas, series, generado: new Date().toISOString() };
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
    limpias.push({ prueba_id: pid, intentos: entero(p.intentos, { min: 1, max: 10, campo: 'intentos' }), por_serie: entero(p.por_serie, { min: 2, max: 12, campo: 'niños por serie' }), orden: i });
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
      `INSERT INTO categoria_pruebas (categoria_id, prueba_id, intentos, orden, por_serie) VALUES ($1::int, $2::int, $3::int, $4::int, $5::int)
       ON CONFLICT (categoria_id, prueba_id) DO UPDATE SET intentos = EXCLUDED.intentos, orden = EXCLUDED.orden, por_serie = EXCLUDED.por_serie`,
      [categoriaId, l.prueba_id, l.intentos, l.orden, l.por_serie]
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
        `INSERT INTO categoria_pruebas (categoria_id, prueba_id, intentos, orden, alturas, por_serie) SELECT $2::int, prueba_id, intentos, orden, '{}', por_serie FROM categoria_pruebas WHERE categoria_id=$1::int`,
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
              array_to_string(cp.alturas, ',') AS alturas_txt, cp.por_serie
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
    const series = await sql(
      env,
      `SELECT s.categoria_prueba_id, s.inscripcion_id, s.serie, s.calle FROM series s JOIN categoria_pruebas cp ON cp.id=s.categoria_prueba_id WHERE cp.categoria_id=$1::int ORDER BY s.serie, s.calle`,
      [cat.id]
    );
    return json({ competicion: comp, categoria: cat, pruebas, inscritos, marcas, series, generado: new Date().toISOString() });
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

  if (ruta === 'series' && metodo === 'PUT') {
    exigirAbierta(comp);
    const b = await cuerpo(req);
    const cpId = entero(b.categoria_prueba_id, { min: 1, campo: 'prueba', nulo: false });
    const cp = await uno(
      env,
      `SELECT cp.id, cp.categoria_id, p.medida, c.competicion_id FROM categoria_pruebas cp JOIN pruebas p ON p.id=cp.prueba_id JOIN categorias c ON c.id=cp.categoria_id WHERE cp.id=$1::int`,
      [cpId]
    );
    if (!cp || cp.competicion_id !== comp.id) throw new HttpError(404, 'Prueba no encontrada en esta competición');
    if (cp.medida !== 'tiempo') throw new HttpError(400, 'Las series son para carreras');
    if (b.por_serie !== undefined) await sql(env, `UPDATE categoria_pruebas SET por_serie=$2::int WHERE id=$1::int`, [cpId, entero(b.por_serie, { min: 2, max: 12, campo: 'niños por serie' })]);
    const nuevas = (Array.isArray(b.asignaciones) ? b.asignaciones : []).map((x) => ({
      inscripcion_id: entero(x.inscripcion_id, { min: 1, campo: 'inscripción', nulo: false }),
      serie: entero(x.serie, { min: 1, max: 99, campo: 'serie', nulo: false }),
      calle: entero(x.calle, { min: 1, max: 20, campo: 'calle', nulo: false }),
    }));
    const inscritos = new Set((await sql(env, `SELECT id FROM inscripciones WHERE categoria_id=$1::int`, [cp.categoria_id])).map((r) => r.id));
    for (const n of nuevas) if (!inscritos.has(n.inscripcion_id)) throw new HttpError(400, 'Hay un niño que no es de esta categoría');
    const actuales = b.reemplazar ? [] : await sql(env, `SELECT inscripcion_id, serie, calle FROM series WHERE categoria_prueba_id=$1::int`, [cpId]);
    const final = new Map(actuales.map((r) => [r.inscripcion_id, r]));
    for (const n of nuevas) final.set(n.inscripcion_id, n);
    const ocupadas = new Set();
    for (const r of final.values()) {
      const k = r.serie + '-' + r.calle;
      if (ocupadas.has(k)) throw new HttpError(409, `La calle ${r.calle} de la serie ${r.serie} ya está ocupada`);
      ocupadas.add(k);
    }
    if (nuevas.length) {
      await sql(
        env,
        `INSERT INTO series (categoria_prueba_id, inscripcion_id, serie, calle)
         SELECT $1::int, x.i, x.s, x.c FROM unnest($2::int[], $3::int[], $4::int[]) AS x(i, s, c)
         ON CONFLICT (categoria_prueba_id, inscripcion_id) DO UPDATE SET serie = EXCLUDED.serie, calle = EXCLUDED.calle`,
        [cpId, '{' + nuevas.map((n) => n.inscripcion_id).join(',') + '}', '{' + nuevas.map((n) => n.serie).join(',') + '}', '{' + nuevas.map((n) => n.calle).join(',') + '}']
      );
    }
    if (b.reemplazar) await sql(env, `DELETE FROM series WHERE categoria_prueba_id=$1::int AND NOT (inscripcion_id = ANY($2::int[]))`, [cpId, '{' + nuevas.map((n) => n.inscripcion_id).join(',') + '}']);
    if (b.quitar) await sql(env, `DELETE FROM series WHERE categoria_prueba_id=$1::int AND inscripcion_id=$2::int`, [cpId, entero(b.quitar, { min: 1, campo: 'inscripción', nulo: false })]);
    return json({ ok: true, series: await sql(env, `SELECT categoria_prueba_id, inscripcion_id, serie, calle FROM series WHERE categoria_prueba_id=$1::int ORDER BY serie, calle`, [cpId]) });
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
