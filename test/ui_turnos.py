import asyncio, subprocess
from playwright.async_api import async_playwright
BASE='http://localhost:8787'
def q(sql): return subprocess.run(['psql','-h','/tmp','-p','5433','-U','postgres','-At','-c',sql],capture_output=True,text=True).stdout.strip()
err=[]
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def nuevo(n):
        c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='es-ES'); p=await c.new_page(); p.on('pageerror',lambda e: err.append(f'{n}: {e}')); return c,p
    cA,A=await nuevo('admin')
    await A.goto(BASE+'/#/admin'); await A.fill('input[name=password]','clave-prueba'); await A.click('button:has-text("Entrar")')
    await A.click('text=Nueva competición'); await A.fill('#hoja input[name=nombre]','Jornada'); await A.click('#hoja button:has-text("Crear")'); await A.wait_for_selector('#nueva-cat')
    await A.click('#nueva-cat'); await A.fill('#hoja input[name=nombre]','Benjamín')
    for pr in ['Peso','Altura']: await A.select_option('#añadir-prueba',label=pr)
    await A.click('#hoja button:has-text("Guardar categoría")'); await A.wait_for_timeout(500)
    codigo=(await A.inner_text('.codigo')).strip()
    cJ,J=await nuevo('juez')
    await J.goto(BASE+'/#/juez'); await J.fill('input[name=codigo]',codigo); await J.fill('input[name=nombre]','Marta'); await J.click('button:has-text("Entrar")')
    await J.click('a:has-text("Benjamín")'); await J.wait_for_selector('#anadir')
    for n in ['Ana','Bea','Carla','Dani']:
        await J.click('#anadir'); await J.fill('#hoja input[name=nombre]',n); await J.fill('#hoja input[name=anio]','2017'); await J.click('#hoja button:has-text("Chica")'); await J.click('#hoja button:has-text("Añadir")'); await J.wait_for_timeout(250)
    await J.wait_for_timeout(1000)
    # Orden de actuación: Dani primero
    await J.click('#ordenar'); 
    for _ in range(3): await J.click('[data-sube="3"]') if False else None
    await J.click('[data-sube="3"]'); await J.click('[data-sube="2"]'); await J.click('[data-sube="1"]')
    await J.click('#orden-guardar'); await J.wait_for_timeout(800)
    print('orden BD:', q("select string_agg(a.nombre,',' order by i.orden nulls last,i.id) from inscripciones i join atletas a on a.id=i.atleta_id"))
    # ---- PESO por turnos ----
    await J.click('.chip:has-text("Peso")'); await J.wait_for_timeout(300)
    await J.screenshot(path='test/capturas/50-turno-peso.png')
    nombre = lambda: J.inner_text('.turno-nombre')
    seq=[]
    async def marca(v):
        seq.append(await nombre())
        if v=='X': await J.click('[data-t="nulo"]')
        elif v=='L': await J.click('[data-t="luego"]'); seq[-1]+='(luego)'
        else: await J.fill('#t-marca',v); await J.click('[data-t="guardar"]')
        await J.wait_for_timeout(200)
    # ronda 1: Dani 4.1, Ana luego, Bea X, Carla 5.0, Ana 4.5
    for v in ['4.1','L','X','5.0','4.5']: await marca(v)
    print('ronda 1:', seq); seq.clear()
    print('cabecera ronda 2:', (await J.inner_text('.turno .fila')).replace('\n',' '))
    await cJ.set_offline(True)
    for v in ['4.3','5.2','X','4.0']: await marca(v)
    print('ronda 2 (sin red):', seq); seq.clear()
    await J.screenshot(path='test/capturas/51-turno-peso-r3.png')
    # deshacer el último de la ronda 3 tras apuntarlo
    await marca('6.66'); await J.click('#t-deshacer'); await J.wait_for_timeout(200)
    print('tras deshacer vuelve a:', await nombre())
    for v in ['4.4','4.9','5.1','X']: await marca(v)
    print('ronda 3:', seq); seq.clear()
    print('final:', (await J.inner_text('main'))[:120].replace('\n',' | '))
    await cJ.set_offline(False); await J.evaluate("window.dispatchEvent(new Event('online'))"); await J.wait_for_timeout(2500)
    print('sync:', await J.inner_text('#estado-sync'))
    print('BD peso:', q("select string_agg(a.nombre||m.intento||'='||coalesce(m.valor::text,m.estado),' ' order by i.orden,m.intento) from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id"))
    # ---- ALTURA por turnos ----
    await J.click('.chip:has-text("Altura")'); await J.wait_for_timeout(300)
    await J.fill('#t-altura','0.70'); await J.click('#t-poner'); await J.wait_for_timeout(300)
    await J.screenshot(path='test/capturas/52-turno-altura.png')
    async def salta(c):
        n=await nombre(); cab=(await J.inner_text('.turno .crece')); seq.append(f'{n}:{c}@{cab.split("·")[0].replace("Listón a ","").strip()}')
        await J.click(f'[data-t="{c}"]'); await J.wait_for_timeout(200)
    # 0.70: Dani O, Ana X, Bea O, Carla -   -> 2º intento: Ana O
    for c in ['O','X','O','-','O']: await salta(c)
    print('subir?', (await J.inner_text('main')).count('Subir el listón'))
    await J.click('[data-subir="0.75"]'); await J.wait_for_timeout(300)
    # 0.75: Dani X, Ana O, Bea X, Carla O, | Dani X, Bea X | Dani O, Bea X(elim)
    for c in ['X','O','X','O','X','X','O','X']: await salta(c)
    print('altura:', seq); seq.clear()
    await J.click('[data-subir="0.8"]'); await J.wait_for_timeout(300)
    for c in ['X','X','X','X','X','X','X','X','X']: await salta(c)
    print('altura 0.80:', seq)
    await J.screenshot(path='test/capturas/53-turno-altura-fin.png')
    print('fin altura:', (await J.inner_text('main'))[:80].replace('\n',' | '))
    await J.wait_for_timeout(1500)
    print('BD altura:', q("select string_agg(a.nombre||'@'||m.intento||'='||coalesce(m.detalle,m.estado),' ' order by i.orden,m.intento) from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id join categoria_pruebas cp on cp.id=m.categoria_prueba_id join pruebas p on p.id=cp.prueba_id where p.medida='altura'"))
    print('ERRORES JS:', err or 'ninguno')
    await b.close()
asyncio.run(main())
