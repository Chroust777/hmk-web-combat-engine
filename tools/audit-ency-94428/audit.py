"""Travel and health audit on the production UI in disposable campaigns."""
import re
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import advance, chain, emit, evidence, fate_skip, hook, isolated_browser, make_fixture, skill_test, stored, view

scenario=sys.argv[2]
# Independent printed expectations, HMK 122, 355 and 357.
# Catalog number, table, ZD, LD, expected location, natural bAV, Shock ML, AGL.
animals={
 'ox':(1,'C',7,2,'flk',6,51,8),
 'camel':(2,'C',7,2,'flk',5,42,8),
 'guard':(3,'E',4,2,'tx',3,55,13),
 'hunter':(4,'E',4,2,'tx',2,40,13),
 'ratter':(5,'D',3,2,'hlg',-1,25,13),
 'donkey':(6,'B',4,2,'flg',4,39,12),
 'elephant':(7,'J',9,2,'trn',18,90,7),
 'hawk':(8,'I',3,2,'wng',-6,20,13),
 'mule':(9,'C',5,2,'flg',4,39,12),
 'cart-horse':(10,'C',5,2,'flg',5,36,11),
 'plough-horse':(11,'C',5,2,'flg',5,36,11),
 'palfrey':(12,'C',5,2,'flg',5,36,11),
 'courser':(13,'C',5,2,'flg',5,52,12),
 'charger':(14,'C',5,2,'flg',5,65,11),
 'destrier':(15,'C',5,2,'flg',6,75,10),
 'warpony':(16,'B',4,2,'flg',4,36,12),
}
miss=scenario.endswith('-miss')
animal=animals.get(scenario.removesuffix('-miss'))
carry=scenario.startswith('carry-')
course_case=scenario.startswith(('coma-','extended-'))
fixture, actor=make_fixture()
actor_id=actor['id']
actor['hmk']['advancement']={'skillDP':{'Animalcraft':{'Optional Skills':6}}}
for name,group in [('Survival','Wilderness'),('Shock','Physical'),('Agility','Physical'),('Initiative','Physical'),('Animalcraft','Craft')]:
    actor['hmk']['skills']=[s for s in actor['hmk']['skills'] if s['name']!=name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':65,'sb':12,'group':group})

with isolated_browser(fixture, hook) as (page,dialogs,errors):
    page.wait_for_function('typeof window.qaOverview === "function"')
    count="document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('button'))sessionStorage.qaClicks=Number(sessionStorage.qaClicks||0)+1},true)"
    page.evaluate(count)
    page.add_init_script(count)
    page.on('console',lambda msg: emit({'console':msg.text}) if msg.type=='error' else None)
    if course_case:
        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-section=provisions]').click()
        page.locator('[data-provision-assure=yes]:visible').click()

    target_id=actor_id
    if animal:
        view(page,'library')
        page.locator('[data-library-tab=stable]').click()
        buy=page.locator('form[data-hmk-livestock-acquire]')
        buy.locator('[name=beastId]').select_option('hmk-p122-beast-%02d'%animal[0])
        buy.locator('[name=beastName]').fill('QA '+scenario)
        buy.locator('button[value=free]').click()
        target_id=next(x['id'] for x in stored(page)['characters'] if x['name']=='QA '+scenario)

    def overview():
        page.wait_for_function('typeof window.qaOverview === "function"')
        page.evaluate('window.qaOverview()')

    overview()
    weather=page.locator('form[data-trek-global-weather]')
    weather.locator('[name=area]').fill('Les')
    weather.locator('[name=season]').select_option('spring')
    weather.locator('[name=temperature]').fill('5')
    weather.locator('[name=precipitation]').fill('5')
    weather.locator('[type=submit]').click()
    weather_id=next(x['id'] for x in stored(page)['journal'] if x.get('calendarTrekDayWeather'))
    form=page.locator('#hmk-time-episode-form')
    stage=page.locator('[data-episode-window-stage]')

    def start_walk(minutes, animal_id=None):
        overview()
        page.locator('[data-calendar-section=travel]').click()
        page.locator('[data-shared-window-minutes]').fill(str(minutes))
        page.locator('[data-shared-window-create]').click()
        page.locator('[data-shared-plan-add]').click()
        row=page.locator('[data-shared-plan-card]').last
        row.locator('[data-shared-row-actor]').select_option(actor_id)
        row.locator('[data-shared-plan-kind]').select_option('travel')
        row.locator('[data-shared-row-weather]').select_option(weather_id)
        page.locator('[data-shared-row-run]').click()
        if animal_id:
            summary=form.locator('[data-episode-section=transport] > summary')
            if summary.is_visible() and summary.get_attribute('aria-expanded')!='true':
                summary.click()
            form.locator(f'[name=stableAnimalIds][value="{animal_id}"],[name=animalIds][value="{animal_id}"]').check()

    def die(field,value):
        target=form.locator(f'[name="{field}"]')
        target.fill(value)
        target.press('Tab')
        confirm=form.locator(f'[data-episode-roll-confirm="{field}"]')
        if confirm.count() and confirm.is_visible() and confirm.is_enabled():
            confirm.click()

    fields_seen=[]
    def evaluate_walk(hazard=None):
        start=stored(page)['campaignClock']['minute']
        before=len(stored(page)['journal'])
        chosen=False
        fields=[]
        for _ in range(32):
            if stage.is_enabled(): break
            if form.locator('[data-episode-evaluate]').is_enabled(): form.locator('[data-episode-evaluate]').click()
            if stage.is_enabled(): break
            field=form.get_attribute('data-episode-problem-field') or ''
            message=form.get_attribute('data-episode-problem') or ''
            fields.append(field)
            emit({'start':start,'field':field,'message':message[:210]})
            dice={'temperatureD10':'5','precipitationD10':'5','precipitationD6':'6','encounterD100':'100',
                  'encounterD100Sub':'100','forageD10':'4','directionD10':'3','survivalD10':'9' if carry else '5'}
            if hazard and carry and not chosen and form.locator('[name=hazardComplicationSkill]').is_visible():
                form.locator('[name=hazardComplicationSkill]').select_option('Animalcraft')
                form.locator('[name=hazardWorkerId]').select_option(actor_id)
                form.locator('[data-hazard-confirmation] [data-hazard-choices-confirm]').click()
                chosen=True
            elif field in dice or field.startswith('end_'):
                die(field,dice.get(field,'5'))
            elif field=='hazardComplicationRouteChanged':
                form.locator('[name=hazardComplicationRouteChanged]').check()
                form.locator('[data-hazard-confirmation] [data-hazard-choices-confirm]').click()
            elif field=='hazardAtMinute':
                form.locator('[name=hazardAtMinute]').fill('15')
                form.locator('[data-episode-minute-confirm-inline]').click()
            elif field=='confirmed':
                form.locator('[name=confirmed]').check()
            elif field=='progressD10':
                count=re.search(r'(\d+) skutečných d10',message)
                die(field,','.join(['1']*int(count[1] if count else 1)))
            elif form.locator('[data-episode-allocation-set=auto]').is_visible():
                form.locator('[data-episode-allocation-set=auto]').click()
            elif page.locator('[data-episode-skill-task]:visible').count():
                page.locator('[data-episode-skill-task]:visible').first.click()
                skill=page.locator('#skill-value-form:visible,#skill-secondary-form:visible')
                name=skill.locator('[name=primary]').input_value()
                roll={'F':91,'CF':95,'S':21}[hazard] if chosen else 100 if hazard and name=='Survival' else 41
                skill_test(page,skill,roll)
                page.locator('[data-episode-return]:visible').first.click()
            elif not field and 'Encounter · rozhodnutí GM' in page.locator('[data-episode-checklist]').inner_text():
                form.locator('[name=encounterResolution]').select_option('no-consequence')
            else:
                raise AssertionError((field,message,page.locator('[data-episode-checklist]').inner_text()[-1600:],dialogs,errors))
        assert stage.is_enabled(),(fields,dialogs,errors)
        stage.click()
        assert stored(page)['campaignClock']['minute']==start
        page.locator('[data-episode-window-commit]').click()
        data=stored(page)
        new,=[x['calendarTimeEpisode'] for x in data['journal'][before:] if x.get('calendarTimeEpisode')]
        assert data['campaignClock']['minute']==new['endMinute']
        fields_seen.append(fields)
        return new

    def state():
        return next(x['hmk']['healthState'] for x in stored(page)['characters'] if x['id']==target_id)

    def result(**fields):
        assert not errors,errors
        emit({'status':'PASS','scenario':scenario,'clicks':page.evaluate('Number(sessionStorage.qaClicks||0)'),
              'dialogs':dialogs,'errors':errors,**fields})

    start_walk(30,target_id if animal else None)
    first=evaluate_walk(scenario.split('-')[-1] if carry else 'accident')
    if carry:
        level=scenario.split('-')[-1]
        assert first['hazardDetails'][0]['complicationLevel']==level,first
        if level=='S':
            assert first['equipmentSlowCarryOut']==30,first
            intervals=[15,15,20]
        else:
            assert first['travelDelay']['carryOut']==30 and first['movementMinutes']==15,first
            intervals=[10,20,20] if level=='F' else [40,20]
        runs=[first]
        for index,minutes in enumerate(intervals):
            prior=stored(page)
            page.reload(wait_until='domcontentloaded')
            assert stored(page)['journal']==prior['journal']
            start_walk(minutes)
            runs.append(evaluate_walk())
            assert runs[-1]['startMinute']==runs[-2]['endMinute']
        summary=[{'start':x['startMinute'],'end':x['endMinute'],'movement':x['movementMinutes'],
                  'meters':x['distanceMeters'],'delay':x['travelDelay'],'baseLPW':x['motion']['baseLPW'],
                  'slowIn':x['equipmentSlowCarryIn'],'slowOut':x['equipmentSlowCarryOut'],
                  'baseSlow':x['equipmentBaseSlow'],'totalSlow':x['slow']} for x in runs]
        emit({'intervals':summary,'fields':fields_seen})
        if level=='S':
            assert [x['slowOut'] for x in summary]==[30,15,0,0],summary
            assert [x['totalSlow']-x['baseSlow'] for x in summary[1:]]==[1,1,0],summary
            assert [x['meters'] for x in summary]==[1250,312,313,833],summary
            assert [x['movement'] for x in summary]==[30,15,15,20],summary
        elif level=='F':
            assert [x['delay']['carryOut'] for x in summary]==[30,20,0,0],summary
            assert [x['movement'] for x in summary]==[15,0,0,20],summary
            assert all(x['meters']==0 for x in summary[1:3])
            assert all('orientationProofId' not in f and not any(k.startswith('end_') for k in f) for f in fields_seen[1:3])
        else:
            assert [x['delay']['carryOut'] for x in summary]==[30,0,0],summary
            assert [x['movement'] for x in summary]==[15,10,20],summary
        assert summary[-1]['meters']>0,summary
        result(intervals=summary,reload=True)
        sys.exit(0)

    detail=first['hazardDetails'][0]
    assert detail['hazard']=='accident' and detail['medicalHandoffMinute']==first['endMinute']
    page.locator('[data-episode-open-accident]').first.click()
    injury=page.locator('[data-hmk-followup-display-598] [data-skill-physical-impact]')
    victims=injury.locator('[name=targetId] option').evaluate_all('(rows)=>rows.map(x=>x.value).filter(Boolean)')
    assert set(victims)=={actor_id,target_id},victims
    assert injury.locator('[data-hsk-random-victim]').is_enabled()
    injury.locator('[name=targetId]').select_option(target_id)
    if animal: assert f'základní ML {animal[7]*5}' in injury.locator('[data-hsk-agility-ml]').inner_text()
    injury.locator('[name=agilityD100]').fill('91' if animal else '100')
    injury.locator('[data-hsk-agility-confirm]').click()
    fate_skip(page)
    for name,value in [('impactDie',6 if animal else 1),('zoneD10',10 if miss else animal[2] if animal else 1),
                       ('locationD10',animal[3] if animal else 6)]:
        injury.locator('[name='+name+']').fill(str(value))
    injury.locator('[data-accident-injury-dice]').click()
    direction=injury.locator('[data-accident-accept=direction]')
    if direction.is_visible() and direction.is_enabled(): direction.click()
    shock=injury.locator('[name=shockD100]')
    if miss or animal and animal[5]>=10:
        assert shock.is_disabled()
    else:
        shock.fill('5' if animal else '100')
        injury.locator('[data-accident-accept=shockD100]').click()
    injury.locator('[data-hsk-physical-final]').click()
    fate_skip(page)
    page.get_by_text('Následek byl potvrzen a uložen',exact=False).wait_for()
    wound=state()['wounds']
    if animal:
        doc=stored(page)
        receipt,=[x['skillTestProof']['report'] for x in doc['journal'] if x.get('skillTestProof',{}).get('type')=='skill-physical-consequence']
        assert receipt['bodyTable']==animal[1] and receipt['armourValue']==animal[5],receipt
        if miss or animal[5]>=10:
            assert receipt['location']==(None if miss else animal[4]),receipt
            assert len(wound)==0 and bool(receipt.get('miss'))==miss and receipt.get('shock') is None,receipt
            assert not page.get_by_role('button',name='Otevřít zdravotní kartu zvířete').count()
        else:
            assert len(wound)==1 and wound[0]['location']==animal[4],(wound,receipt)
            shock_events=[e for e in state()['events'] if e['details'].get('falling',{}).get('shockML') is not None]
            assert shock_events and shock_events[-1]['details']['falling']['shockML']==animal[6],state()['events']
            assert wound[0]['originDomain']=='travel-accident' and receipt['shock']=='CS'
            page.get_by_role('button',name='Otevřít zdravotní kartu zvířete').click()
            panel=page.locator('[data-stable-health-patient]:visible')
            if not panel.count():
                target=next(c for c in stored(page)['characters'] if c['id']==target_id)
                emit({'healthButtonTarget':target['hmk'].get('livestockOwnerId'),'profile':target['hmk'].get('verifiedMountedBreed'),
                      'stableBody':page.locator('.journal-book--personal-stable').inner_text()[-1900:],
                      'path':page.url, 'errors':errors})
            assert panel.get_attribute('data-stable-health-patient')==target_id
            assert page.locator('tr.hmk-stable-zone-hurt').count()==1
            assert 'Zdravotní registraci tohoto druhu nelze' not in page.locator('.journal-book--personal-stable').inner_text()
            if scenario in ('ox','hawk','guard'): page.screenshot(path=str(evidence/(scenario+'.png')))
        page.reload(wait_until='domcontentloaded')
        assert state()['wounds']==wound and stored(page)['journal']==doc['journal']
        result(victims=len(victims),table=animal[1],location=receipt.get('location'),av=animal[5],
               profileShock=animal[6] if wound else None,wound=wound,reload=True)
        sys.exit(0)

    assert state()['shock']=='UNC' and len(wound)==1,state()
    page.get_by_role('button',name='Otevřít Zdraví & Expozici').click()
    shock_form=page.locator('[data-weather-shock-followup]:visible')
    assert shock_form.locator('[name=roll]').is_disabled()
    onset=first['endMinute']+10
    advance(page,onset)
    def health_card():
        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-section=hazards]').click()

    def open_due(locator):
        health_card()
        if not locator.count():
            page.locator(f'[data-wound-treatment="{wound[0]["id"]}"]:visible').click()
        assert locator.count()==1

    open_due(shock_form)
    is_coma=scenario.startswith('coma-')
    chain(shock_form,[100,1] if is_coma else [99])
    shock_form.locator('[type=submit]').click()
    fate_skip(page)
    assert state()['extendedShock']['hr']==(4 if is_coma else 5)
    assert bool(state().get('coma'))==is_coma
    if is_coma: assert state()['coma']['hr']==5 and state()['coma']['nextCourseDays']==1
    course=page.locator('form[data-weather-trauma-course]:visible')
    output=[]

    def perform(kind, roll, expected_hr, expected_state, extra=None):
        before=state()
        clock=stored(page)['campaignClock']['minute']
        overview()
        page.locator('.hc-weekly summary',has_text='K vyřízení').click()
        calendar_link=page.locator(f'.hc-weekly [data-cal-link="{actor_id}"][data-cal-kind="{kind}"]:visible')
        assert calendar_link.count()>=1
        assert calendar_link.first.get_attribute('data-cal-destination')=='hazards'
        calendar_link.first.click()
        assert course.locator('[name=kind]').input_value()==kind
        if kind=='coma': course.locator('[name=restfulShelter]').select_option('yes')
        chain(course,[roll])
        if extra is not None:
            assert course.locator('[type=submit]').is_disabled()
            assert course.locator('[data-hmk-chain-value-93918]').get_attribute('max')=='10'
            assert state()==before
            chain(course,[extra])
        else:
            assert course.locator('[data-hmk-chain-value-93918]').is_disabled()
        course.locator('[type=submit]').click()
        after=state()
        details=after['events'][-1]['details']
        hr=details['afterHR'] if kind=='coma' else details['nextHR']
        assert hr==expected_hr and after['shock']==expected_state,(details,after)
        assert stored(page)['campaignClock']['minute']==clock
        output.append({'kind':kind,'minute':clock,'roll':roll,'hr':hr,'periodD10':extra,
                       'shock':after['shock'],'nextComaDays':after.get('coma',{}).get('nextCourseDays') if after.get('coma') else None})
        emit(output[-1])
        page.reload(wait_until='domcontentloaded')
        assert state()==after

    if is_coma:
        advance(page,onset+240)
        perform('extended-shock',10,6,'UNC')
        assert state().get('extendedShock') is None and state()['coma']['hr']==5
        # Clear the independent Treatment obligation through its live wound action.
        health_card()
        page.locator(f'[data-wound-treatment="{wound[0]["id"]}"]:visible').click()
        treatment=page.locator('#hmk-treatment-form:visible')
        treatment.locator('[name=untreated]').check()
        treatment.locator('[type=submit]').first.click()
        assert state()['wounds'][0].get('healing') is not None
        assert stored(page)['campaignClock']['minute']==onset+240
        minute=onset
        cases=[(100,3,'UNC',2),(100,1,'UNC',1),(99,0,'KIA',None)] if scenario.endswith('death') else [
               (100,3,'UNC',2),(21,4,'UNC',1),(10,6,'NONE',None)]
        for roll,hr,status,next_days in cases:
            minute+=state()['coma']['nextCourseDays']*1440
            try:
                advance(page,minute)
            except AssertionError:
                emit({'blockedAt':stored(page)['campaignClock']['minute'],'target':minute,'dialogs':dialogs,
                      'notices':page.locator('[role=status]:visible').all_inner_texts(),
                      'wound':state()['wounds'],'coma':state()['coma']})
                raise
            perform('coma',roll,hr,status,next_days)
        assert state().get('coma') is None and state().get('extendedShock') is None
    else:
        cases=[(100,3,'UNC'),(100,1,'UNC'),(99,0,'KIA')] if scenario.endswith('death') else [(99,4,'UNC'),(21,5,'UNC'),(10,7,'NONE')]
        for index,(roll,hr,status) in enumerate(cases,1):
            advance(page,onset+index*240)
            perform('extended-shock',roll,hr,status)
        assert state().get('extendedShock') is None
    if state()['shock']=='KIA':
        assert state().get('shockFollowup') is None
        health_card()
        assert not course.count() and not shock_form.count()
        assert page.get_by_text('KIA',exact=False).count()
        overview()
        assert not page.locator(f'[data-cal-link="{actor_id}"][data-cal-kind="coma"],'
                                f'[data-cal-link="{actor_id}"][data-cal-kind="extended-shock"],'
                                f'[data-cal-link="{actor_id}"][data-cal-kind="healing"]').count()
        health_card()
    else:
        health_card()
    page.screenshot(path=str(evidence/(scenario+'.png')))
    result(courses=output,reload=True,final=state()['shock'])
