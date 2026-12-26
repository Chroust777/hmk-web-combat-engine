"""Commit a real travel interval, then verify both Surprise tie readouts."""
from pathlib import Path
import os
import re
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import emit, evidence, fate_skip, hook, isolated_browser, make_fixture, stored

fixture, actor = make_fixture()
actor['hmk']['advancement'] = {'skillMLBonus':{'Survival':35}}
actor['hmk']['skills'] = [s for s in actor['hmk']['skills'] if s['name']!='Survival']
actor['hmk']['skills'].append({'id':'qa-survival','name':'Survival','ml':62,'sb':12,'group':'Nature'})
with isolated_browser(fixture, hook) as (page, dialogs, errors):
    page.wait_for_function('typeof window.qaOverview === "function"')
    page.evaluate('window.qaOverview()')
    weather=page.locator('form[data-trek-global-weather]')
    weather.locator('[name=area]').fill('Les')
    weather.locator('[name=season]').select_option('spring')
    weather.locator('[name=temperature]').fill('5')
    weather.locator('[name=precipitation]').fill('5')
    weather.locator('[type=submit]').click()
    weather_id=next(x['id'] for x in stored(page)['journal'] if x.get('calendarTrekDayWeather'))
    page.locator('[data-calendar-section=travel]').click()
    page.locator('[data-shared-window-minutes]').fill('30')
    page.locator('[data-shared-window-create]').click()
    page.locator('[data-shared-plan-add]').click()
    row=page.locator('[data-shared-plan-card]').last
    row.locator('[data-shared-row-actor]').select_option(actor['id'])
    row.locator('[data-shared-plan-kind]').select_option('travel')
    row.locator('[data-shared-row-weather]').select_option(weather_id)
    page.locator('[data-shared-row-run]').click()
    form=page.locator('#hmk-time-episode-form')
    stage=page.locator('[data-episode-window-stage]')
    start=stored(page)['campaignClock']['minute']
    # The production form generates the two Encounter dice automatically. Supply
    # a deterministic random stream only inside this isolated browser.
    page.evaluate('''() => {
      const original=crypto.getRandomValues.bind(crypto);
      let i=0;
      crypto.getRandomValues=values=>{
        if(values instanceof Uint32Array && values.length===1){values[0]=[98,69][i++%2];return values;}
        return original(values);
      };
    }''')
    def set_die(field,value):
        control=form.locator(f'[name="{field}"]')
        control.fill(value)
        control.press('Tab')
        confirm=form.locator(f'[data-episode-roll-confirm="{field}"]')
        if confirm.count() and confirm.is_visible() and confirm.is_enabled(): confirm.click()

    for _ in range(32):
        if stage.is_enabled(): break
        evaluate=form.locator('[data-episode-evaluate]')
        if evaluate.is_enabled(): evaluate.click()
        if stage.is_enabled(): break
        field=form.get_attribute('data-episode-problem-field') or ''
        message=form.get_attribute('data-episode-problem') or ''
        dice={'temperatureD10':'5','precipitationD10':'5','precipitationD6':'6','directionD10':'1','survivalD10':'7','forageD10':'4'}
        if field in dice or field.startswith('end_'):
            set_die(field,dice.get(field,'5'))
        elif field=='orientationProofId':
            page.locator('[data-episode-skill-task]:visible').first.click()
            skill=page.locator('#skill-value-form:visible')
            skill.locator('[name=rollA]').fill('91')
            skill.locator('[data-hmk-skill-accept-93916=rollA]').click()
            skill.locator('[type=submit]').first.click()
            fate_skip(page)
            page.locator('[data-episode-return]:visible').first.click()
        elif field=='progressD10':
            count=re.search(r'(\d+) skutečných d10',message)
            set_die(field,','.join(['1']*int(count[1] if count else 1)))
        elif field=='confirmed':
            form.locator('[name=confirmed]').check()
        elif field=='habitat':
            form.locator('[name=habitat]').select_option('mixed-forest')
        elif form.locator('[data-episode-allocation-set=auto]').is_visible():
            form.locator('[data-episode-allocation-set=auto]').click()
        else:
            raise AssertionError((field,message,page.locator('[data-episode-checklist]').inner_text()[-2500:],dialogs,errors))
    assert stage.is_enabled()
    stage.click()
    assert stored(page)['campaignClock']['minute']==start
    page.locator('[data-episode-window-commit]').click()
    history=stored(page)
    assert history['campaignClock']['minute']==start+30
    journey=next(x for x in history['journal'] if x.get('calendarTimeEpisode',{}).get('encounter',{}).get('found'))
    encounter=page.locator('[data-episode-encounter-gm-93902]').first
    if not encounter.is_visible():
        page.locator('[data-calendar-section=travel]').click()
    assert encounter.is_visible()
    watch=encounter.get_attribute('data-party-watchfulness')

    def confirm_die(name,label,value):
        field=encounter.locator(f'[name={name}]')
        assert field.evaluate('el=>el.closest("label").classList.contains("hc-episode-needs-input")')
        field.fill(str(value))
        encounter.get_by_role('button',name='Potvrdit hod · '+label,exact=True).click()

    def surprise(party_roll,foe_roll):
        encounter.locator('[name=offset]').fill('15')
        encounter.locator('[name=terrain]').select_option('mixed-forest')
        encounter.locator('[name=wantHearing]').check()
        confirm_die('d4','Vzdálenost · d4',2)
        confirm_die('hearingD10','Hearing · d10',3)
        encounter.locator('[name=encounterKind]').select_option('surprise')
        encounter.locator('[name=foeWatchfulness]').select_option(watch)
        for prefix, label, roll, eml in [('party','Družina · d100',party_roll,60),('foe','Protistrana · d100',foe_roll,70)]:
            skill=encounter.locator(f'[name={prefix}Skill]')
            if not skill.input_value(): skill.select_option('Awareness')
            encounter.locator(f'[name={prefix}EML]').fill(str(eml))
            confirm_die(prefix+'Roll',label,roll)
        return encounter.locator('[data-episode-surprise-result]').inner_text()

    first=surprise(41,49)
    encounter.locator('[data-episode-surprise-result]').scroll_into_view_if_needed()
    page.screenshot(path=str(evidence/'surprise-aware.png'))
    encounter.locator('[data-episode-surprise-reset]').click()
    second=surprise(81,89)
    encounter.locator('[data-episode-surprise-result]').scroll_into_view_if_needed()
    page.screenshot(path=str(evidence/'surprise-confused.png'))
    # Save the failed tie and compare the real text with its persisted proof.
    encounter.locator('[name=decision]').select_option('observe')
    encounter.locator('[type=submit]').click()
    final=stored(page)
    new=next(x for x in final['journal'] if x.get('calendarEpisodeEncounterGM93902'))
    proof=new['calendarEpisodeEncounterGM93902']
    assert proof['sourceId']==journey['id'] and proof['surprise']['alertness']=='both-confused',proof
    assert proof['distance']['hearingFeet']==proof['distance']['sightingFeet']*3,proof
    assert proof['eventMinute']==start+15 and final['campaignClock']['minute']==start+30,proof
    assert next(x for x in final['journal'] if x['id']==journey['id'])==journey
    page.reload(wait_until='domcontentloaded')
    assert stored(page)['journal']==final['journal']
    assert 'Bez překvapení' in first and 'Obě strany jsou připravené (Aware)' in first,first
    assert 'Bez překvapení' in second and 'Obě strany jsou zaskočené (Confused)' in second,second
    assert 'Obě strany jsou zaskočené (Confused)' in new['body']
    assert not errors,errors
    if os.environ.get('QA_CHRONICLE_ESCAPE'):
        page.locator('[data-nav=characters]').first.click()
        page.locator('.castle-character',has_text='QA pacient').click()
        page.locator('[data-sheet-section=notes]').click()
        episode=page.locator(f'[data-personal-episode-id="{journey["id"]}"]')
        outer=page.locator('details[data-personal-chronicle]')
        if outer.count() and outer.get_attribute('open') is None: outer.locator(':scope > summary').press('Enter')
        if episode.get_attribute('open') is None: episode.locator(':scope > summary').press('Enter')
        episode.locator('[data-chronicle-edit]').click()
        form=page.locator('#hmk-chronicle-edit-form')
        form.locator('textarea').first.fill('QA · neuložené vyprávění')
        form.locator('textarea').first.press('Escape')
        assert form.count()==0
        assert episode.get_attribute('open') is not None
        assert stored(page)['journal']==final['journal'] and not errors
        emit({'status':'PASS','chronicleEscape':True,'episodeReopened':True,'unchangedJournal':True})
    emit({'status':'PASS','d100': [journey['calendarTimeEpisode']['encounter']['d100'],journey['calendarTimeEpisode']['encounter']['d100Sub']],
        'first':first,'second':second,'distance':proof['distance'],'start':start,'end':start+30,'reload':True})
