"""Audit the production UI on a local HTTP server and a disposable Chromium profile."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
import subprocess
fixture=json.loads(subprocess.check_output(["node", str(Path(__file__).with_name("health-fixture.mjs")), str(root)],text=True))
actor=fixture["characters"][0]
actor["hmk"]["advancement"]={"skillDP":{"Glassworking":{"Optional Skills":6}}}
old_notice=len(sys.argv)>2 and sys.argv[2]=="baseline"
actor["hmk"]["healthState"]["wounds"]=[]
actor["hmk"]["injuries"]=[]
actor["hmk"]["skills"].append({"id":"qa-glass","name":"Glassworking","group":"Craft","sb":12,"ml":60})
fixture = json.dumps(fixture)
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def copyfile(self, source, outputfile):
        try: super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/'
qa=Path(os.environ.get('QA_SCREENS', '/tmp/hmk-ency-audit'))
qa.mkdir(parents=True,exist_ok=True)
key='hmk-keepers-ledger-v1'

def view(page,name):
    page.locator(f'[data-nav="{name}"]').first.click()

def snapshot(page):
    return page.evaluate('key=>localStorage.getItem(key)',key)

with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage'])
    page=chrome.new_page(viewport={'width':1510,'height':910})
    page.set_default_timeout(5500)
    page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
    page.add_init_script('if(!localStorage.getItem('+json.dumps(key)+'))localStorage.setItem('+json.dumps(key)+','+json.dumps(fixture)+');')
    alerts=[]; errors=[]
    page.on('dialog',lambda dialog:(alerts.append(dialog.message),dialog.accept()))
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url,wait_until='domcontentloaded')
    page.locator('.castle-character',has_text='QA pacient').click()
    page.locator('[data-sheet-section=projects]').click()
    page.locator('[data-character-project-discipline]').select_option('work:Glassworking')
    form=page.locator('form[data-hmk-project-start-591]:visible')
    form.locator('[name=scope]').select_option('bottle2p')
    form.locator('[name=projectName]').fill('QA sklářská láhev')
    preview=form.locator('[data-hmk-project-time-preview-591]').inner_text()
    assert '08:00' in preview,preview
    assert '2,5' in preview or '2.5' in preview,preview
    expected_text="Záznam není automatickým zaplacením" if old_notice else "Potvrzením se tento náklad odečte z hotovosti"
    assert expected_text in preview,preview
    form.locator('button[type=submit]').click()
    doc=json.loads(snapshot(page))
    starts=[r for r in doc['journal'] if r.get('calendarSkillProjectStart591')]
    assert len(starts)==1,(starts,alerts)
    start=starts[0]
    assert start["calendarProjectCash"]["deltaUnits"]==-2_500_000,start
    result=start["calendarSkillProjectStart591"]
    assert result['baseDueMinute']-doc['campaignClock']['minute']==1440,result
    assert result['kind']=='glassworking' and result['scope']=='bottle2p',result
    page.reload(wait_until='domcontentloaded')
    assert json.loads(snapshot(page))['journal']==doc['journal']
    page.locator(".castle-character",has_text="QA pacient").click()
    page.locator("[data-sheet-section=projects]").click()
    page.locator("[data-character-project-discipline]").select_option("work:Glassworking")
    page.locator(f"[data-project-cancel=\"{start['id']}\"]:visible").click()
    final=json.loads(snapshot(page))
    cancellations=[r for r in final["journal"] if r.get("calendarProjectCancellation",{}).get("startId")==start["id"]]
    assert len(cancellations)==1 and cancellations[0]["calendarProjectCash"]["deltaUnits"]==2_500_000,cancellations
    assert not errors,errors
    print(json.dumps({'status':'PASS','project':result['kind'],'scope':result['scope'],'preview':preview,'materialD':2.5,'refundedD':2.5,'dueDelta':1440,'reload':True,'alerts':alerts},ensure_ascii=False))
    chrome.close()
http.shutdown()
