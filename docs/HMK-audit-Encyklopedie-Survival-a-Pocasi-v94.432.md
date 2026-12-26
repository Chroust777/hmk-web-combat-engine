# Encyklopedie · pasti, čerstvost a Weather Lore · v94.432

Výchozí FULL v94.431 má SHA-256 `c0eed042b7984d6f6b09dafb6c769894afac31b9be3c4b1204416320f64c6b17`. Před zahájením byly ověřeny soubory výchozího manifestu a 2 270 cest archivu. Zdroj HMK 1.2 je projektové PDF se SHA-256 `598c8eeb76251abc9707c81f82b490a7ce7950b630e24dd4156378969f8a99ca`. Tabulky čerstvosti a větru byly kontrolovány také přímo na obrazech tištěných str. 64 a 85.

## Zjištění a úpravy

| Oblast | HMK | Zdroj | Zjištění a výsledek |
| --- | --- | --- | --- |
| Trapping | 61–62, 85 | `applySelectedSV595`, `recordSkillEvidence` a následný formulář v `app.js`, `trappingResult93908` v `src/integration/hmk-trapping-93908.js` | V původní verzi šlo v osmihodinovém Survival testu zvolit více druhotných dovedností, včetně nesouvisejícího Jumping. Po započítání EML šlo při dokončení vynechat samostatný +1 SV. Od v94.432 je před hodem jediný volitelný výběr Woodworking nebo Metalcraft. Potvrzený původní test použije volbu právě jednou pro EML podle str. 62 a právě jednou pro dodatečný SV v případě S/CS. U F/CF dodatečný SV nevznikne. Starší doklady zachovávají pravidla původního potvrzení. |
| Výnos a čas práce | 61, 85 | `hmk-trapping-93908.js` | Za každou z 1–5 hvězd vzniká jeden osoboden masa. Doložených musí být 480 skutečně odpracovaných minut. Přestávky se nezapočítají. Výnos a skutečné převzetí do inventáře jsou samostatné zápisy. |
| Kažení a spotřeba | 85 | `hmk-wild-freshness-93912.js`, `hmk-foraging-carried-food.js`, formulář Zásobování v `app.js` | Hot/Warm/Cool/Cold používají d2/d4/d8/d12, podíl zkazí výsledek 1. Před změnou formulář umožnil vyplnit i zkaženou část dávky a odmítnutí přišlo až při ukládání. Po změně je horní mez podle poživatelného množství. Zkažená část nadále váží a musí se fyzicky odložit. Při splatnosti kontroly nebo nulové poživatelné zásobě je pole stejně jako potvrzení neaktivní. Procentní odpis pro velké zásoby z příručky je v Encyklopedii jako volitelná metoda pro GM. Aplikace požaduje jednotlivé kostky. |
| Konzervace | 85 | `hmk-wild-freshness-93912.js` | Jeden celý den a doložený Survival nebo Cookery SV. Každá hvězda přidá 3 dny k výchozímu jednomu dni. Ověřená řada 1, 4, 7, 10, 13 a 16 dnů. |
| Předpověď a regionální vítr | 64, 85 | `weatherForecast` a `regionalWind` v `hmk-field-craft.js` | Ověřeny čtyři stupně podrobnosti a 2d3 čtyřhodinových hlídek při CS, všech pět hranic WF, všech 12 výsledků směru a 64 kombinací doby 3d4. Tištěný údaj „≤ 89“ v km/h u Storm je v rozporu s předchozími pásmy. Aplikace určuje WF pomocí d100, dle jednoznačné tabulky. Encyklopedie tento rozdíl zaznamenává bez změny výpočtu. |

## Kontroly

- [Strojová kontrola](../tools/audit-ency-94432/evidence/check.json) provedla 1 621 porovnání a 29 očekávaných odmítnutí. Výnos a opakovaná validace dokladu pokrývají hranice SV, všechny stupně úspěchu a oba povolené Secondary Modifiers i postup bez nich. Ověřeny i historické doklady.
- [Regrese](../tools/audit-ency-94432/evidence/regression.txt) zahrnují 42 kontrol fyzického převzetí, 2 052 porovnání z v94.431 a 29 skupin kontrol Tracking CF/Bearing. Syntaktická kontrola a nové sestavení bundle prošly.
- [Původní verze v Chromium](../tools/audit-ency-94432/evidence/baseline.jsonl) dovolila složit Jumping a Woodworking, při výnosu nenabídla automatický +1 SV. Při jednom poživatelném osobodni formulář považoval hodnotu 1,5 za platnou, přestože validátor dokladu by takovou spotřebu odmítl.
- [Trapping a zásoby v Chromium](../tools/audit-ency-94432/evidence/survival.jsonl) prošly dvěma potvrzenými úseky 200 + 280 minut s přestávkou 30 minut. Survival CS s Woodworking dal z původního SV 7 výsledné SV 8 a 4 osobodny. Z 2,5 převzatých osobodnů o hmotnosti 10 lb jeden spotřebovala denní uzávěrka. Při Cool hod d8 (8) zachoval celý osoboden, d8 (1) zkazil poslední polovinu. Formulář omezil ruční spotřebu na 1, zkaženou polovinu ponechal ve zátěži. Konzervace udělila desetidenní interval, po spotřebě a odložení odešly poslední 2 lb. Doklady prošly obnovením stránky. [Záznam obrazovky](../tools/audit-ency-94432/evidence/ulovek.png).
- [Další větve Trapping v Chromium](../tools/audit-ency-94432/evidence/trapping-branches.jsonl) obsahují Metalcraft při S a CF a průchod bez doplňkové dovednosti. [Metalcraft při F](../tools/audit-ency-94432/evidence/trapping-f.jsonl) výnos dopočítal z původního SV bez bonusu. Před vyřízením splatné zkázy nešel Kalendář posunout ani o minutu.
- [Weather Lore v Chromium](../tools/audit-ency-94432/evidence/weather.jsonl) prošlo běžným projektem postavy. CF uložil prázdný výsledek, F neúplný na 4 h, S obecný na 4 h a CS po d3 (2) a d3 (3) konkrétní na 20 h. Regionální vítr po d100 (100), d12 (12) a d4 (1, 3, 4) uložil WF 4, NW a 8 h. Kalendář zobrazil předpověď, zápisy přetrvaly po obnovení.
- [Encyklopedie v Chromium](../tools/audit-ency-94432/evidence/encyclopedia.jsonl) prošla na šířkách 1510, 390 a 320 px. Proklikáno 66 odkazů, včetně nových tří oddílů. [Čerstvost na mobilu](../tools/audit-ency-94432/evidence/cerstvost-390.png).

## Otevřené kontroly

Živý řetězec Stalking → Tracking CF → Bearing → další pochod s výměnou stopaře zůstává otevřený. Tento audit také neuzavírá Fishing CF, Jumping CF ani další situace Skill Checků.

## Předání a reprodukce

Z kořene aplikace spusť `node tools/audit-ency-94432/check.mjs`. Živá regrese je v `survival-browser.py` a `weather-browser.py` s cestou k aplikaci jako argumentem a proměnnou `CHROMIUM` nastavenou na lokální binárku. Volby `QA_ONLY_TRAPPING=1`, `QA_TRAP_SECONDARY` a `QA_TRAP_ROLL` spouštějí zbývající větve pastí. Testy používají lokální izolovanou kampaň.

PATCH je určen pro výchozí FULL v94.431. Manifest v `HMK-Encyklopedie-Survival-a-Pocasi-v94.432.sha256` obsahuje kontrolní součty změněných souborů. Porovnání všech cest a otisků jejich obsahu po aplikaci patche proti novému FULL prošlo.
