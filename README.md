# Atletismo · Centre Esportiu Colivenc

Plataforma para apuntar y publicar los resultados de las competiciones del club.

- **Administración** (`/#/admin`): crear competiciones, categorías por año de nacimiento (masculino/femenino/mixto), pruebas y clasificación (por prueba, general o ambas).
- **Jueces** (`/#/juez`): entran con el código de la competición, eligen su categoría, apuntan a los niños y sus marcas. Funciona sin cobertura: todo se guarda primero en el móvil y se envía solo.
- **Resultados en directo** (`/#/directo`): enlace público para las familias, se actualiza solo.

## Infraestructura
- Cloudflare Worker `atletismo` (atletismo.xxaitoretxx.workers.dev)
- Base de datos Neon `atletismo-db` (Postgres)
- Secretos del Worker: `NEON_URL`, `ADMIN_PASSWORD`

## Estructura
- `src/server.js` – API y servidor
- `src/app.html`, `src/app.js` – interfaz
- `src/core.js` – formato de marcas y clasificaciones (compartido)
- `build.js` – junta todo en `dist/worker.js` (lo que se publica)
- `test/` – pruebas automáticas (API contra Postgres local, interfaz con Playwright)

## Protección de datos
- Cada marca es una fila propia (niño + prueba + intento) con control de versión: si dos jueces cambian la misma casilla, el segundo recibe un aviso de conflicto en vez de pisar al primero.
- Las peticiones se pueden repetir sin duplicar nada (identificadores generados en el móvil).
- `marcas_historial` guarda cada alta, cambio y borrado (trigger en la base de datos).

## Desarrollo
```
node build.js          # genera dist/worker.js
node test/core.test.js # pruebas del núcleo
node test/api.test.mjs # pruebas de la API (necesita Postgres local en /tmp:5433)
```
