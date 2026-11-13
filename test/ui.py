import asyncio, json, subprocess, re
from playwright.async_api import async_playwright
BASE='http://localhost:8787'
def q(sql):
    return subprocess.run(['psql','-h','/tmp','-p','5433','-U','postgres','-At','-c',sql],capture_output=True,text=True).stdout.strip()
errores=[]
async def nuevo(browser, nombre):
    ctx = await browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale='es-ES')
    p = await ctx.new_page()
    p.on('pageerror', lambda e: errores.append(f'{nombre}: {e}'))
    p.on('console', lambda m: m.type=='error' and errores.append(f'{nombre} console: {m.text}'))
    return ctx, p
async def foto(p, n): await p.screenshot(path=f'test/capturas/{n}.png', full_page=False)

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # ---------- ADMIN ----------
        ctxA, A = await nuevo(b,'admin')
        await A.goto(BASE+'/'); await foto(A,'01-inicio')
        await A.click('text=Administración'); await A.fill('input[name=password]','clave-prueba'); await A.click('button:has-text("Entrar")')
        await A.click('text=Nueva competición')
        await A.fill('#hoja input[name=nombre]','Atletismo Onil'); await A.fill('#hoja input[name=fecha]','2026-11-14'); await A.fill('#hoja input[name=hora]','10:30'); await A.fill('#hoja input[name=lugar]','Pista de atletismo de Onil')
        await A.click('#hoja button:has-text("Crear")')
        await A.wait_for_selector('text=Código para los jueces')
        for nombre,d,h,pruebas,clas in [('Prebenjamín','2019','2021',['60 m vallas','Altura','Lanzamiento de pelota'],'ambas'),('Benjamín','2017','2018',['60 m','Longitud','Peso'],'prueba')]:
            await A.click('#nueva-cat'); await A.wait_for_selector('#hoja.abierta')
            await A.fill('#hoja input[name=nombre]',nombre); await A.fill('#hoja input[name=anio_desde]',d); await A.fill('#hoja input[name=anio_hasta]',h)
            await A.select_option('#hoja select[name=clasificacion]', clas)
            for pr in pruebas:
                await A.select_option('#añadir-prueba', label=pr)
            if nombre=='Prebenjamín':
                await A.select_option('#añadir-prueba', value='nueva'); await A.fill('#np-nombre','Lanzamiento de vortex'); await A.select_option('#np-medida','metros'); await A.click('#np-si'); await A.wait_for_timeout(400)
                await foto(A,'02-admin-categoria')
            await A.click('#hoja button:has-text("Guardar categoría")'); await A.wait_for_timeout(500)
        await A.select_option('#estado','en_curso'); await A.wait_for_timeout(400)
        await foto(A,'03-admin-competicion')
        codigo = (await A.inner_text('.codigo')).strip()
        print('código', codigo, '| categorias:', q("select string_agg(nombre,',' order by orden) from categorias"))
        print('pruebas prebenjamín:', q("select string_agg(p.nombre,',' order by cp.orden) from categoria_pruebas cp join pruebas p on p.id=cp.prueba_id join categorias c on c.id=cp.categoria_id where c.nombre='Prebenjamín'"))

        # ---------- JUEZ 1 ----------
        ctx1, J1 = await nuevo(b,'juez1')
        await J1.goto(BASE+'/#/juez'); await J1.fill('input[name=codigo]', codigo.lower()); await J1.fill('input[name=nombre]','Marta'); await J1.click('button:has-text("Entrar")')
        await J1.wait_for_selector('text=Elige la categoría'); await foto(J1,'04-juez-categorias')
        await J1.click('a:has-text("Prebenjamín")'); await J1.wait_for_selector('#anadir')
        for nom,ape,anio,sexo in [('Lucía','García Pérez','2019','Chica'),('Pablo','Martí','2020','Chico'),('Hugo','Sanz','2021','Chico')]:
            await J1.click('#anadir'); await J1.wait_for_selector('#hoja.abierta')
            await J1.fill('#hoja input[name=nombre]',nom); await J1.fill('#hoja input[name=apellidos]',ape); await J1.fill('#hoja input[name=anio]',anio)
            await J1.click(f'#hoja button:has-text("{sexo}")'); await J1.click('#hoja button:has-text("Añadir")'); await J1.wait_for_timeout(300)
        await J1.wait_for_timeout(800); await foto(J1,'05-juez-ninos')
        print('inscritos:', q("select count(*) from inscripciones"))
        # marcas en pelota (3 intentos)
        await J1.click('.chip:has-text("Lanzamiento de pelota")'); await J1.wait_for_timeout(300)
        await J1.click('.juez-item >> nth=0'); await J1.wait_for_selector('#hoja.abierta')
        await J1.fill('#hoja input[name=i1]','5,20'); await J1.click('#hoja [data-nulo="2"]'); await J1.fill('#hoja input[name=i3]','6.10')
        await foto(J1,'06-juez-hoja-marca')
        await J1.click('#hoja button:has-text("Guardar y siguiente")'); await J1.wait_for_timeout(400)
        await J1.fill('#hoja input[name=i1]','4.9'); await J1.click('#hoja button:has-text("Guardar y siguiente")'); await J1.wait_for_timeout(400)
        await J1.fill('#hoja input[name=i1]','7'); await J1.fill('#hoja input[name=i2]','abc'); await J1.click('#hoja button:has-text("Guardar")'); await J1.wait_for_timeout(200)
        print('error de formato visible:', await J1.inner_text('#hoja #e2'))
        await J1.fill('#hoja input[name=i2]','7.5'); await J1.click('#hoja button:has-text("Guardar")'); await J1.wait_for_timeout(1200)
        await foto(J1,'07-juez-lista-pelota')
        print('marcas pelota:', q("select string_agg(a.nombre||':'||m.intento||'='||coalesce(m.valor::text,m.estado),' ' order by a.nombre,m.intento) from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id"))
        print('estado sync J1:', await J1.inner_text('#estado-sync'))

        # ---------- JUEZ 2 a la vez, misma categoría ----------
        ctx2, J2 = await nuevo(b,'juez2')
        await J2.goto(BASE+'/#/juez'); await J2.fill('input[name=codigo]', codigo); await J2.fill('input[name=nombre]','Jorge'); await J2.click('button:has-text("Entrar")')
        await J2.click('a:has-text("Prebenjamín")'); await J2.wait_for_timeout(600)
        await J2.click('.chip:has-text("60 m vallas")'); await J2.wait_for_timeout(300)
        # J2 apunta vallas mientras J1 está en otra prueba
        await J2.click('.juez-item >> nth=0'); await J2.fill('#hoja input[name=i1]','14.32'); await J2.click('#hoja button:has-text("Guardar y siguiente")'); await J2.wait_for_timeout(300)
        await J2.fill('#hoja input[name=i1]','13.05'); await J2.click('#hoja button:has-text("Guardar")'); await J2.wait_for_timeout(1000)

        # ---------- J1 SIN COBERTURA ----------
        await ctx1.set_offline(True)
        await J1.click('.chip:has-text("Altura")'); await J1.wait_for_timeout(300)
        await J1.click('.juez-item >> nth=0'); await J1.fill('#hoja input[name=i1]','0.85'); await J1.click('#hoja button:has-text("Guardar y siguiente")'); await J1.wait_for_timeout(300)
        await J1.fill('#hoja input[name=i1]','0.90'); await J1.click('#hoja button:has-text("Guardar")'); await J1.wait_for_timeout(300)
        # niño que llega tarde, sin cobertura, y le apunta marca
        await J1.click('#anadir'); await J1.fill('#hoja input[name=nombre]','Tardón'); await J1.fill('#hoja input[name=anio]','2020'); await J1.click('#hoja button:has-text("Chico")'); await J1.click('#hoja button:has-text("Añadir")'); await J1.wait_for_timeout(400)
        await J1.click('.juez-item >> nth=3'); await J1.fill('#hoja input[name=i1]','0.75'); await J1.click('#hoja button:has-text("Guardar")'); await J1.wait_for_timeout(400)
        # conflicto: J1 (sin red) cambia la marca de vallas de Lucía; J2 (con red) también la cambia
        await J1.click('.chip:has-text("60 m vallas")'); await J1.wait_for_timeout(300)
        await J1.click('.juez-item >> nth=0'); await J1.fill('#hoja input[name=i1]','14.30'); await J1.click('#hoja button:has-text("Guardar")'); await J1.wait_for_timeout(300)
        await J2.click('.juez-item >> nth=0'); await J2.fill('#hoja input[name=i1]','14.28'); await J2.click('#hoja button:has-text("Guardar")'); await J2.wait_for_timeout(800)
        print('J1 offline estado:', await J1.inner_text('#estado-sync'))
        await foto(J1,'08-juez-sin-cobertura')
        # recargar la página SIN red (el service worker sirve la app y la cola sigue)
        await J1.reload(); await J1.wait_for_timeout(1200)
        print('tras recargar sin red, estado:', await J1.inner_text('#estado-sync'), '| niños en lista:', await J1.locator('.juez-item').count())
        print('en servidor (aún sin red): altura=', q("select count(*) from marcas m join categoria_pruebas cp on cp.id=m.categoria_prueba_id join pruebas p on p.id=cp.prueba_id where p.nombre='Altura'"), 'tardón=', q("select count(*) from atletas where nombre='Tardón'"))
        # vuelve la cobertura
        await ctx1.set_offline(False); await J1.evaluate("window.dispatchEvent(new Event('online'))"); await J1.wait_for_timeout(2500)
        print('con red, estado:', await J1.inner_text('#estado-sync'))
        print('en servidor: altura=', q("select string_agg(a.nombre||'='||m.valor,' ' order by a.nombre) from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id join categoria_pruebas cp on cp.id=m.categoria_prueba_id join pruebas p on p.id=cp.prueba_id where p.nombre='Altura'"))
        await J1.click('#estado-sync'); await J1.wait_for_timeout(400); await foto(J1,'09-juez-conflicto')
        txt = await J1.inner_text('#hoja'); print('panel:', ' | '.join(l for l in txt.split('\n') if l.strip())[:300])
        await J1.click('#hoja button:has-text("Poner la mía")'); await J1.wait_for_timeout(1500)
        print('tras resolver, estado:', await J1.inner_text('#estado-sync'), '| vallas Lucía en BD:', q("select valor||' v'||version||' '||dispositivo from marcas m join inscripciones i on i.id=m.inscripcion_id join atletas a on a.id=i.atleta_id join categoria_pruebas cp on cp.id=m.categoria_prueba_id join pruebas p on p.id=cp.prueba_id where p.nombre='60 m vallas' and a.nombre='Lucía'"))
        print('historial vallas Lucía:', q("select string_agg(h.operacion||':'||h.valor||'('||h.dispositivo||')',' → ' order by h.id) from marcas_historial h join inscripciones i on i.id=h.inscripcion_id join atletas a on a.id=i.atleta_id join categoria_pruebas cp on cp.id=h.categoria_prueba_id join pruebas p on p.id=cp.prueba_id where p.nombre='60 m vallas' and a.nombre='Lucía'"))
        await J1.click('.chip:has-text("Altura")'); await J1.wait_for_timeout(300); await J1.click('#modo'); await J1.wait_for_timeout(300); await foto(J1,'10-juez-clasificacion')

        # ---------- PADRES ----------
        ctxP, P = await nuevo(b,'padres')
        await P.goto(BASE+'/#/directo'); await P.wait_for_timeout(600); await foto(P,'11-directo-lista')
        await P.click('text=Atletismo Onil'); await P.wait_for_timeout(800)
        await foto(P,'12-directo-general')
        print('directo general:', ' | '.join(l for l in (await P.inner_text('main')).split('\n') if l.strip())[:400])
        await P.click('.chip:has-text("Lanzamiento de pelota")'); await P.wait_for_timeout(300); await foto(P,'13-directo-pelota')
        print('directo pelota:', ' | '.join(l for l in (await P.inner_text('main')).split('\n') if l.strip())[:300])
        await P.fill('#buscar','hugo'); await P.wait_for_timeout(300); print('resaltado:', await P.locator('.res.resaltado').count())
        await P.goto(BASE+'/#/directo/1/imprimir'); await P.wait_for_timeout(800); await P.screenshot(path='test/capturas/14-imprimir.png', full_page=True)
        # export CSV desde admin
        await A.goto(BASE+'/#/admin/c/1'); await A.wait_for_selector('#csv')
        async with A.expect_download() as dl: await A.click('#csv')
        d = await dl.value; path = await d.path(); csv = open(path, encoding='utf-8-sig').read()
        print('CSV líneas:', len(csv.strip().splitlines())); print(csv.splitlines()[0]); print(csv.splitlines()[1])
        print('ERRORES JS:', errores or 'ninguno')
        await b.close()
asyncio.run(main())
