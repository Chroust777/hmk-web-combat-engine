"""Check the new reference examples in desktop and mobile Chromium."""
import sys
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import emit, evidence, isolated_browser, make_fixture, stored, view

for width in (1510,390,320):
    fixture,_=make_fixture()
    with isolated_browser(fixture,width=width) as (page,dialogs,errors):
        before=stored(page)
        view(page,'encyclopedia')
        assert page.title().endswith('v94.428')
        mobile=width<=1220
        toc=page.locator('.hmk-ency-contents')
        for anchor in ('cestovni-vetve','lecba'):
            if mobile: page.locator('.hmk-ency-toggle').click()
            target=toc.locator(f'a[href="#hmk-encyklopedie-{anchor}"]')
            target.click()
            assert target.get_attribute('aria-current')=='location'
        assert page.get_by_text('Příklad navazujícího pochodu.',exact=True).is_visible()
        assert page.get_by_text('U opakovaných Course',exact=False).is_visible()
        table=page.get_by_role('table',name='Příklady anatomie a přirozené ochrany',exact=True)
        assert table.locator('tbody tr').count()==6
        assert table.locator('tbody th').first.evaluate('el=>getComputedStyle(el).color')=='rgb(29, 23, 16)'
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert stored(page)==before and not dialogs and not errors
        if width in (1510,390):
            table.scroll_into_view_if_needed()
            page.screenshot(path=str(evidence/f'encyclopedia-{width}.png'))
        emit({'status':'PASS','viewport':width,'rows':6,'links':2,'campaignUnchanged':True})
