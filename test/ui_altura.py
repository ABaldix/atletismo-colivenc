import asyncio, subprocess
from playwright.async_api import async_playwright
BASE='http://localhost:8787'
def q(sql): return subprocess.run(['psql','-h','/tmp','-p','5433','-U','postgres','-At','-c',sql],capture_output=True,text=True).stdout.strip()
err=[]
async def nuevo(b,n):
    c=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='es-ES'); p=await c.new_page()
    p.on('pageerror',lambda e: err.append(f'{n}: {e}')); return c,p
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    cA,A=await nuevo(b,'admin')
    await A.goto(BASE+'/#/admin'); await A.fill('input[name=password]','clave-prueba'); await A.click('button:has-text("Entrar")')
    await A.click('text=Nueva competición'); await A.fill('#hoja input[name=nombre]','Control'); await A.click('#hoja button:has-text("Crear")'); await A.wait_for_selector('#nueva-cat')
    await A.click('#nueva-cat'); await A.fill('#hoja input[name=nombre]','Alevín'); await A.fill('#hoja input[name=anio_desde]','2015'); await A.fill('#hoja input[name=anio_hasta]','2016')
    await A.select_option('#hoja select[name=clasificacion]','ambas')
    for pr in ['60 m','Altura','Peso']: await A.select_option('#añadir-prueba',label=pr)
    await A.select_option('#hoja [data-int="2"]','6'); await A.wait_for_timeout(200)
    await A.screenshot(path='test/capturas/20-admin-cat.png')
    await A.click('#hoja button:has-text("Guardar categoría")'); await A.wait_for_timeout(500)
    print('cat:', q("select puntuacion_general,puntos_max,puntos_min from categorias"), '| pruebas:', q("select string_agg(p.nombre||'/'||p.medida||'/'||coalesce(cp.intentos::text,'-'),', ' order by cp.orden) from categoria_pruebas cp join pruebas p on p.id=cp.prueba_id"))
    codigo=(await A.inner_text('.codigo')).strip()
    cJ,J=await nuevo(b,'juez')
    await J.goto(BASE+'/#/juez'); await J.fill('input[name=codigo]',codigo); await J.fill('input[name=nombre]','Marta'); await J.click('button:has-text("Entrar")')
    await J.click('a:has-text("Alevín")'); await J.wait_for_selector('#anadir')
    for n in ['Ana','Bea','Carla','Dani','Eva']:
        await J.click('#anadir'); await J.fill('#hoja input[name=nombre]',n); await J.fill('#hoja input[name=anio]','2015'); await J.click('#hoja button:has-text("Chica")'); await J.click('#hoja button:has-text("Añadir")'); await J.wait_for_timeout(250)
    await J.wait_for_timeout(800)
    await J.click('.chip:has-text("Altura")'); await J.wait_for_timeout(300)
    await J.click('[data-modo="lista"]'); await J.wait_for_timeout(200)
    await J.click('#mas-altura'); await J.fill('#hoja input[name=h]','0,90'); await J.click('#hoja button:has-text("Poner el listón")'); await J.wait_for_timeout(500)
    async def toca(i,c): await J.click(f'.juez-item >> nth={i} >> [data-c="{c}"]'); await J.wait_for_timeout(120)
    # 0.90: Ana O, Bea XO, Carla -, Dani XXX, Eva O
    await toca(0,'O'); await toca(1,'X'); await toca(1,'O'); await toca(2,'-'); await toca(3,'X'); await toca(3,'X'); await toca(3,'X'); await toca(4,'O')
    # error: Dani eliminado intenta otra vez
    print('botón O de Dani (eliminada) desactivado:', await J.locator('.juez-item >> nth=3 >> [data-c="O"]').is_disabled(), '| ↶ activo:', await J.locator('.juez-item >> nth=3 >> [data-c="U"]').is_enabled())
    await J.click('#mas-altura'); await J.click('#hoja [data-sug="0.95"]'); await J.click('#hoja button:has-text("Poner el listón")'); await J.wait_for_timeout(500)
    # 0.95 sin cobertura: Ana XO, Bea XXX, Carla O, Eva X X (luego corrige ↶ y O)
    await cJ.set_offline(True)
    await toca(0,'X'); await toca(0,'O'); await toca(1,'X'); await toca(1,'X'); await toca(1,'X'); await toca(2,'O'); await toca(4,'X'); await toca(4,'X'); await toca(4,'U'); await toca(4,'O')
    await J.screenshot(path='test/capturas/21-juez-altura.png')
    print('offline:', await J.inner_text('#estado-sync'))
    await J.click('#mas-altura'); await J.click('#hoja [data-sug="1.00"]'); await J.click('#hoja button:has-text("Poner el listón")'); await J.wait_for_timeout(300)
    # 1.00: Ana XXX, Carla XXX, Eva XXX
    for i in [0,2,4]:
        for _ in range(3): await toca(i,'X')
    await cJ.set_offline(False); await J.evaluate("window.dispatchEvent(new Event('online'))"); await J.wait_for_timeout(3000)
    print('online:', await J.inner_text('#estado-sync'))
    print('BD altura:', q("select string_agg(a.nombre||'@'||m.intento||'='||coalesce(m.detalle,m.estado)||'('||m.estado||')',' ' order by a.nombre,m.intento) from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id"))
    print('listón:', q("select alturas from categoria_pruebas where alturas <> '{}'"))
    await J.click('#modo'); await J.wait_for_timeout(300); await J.screenshot(path='test/capturas/22-juez-altura-clasif.png')
    print('clasif juez:', ' | '.join(l for l in (await J.inner_text('main')).split('\n') if l.strip() and ('º' in l or 'pts' in l))[:300])
    # Peso con mejora
    await J.click('.chip:has-text("Peso")'); await J.wait_for_timeout(300)
    await J.click('[data-modo="lista"]'); await J.wait_for_timeout(200)
    await J.click('.juez-item >> nth=0'); await J.fill('#hoja input[name=i1]','5.2'); await J.fill('#hoja input[name=i2]','5.6'); await J.fill('#hoja input[name=i3]','5.1')
    print('mejora visible:', await J.locator('#hoja >> text=Mejora').count(), '| intentos en hoja:', await J.locator('#hoja .intento').count())
    await J.click('#hoja button:has-text("Guardar")'); await J.wait_for_timeout(800)
    # 60 m
    await J.click('.chip:has-text("60 m")'); await J.wait_for_timeout(300)
    await J.click('[data-modo="lista"]'); await J.wait_for_timeout(200)
    for i,t in enumerate(['9.80','9.50','10.2','9.50','11']):
        await J.click(f'.juez-item >> nth={i}'); await J.fill('#hoja input[name=i1]',t); await J.click('#hoja button:has-text("Guardar")'); await J.wait_for_timeout(250)
    await J.wait_for_timeout(1200)
    cP,P=await nuevo(b,'padres')
    await P.goto(BASE+'/#/directo/1'); await P.wait_for_timeout(1000); await P.screenshot(path='test/capturas/40-directo-general.png')
    print('general:', ' | '.join(l for l in (await P.inner_text('main')).split('\n') if l.strip())[:300])
    await P.click('.chip:has-text("Altura")'); await P.wait_for_timeout(300); await P.screenshot(path='test/capturas/41-directo-altura.png')
    print('altura:', ' | '.join(l for l in (await P.inner_text('main')).split('\n') if l.strip())[120:420])
    await P.fill('#buscar','ana'); await P.wait_for_timeout(400); await P.screenshot(path='test/capturas/42-directo-buscar.png')
    print('buscar:', ' | '.join(l for l in (await P.inner_text('main')).split('\n') if l.strip())[:260])
    print('ERRORES JS:', err or 'ninguno')
    await b.close()
asyncio.run(main())
