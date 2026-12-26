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
mode = sys.argv[2]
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

from subprocess import check_output
fixture = json.loads(check_output(['node',str(root/'tools/audit-ency-94424/health-fixture.mjs'),str(root)],text=True))
actor = fixture['characters'][0]
actor['hmk']['healthState']['wounds']=[]
actor['hmk']['injuries']=[]
actor_id=actor['id']
baseline=mode=='baseline'
hook = """
window.qaColdWeather=()=>{
  const actor=data.characters[0], clock=data.campaignClock;
  const source={id:'qa-watch',characterId:actor.id,campaignMinute:clock.minute,
    calendarCampaignId:clock.campaignId,
    calendarTrekProof:{weatherWatch:{hazard:'cold',precipitation:'sleet',continuous:true}}};
  if(!data.journal.find(x=>x.id===source.id))data.journal.push(source);
  openCalendarWeatherRoll(actor,source);
};
window.qaMinuteWeather=()=>{
 const actor=data.characters[0], clock=data.campaignClock;
 const weatherDay=trekWeatherDay({season:'winter',climate:'subpolar',temperatureD10:1,precipitationD10:6});
 data.journal=data.journal.filter(x=>x.id!=='qa-watch');
 data.journal.push({id:'qa-day',characterId:actor.id,campaignMinute:clock.minute,
  calendarCampaignId:clock.campaignId,
  calendarTrekDayWeather:{dayIndex:0,area:'QA plískanice',latitudeBand:'mid',weatherDay}});
 view='calendar';calendarLanding=false;activeCalendarSection='travel';render();
 const form=document.querySelector('#hmk-time-episode-form');
 if(!form)return false;
 for(const [name,value] of [['kind','travel'],['minutes','60'],['area','QA plískanice'],['weatherSource','qa-day'],
   ['guideId',actor.id],['precipitationD6','1']]){
  const el=form.elements.namedItem(name);
  if(el)el.value=value;
 }
 const member=[...form.querySelectorAll('[name=memberIds]')].find(x=>x.value===actor.id);
 if(member)member.checked=true;
 episodeDiceAccepted93849.set('precipitationD6','1');
 updateEpisodePreview(form);
 return true;
};
"""
bundle_path = root.parent/'baseline.bundle.js' if baseline else root/'hmk-app.bundle.js'
bundle=bundle_path.read_text()
assert bundle.rstrip().endswith('})();')
bundle=bundle.rstrip()[:-5]+hook+'})();'
with sync_playwright() as pw:
    chrome=pw.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    for width in [1510,390]:
        page=chrome.new_page(viewport={'width':width,'height':910})
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        def route(r):
            address=r.request.url
            if 'hmk-app.bundle.js' in address and address.startswith(url):
                return r.fulfill(body=bundle,content_type='application/javascript')
            if address.startswith(url) and r.request.resource_type not in ('image','font','media'):
                return r.continue_()
            return r.abort()
        page.route('**/*',route)
        page.add_init_script('localStorage.setItem('+json.dumps(key)+','+json.dumps(json.dumps(fixture))+');')
        page.goto(url,wait_until='domcontentloaded')
        page.wait_for_function('typeof window.qaColdWeather==="function"')
        before=snapshot(page)
        page.evaluate('window.qaColdWeather()')
        form=page.locator('form[data-trek-weather-roll]')
        die=form.locator('input[name=roll]')
        assert die.get_attribute('max')=='10'
        form.locator('[data-trek-weather-auto]').click()
        assert 1<=int(die.input_value())<=10
        form.locator('[name=coldShelterId]').select_option('cave')
        assert die.get_attribute('max')==('10' if baseline else '6')
        if not baseline:assert die.input_value()==''
        form.locator('[data-trek-weather-auto]').click()
        assert 1<=int(die.input_value())<=(10 if baseline else 6)
        form.locator('[name=coldShelterId]').select_option('')
        assert die.get_attribute('max')=='10'
        assert snapshot(page)==before
        assert not errors,errors
        minute_result=page.evaluate("()=>{try{return window.qaMinuteWeather()}catch(e){return e.message}}")
        if baseline:
            assert isinstance(minute_result,str) and 'Heat Hazard' in minute_result,minute_result
        else:
            assert minute_result is True,minute_result
            minute=page.locator('#hmk-time-episode-form')
            cold=minute.locator(f'[name="whRoll_cold_{actor_id}"]')
            shelter=minute.locator(f'[name="whShelterId_cold_{actor_id}"]')
            assert cold.get_attribute('max')=='10',cold.get_attribute('max')
            # Gated behind earlier checks in normal play. Exercise the native
            # change handler without inventing those earlier Skill Checks.
            for option,maximum in [('cave','6'),('','10')]:
                shelter.evaluate("(el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}",option)
                assert cold.get_attribute('max')==maximum
        assert snapshot(page)==before
        assert not errors,errors
        print(json.dumps({'status':'PASS','baseline':baseline,'width':width,'sleetShelteredDie':'d10' if baseline else 'd6','unshelteredDie':'d10','minuteForm':'Heat Hazard exception' if baseline else 'd10 → d6 → d10','storageUntouched':True}),flush=True)
        page.close()
    chrome.close()
http.shutdown()
