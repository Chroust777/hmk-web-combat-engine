"""Live Escape routing for edit forms in the Chat and Atlas."""
import os
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94426'))
from browser import emit, isolated_browser, make_fixture, stored, view

fixture,_=make_fixture()
with isolated_browser(fixture, hook=' ' if os.environ.get('QA_BASELINE') else '') as (page,dialogs,errors):
    before=stored(page)
    page.locator('[data-hmk-chat-open]').click()
    chat=page.locator('.hmk-chat-view')
    assert chat.is_visible()
    if page.locator('[data-hmk-gm-login]').is_visible():
        page.locator('[data-hmk-gm-login]').click()
    page.wait_for_function("document.documentElement.dataset.hmkGm==='true'")
    page.locator('[data-chat-text]').fill('QA · původní zpráva')
    page.locator('[data-chat-action=send]').click()
    page.get_by_text('QA · původní zpráva',exact=True).wait_for()
    storage=lambda:page.evaluate("localStorage.getItem('hmk-ledger-chat-v1')")
    text_before=storage()
    page.locator('[data-chat-action=edit-message]').click()
    edited=page.locator('[data-chat-edit-text]')
    edited.fill('QA · nepoužitá úprava')
    edited.press('Escape')
    if os.environ.get('QA_BASELINE'):
        assert chat.is_hidden() and storage()==text_before
        emit({'status':'REPRODUCED','escapeClosedEntireChat':True})
        sys.exit(0)
    assert edited.count()==0 and chat.is_visible() and storage()==text_before

    profile=page.locator('.hmk-chat-profile-panel')
    profile.locator('summary').press('Enter')
    speaker=page.locator('[data-chat-speaker-name]')
    speaker.fill('QA jméno')
    page.locator('[data-chat-action=save-speaker]').click()
    page.locator('[data-chat-action=edit-speaker]').click()
    author_before=storage()
    speaker.fill('QA nezapsaná změna')
    speaker.press('Escape')
    assert chat.is_visible() and profile.get_attribute('open') is not None
    assert storage()==author_before and speaker.input_value()==''
    assert page.locator('[data-chat-action=cancel-speaker]').is_hidden()

    page.locator('[data-chat-action=chronicle]').click()
    page.locator('[data-chat-action=edit-chronicle]').click()
    chronicle_before=storage()
    chronicle=page.locator('[data-chat-chronicle-edit]')
    chronicle.fill('QA nepoužitý text kroniky')
    chronicle.press('Escape')
    assert chronicle.count()==0 and chat.is_visible() and storage()==chronicle_before
    page.locator('[data-chat-text]').fill('QA běžný rozpracovaný text')
    page.locator('[data-chat-text]').press('Escape')
    assert chat.is_hidden()
    page.locator('[data-hmk-chat-open]').click()
    assert page.locator('[data-chat-text]').input_value()=='QA běžný rozpracovaný text'
    page.locator('[data-chat-action=close]').click()
    assert chat.is_hidden()

    view(page,'atlas')
    marker=page.locator('[data-atlas-marker-add]')
    marker.locator('xpath=ancestor::details[1]/summary').press('Enter')
    marker.click()
    viewport=page.locator('[data-atlas-viewport]')
    viewport.scroll_into_view_if_needed()
    box=viewport.bounding_box()
    page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
    editor=page.locator('[data-atlas-marker-editor]')
    assert editor.is_visible()
    draft=editor.locator('[data-atlas-marker-name]')
    draft.fill('QA zrušená značka')
    draft.press('Escape')
    assert editor.is_hidden() and marker.get_attribute('aria-pressed')=='false'
    after=stored(page)
    assert after.get('atlasMarkers')==before.get('atlasMarkers')
    assert after['journal']==before['journal'] and not errors and not dialogs,(errors,dialogs)
    emit({'status':'PASS','messageEdit':True,'speakerEdit':True,'chronicleEdit':True,
          'chatDraftPreserved':True,'atlasMarkerDraftCancelled':True,'unchangedAtlasAndJournal':True})
