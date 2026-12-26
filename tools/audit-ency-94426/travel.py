import os
import re
from browser import emit, evidence, isolated_browser, make_fixture, stored

fixture, actor = make_fixture()
for name, group in [('Survival','Wilderness'),('Shock','Physical'),('Agility','Physical'),('Initiative','Physical')]:
    actor['hmk']['skills'] = [s for s in actor['hmk']['skills'] if s['name'] != name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':65,'sb':12,'group':group})

hook = """window.qaTravel=()=>{view='calendar';calendarLanding=false;calendarCreating=false;activeCalendarSection='overview';render()};"""
with isolated_browser(fixture, hook) as (page, dialogs, errors):
    page.wait_for_function('typeof window.qaTravel === "function"')
    page.evaluate('window.qaTravel()')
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
    stage = page.locator('[data-episode-window-stage]')
    start = stored(page)['campaignClock']['minute']
    def set_die(field, value):
        target=form.locator(f'[name="{field}"]')
        target.fill(value)
        target.press('Tab')
        confirm=form.locator(f'[data-episode-roll-confirm="{field}"]')
        if confirm.count() and confirm.is_visible() and confirm.is_enabled():
            confirm.click()

    for _ in range(16):
        if stage.is_enabled():
            break
        form.locator('[data-episode-evaluate]').click()
        if stage.is_enabled():
            break
        field = form.get_attribute('data-episode-problem-field') or ''
        message = form.get_attribute('data-episode-problem') or ''
        emit({'field':field,'message':message[:240]})
        dice={'temperatureD10':'5','precipitationD10':'5','precipitationD6':'6',
            'encounterD100':'100','encounterD100Sub':'100','forageD10':'4',
            'directionD10':'6','survivalD10':'5'}
        if field in dice or field.startswith('end_'):
            set_die(field,dice.get(field,'5'))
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
    accident=next(h for h in journey['hazardDetails'] if h['hazard']=='accident')
    assert accident['hazardAtMinute']==15 and accident['medicalHandoffMinute']==start+30,accident
    assert not final['characters'][0]['hmk']['healthState']['wounds']
    page.locator('[data-episode-open-accident]').first.click()
    form=page.locator('[data-hmk-followup-display-598] [data-skill-physical-impact]')
    assert form.locator('[name=hazardD10]').input_value()=='5'
    assert form.locator('[name=hazardD10]').get_attribute('readonly') is not None
    form.locator('[data-hsk-random-victim]').click()
    assert form.locator('[name=targetId]').input_value()==actor['id']
    agility=form.locator('[name=agilityD100]')
    assert 'základní ML' in form.locator('[data-hsk-agility-ml]').inner_text()
    assert form.locator('[name=impactDie]').is_disabled()
    roll=os.environ.get('QA_AGILITY','91')
    agility.fill(roll)
    form.locator('[data-hsk-agility-confirm]').click()
    fate=page.locator('[data-fate-invite-skip]')
    if fate.count() and fate.is_visible(): fate.click()
    if roll in ('91','95'):
        for name,value in [('impactDie','6'),('zoneD10','5'),('locationD10','5')]:
            form.locator(f'[name={name}]').fill(value)
        form.locator('[data-accident-injury-dice]').click()
        form.locator('[data-accident-accept=direction]').click()
        shock=form.locator('[name=shockD100]')
        if shock.is_enabled():
            shock.fill('50')
            form.locator('[data-accident-accept=shockD100]').click()
    else:
        assert form.locator('[name=impactDie]').is_disabled()
    form.locator('[data-hsk-physical-final]').click()
    if roll in ('91','95'):
        if actor['hmk'].get('fatePoints',0)>0 and page.locator('[data-fate-invite-skip]').count():
            page.locator('[data-fate-invite-skip]').click()
    if form.count() and form.locator('output').inner_text():
        raise AssertionError(form.locator('output').inner_text())
    page.get_by_text('Následek byl potvrzen a uložen',exact=False).wait_for()
    last=stored(page)
    wounds=last['characters'][0]['hmk']['healthState']['wounds']
    receipts=[x for x in last['journal'] if x.get('skillTestProof',{}).get('type')=='skill-physical-consequence']
    assert len(receipts)==1 and receipts[0]['campaignMinute']==start+30,(dialogs,errors)
    assert bool(wounds)==(roll in ('91','95')) and last['campaignClock']['minute']==start+30,(dialogs,errors)
    report=receipts[0]['skillTestProof']['report']
    expected_levels={'5':'CS','21':'S','91':'F','95':'CF'}
    assert report['sl']==expected_levels[roll],report
    if wounds:
        impact, severity, level=(10,'S',3) if roll=='91' else (15,'G',4)
        assert report['impact']==impact and report['shock'] is not None,report
        assert (wounds[0]['severity'],wounds[0]['level'])==(severity,level),wounds
    else:
        assert report['avoided']

    health=page.get_by_role('button',name='Otevřít Zdraví & Expozici')
    expected_link=bool(wounds) and not os.environ.get('QA_BUNDLE')
    assert health.count()==int(expected_link),(wounds,dialogs,errors)
    if expected_link:
        assert health.evaluate('el=>el===document.activeElement')
        health.click()
        page.locator('[data-sheet-section=hazards][aria-current=page]').wait_for()
        page.locator(f'[data-wound-treatment="{wounds[0]["id"]}"]:visible').wait_for()
        page.screenshot(path=str(evidence/('travel-injury-'+roll+'.png')))
        if roll=='91':
            morale=page.locator('form[data-weather-injury-morale]:visible')
            assert 'Initiative ML' in morale.inner_text()
            morale.locator('[name=aberrance]').fill('0')
            morale.locator('[name=roll]').fill('5')
            morale.locator('button[type=submit]').click()
            data=stored(page)
            assert any(row.get('skillTestProof',{}).get('type')=='weather-injury-morale'
                       and row['campaignMinute']==start+30 for row in data['journal'])
            assert data['campaignClock']['minute']==start+30
            page.locator(f'[data-wound-treatment="{wounds[0]["id"]}"]:visible').click()
            care=page.locator('#hmk-treatment-form:visible')
            care.locator('[name=untreated]').check()
            care.locator('button[type=submit]').click()
            wounds=stored(page)['characters'][0]['hmk']['healthState']['wounds']
            assert wounds[0]['healing']['healingRate']>0,wounds
            page.screenshot(path=str(evidence/'travel-care.png'))

    page.reload(wait_until='domcontentloaded')
    assert stored(page)['characters'][0]['hmk']['healthState']['wounds']==wounds
    assert len([x for x in stored(page)['journal'] if x.get('skillTestProof',{}).get('type')=='skill-physical-consequence'])==1
    emit({'agilityD100':int(roll),'incidentMinute':start+15,'handoffMinute':accident['medicalHandoffMinute'],
          'movementMinutes':journey['movementMinutes'],'medicalReceipts':len(receipts),'healthLink':expected_link,'injuryMoraleAndUntreated':expected_link and roll=='91'})
    assert not errors,errors
    emit({'status':'PASS','start':start,'end':start+30,'wounds':wounds,'reload':True,'dialogs':dialogs,'errors':errors})
