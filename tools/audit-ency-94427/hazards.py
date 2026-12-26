import os
import re
from support import advance, chain, emit, evidence, fate_skip, hook, isolated_browser, make_fixture, skill_test, stored, view
import sys

scenario=sys.argv[2]
fixture, actor = make_fixture()
actor['hmk']['advancement']={'skillDP':{x:{'Optional Skills':6} for x in ('Animalcraft','Textilecraft')}} 
if scenario.startswith('equipment'):
    fixture['inventory'].append({'id':'qa-tunic','characterId':actor['id'],'snapshot':{'id':'qa-tunic','name':'QA Cloth Tunic','category':'other','properties':{'weightLb':2.3,'pricePence':45,'material':'cloth'}},'quantity':1,'slot':'carried','condition':''})
for name, group in [('Survival','Wilderness'),('Shock','Physical'),('Agility','Physical'),('Initiative','Physical'),('Animalcraft','Craft'),('Textilecraft','Craft')]:
    actor['hmk']['skills'] = [s for s in actor['hmk']['skills'] if s['name'] != name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':65,'sb':12,'group':group})

with isolated_browser(fixture, hook) as (page, dialogs, errors):
    page.on('console',lambda msg: emit({'console':msg.text}) if msg.type=='error' else None)
    count_clicks="document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('button'))sessionStorage.qaClicks=Number(sessionStorage.qaClicks||0)+1},true)"
    page.evaluate(count_clicks)
    page.add_init_script(count_clicks)
    def clicks(): return page.evaluate('Number(sessionStorage.qaClicks||0)')
    page.wait_for_function('typeof window.qaOverview === "function"')
    if scenario in ('shock','extended'):
        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-section=provisions]').click()
        page.locator('[data-provision-assure=yes]:visible').click()
    target_id=actor['id']
    if scenario=='animal':
        view(page,'library')
        page.locator('[data-library-tab=stable]').click()
        buy=page.locator('form[data-hmk-livestock-acquire]')
        buy.locator('[name=beastId]').select_option(label=None, value='hmk-p122-beast-16')
        buy.locator('[name=beastName]').fill('QA Poník')
        buy.locator('button[value=free]').click()
        target_id=next(x['id'] for x in stored(page)['characters'] if x['name']=='QA Poník')
    page.evaluate('window.qaOverview()')
    weather=page.locator('form[data-trek-global-weather]')
    weather.locator('[name=area]').fill('Les')
    weather.locator('[name=season]').select_option('spring')
    weather.locator('[name=temperature]').fill('5')
    weather.locator('[name=precipitation]').fill('5')
    weather.locator('[type=submit]').click()
    weather_id=next(x['id'] for x in stored(page)['journal'] if x.get('calendarTrekDayWeather'))
    page.locator('[data-calendar-section=travel]').click()

    field = page.locator('[data-shared-window-minutes]')
    field.fill('30')
    page.locator('[data-shared-window-create]').click()
    page.locator('[data-shared-plan-add]').click()
    row = page.locator('[data-shared-plan-card]').last
    row.locator('[data-shared-row-actor]').select_option(actor['id'])
    row.locator('[data-shared-plan-kind]').select_option('travel')
    row.locator('[data-shared-row-weather]').select_option(weather_id)
    assert page.locator('[data-shared-row-run]').is_enabled(), (row.inner_text(), dialogs, errors)
    page.locator('[data-shared-row-run]').click()
    form = page.locator('#hmk-time-episode-form')
    if scenario=='animal':
        summary=form.locator('[data-episode-section=transport] > summary')
        if summary.count() and summary.is_visible() and summary.get_attribute('aria-expanded')!='true':
            summary.click()
        target=form.locator(f'[name=stableAnimalIds][value="{target_id}"],[name=animalIds][value="{target_id}"]')
        assert target.count()==1
        target.check()
    stage = page.locator('[data-episode-window-stage]')
    start = stored(page)['campaignClock']['minute']
    def set_die(field, value):
        target=form.locator(f'[name="{field}"]')
        target.fill(value)
        target.press('Tab')
        confirm=form.locator(f'[data-episode-roll-confirm="{field}"]')
        if confirm.count() and confirm.is_visible() and confirm.is_enabled():
            confirm.click()

    hazard_die='2' if scenario.startswith('equipment') else '9' if scenario.startswith('complication') else '5'
    level={'F':91,'CF':95,'S':21,'CS':5}.get(scenario.split('-')[-1],95)
    hazard_selected=False
    def open_test(roll, expected=None):
        page.locator('[data-episode-skill-task]:visible').first.click()
        skill=page.locator('#skill-value-form:visible,#skill-secondary-form:visible')
        if expected: assert skill.locator('[name=primary]').input_value()==expected
        skill_test(page,skill,roll)
        page.locator('[data-episode-return]:visible').first.click()
    for _ in range(28):
        if stage.is_enabled():
            break
        if form.locator('[data-episode-evaluate]').is_enabled(): form.locator('[data-episode-evaluate]').click()
        if stage.is_enabled():
            break
        field = form.get_attribute('data-episode-problem-field') or ''
        message = form.get_attribute('data-episode-problem') or ''
        emit({'field':field,'message':message[:240]})
        dice={'temperatureD10':'5','precipitationD10':'5','precipitationD6':'6',
            'encounterD100':'100','encounterD100Sub':'100','forageD10':'4',
            'directionD10':'3','survivalD10':hazard_die}
        if scenario.startswith('equipment') and not hazard_selected and form.locator('[data-hazard-equipment-workflow]').is_visible():
            form.locator('[name=hazardItemId]').select_option('qa-tunic')
            form.locator('[name=hazardWorkerId]').select_option(actor['id'])
            assert form.locator('[data-hazard-repair-skill-text]').inner_text()=='Textilecraft'
            form.locator('[data-hazard-repair-start]').click()
            skill=page.locator('#skill-secondary-form:visible')
            assert skill.locator('[name=primary]').input_value()=='Textilecraft'
            skill_test(page,skill,level)
            page.locator('[data-episode-return]:visible').first.click()
            hazard_selected=True
            continue
        if scenario.startswith('complication') and not hazard_selected and form.locator('[name=hazardComplicationSkill]').is_visible():
            form.locator('[name=hazardComplicationSkill]').select_option('Animalcraft')
            form.locator('[name=hazardWorkerId]').select_option(actor['id'])
            form.locator('[data-hazard-confirmation] [data-hazard-choices-confirm]').click()
            hazard_selected=True
            continue
        if field in dice or field.startswith('end_'):
            set_die(field,dice.get(field,'5'))
        elif page.locator('[data-episode-skill-task]:visible').count() and hazard_selected:
            open_test(level,'Animalcraft' if scenario.startswith('complication') else 'Textilecraft')
        elif field=='hazardComplicationRouteChanged':
            form.locator('[name=hazardComplicationRouteChanged]').check()
            form.locator('[data-hazard-confirmation] [data-hazard-choices-confirm]').click()
        elif field=='hazardAtMinute':
            form.locator('[name=hazardAtMinute]').fill('15')
            form.locator('[data-episode-minute-confirm-inline]').click()
        elif field=='confirmed':
            form.locator('[name=confirmed]').check()
        elif field=='habitat':
            form.locator('[name=habitat]').select_option('mixed-forest')
        elif field in ('orientationProofId','droverProofId'):
            page.locator('[data-episode-skill-task]').first.click()
            skill=page.locator('#skill-value-form' if field=='orientationProofId' else '#skill-secondary-form')
            skill.locator('[name=rollA]').fill('100')
            accept=skill.locator('[data-hmk-skill-accept-93916=rollA]')
            if accept.count() and accept.is_enabled(): accept.click()
            skill.locator('[type=submit]').first.click()
            fate=page.locator('[data-fate-invite-skip]')
            if fate.count() and fate.is_visible(): fate.click()
            page.locator('[data-episode-return]').first.click()
        elif field=='progressD10':
            count=re.search(r'(\d+) skutečných d10',message)
            set_die(field,','.join(['1']*int(count[1] if count else 1)))
        elif not field and 'Encounter · rozhodnutí GM' in page.locator('[data-episode-checklist]').inner_text():
            form.locator('[name=encounterResolution]').select_option('no-consequence')
        else:
            raise AssertionError((field,message,page.locator('[data-episode-checklist]').inner_text()[-2100:],dialogs,errors))
    assert stage.is_enabled(), (dialogs,errors)
    stage.click()
    assert stored(page)['campaignClock']['minute']==start
    page.locator('[data-episode-window-commit]').click()
    final=stored(page)
    assert final['campaignClock']['minute']==start+30, (dialogs,errors)
    journey=next(x['calendarTimeEpisode'] for x in final['journal'] if x.get('calendarTimeEpisode'))

    detail=journey['hazardDetails'][0]
    emit({'detail':detail,'movement':journey['movementMinutes']})
    if scenario.startswith('equipment') or scenario.startswith('complication'):
        hazard,result=scenario.split('-')
        assert detail['hazard']==hazard and detail['result']==dict(CF='irreparable',F='long-delay',S='short-delay',CS='no-delay')[result],detail
        assert detail['evidenceId']
        if hazard=='complication':
            assert detail['complicationProofId']==detail['evidenceId'] and detail['complicationLevel']==result
            assert journey['movementMinutes']==(15 if result in ('F','CF') else 30)
            assert detail['routeChangeConfirmed']==(result=='CF')
            assert journey['equipmentSlowCarryOut']==(30 if result=='S' else 0)
            assert journey['travelDelay']['future']==(30 if result in ('F','CF') else 0)
            emit({'movementMinutes':journey['movementMinutes'],'travelDelay':journey['travelDelay'],'slowCarry':journey['equipmentSlowCarryOut']})
        else:
            assert detail['repairProofId']==detail['evidenceId'] and detail['repairLevel']==result
            assert detail['itemId']=='qa-tunic' and journey['movementMinutes']==30
            assert journey['equipmentSlowCarryOut']==0
            recorded,=[x['calendarEpisodeEquipmentHazard'] for x in final['journal'] if x.get('calendarEpisodeEquipmentHazard')]
            assert recorded['repairProofId']==detail['evidenceId'] and recorded['repairWork'] is None,recorded
            item,=final['inventory']
            status=item.get('hmkEquipmentRepair',{}).get('status')
            assert status==dict(F='damaged',CF='irreparable').get(result),(result,item)
            page.locator('.castle-character',has_text='QA pacient').click()
            page.locator('[data-sheet-section=inventory]').click()
            assert page.get_by_text('QA Cloth Tunic',exact=True).is_visible()
            if status: assert page.get_by_text('Neopravitelný' if result=='CF' else 'Rozbitý',exact=False).count()
            emit({'equipmentStatus':status,'result':result,'repairProofMatched':True})

        assert not final['characters'][0]['hmk']['healthState']['wounds']
        if result in ('F','CF'):
            page.screenshot(path=str(evidence/(scenario+'.png')))
        page.reload(wait_until='domcontentloaded')
        assert stored(page)['journal']==final['journal']
        assert stored(page)['inventory']==final['inventory']
        assert not errors,errors
        emit({'status':'PASS','clicks':clicks(),'scenario':scenario,'reload':True,'dialogs':dialogs,'errors':errors})
        sys.exit(0)
    assert detail['hazard']=='accident' and detail['medicalHandoffMinute']==start+30
    page.locator('[data-episode-open-accident]').first.click()
    injury=page.locator('[data-hmk-followup-display-598] [data-skill-physical-impact]')
    assert injury.locator('[name=hazardD10]').input_value()=='5'
    victims=injury.locator('[name=targetId] option').evaluate_all('(rows)=>rows.map(x=>x.value).filter(Boolean)')
    assert set(victims)=={actor['id'],target_id},victims
    assert injury.locator('[data-hsk-random-victim]').is_enabled()
    # The selection represents a documented independent physical draw. The
    # animal and the guide must both be in the actual pool before selecting it.
    injury.locator('[name=targetId]').select_option(target_id)
    assert 'základní ML' in injury.locator('[data-hsk-agility-ml]').inner_text()
    injury.locator('[name=agilityD100]').fill('91' if scenario=='animal' else '100')
    injury.locator('[data-hsk-agility-confirm]').click()
    fate_skip(page)
    for name,value in [('impactDie','6' if scenario=='animal' else '1'),
                       ('zoneD10','4' if scenario=='animal' else '1'),
                       ('locationD10','2' if scenario=='animal' else '6')]:
        injury.locator('[name='+name+']').fill(value)
    injury.locator('[data-accident-injury-dice]').click()
    direction=injury.locator('[data-accident-accept=direction]')
    if direction.is_visible() and direction.is_enabled(): direction.click()
    shock=injury.locator('[name=shockD100]')
    shock.fill('10' if scenario=='animal' else '100')
    injury.locator('[data-accident-accept=shockD100]').click()
    injury.locator('[data-hsk-physical-final]').click()
    fate_skip(page)
    page.get_by_text('Následek byl potvrzen a uložen',exact=False).wait_for()
    def state():
        snapshot=stored(page)
        return next(x['hmk']['healthState'] for x in snapshot['characters'] if x['id']==target_id)
    wounds=state()['wounds']
    assert len(wounds)==1 and wounds[0]['originDomain']=='travel-accident',wounds
    emit({'wound':wounds[0],'shock':state()['shock'],'followup':state().get('shockFollowup')})
    health=page.get_by_role('button',name='Otevřít zdravotní kartu zvířete' if scenario=='animal' else 'Otevřít Zdraví & Expozici')
    health.click()
    if scenario=='animal':
        assert state()['wounds'][0]['location']=='flg',state()
        assert page.locator('[data-stable-health-patient]').is_visible()
        assert page.locator('[data-stable-health-patient]').get_attribute('data-stable-health-patient')==target_id
        page.screenshot(path=str(evidence/'animal-health.png'))
        page.reload(wait_until='domcontentloaded')
        assert state()['wounds']==wounds
        assert not errors,errors
        emit({'status':'PASS','clicks':clicks(),'scenario':scenario,'victims':len(victims),'wound':wounds[0],
              'reload':True,'errors':errors,'dialogs':dialogs})
        sys.exit(0)

    assert state()['shock']=='UNC',state()
    sform=page.locator('[data-weather-shock-followup]:visible')
    sform.wait_for()
    assert sform.locator('[name=roll]').is_disabled()
    assert stored(page)['campaignClock']['minute']==start+30
    advance(page,start+40)
    def health_card():
        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-section=hazards]').click()
    health_card()
    if not sform.count():
        page.locator(f'[data-wound-treatment="{wounds[0]["id"]}"]:visible').click()
    emit({'shockDue':stored(page)['campaignClock']['minute'],'shockFormCount':sform.count(),
          'visible':page.locator('[data-weather-shock-followup]').count(),'dialogs':dialogs[-4:]})
    roll_ui=sform.locator('[data-hmk-chain-value-93918]')
    assert roll_ui.get_attribute('max')=='100'
    before=state()
    if scenario=='extended':
        chain(sform,[99])
        assert roll_ui.is_disabled()
    else:
        chain(sform,[10])
        assert roll_ui.is_disabled()
        sform.locator('[data-hmk-chain-reset-93918]').click()
        chain(sform,[100])
        assert roll_ui.get_attribute('max')=='10' and roll_ui.is_visible()
        assert state()==before and sform.locator('[type=submit]').is_disabled()
        chain(sform,[4])
    sform.locator('button[type=submit]').click()
    fate_skip(page)
    assert state()['extendedShock'] and state()['extendedShock']['hr']==(5 if scenario=='extended' else 4),state()
    if scenario=='shock':
        assert state()['coma']['nextCourseDays']==4 and state()['coma']['hr']==5,state()
    else:
        assert not state().get('coma')
    coma=state().get('coma')
    page.reload(wait_until='domcontentloaded')
    assert state().get('coma')==coma
    health_card()
    course=page.locator('form[data-weather-trauma-course]:visible')
    assert not course.count()
    advance(page,start+40+240)
    health_card()
    if not course.count(): page.locator(f'[data-wound-treatment="{wounds[0]["id"]}"]:visible').click()
    assert course.locator('[name=kind]').input_value()=='extended-shock'
    chain(course,[21 if scenario=='extended' else 10])
    course.locator('[type=submit]').click()
    assert state().get('extendedShock') is None and state().get('coma')==coma and state()['shock']==('UNC' if coma else 'NONE'),state()
    if scenario=='extended':
        result=state()
        page.reload(wait_until='domcontentloaded')
        assert state()==result and not errors,errors
        emit({'status':'PASS','clicks':clicks(),'scenario':'extended-only','minute':stored(page)['campaignClock']['minute'],
              'shock':state()['shock'],'reload':True,'dialogs':dialogs,'errors':errors})
        sys.exit(0)
    page.screenshot(path=str(evidence/'extended-course.png'))
    # Start untreated healing after the four-hour course if it is the next
    # pending step. Actual time advancement remains governed by Calendar.
    untreated=page.locator('#hmk-treatment-form:visible [name=untreated]')
    if untreated.count():
        untreated.check()
        page.locator('#hmk-treatment-form:visible [type=submit]').first.click()
    advance(page,start+40+4*1440)
    health_card()
    assert course.locator('[name=kind]').input_value()=='coma'
    course.locator('[name=restfulShelter]').select_option('yes')
    chain(course,[10])
    course.locator('[type=submit]').click()
    assert state().get('coma') is None and state().get('extendedShock') is None and state()['shock']=='NONE',state()
    page.screenshot(path=str(evidence/'coma-course.png'))
    after=state()
    page.reload(wait_until='domcontentloaded')
    assert state()==after and not errors,errors
    emit({'status':'PASS','clicks':clicks(),'scenario':'shock-coma','minute':stored(page)['campaignClock']['minute'],
          'shock':state()['shock'],'reload':True,'dialog':dialogs,'errors':errors})
