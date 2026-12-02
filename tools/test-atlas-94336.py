"""Local Chromium regression for Atlas K4/K5/K6. CDN PDF.js is replaced by a test double."""
from pathlib import Path
import http.server, threading, functools
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def do_GET(self):
  if self.path=='/atlas-test-336.html':
   html='''<!doctype html><html data-hmk-gm="true"><head><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/book-templates.css"><link rel="stylesheet" href="/atlas.css"></head><body><main id="test"></main><script type="module">
import {atlasView,mountAtlasView,validateAtlasMarkers} from '/src/ui/atlas-viewer.js?v=94.336';
import {validateAtlasCartography,atlasCartographyEmpty} from '/src/ui/atlas-cartography.js?v=94.336';
const root=document.querySelector('#test');let carto=JSON.parse(localStorage.getItem('carto')||'null')||atlasCartographyEmpty();let markers=JSON.parse(localStorage.getItem('markers')||'null')||{overview:[],K5:[],K4:[],K6:[]};
const writeCartography=x=>{validateAtlasCartography(x);carto=x;localStorage.setItem('carto',JSON.stringify(x));return true;};const write=x=>{validateAtlasMarkers(x);markers=x;localStorage.setItem('markers',JSON.stringify(x));return true;};
window.snapshot=()=>({carto,markers});root.innerHTML=atlasView();mountAtlasView(root,{read:()=>markers,readCartography:()=>carto,write,writeCartography,writeBundle:(m,c)=>write(m)&&writeCartography(c)});
</script></body></html>'''
   self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write(html.encode());return
  super().do_GET()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
fake='''export const GlobalWorkerOptions={};export function getDocument({url}){return {promise:(async()=>{const r=await fetch(url);if(!r.ok||!(await r.text()).startsWith('%PDF'))throw Error('Missing PDF');return {getPage:async()=>({getViewport:({scale})=>({width:1134*scale,height:792*scale}),render:({canvasContext})=>{canvasContext.fillStyle='#92ba85';canvasContext.fillRect(0,0,canvasContext.canvas.width,canvasContext.canvas.height);return {promise:Promise.resolve(),cancel(){}};}}),destroy(){}};})()};}'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1800,'height':1000})
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('dialog',lambda d:d.accept())
 page.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(status=200,content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'},body=fake))
 page.goto(base+'/atlas-test-336.html');page.wait_for_selector('[data-atlas-map="overview"]')
 assert page.locator('.atlas-sector--has-detail').count()==3
 def open_map(id):
  page.locator(f'[data-atlas-sector="{id}"]').click(force=True);page.wait_for_selector(f'[data-atlas-map="{id}"]');page.wait_for_selector('.atlas-pdf-canvas');assert page.locator('.atlas-legend img').evaluate('(e)=>e.complete&&e.naturalWidth>0');assert id in page.locator('.atlas-header h1').inner_text()
 def back():page.locator('[data-atlas-back]').click();page.wait_for_selector('[data-atlas-map="overview"]')
 def snap():return page.evaluate('snapshot()')
 def point(x=.5,y=.5):
  return page.locator('.atlas-image-layer').evaluate('(e,[x,y])=>{const r=e.getBoundingClientRect();return [r.left+r.width*x,r.top+r.height*y]}',[x,y])
 def alpha(x=.5,y=.5):
  return page.evaluate('([x,y])=>{const v=document.querySelector("[data-atlas-viewport]").getBoundingClientRect(),c=document.querySelector("[data-atlas-fog]");return c.getContext("2d").getImageData(Math.round((x-v.left)*c.width/v.width),Math.round((y-v.top)*c.height/v.height),1,1).data[3]}',point(x,y))
 def fog(action):
  page.locator('[data-carto-fog-section]').evaluate('(e)=>e.open=true');page.locator('[data-carto-fog-advanced]').evaluate('(e)=>e.open=true');page.locator('[data-carto-fog-'+action+']').click();page.wait_for_timeout(120)
 # K4 marker isolation and fog propagation.
 open_map('K4')
 page.locator('[data-atlas-marker-add]').evaluate('(e)=>e.closest("details").open=true');page.locator('[data-atlas-marker-add]').click();page.mouse.click(*point());page.locator('[data-atlas-marker-name]').fill('K4 test');page.locator('[data-atlas-marker-form] button[type=submit]').click();assert snap()['markers']['K4'][0]['name']=='K4 test';assert not snap()['markers']['K5'] and not snap()['markers']['K6']
 fog('reset');assert snap()['carto']['maps']['overview']['fog']['baseDetailSectors']==['K4'];assert alpha()>240
 fog('clear');assert alpha()==0;back();assert alpha(.625,.125)==0;assert alpha(.625,.375)==0;assert alpha(.625,.625)==0
 # K5 adds second independent base sector.
 open_map('K5');assert not snap()['markers']['K5'];fog('reset');assert alpha()>240;assert set(snap()['carto']['maps']['overview']['fog']['baseDetailSectors'])=={'K4','K5'};back();assert alpha(.625,.125)==0;assert alpha(.625,.375)>240;assert alpha(.625,.625)==0
 # K6 adds third independent base sector and survives reload.
 open_map('K6');assert not snap()['markers']['K6'];fog('reset');assert alpha()>240;assert set(snap()['carto']['maps']['overview']['fog']['baseDetailSectors'])=={'K4','K5','K6'};back();assert alpha(.625,.125)==0;assert alpha(.625,.375)>240;assert alpha(.625,.625)>240
 page.reload();page.wait_for_selector('[data-atlas-map="overview"]');open_map('K4');assert page.locator('[data-atlas-marker-count]').inner_text()=='1';back();open_map('K6');assert alpha()>240;back()
 assert not errors,errors;print('PASS source browser: K4/K5/K6 navigation, marker isolation/persistence, overview fog separation and reload')
 # Production boot smoke.
 prod=b.new_page(viewport={'width':1800,'height':1000});prod.on('pageerror',lambda e: errors.append(str(e)));prod.route('https://cdnjs.cloudflare.com/**',lambda r:r.fulfill(status=200,content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'},body=fake));prod.goto(base+'/index.html');prod.wait_for_selector('[data-nav="atlas"]',timeout=20000);assert '94.336' in prod.title();prod.locator('[data-nav="atlas"]').click();prod.wait_for_selector('[data-atlas-map="overview"]');prod.locator('[data-atlas-sector="K6"]').click(force=True);prod.wait_for_selector('.atlas-pdf-canvas');assert 'K6' in prod.locator('.atlas-header h1').inner_text();assert not errors,errors;print('PASS production bundle boot, displayed version, Atlas and K6 navigation (CDN test double)')
 b.close()
server.shutdown()
