"""Replay a Tracking CF, spend its free Bearing once and reload the receipts."""
import re
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import emit, fate_skip, hook, isolated_browser, make_fixture, stored

fixture,actor=make_fixture()
actor['hmk']['fatePoints']=0
actor['hmk']['advancement']={'skillMLBonus':{'Tracking':30},
    'skillDP':{'Tracking':{'Optional Skills':1}}}
actor['hmk']['skills']=[s for s in actor['hmk']['skills'] if s['name']!='Tracking']
actor['hmk']['skills'].append({'id':'qa-tracking','name':'Tracking','ml':69,'sb':12,'group':'Nature'})

with isolated_browser(fixture, hook) as (page,dialogs,errors):
    page.wait_for_function('typeof window.qaOverview === "function"')
    page.evaluate('window.qaOverview()')
    weather=page.locator('form[data-trek-global-weather]')
    assert weather.count(),(page.locator('#app').inner_text()[:2500],dialogs,errors)
    weather.locator('[name=area]').fill('Les')
    weather.locator('[name=season]').select_option('spring')
    weather.locator('[name=temperature]').fill('5')
    weather.locator('[name=precipitation]').fill('5')
    weather.locator('[type=submit]').click()
    weather_id=next(x['id'] for x in stored(page)['journal'] if x.get('calendarTrekDayWeather'))
    page.locator('[data-calendar-section=travel]').click()
    page.evaluate("""() => {
      const original=crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues=values=>{
        if(values instanceof Uint32Array && values.length===1){values[0]=0;return values;}
        return original(values);
      };
    }""")

    def interval(kind,terrain,orientation_roll):
        start=stored(page)['campaignClock']['minute']
        page.locator('[data-shared-window-minutes]').fill('30')
        page.locator('[data-shared-window-create]').click()
        page.locator('[data-shared-plan-add]').click()
        row=page.locator('[data-shared-plan-card]').last
        row.locator('[data-shared-row-actor]').select_option(actor['id'])
        row.locator('[data-shared-plan-kind]').select_option(kind)
        row.locator('[data-shared-row-weather]').select_option(weather_id)
        page.locator('[data-shared-row-run]').click()
        form=page.locator('#hmk-time-episode-form')
        stage=page.locator('[data-episode-window-stage]')
        if kind=='travel':
            summary=form.locator('[data-episode-section=environment] > summary')
            if summary.locator('..').get_attribute('open') is None: summary.press('Enter')
            form.locator('[name=terrain]').select_option(terrain)

        def die(field,value):
            control=form.locator(f'[name="{field}"]')
            control.fill(value); control.press('Tab')
            button=form.locator(f'[data-episode-roll-confirm="{field}"]')
            if button.count() and button.is_visible() and button.is_enabled(): button.click()

        for _ in range(34):
            if stage.is_enabled(): break
            evaluate=form.locator('[data-episode-evaluate]')
            if evaluate.is_enabled(): evaluate.click()
            if stage.is_enabled(): break
            field=form.get_attribute('data-episode-problem-field') or ''
            message=form.get_attribute('data-episode-problem') or ''
            dice={'temperatureD10':'5','precipitationD10':'5','precipitationD6':'6','directionD10':'1'}
            if field in dice or field.startswith('end_'):
                die(field,dice.get(field,'5'))
            elif field in ('trackingProofId','orientationProofId'):
                page.locator('[data-episode-skill-task]:visible').first.click()
                skill=page.locator('#skill-value-form:visible')
                skill.locator('[name=rollA]').fill(str(100 if field=='trackingProofId' else orientation_roll))
                skill.locator('[data-hmk-skill-accept-93916=rollA]').click()
                skill.locator('[type=submit]').first.click()
                fate_skip(page)
                page.locator('[data-episode-return]:visible').first.click()
            elif field=='trackingTrail':
                form.locator('[name=trackingTrail]').fill('QA · sledovaná jelení stopa')
            elif field=='trackingActorId':
                form.locator('[name=trackingActorId]').select_option(actor['id'])
            elif field=='progressD10':
                count=re.search(r'(\d+) skutečných d10',message)
                die(field,','.join(['1']*int(count[1] if count else 1)))
            elif form.locator('[data-episode-allocation-set=auto]').is_visible():
                form.locator('[data-episode-allocation-set=auto]').click()
            elif field=='confirmed':
                form.locator('[name=confirmed]').check()
            else:
                raise AssertionError((field,message,page.locator('[data-episode-checklist]').inner_text()[-2500:],dialogs,errors))
        assert stage.is_enabled()
        stage.click()
        assert stored(page)['campaignClock']['minute']==start
        page.locator('[data-episode-window-commit]').click()
        history=stored(page)
        assert history['campaignClock']['minute']==start+30
        return next(x['calendarTimeEpisode'] for x in history['journal'] if x.get('calendarTimeEpisode',{}).get('startMinute')==start)

    first=interval('tracking',None,None)
    assert first['trackingMemory']['level']=='CF' and first['trackingMemory']['sourceMode']=='new',first
    next_ep=interval('travel','mixed-woodland',93)
    assert next_ep['forcedBearing']==1 and next_ep['bearing']==1,next_ep
    assert next_ep['motion']['requiredBearing']==1 and not next_ep.get('direction'),next_ep
    after=interval('travel','paved-road',93)
    assert after.get('forcedBearing',0)==0 and after['bearing']==0,after
    before=stored(page)
    page.reload(wait_until='domcontentloaded')
    assert stored(page)==before and not errors and not dialogs,(dialogs,errors)
    emit({'status':'PASS','tracking':first['trackingMemory']['level'],'nextBearing':next_ep['bearing'],
          'directionInWoodland':bool(next_ep.get('direction')),'followingBearing':after['bearing'],'reload':True})
