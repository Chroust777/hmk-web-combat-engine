"""Change trackers through two real Stalking intervals and reload the receipts."""
import re
from copy import deepcopy
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import emit, evidence, fate_skip, hook, isolated_browser, make_fixture, stored

fixture,actor=make_fixture()
actor['hmk']['fatePoints']=0
actor['hmk']['advancement']={'skillMLBonus':{'Tracking':30,'Survival':35},
    'skillDP':{'Tracking':{'Optional Skills':1}}}
actor['hmk']['skills']=[s for s in actor['hmk']['skills'] if s['name']!='Tracking']
actor['hmk']['skills'].append({'id':'qa-tracking','name':'Tracking','ml':69,'sb':12,'group':'Nature'})

survival=next(s for s in actor['hmk']['skills'] if s['name']=='Survival')
survival.pop('creationDerived')
actor['name']='QA · Průvodce'
tracker=deepcopy(actor)
tracker.update(id='ae3d3230-5bbc-459e-a56e-34357c0b7440',name='QA · Druhý stopař')
tracker['hmk']['advancement']['skillMLBonus']['Tracking']=16
untrained=deepcopy(actor)
untrained.update(id='abf1da2f-1883-4996-a8f5-cc54b041c27d',name='QA · Člen bez Tracking')
untrained['hmk'].pop('creation')
untrained['hmk']['skills']=[s for s in untrained['hmk']['skills'] if s['name']!='Tracking']
untrained['hmk']['advancement']={}
fixture['characters'] += [tracker,untrained]
fixture['campaignClock']['characterIds'] += [tracker['id'],untrained['id']]
roster={actor['id'],tracker['id'],untrained['id']}
trail='QA · sledovaná jelení stopa'

with isolated_browser(fixture, hook+"window.qaValidate=(state)=>validate(state);") as (page,dialogs,errors):
    page.wait_for_function('typeof window.qaOverview === "function"')
    page.evaluate('state=>window.qaValidate(state)',fixture)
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

    def interval(chosen,tracking_roll,previous_tracker=None):
        start=stored(page)['campaignClock']['minute']
        page.locator('[data-shared-window-minutes]').fill('30')
        page.locator('[data-shared-window-create]').click()
        page.locator('[data-shared-plan-add]').click()
        row=page.locator('[data-shared-plan-card]').last
        row.locator('[data-shared-row-actor]').select_option(actor['id'])
        row.locator('[data-shared-plan-kind]').select_option('travel')
        row.locator('details > summary').click()
        for member in [tracker,untrained]:
            row.locator(f'[data-shared-plan-member][value="{member["id"]}"]').check()
        row.locator('[data-shared-row-weather]').select_option(weather_id)
        page.locator('[data-shared-row-run]').click()
        form=page.locator('#hmk-time-episode-form')
        stage=page.locator('[data-episode-window-stage]')
        summary=form.locator('[data-episode-section=environment] > summary')
        if summary.locator('..').get_attribute('open') is None: summary.press('Enter')
        form.locator('[name=terrain]').select_option('mixed-woodland')
        selected=False

        def die(field,value):
            control=form.locator(f'[name="{field}"]')
            control.fill(value); control.press('Tab')
            button=form.locator(f'[data-episode-roll-confirm="{field}"]')
            if button.count() and button.is_visible() and button.is_enabled(): button.click()

        for _ in range(34):
            if stage.is_enabled(): break
            evaluate=form.locator('[data-episode-evaluate]')
            if evaluate.is_enabled() and not selected:
                evaluate.click()
            if stage.is_enabled(): break
            field=form.get_attribute('data-episode-problem-field') or ''
            task=page.locator('[data-episode-skill-task]:visible')
            if not field and task.count():
                field=task.first.get_attribute('data-episode-skill-field')
            message=form.get_attribute('data-episode-problem') or ''
            emit({'step':field,'message':message[:220]})
            dice={'temperatureD10':'5','precipitationD10':'5','precipitationD6':'6','directionD10':'1'}
            if form.locator('[data-episode-allocation-set=auto]').is_visible() and not selected:
                assert not form.locator('[name=progressD10]').is_visible()
                assert not form.locator('[name=directionD10]').is_visible()
                form.locator('[data-episode-allocation-set=manual]').click()
                budget=form.locator('[data-episode-manual-budget]').inner_text()
                stars=int(re.search(r'→ (\d+) ★',budget)[1])
                assert stars>=2,budget
                bearing=form.locator('[name=mode_bearing]')
                if previous_tracker: assert bearing.input_value()=='1',budget
                bearing.fill('1')
                paid_bearing=0 if previous_tracker else 1
                form.locator('[name=mode_stalking]').fill('1')
                form.locator('[name=mode_progress]').fill(str(stars-paid_bearing-1))
                form.locator('[data-episode-allocation-confirm]').click()
                use=form.locator('[name=trackingUse]')
                select=form.locator('[name=trackingActorId]')
                assert use.is_visible()
                use.select_option('new')
                assert select.is_enabled()
                for member in [actor,tracker]:
                    option=select.locator(f'option[value="{member["id"]}"]')
                    assert option.evaluate('(option)=>!option.disabled') and re.search(r'Tracking ML [1-9]\d*',option.inner_text())
                blocked=select.locator(f'option[value="{untrained["id"]}"]')
                assert blocked.evaluate('(option)=>option.disabled') and 'ML 0' in blocked.text_content(),blocked.evaluate('(option)=>option.outerHTML')
                if previous_tracker:
                    select.select_option(previous_tracker['id'])
                select.select_option(chosen['id'])
                form.locator('[name=trackingTrail]').fill(trail)
                assert select.input_value()==chosen['id']
                if previous_tracker:
                    use.select_option('reuse')
                    evaluate.click()
                    message=page.locator('[data-episode-checklist]').inner_text()
                    emit({'invalidReuse':message[:950],'editable':use.is_enabled()})
                    assert not stage.is_enabled() and use.is_enabled(),message
                    assert 'Vybraný stopař se změnil' in message and 'nový Tracking Skill Test' in message,message
                    assert use.evaluate('el=>el===document.activeElement')
                    assert use.locator('..').evaluate("el=>el.classList.contains('hc-episode-needs-input')")
                    page.locator('[data-episode-checklist]').screenshot(path=evidence/'stalking-reuse-rejected.png')
                    use.select_option('new')
                form.locator('[data-episode-tracking]').screenshot(path=evidence/f'stalking-{tracking_roll}.png')
                selected=True
                evaluate.click()
                continue
            if field in dice or field.startswith('end_'):
                die(field,dice.get(field,'5'))
            elif field in ('trackingProofId','orientationProofId','trackingAwarenessProofId'):
                page.locator('[data-episode-skill-task]:visible').first.click()
                skill=page.locator('#skill-value-form:visible,#skill-secondary-form:visible')
                skill.locator('[name=rollA]').fill(str(tracking_roll if field=='trackingProofId' else 5))
                skill.locator('[data-hmk-skill-accept-93916=rollA]').click()
                skill.locator('[type=submit]').first.click()
                fate_skip(page)
                page.locator('[data-episode-return]:visible').first.click()
                if field=='trackingProofId':
                    assert form.locator('[name=trackingActorId]').is_disabled()
                    assert form.locator('[name=trackingActorId]').input_value()==chosen['id']
            elif field=='trackingTrail':
                form.locator('[name=trackingTrail]').fill('QA · sledovaná jelení stopa')
            elif field=='trackingActorId':
                form.locator('[name=trackingActorId]').select_option(actor['id'])
            elif field=='progressD10':
                count=re.search(r'(\d+) skutečných d10',message)
                die(field,','.join(['1']*int(count[1] if count else 1)))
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

    first=interval(actor,100)
    assert first['orientation']['modes']['stalking']==1 and first['trackingMemory']['level']=='CF',first
    second=interval(tracker,5,previous_tracker=actor)
    assert second['orientation']['modes']['stalking']==1,second
    assert second['forcedBearing']==1 and not second.get('direction'),second
    before=stored(page)
    for episode, owner, roll in [(first,actor,100),(second,tracker,5)]:
        memory=episode['trackingMemory']
        assert set(episode['memberIds'])==roster and memory['trail']==trail,episode
        assert memory['trackerId']==owner['id'] and memory['guideId']==actor['id'],memory
        assert memory['roll']==roll and memory['sourceMode']=='new' and not memory['reusedFromEpisodeId'],memory
        proof=next(x for x in before['journal'] if x['id']==memory['skillId'])
        assert proof['skillTestProof']['actorId']==owner['id'],proof
    assert first['trackingMemory']['skillId']!=second['trackingMemory']['skillId']
    page.reload(wait_until='domcontentloaded')
    assert stored(page)==before and not errors and not dialogs,(dialogs,errors)
    emit({'status':'PASS','members':len(roster),'tracking':[first['trackingMemory']['level'],second['trackingMemory']['level']],
          'newTracker':second['trackingMemory']['trackerId'],'nextBearing':second['bearing'],'reload':True})
