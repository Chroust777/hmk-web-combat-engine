"""Chromium QA for creation. Run with Python Playwright and local HTTP."""
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json, os, sys
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
mode = sys.argv[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
    def copyfile(self, source, outputfile):
        try: super().copyfile(source, outputfile)
        except (BrokenPipeError, ConnectionResetError): pass

http = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=root))
Thread(target=http.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{http.server_port}/'
storage = """name => JSON.parse(localStorage.getItem('hmk-keepers-ledger-v1')||'{}').characters?.find(c=>c.name===name)"""
prepare = """async ([actor, spec, rejected, tick]) => {
 const form=document.querySelector('#creation-step-form');
 const {prepareAutomaticStep}=await import('/src/integration/hmk-auto-character-generator.js');
 const prefs=actor.hmk.creation, step=prefs.step, stage=prefs.skillStage;
 let n=(spec.seed*2027+tick*5419)>>>0;
 const di=sides=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n%sides+1};
 const dice=sides=>{
   if(step===3)return 1;
   if(step===5&&sides===100)return spec.region;
   if(step===6&&spec.class20)return spec.class20;
   if(step===6)return sides===20?[1,2,4,8,10,16,20][[1,16,26,46,51,81,100].indexOf(spec.cls)]:spec.cls;
   if(step===7&&sides===100)return spec.parent;
   if(step===8&&sides===100)return spec.background||90;
   if(step===9&&sides===100)return spec.estrangement||50;
   if(step===10&&sides===6)return 4;
   if(step===12&&stage===0&&sides===10)return spec.folkDice||1;
   if(step===11&&sides===20)return 1;
   return di(sides);
 };
 const preferences={folk:'Kúzhai',occupation:spec.job||''};
 if(step===5&&spec.realmName)
  preferences.targetPlan={region:spec.regionName||'Kúzhai (Elder Folk)',realm:spec.realmName,regionRolls:[],tribeRolls:[]};
 const action=prepareAutomaticStep(form,actor,{die:dice,rejected,preferences});
 return [action,new FormData(form).get('skillName')];
}"""
def case(spec):
    name=f"QA Kúzhai {spec['seed']}"
    labels=[]; clicks=0; errors=[]; notices=[]; stats={}
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1450,'height':930})
        page.set_default_timeout(12000)
        page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url) and route.request.resource_type not in ('image','font','media') else route.abort())
        page.on('pageerror',lambda error:errors.append(str(error)))
        def dialog(d):
            notices.append(d.message)
            d.accept()
        page.on('dialog',dialog)
        def click(selector):
            nonlocal clicks
            node=page.locator(selector).first
            if spec.get('trusted'):
                node.click()
            else:
                node.evaluate("(button) => {if(!button.isConnected||button.disabled||!button.getClientRects().length)throw Error('Nedostupné tlačítko '+button.outerHTML);button.click()}")
            clicks+=1
        def state(): return page.evaluate(storage,name)
        def field(name): return page.locator('#creation-step-form [name="'+name+'"]')
        def submit(action): return click('#creation-step-form button[value="'+action+'"]')
        try:
            page.goto(url,wait_until='domcontentloaded')
            click('[data-nav=characters]')
            click('[data-action=new-character]')
            page.locator('#creation-new-form [name=name]').fill(name)
            page.locator('#creation-new-form [name=kind]').select_option(spec.get('kind','PC'))
            click('#creation-new-form button[type=submit]')
            rejected=[]; current=None; previous=None
            for tick in range(190):
                before=state()
                c=before['hmk']['creation']
                if c.get('status')=='review-required' and c['step']==14:
                    if not spec.get('editRegion') or previous: break
                    previous=before
                    click('[data-nav=characters]')
                    click(f'[data-resume-creation="{before["id"]}"]')
                    click('[data-creation-step="5"]')
                    assert state()['hmk']['creation']['values']['wealthProof']==c['values']['wealthProof']
                    spec={**spec,'region':spec['editRegion']}
                    current=None
                    continue
                key=(c['step'],c['skillStage'] if c['step']==12 else None)
                if key!=current:
                    current=key; rejected=[];labels.append(key)
                if spec.get('negative') and key==(4,None) and c['completed'].get('4') is None and not stats.get('missingTraits'):
                    submit('next')
                    assert state()==before,'Chybějící Sunsign Trait změnil data'
                    assert page.locator('#creation-step-form [aria-invalid=true], .folio-creation-step--invalid').count()>0
                    stats['missingTraits']=True
                if spec.get('baseline') and key==(10,None) and len(c['attributeProof'])==12 and not c['voiceProof']:
                    stats['voiceInputs']=page.locator('#creation-step-form input[name^=die]').count()
                action,skill=page.evaluate(prepare,[before,spec,rejected,tick])
                if action=='voice':
                    stats['voiceInputs']=page.locator('#creation-step-form input[name^=die]').count()
                if spec.get('morality') and key==(10,None) and action=='next':
                    assert field('moralityChoice').locator('option[value="20"]').count()==1
                    assert field('moralityChoice').locator('option[value="21"]').count()==0
                    field('moralityDice').fill('1,2,3,6')
                    if field('moralityDropDie').count(): field('moralityDropDie').select_option('4')
                if previous and key==(5,None) and action=='next':
                    assert field('regionRoll').input_value()==str(spec['region'])
                if key==(12,0) and action=='next':
                    slots=page.locator('[data-hmk-dp-pool=folkLanguageDistribution] select')
                    stats['folkSlots']=slots.count()
                    if spec.get('screenshot') and slots.count():
                        slots.first.scroll_into_view_if_needed()
                        page.screenshot(path=spec['screenshot'])
                    if spec.get('negative') and slots.count():
                        for slot in slots.all(): slot.select_option(index=0)
                        submit('next')
                        assert state()==before,'Neúplný příděl rodových jazyků změnil data'
                        assert slots.nth(0).get_attribute('aria-invalid')=='true'
                        slots.nth(0).select_option('Kúzhan')
                        slots.nth(1).select_option('Kúzhan')
                        slots.nth(2).select_option('Hârnic')
                if spec.get('trainedScript') and key==(12,2) and action=='skill' and skill=='Script' and not stats.get('missingScript'):
                    chosen=field('familyScriptChoice').input_value()
                    field('familyScriptChoice').select_option('')
                    submit('skill')
                    assert state()==before,'Nepotvrzené rodinné písmo změnilo data'
                    assert field('familyScriptChoice').get_attribute('aria-invalid')=='true'
                    field('familyScriptChoice').select_option(chosen)
                    stats['missingScript']=True
                if spec.get('trainedScript') and key==(12,2) and action=='next':
                    assert c['skillDP']['Family Skills']['Script']==1
                if spec.get('optional') and key==(12,0) and action=='next' and not stats.get('gmBonus'):
                    field('gmBonusDecision').select_option('granted')
                    bonuses=page.locator('[data-hmk-dp-pool=gmBonusDistribution] select')
                    assert bonuses.count()==4
                    for slot in bonuses.all(): slot.select_option('Hârnic')
                    assert state()==before
                    submit('gmbonus')
                    updated=state()['hmk']['creation']
                    assert updated['values']['gmBonusLanguageProof']['allocations']=={'Language (Hârnic)':4}
                    assert not updated['values'].get('folkLanguageDistribution')
                    stats['gmBonus']=True
                    continue
                if spec.get('optional') and key==(12,3):
                    if c.get('skillDP',{}).get('Background Skills',{}).get('Language')!=1:
                        action,skill='skill','Language'
                        field('skillName').select_option(skill)
                        field('skillDP').fill('1')
                    else:
                        city=page.locator('[data-hmk-dp-pool=backgroundCityLanguageDistribution] select:enabled')
                        assert city.count()==3
                        for slot in city.all(): slot.select_option('Járin')
                if spec.get('optional') and key in ((12,5),(12,6)) and action=='skill':
                    target='Optional Skills' if key==(12,5) else 'Veteran Skills'
                    if key==(12,5):
                        has_alchemy=c.get('skillDP',{}).get(target,{}).get('Alchemy')
                    else:
                        selected_round=int(field('veteranRound').input_value())-1
                        rounds=c['values'].get('veteranRoundProof') or [{},{}]
                        has_alchemy=rounds[selected_round].get('Alchemy')
                    if not has_alchemy:
                        skill='Alchemy'
                        field('skillName').select_option(skill)
                        field('skillDP').fill('1')
                if spec.get('startingSpell') and key==(14,None):
                    spell=field('pvarAssistedSpells').locator('option',has_text='Fývria:').filter(has_text='CL 1)').first
                    field('pvarAssistedSpells').select_option(spell.get_attribute('value'))
                    stats['startingSpell']=spell.get_attribute('value')
                if spec.get('optional') and key==(14,None):
                    field('graceDie').fill('19')
                    field('graceAspect').select_option(index=1)
                    field('psycheDice').fill('18')
                    field('psycheTraitDie1').fill('')
                    field('psycheTraitDie2').fill('')
                    field('psycheTraitChoice1').select_option('Detached')
                    field('psycheTraitChoice2').select_option('')
                    assert field('startingElixir0').count()>0
                    if not field('startingElixir0').input_value(): field('startingElixir0').select_option(index=1)
                if key==(13,None):
                    stats['parentDie']=field('parentWealthDie').input_value()
                assert state()==before,('draft persisted',key,action)
                if action=='talent-prereq':
                    click('#creation-step-form details:has(button[value=talent-prereq]) > summary')
                dialog_count=len(notices)
                submit(action)
                after=state()
                if after==before:
                    if action=='skill' and skill:
                        rejected.append(skill);continue
                    raise AssertionError((key,action,notices[dialog_count:],page.locator('#creation-step-form [aria-invalid=true]').evaluate_all('(xs)=>xs.map(x=>x.name)'),list(c.get('completed',{}))))
                if previous and key==(5,None):
                    old=previous['hmk']['creation']
                    updated=after['hmk']['creation']
                    assert updated['auditEvents'][:len(old['auditEvents'])]==old['auditEvents']
                    assert updated['voiceProof']==old['voiceProof']
                    assert 'folkLanguageDistribution' not in updated['values']
                    assert 'wealthProof' not in updated['values']
                    stats['regionRevision']=True
                rejected=[]
            else: raise AssertionError(('Příliš mnoho kroků',current,notices[-8:]))
            done=state()
            h=done['hmk']; c=h['creation']; v=c['values']
            assert all(c['completed'].get(str(k)) for k in range(1,15)),c['completed']
            assert len({k[1] for k in labels if k[0]==12})==8
            if spec.get('editRegion'): assert stats.get('regionRevision') and h['birthplace']=='Êrdar Kingdom'
            if spec.get('realmName'):
                assert h['birthplace']==spec['realmName'] and not v.get('regionRoll')
                if spec.get('regionName')=='Hârn': assert h['nativeLanguage']=='Hârnic' and h['socialClass']=='Guilded'
            if spec.get('startingSpell'):
                assert any(x['id']==stats['startingSpell'] and x['assisted'] for x in v['startingPvarSpellsProof']['spells'])
            if not spec.get('baseline'):
                if spec.get('optional'):
                    assert h['background']=='City'
                    assert v['backgroundCityLanguageDistribution']=='Járin=3'
                    assert v['graceProof']['grace']==2 and v['psycheProof']
                    assert v.get('startingElixirProof') or v.get('startingElixirsProof') or h.get('startingElixirs'), list(v)
                assert h['attributes']['voi']==12
                assert len(c['voiceProof']['rolls'])==(3 if done['kind']=='NPC' else 4)
                assert stats['folkSlots']==3 and v['folkLanguageDistribution']
                assert h['morality']==(8 if spec.get('morality') else 14), (h['morality'],v.get('moralityProof'))
                if h['familyOccupation']=='Chandler': assert stats['parentDie']=='3'
                if h['familyOccupation']=='Thespian': assert stats['parentDie']=='2'
                if spec.get('negative'):
                    assert v['folkLanguageDistribution']=='Kúzhan=2; Hârnic=1'
                    assert v['moralityProof']['omittedDie']==4
            click('[data-nav=characters]')
            click(f'[data-open="{done["id"]}"]')
            rows=page.evaluate("""async actor => (await import('/src/integration/hmk-character-creation.js')).calculateSheetSkills(actor).map(({name,dp})=>[name,dp])""",done)
            if not spec.get('baseline'):
                assert sum(source['dp'] for label,sources in rows if label.startswith('Language (') for source in sources if source['stage']=='Folk Skills')==3
                assert not any(source['dp'] for label,sources in rows if label=='Language' for source in sources if source['stage']=='Folk Skills')
            page.get_by_text(name,exact=True).first.wait_for()
            click('button[data-sheet-section="projects"]')
            assert page.locator('button[data-sheet-section="projects"]').get_attribute('aria-current')=='page'
            assert state()==done, 'Navigace do Dovedností a projektů změnila data postavy'

            if spec.get('screenshot'): page.screenshot(path=str(Path(spec['screenshot']).with_stem('Denik')))
            if spec.get('snapshot'):
                Path(spec['snapshot']).write_text(page.evaluate("localStorage.getItem('hmk-keepers-ledger-v1')"))
            page.reload(wait_until='domcontentloaded')
            assert state()==done, 'Obnova změnila záznam postavy'
            click('[data-nav=characters]')
            click(f'[data-open="{done["id"]}"]')
            assert not errors,errors
            return {'id':spec['seed'],'status':'PASS','realm':h['birthplace'],'class':h['socialClass'],'kind':done['kind'],'parent':h['familyOccupation'],'variant':v.get('familyVariantChoice') or v.get('familyWeaponcrafterType'),'job':done['occupation'],'background':h['background'],'estrangement':h['estrangement'],'stats':stats,'clicks':clicks,'steps':labels}
        except Exception as exc:
            return {'id':spec['seed'],'status':'FAIL','error':str(exc),'steps':labels,'stats':stats,'errors':errors,'alerts':notices[-10:],'clicks':clicks}
        finally: browser.close()

classes=[1,16,26,46,51,81,100]
jobs=['Miner','Chandler (Masonry)','Jeweller','Alchemist','Priest (Siém: Runecraft)','Weaponcrafter (Armourer)','Clanhead (Royal)']
if mode=='baseline':
 specs=[dict(seed=i,region=1,cls=k,parent=1,job=job,baseline=True,kind=kind) for i,k,job,kind in [(1,16,jobs[1],'PC'),(2,1,'Miner','NPC'),(3,26,'Jeweller','PC')]]
elif mode=='final':
 specs=[dict(seed=i*7+j+1,region=region,cls=cls,parent=[11,1,1,1,75,41,1][j],job=jobs[j],kind='NPC' if (i+j)%3==1 else 'PC',estrangement=[1,11,41,61,96][(i+j)%5],folkDice=(i+j)%10+1,background=[1,30,70,100][i],trusted=i==0 and j==0,negative=i==0 and j==0,morality=i==0 and j==0) for i,region in enumerate([1,31,81,88]) for j,cls in enumerate(classes)]
else:
 specs=json.loads(Path(mode).read_text())
pick=set(map(int,sys.argv[3:]))
if pick: specs=[entry for entry in specs if entry['seed'] in pick]
try:
 with ThreadPoolExecutor(int(os.environ.get('QA_WORKERS','3'))) as workers:
    results=[]
    for result in workers.map(case,specs):
        results.append(result)
        print(json.dumps(result,ensure_ascii=False),flush=True)
finally: http.shutdown()
raise SystemExit(any(r['status']!='PASS' for r in results))
