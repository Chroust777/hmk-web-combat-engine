import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94426'))
from browser import emit, evidence, isolated_browser, make_fixture, stored, view

hook="""window.qaOverview=()=>{view='calendar';calendarLanding=false;calendarCreating=false;activeCalendarSection='overview';render()};"""

def advance(page, target):
    page.wait_for_function('typeof window.qaOverview === "function"')
    page.evaluate('window.qaOverview()')
    duration=target-stored(page)['campaignClock']['minute']
    assert duration>0,duration
    clock=page.locator('#campaign-advance-form')
    days, minutes=divmod(duration,1440)
    hours, minutes=divmod(minutes,60)
    for name,value in [('days',days),('hours',hours),('minutes',minutes)]:
        clock.locator('[name='+name+']').fill(str(value))
    if clock.locator('[name=reason]').count(): clock.locator('[name=reason]').fill('QA · skutečně uplynulý čas')
    clock.locator('button[type=submit]').click()
    assert stored(page)['campaignClock']['minute']==target,(stored(page)['campaignClock']['minute'],target)

def fate_skip(page):
    fate=page.locator('[data-fate-invite-skip]:visible')
    if fate.count(): fate.first.click()

def skill_test(page, form, roll):
    form.locator('[name=rollA]').fill(str(roll))
    form.locator('[data-hmk-skill-accept-93916=rollA]').click()
    form.locator('button[type=submit]').first.click()
    fate_skip(page)

def chain(form, values):
    for value in values:
        form.locator('[data-hmk-chain-value-93918]').fill(str(value))
        form.locator('[data-hmk-chain-accept-93918]').click()

def entries(page, key):
    return [x[key] for x in stored(page)['journal'] if x.get(key)]
