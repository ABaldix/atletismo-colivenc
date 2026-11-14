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
    for pr in ['60 m','Longitud']: await A.select_option('#añadir-prueba',label=pr)
    await A.click('#hoja button:has-text("Guardar categoría")'); await A.wait_for_timeout(500)
    codigo=(await A.inner_text('.codigo')).strip()
    cJ,J=await nuevo('juez')
    await J.goto(BASE+'/#/juez'); await J.fill('input[name=codigo]',codigo); await J.fill('input[name=nombre]','Marta'); await J.click('button:has-text("Entrar")')
    await J.click('a:has-text("Benjamín")'); await J.wait_for_selector('#anadir')
    nombres=['Ana','Bea','Carla','Dani','Eva','Fran','Gala']
    for n in nombres:
        await J.click('#anadir'); await J.fill('#hoja input[name=nombre]',n); await J.fill('#hoja input[name=anio]','2017'); await J.click('#hoja button:has-text("Chica")'); await J.click('#hoja button:has-text("Añadir")'); await J.wait_for_timeout(200)
    await J.wait_for_timeout(1200)
    await J.click('.chip:has-text("60 m")'); await J.wait_for_timeout(400)
    await J.select_option('#s-tam','4'); await J.wait_for_timeout(300)
    print('preview:', (await J.inner_text('main')).split('saldrán')[1][:60].replace('\n',' '))
    await J.screenshot(path='test/capturas/60-series-hacer.png')
    await J.click('#s-hacer'); await J.wait_for_timeout(800)
    print('series BD:', q("select string_agg(a.nombre||':S'||s.serie||'C'||s.calle,' ' order by s.serie,s.calle) from series s join inscripciones i on i.id=s.inscripcion_id join atletas a on a.id=i.atleta_id"))
    await J.screenshot(path='test/capturas/61-series-lista.png', full_page=True)
    # apuntar serie 1 sin cobertura
    await cJ.set_offline(True)
    await J.click('[data-apuntar-serie="1"]'); await J.wait_for_timeout(500)
    await J.screenshot(path='test/capturas/dbg.png')
    for i,t in enumerate(['10.25','9,80','11.4','x']):
        if t=='x': await J.select_option(f'#hoja select[name=e{i}]','no_presentado')
        else: await J.fill(f'#hoja input[name=t{i}]',t)
    await J.screenshot(path='test/capturas/62-series-apuntar.png')
    await J.click('#hoja button:has-text("Guardar y serie 2")'); await J.wait_for_timeout(600)
    await J.screenshot(path='test/capturas/dbg2.png'); print('hoja2:', (await J.inner_text('#hoja'))[:80].replace('\n',' '))
    await J.fill('#hoja input[name=t0]','10.9'); await J.fill('#hoja input[name=t1]','1:02'); await J.fill('#hoja input[name=t2]','abc')
    await J.click('#hoja button:has-text("Guardar serie")'); await J.wait_for_timeout(200)
    print('error formato:', await J.inner_text('#hoja #se2'))
    await J.fill('#hoja input[name=t1]','10.05'); await J.fill('#hoja input[name=t2]','12.00'); await J.click('#hoja button:has-text("Guardar serie")'); await J.wait_for_timeout(400)
    print('offline:', await J.inner_text('#estado-sync'))
    await cJ.set_offline(False); await J.evaluate("window.dispatchEvent(new Event('online'))"); await J.wait_for_timeout(2500)
    print('online:', await J.inner_text('#estado-sync'))
    # niño tarde -> colocar
    await J.click('#anadir'); await J.fill('#hoja input[name=nombre]','Tardón'); await J.fill('#hoja input[name=anio]','2017'); await J.click('#hoja button:has-text("Chica")'); await J.click('#hoja button:has-text("Añadir")'); await J.wait_for_timeout(1500)
    await J.click('#s-colocar'); await J.wait_for_timeout(800)
    print('series tras colocar:', q("select string_agg(a.nombre||':S'||s.serie||'C'||s.calle,' ' order by s.serie,s.calle) from series s join inscripciones i on i.id=s.inscripcion_id join atletas a on a.id=i.atleta_id"))
    # mover Gala con Ana (intercambio)
    await J.click('[data-mover] >> nth=0'); await J.select_option('#m-serie','2'); await J.select_option('#m-calle','3'); await J.click('#m-ok'); await J.wait_for_timeout(800)
    print('tras intercambio:', q("select string_agg(a.nombre||':S'||s.serie||'C'||s.calle,' ' order by s.serie,s.calle) from series s join inscripciones i on i.id=s.inscripcion_id join atletas a on a.id=i.atleta_id"))
    print('tiempos BD:', q("select string_agg(a.nombre||'='||coalesce(m.valor::text,m.estado),' ' order by a.nombre) from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id"))
    # longitud por turnos rápida para ver detalles en público
    await J.click('.chip:has-text("Longitud")'); await J.wait_for_timeout(300)
    for v in ['3.1','X','2.9','3.4','2.5','X','3.0','2.2', '3.3','3.5']:
        if v=='X': await J.click('[data-t="nulo"]')
        else: await J.fill('#t-marca',v); await J.click('[data-t="guardar"]')
        await J.wait_for_timeout(150)
    await J.wait_for_timeout(1500)
    cP,P=await nuevo('padres')
    await P.goto(BASE+'/#/directo/1'); await P.wait_for_timeout(900)
    await P.click('.chip:has-text("60 m")'); await P.wait_for_timeout(300); await P.screenshot(path='test/capturas/63-directo-60.png', full_page=True)
    print('directo 60:', ' | '.join(l for l in (await P.inner_text('main')).split('\n') if l.strip())[100:420])
    await P.click('.chip:has-text("Longitud")'); await P.wait_for_timeout(300)
    await P.click('[data-abrir] >> nth=0'); await P.wait_for_timeout(300); await P.screenshot(path='test/capturas/64-directo-longitud-uno.png')
    await P.click('[data-detalles]'); await P.wait_for_timeout(300); await P.screenshot(path='test/capturas/65-directo-longitud-todos.png', full_page=True)
    print('casillas visibles:', await P.locator('.casilla').count())
    print('ERRORES JS:', err or 'ninguno')
    await b.close()
asyncio.run(main())
