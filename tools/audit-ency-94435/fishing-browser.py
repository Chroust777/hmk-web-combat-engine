"""Fishing CF0 and CF5 through the ordinary timed Fishing workbench."""
from pathlib import Path
import os
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import advance, chain, emit, evidence, hook, isolated_browser, make_fixture, skill_test, stored, view

def audit(original_roll, follow_roll, expected, gear_outcome='damaged'):
    fixture, actor = make_fixture()
    actor['hmk']['fatePoints'] = 0
    actor['hmk']['advancement'] = {'skillMLBonus': {'Fishing': 38}}
    actor['hmk']['skills'] = [s for s in actor['hmk']['skills'] if s['name'] != 'Fishing']
    actor['hmk']['skills'].append({'id':'qa-fishing','name':'Fishing','ml':70,'sb':12,'group':'Nature'})
    fixture['inventory'] = [{'id':'qa-net','characterId':actor['id'],'quantity':1,'slot':'carried','condition':'',
        'snapshot':{'id':'qa-net','name':'QA Síť','category':'other','properties':{'weightLb':2,'pricePence':36}}}]
    with isolated_browser(fixture, hook) as (page, dialogs, errors):
        def open_fishing():
            view(page,'skills')
            page.locator('[data-skill-tab=value]').first.click()
            page.locator('[data-hmk-sv-choice-type=timed]').select_option('fishing')
            page.locator('[data-hmk-sv-open-595=timed]').click()
            return page.locator('#skill-value-form')
        form = open_fishing()
        page.locator('[data-hmk-fishing-start-590]').click()
        start = stored(page)['campaignClock']['minute']
        assert form.locator('[type=submit]').first.is_disabled()
        advance(page,start+240)
        form = open_fishing()
        work = page.locator('form[data-hmk-fishing-work-93910]')
        work.locator('[name=gmConfirmed]').check()
        work.locator('[type=submit]').click()
        skill_test(page,form,original_roll)
        originals = [x for x in stored(page)['journal'] if x.get('skillTestProof',{}).get('type')=='secondary-mastery-value-test']
        assert len(originals)==1, originals
        original=originals[0]
        roll=original['skillTestProof'].get('a') or original['skillTestProof']['result']
        assert roll['roll']==original_roll and roll['level']=='CF', roll
        cf=page.locator('form[data-skill-critical-form]:visible')
        cf.locator('[name=activity]').select_option('fishing-sv')
        technique='Dexterity' if original_roll==100 else 'Agility'
        options=cf.locator('[name=technique] option').evaluate_all('(options) => options.map(o=>o.value).filter(Boolean)')
        emit({'original':original_roll,'availableTechniques':options})
        if os.environ.get('QA_FIXED'):
            assert options==[technique],options
        cf.locator('[name=technique]').select_option(technique)
        chain(cf,[follow_roll])
        cf.locator('[type=submit]').click()
        follow=next(x for x in stored(page)['journal'] if x.get('skillTestProof',{}).get('originId')==original['id'])
        proof=follow['skillTestProof']
        assert proof['technique']==technique and proof['result']['roll']==follow_roll and proof['result']['level']==expected,proof
        gear=page.locator('form[data-skill-fishing-gear]:visible')
        injury=page.locator('form[data-skill-physical-impact]:visible')
        assert gear.count()==(expected=='F') and injury.count()==(expected=='CF')
        if expected=='F':
            gear.locator('[name=itemId]').select_option('qa-net')
            gear.locator('[name=outcome]').select_option(gear_outcome)
            reason='síť praskla při vytahování' if gear_outcome=='damaged' else 'síť uplavala po proudu'
            gear.locator('[name=reason]').fill('QA · '+reason)
            gear.locator('[name=gmConfirmed]').check()
            evidence_path=evidence/f'fishing-gear-{gear_outcome}.png'
            gear.screenshot(path=evidence_path)
            gear.locator('[type=submit]').click()
            result=stored(page)
            item=next((i for i in result['inventory'] if i['id']=='qa-net'),None)
            if gear_outcome=='damaged': assert reason in item['condition'],item
            else: assert item is None
        if expected=='CF':
            for field,value in [('impactDie',8),('zoneD10',4),('locationD10',5)]:
                injury.locator('[name='+field+']').fill(str(value))
            shock=injury.locator('[name=shockD100]')
            assert shock.is_enabled(),injury.inner_text()
            shock.fill('21')
            injury.screenshot(path=evidence/'fishing-agility-injury.png')
            injury.locator('[type=submit]').click()
            page.wait_for_function("!document.querySelector('form[data-skill-physical-impact]:not([hidden])')")
            result=stored(page)
            consequence=next(x['skillTestProof'] for x in result['journal'] if x.get('skillTestProof',{}).get('sourceId')==follow['id'])
            assert consequence['type']=='skill-physical-consequence' and consequence['kind']=='fishing-cf',consequence
            wounds=result['characters'][0]['hmk']['healthState']['wounds']
            assert len(wounds)==1 and wounds[0]['aspect']=='e',wounds
            health=page.get_by_role('button',name='Otevřít Zdraví & Expozici',exact=True)
            if health.count() and health.first.is_visible(): health.first.click()
            else:
                assert not os.environ.get('QA_FIXED')
                view(page,'characters')
                page.locator('[data-sheet-section=hazards]').first.click()
            assert 'zranění' in page.locator('#app').inner_text().lower()
        final=stored(page)
        linked=[x for x in final['journal'] if x.get('skillTestProof',{}).get('sourceId')==follow['id']]
        assert len(linked)==(expected in ('F','CF')),linked
        assert bool(final['characters'][0]['hmk']['healthState']['wounds'])==(expected=='CF')
        assert final['campaignClock']['minute']==start+240 and original in final['journal'] and follow in final['journal']
        page.reload(wait_until='domcontentloaded')
        assert stored(page)==final and not errors and len(dialogs)==2,(errors,dialogs)
        emit({'original':original_roll,'technique':technique,'followRoll':follow_roll,'result':expected,
            'consequence':linked[0]['skillTestProof']['type'] if linked else None,
            'gearOutcome':gear_outcome if expected=='F' else None,'reload':True})

for parameters in [(100,99,'F'),(95,99,'F','lost'),(95,100,'CF'),(95,1,'S'),(100,5,'CS')]:
    audit(*parameters)
