"""Live Trapping from time evidence through spoilage, salting and consumption."""
from pathlib import Path
import os
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import advance, emit, evidence, hook, isolated_browser, make_fixture, skill_test, stored, view

fixture, actor=make_fixture()
actor['hmk']['advancement']={'skillMLBonus':{'Survival':35,'Woodworking':33,'Metalcraft':33,'Jumping':30}}
for name, group in [('Survival','Nature'),('Woodworking','Craft'),('Metalcraft','Craft'),('Jumping','Physical')]:
    actor['hmk']['skills']=[x for x in actor['hmk']['skills'] if x['name']!=name]
    actor['hmk']['skills'].append({'id':'qa-'+name,'name':name,'ml':70,'sb':12,'group':group})

with isolated_browser(fixture, hook) as (page,dialogs,errors):
    def open_skill(name, kind):
        view(page,'skills')
        page.locator('[data-skill-tab=value]').first.click()
        page.locator(f'[data-hmk-sv-choice-type={kind}]').select_option(name)
        page.locator(f'[data-hmk-sv-open-595={kind}]').click()
        return page.locator('#skill-value-form')

    def last_entry(key):
        return next(x for x in reversed(stored(page)['journal']) if x.get(key))

    def submit(form):
        form.locator('[type=submit]').click()

    def supplies_panel():
        advanced=page.locator('details.hc-party-advanced')
        if advanced.get_attribute('open') is None:
            advanced.locator(':scope > summary').press('Enter')
        title=page.locator('summary').filter(has_text='Potrava z Foraging · skutečně nesený inventář / ENC')
        section=title.locator('..')
        if section.get_attribute('open') is None: title.press('Enter')
        return section

    def provisions():
        page.evaluate('window.qaOverview()')
        page.locator('[data-calendar-section=provisions]').click()
        party=page.locator('[data-provision-scope=party]')
        if party.get_attribute('aria-pressed')!='true': party.click()
        return supplies_panel()

    form=open_skill('trapping','timed')
    page.locator('[data-hmk-trapping-start-93908]').click()
    start=stored(page)['campaignClock']['minute']
    assert form.locator('[type=submit]').is_disabled()

    for from_offset,to_offset in [(0,200),(230,510)]:
        advance(page,start+to_offset)
        form=open_skill('trapping','timed')
        work=page.locator('form[data-hmk-trapping-work-93909]')
        work.locator('[name=fromMinute]').fill(str(start+from_offset))
        work.locator('[name=gmConfirmed]').check()
        submit(work)
        assert last_entry('calendarTrappingWork93909')['calendarTrappingWork93909']['workedMinutes']==to_offset-from_offset
        assert form.locator('[type=submit]').is_disabled()==(to_offset==200)

    extra=form.locator('.hsk-sv-extras')
    first=form.locator('[name=secondary1]')
    second=form.locator('[name=secondary2]')
    baseline=os.environ.get('QA_BASELINE','')
    if baseline=='trapping':
        extra.locator('summary').press('Enter')
        first.select_option('Jumping')
        second.select_option('Woodworking')
        skill_test(page,form,5)
        saved=last_entry('calendarTrappingSV93908')['skillTestProof']
        assert saved['secondarySkills']==['Jumping','Woodworking'],saved
        result=page.locator('form[data-hmk-trapping-result]').first
        assert result.locator('[name=secondary]').input_value()=='none'
        result.locator('[name=gmConfirmed]').check()
        submit(result)
        output=last_entry('skillTestProof')['skillTestProof']
        assert output['bonus']==0,output
        emit({'status':'REPRODUCED','secondarySkills':saved['secondarySkills'],'eml':saved['a']['eml'],
              'baseSV':output['sourceSV'],'bonus':output['bonus']})
        sys.exit(0)

    if baseline=='spoilage':
        extra.locator('summary').press('Enter')
    else:
        assert not second.is_visible() and second.is_disabled()
        assert first.locator('option:not(:disabled)').evaluate_all('els=>els.map(x=>x.value)')==['','Metalcraft','Woodworking']
    chosen=os.environ.get('QA_TRAP_SECONDARY','Woodworking')
    roll=int(os.environ.get('QA_TRAP_ROLL','5'))
    first.select_option(chosen)
    secondary_names=[chosen] if chosen else []
    skill_test(page,form,roll)
    source=last_entry('calendarTrappingSV93908')['skillTestProof']
    assert source['secondarySkills']==secondary_names
    assert bool(source.get('trappingSecondaryRule'))==(baseline!='spoilage')
    bonus=int(bool(chosen) and source['a']['level'] in ('S','CS'))
    assert len(source['a']['secondary'])==len(secondary_names),source
    assert source['a']['eml']==source['a']['ml']+sum(x['modifier'] for x in source['a']['secondary']),source
    result=page.locator('form[data-hmk-trapping-result]').first
    if baseline=='spoilage':
        result.locator('[name=secondary]').select_option('Woodworking')
        result.locator('[name=bonusNotCounted]').select_option('yes')
    else:
        assert ('+1 SV' in result.inner_text())==bool(bonus)
    result.locator('[name=gmConfirmed]').check()
    submit(result)
    caught=last_entry('skillTestProof')['skillTestProof']
    assert caught['bonus']==bonus and caught['foodDays']==max(0,min(5,caught['sourceSV']-4+bonus)),caught
    assert stored(page)['campaignClock']['minute']==start+510
    if os.environ.get('QA_ONLY_TRAPPING'):
        assert not errors,errors
        emit({'status':'PASS','eml':source['a']['eml'],'catch':caught,'errors':errors})
        sys.exit(0)
    assert caught['foodDays']>=3,caught

    supply=provisions()
    transfer=supply.locator('form[data-hmk-wild-catch-carry]').first
    transfer.locator('[name=quantity]').fill('2.5')
    transfer.locator('[name=itemName]').fill('QA králičí maso')
    transfer.locator('[name=totalWeightLb]').fill('10')
    transfer.locator('[name=gmConfirmed]').check()
    submit(transfer)
    supply=supplies_panel()
    carry=last_entry('calendarForagingCarry')
    assert carry['calendarForagingCarry']['quantity']==2.5

    salt=supply.locator('form[data-hmk-wild-salt-start]').first
    for name in ('saltConfirmed','gmConfirmed'): salt.locator(f'[name={name}]').check()
    submit(salt)
    supply=supplies_panel()
    beginning=last_entry('calendarCatchSaltStart93912')['calendarCatchSaltStart93912']
    assert beginning['readyMinute']==carry['campaignMinute']+1440

    advance(page,carry['campaignMinute']+1439)
    if not baseline:
        page.evaluate('window.qaOverview()')
        time_form=page.locator('#campaign-advance-form')
        for field,value in [('days','0'),('hours','0'),('minutes','1')]:
            time_form.locator(f'[name={field}]').fill(value)
        if time_form.locator('[name=reason]').count():
            time_form.locator('[name=reason]').fill('QA · před kontrolou zkázy')
        submit(time_form)
        assert stored(page)['campaignClock']['minute']==carry['campaignMinute']+1439
    supply=provisions()
    spoil=supply.locator('form[data-hmk-wild-spoil]').first
    assert last_entry('calendarForagingCarryEat')['calendarForagingCarryEat']['quantity']==1
    assert spoil.get_attribute('data-hmk-wild-roll-count')=='2',spoil.inner_text()
    for band,sides in [('hot',2),('warm',4),('cool',8),('cold',12)]:
        spoil.locator('[name=temperature]').select_option(band)
        assert spoil.locator('[data-hmk-one-roll-input]').get_attribute('max')==str(sides)
    spoil.locator('[name=temperature]').select_option('cool')
    for roll in (8,1):
        spoil.locator('[data-hmk-one-roll-input]').fill(str(roll))
        spoil.locator('[data-hmk-one-roll-confirm]').click()
    spoil.locator('[name=gmConfirmed]').check()
    submit(spoil)
    supply=supplies_panel()
    spoiled=last_entry('calendarCatchSpoilage93912')['calendarCatchSpoilage93912']
    assert (spoiled['dieSides'],spoiled['spoiledFoodDays'],spoiled['retainedFoodDays'])==(8,.5,1),spoiled
    assert '6 lb' in supply.locator('form[data-foraging-carry-eat]').first.inner_text()
    eat=supply.locator('form[data-foraging-carry-eat]').first
    if baseline=='spoilage':
        assert eat.locator('[name=quantity]').get_attribute('max')=='1.5'
        eat.locator('[name=quantity]').fill('1.5')
        assert eat.locator('[name=quantity]').evaluate('el=>el.validity.valid')
        assert not errors,errors
        emit({'status':'REPRODUCED','edibleFoodDays':1,'inputAcceptedFoodDays':1.5})
        sys.exit(0)
    assert eat.locator('[name=quantity]').get_attribute('max')=='1'
    eat.locator('[name=quantity]').fill('1.5')
    assert not eat.locator('[name=quantity]').evaluate('el=>el.validity.valid')
    page.screenshot(path=str(evidence/'ulovek.png'))

    advance(page,beginning['readyMinute'])
    normal=open_skill('Survival','ordinary')
    skill_test(page,normal,5)
    source=last_entry('skillTestProof')['skillTestProof']['a']
    supply=provisions()
    finish=supply.locator('form[data-hmk-wild-salt-finish]').first
    finish.locator('[name=gmConfirmed]').check()
    submit(finish)
    supply=supplies_panel()
    salting=last_entry('calendarCatchSaltFinish93912')['calendarCatchSaltFinish93912']
    assert salting['sv']==source['sv']
    assert salting['intervalDays']==1+3*min(5,max(0,source['sv']-4)),salting
    assert salting['nextDueMinute']==beginning['readyMinute']+1440*salting['intervalDays']-1
    eat=supply.locator('form[data-foraging-carry-eat]').first
    eat.locator('[name=quantity]').fill('1')
    submit(eat)
    supply=supplies_panel()
    assert last_entry('calendarForagingCarryEat')['calendarForagingCarryEat']['quantity']==1
    assert eat.locator('[type=submit]').is_disabled()
    assert '2 lb' in eat.inner_text()
    discard=supply.locator('form[data-hmk-wild-catch-discard]').first
    discard.locator('[name=quantity]').fill('0.5')
    discard.locator('[name=gmConfirmed]').check()
    submit(discard)
    supply=supplies_panel()
    assert last_entry('calendarForagingCarryDiscard')['calendarForagingCarryDiscard']['weightLb']==2
    assert supply.locator('form[data-foraging-carry-eat]').count()==0
    before=stored(page)
    page.reload(wait_until='domcontentloaded')
    assert stored(page)==before and not errors,(dialogs,errors)
    emit({'status':'PASS','projectStart':start,'workSegments':[200,280],'elapsed':510,
          'catch':caught,'spoilage':spoiled,'saltIntervalDays':salting['intervalDays'],
          'automaticallyConsumedFoodDays':1,'manuallyConsumedFoodDays':1,'discardedLb':2,'reload':True,'errors':errors})
