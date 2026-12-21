# Audit návazností tvorby Kúzhai · v94.417

21. 12. 2026. Výchozím zdrojem byl úplný vydaný archiv `HMK_Kuzhai_Navraty_FULL_v94.416.zip`, SHA-256 `9affc6d6b648be074609dc19681b272bad8991fe1d9074a0672dc2bf7b01f919`. Pravidlový zdroj je *HârnMaster: Roleplaying in the World of Kèthîra*, vydání 1.2. Stav je doložen pro níže uvedené scénáře a hodnoty.

## Opravy ověřené v prohlížeči

| Zjištění | Chování ve v94.417 | Pravidlový podklad |
| --- | --- | --- |
| Nové datum, hod domoviny, třídy nebo rodičovského povolání rušily závislé kroky i při stejném pravidlovém výsledku. Totéž platilo pro nový hod uvnitř jedné skupiny Estrangement. | Porovnává se skutečný výsledek, například dvojice znamení, domovina, třída, varianta povolání a Urban Chance nebo kategorie Estrangement. Změněný hod se eviduje. Pokud nastane skutečná změna, průvodce znovu vyžádá dotčené kroky a uvede důvod v navigaci. | HMK 22–23, 24 a 423, 31, 33–34 a 51. Zachování platného záznamu je vlastnost průvodce. |
| Změnu STR blokovala výška z dřívějšího řádku tabulky. | Potvrdí se nové STR a znovu se zpřístupní určení výšky a váhy. Podoba ze stejného sloupce se zachová i při přechodu mezi domovinou a diasporou. | HMK 427–428. Výška a váha vycházejí ze STR před úpravou za původ, barva pleti Kúzhai ze stejného sloupce bez ohledu na region. |
| Pole Aspect a Psyche Traits zůstávala použitelná po snížení hodu pod podmínku. | Formulář pole hned deaktivuje. Až potvrzením se ze současného stavu odejme zneplatněný Aspect nebo příslušný Trait. | HMK 53 a 310. |
| Pomocná nabídka dovolila přeskočit dosud nenavštívený krok. Neplatný rozepsaný Wealth se mohl vrátit z pracovní paměti. | Obě navigace používají stejné omezení. Návrh má identitu postavy, kroku a stadia Skills. Změna předpokladů bezpečně odstraní závislé neplatné návrhy. | Interakční pravidla projektu B01, B02 a B07. |
| Při úpravě hotových Skills nešlo nejdřív uvolnit bod. Změna bodů v City Language neměnila správně velikost jeho rozdělení. | Rozdělení se znovu otevře a průvodce ověří úplný počet při postupu. Změna City z jednoho na dva přidělené DP přepočítá nabídku ze tří na šest jazykových bodů. | HMK 47–49. |
| Odebrání Talentu s vlastním přídělem DP blokovalo potvrzení. | Odstraní se příděl ztraceného Talentu a znovu se otevře potřebné rozdělení. Ostatní platné body zůstávají. | HMK 40 a 48–49. |
| U třídy chyběl aktuální typ generované kostky a horní mez ručního pole po změně d20/d100. | Modré tlačítko a vstup se řídí vybraným typem. Hod doplní pracovní hodnotu. Zápis proběhne po potvrzení. | HMK 31 a interakční pravidla projektu B02 a B03. |

## Kontroly ve 14 krocích

| Krok | Ověřené změny, návraty a předání |
| --- | --- |
| 1 · Folk | Skutečná změna a návrat, jiný d100 se stejným Kúzhai, pravá/levá ruka, zamezení přeskoku k nenavštívenému kroku. |
| 2 · Age | Dostupná věková skupina Mature u Kúzhai, potvrzení v nové tvorbě, návrat z druhého kroku. |
| 3 · Sunsign | Jiný den ve stejném znamení, změna znamení, rozhraní dvojice, odmítnutí dne 31 a oprava. |
| 4 · Sunsign Traits | Změna rysu, vynucení druhého rysu na rozhraní znamení, návrat přes odkaz u dokončení a rozdělení DP. |
| 5 · Birthplace | Dvanáct změn všemi směry mezi Ázadmêre, Êrdar, Hârhakeim a Kóndasgel. Změna Ázadmêre–Káldôr oběma směry. Jiný hod se stejným výsledkem a přímá volba stejné domoviny. |
| 6 · Parent Social Class | Změna třídy a znovuvýběr rodičovského povolání. Přechod d20/d100 do téže třídy, kostka a rozsah zvoleného vstupu. |
| 7 · Parent Occupation | Změna rodinného povolání s návazností na Skills a Wealth, stejný výsledek na jiném hodu, přiřazení rodinného písma a vazba s City. |
| 8 · Background | Změna i opětovné zvolení stejného prostředí. City Language a jeho vlastní rozdělení. V návazných případech se znovu vyplní platné Background Skills. |
| 9 · Estrangement | Změna kategorie znovu vyžádá Wealth. Hod uvnitř stejné kategorie zachová původní platný doklad. |
| 10 · Characteristics | Změny STR, Aura, Will a Morality. Rozdílný Voice u NPC. Platnost navázaných Appearance, Fate, Talent a Doctrine. |
| 11 · Occupation | Výběr navazujícího povolání při změně domoviny, změny povolání a jejich Skills, písem a Wealth. |
| 12 · Skills | Osm stadií, body do jazyků a písem, odebrání a opětovné přidělení jazykového bonusu GM, přerozdělení Optional a City, přidání a následné odebrání skutečně získaného Talentu, návrat do Veteran. Při chybějících bodech zůstane krok otevřený s pokynem. |
| 13 · Standing | Jiný a původní Wealth, vyčištění starých rozepsaných hodnot, přímý návrat mezi kroky 13 a 12, chyba velikosti kněžské kostky a následné potvrzení správné. |
| 14 · The Mysteries | Změna Grace a Psyche v aktivních i neaktivních větvích. Clergy a Doctrine, startovní volba Pvaric, odkaz zpět na chybějící druhý rys, dokončení, návrat do deníku a Oborů a projektů. |

## Důkazy a meze pokrytí

- **PASS · Prohlížeč.** 42 scénářů navazující série v izolovaném Chromium se skutečným produkčním bundle, včetně 182 různých směrových skoků mezi už navštívenými kroky a 10 směrových kontrol při šířce 390 px. U smyčky 182 skoků se aktivovalo skutečné dostupné DOM tlačítko. Ostatní navigační a potvrzovací testy používají kliknutí Playwright. Pro scénáře s předem vybranými pravidlovými výsledky bylo vyplnění deterministické. V následné regresi proběhlo 25 dřívějších scénářů, sedm úplných nových vytvoření a jedno vytvoření Kúzhai NPC generátorem podle rysů.
- **PASS · Persistence.** Po dokončení skutečný reload URL, porovnání uložených dat, identita postavy a původní úsek historie. Při blokované nebo pouze rozepsané změně se uložená postava nezměnila. Stav se kontroloval také po otevření deníku a Oborů a projektů. Živé scénáře nehlásily nezachycenou výjimku stránky.
- **PASS · Opakování pravidlové matice.** 2 880 datumových vstupů, 800 hodů Estrangement, 700 hodů domoviny, 840 hodů třídy a 262 ekvivalentních hodů povolání rodiče. Opakovaně prošlo i 3 720 kontextů nabídek povolání a 38 640 kontrol Wealth ze stávající matice. Pravidlové tabulky a meze kontrol se berou z vytištěných stránek uvedených výše.
- **NEOVĚŘENO.** Prohlížečová sada nepokrývá každou možnou posloupnost kombinující několik změn ani každou dostupnou diasporu. Živý přechod do diaspory je doložen pro Káldôr. GitHub Pages a cloud v94.417 se v tomto průchodu netestovaly.

Důkazy obsahují jména případů, navštívené kroky a stadia, počty aktivací a zprávy pro chybná zadání. Snímky zachycují [Grace](../tools/audit-kuzhai-94417/screens/graceLower-grace-inactive.png), [Psyche](../tools/audit-kuzhai-94417/screens/psycheLower-psyche-inactive.png), [návrat na druhý rys](../tools/audit-kuzhai-94417/screens/twoTraits-guided-traits.png) a [vyčištění návrhu Wealth](../tools/audit-kuzhai-94417/screens/staleWealthDraft-wealth-cleared.png).

Změněná aplikace je v `app.js`, `index.html`, `hmk-app.bundle.js`, `src/integration/hmk-character-creation.js` a `src/integration/hmk-character-creation-ui.js`. [Protokol a příkazy](../tools/audit-kuzhai-94417/README.md) · [SHA-256 jednotlivých souborů](HMK-audit-Kuzhai-navaznosti-v94.417.sha256) · [Průběžný harmonogram](HMK-plan-a-zaznam-auditu.md).
