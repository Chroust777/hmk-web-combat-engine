"""Find both audited rules through the reference menu on a desktop and a phone."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'audit-ency-94427'))
from support import emit, evidence, isolated_browser, make_fixture, stored, view

for width in (1510,390):
    fixture,_=make_fixture()
    with isolated_browser(fixture,width=width) as (page,dialogs,errors):
        before=stored(page)
        view(page,'encyclopedia')
        for anchor, text in [('rybolov','Po CF následuje test Dexterity (CF 0)'),
                             ('foraging','Keeper’s Ledger při výměně stopaře vyžaduje nový test.')]:
            if width==390: page.locator('.hmk-ency-toggle').click()
            link=page.locator(f'.hmk-ency-contents a[href="#hmk-encyklopedie-{anchor}"]')
            link.click()
            assert link.get_attribute('aria-current')=='location'
            paragraph=page.get_by_text(text,exact=False)
            assert paragraph.count()==1 and paragraph.is_visible()
            paragraph.screenshot(path=evidence/f'encyclopedia-{anchor}-{width}.png')
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        assert stored(page)==before and not dialogs and not errors
        emit({'status':'PASS','viewport':width,'links':2,'campaignUnchanged':True})
