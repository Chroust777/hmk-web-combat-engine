# Encyklopedie a kontrola pravidlových tabulek · v94.425

Výchozí FULL v94.424, SHA-256 `ce65d6260364bee6728f304f8c1b1593d1d63eafee64bfd6f5f8500e3fd98609`. Pravidlový zdroj je projektové PDF HârnMaster 1.2, SHA-256 `598c8eeb76251abc9707c81f82b490a7ce7950b630e24dd4156378969f8a99ca`. Strany níže jsou tištěné strany.

## Rozsah převodu

| Oblast | HMK | Skutečný zdroj aplikace | Rozsah |
|---|---|---|---|
| Skill Checky | 7, 78, 147 | `hmk-lock-picking.js`, `hmk-trekking-wilderness-tasks.js` | Všech devět Complexity × čtyři výsledky, čas a opakovaný CF. Modifikátory Tracking, hranice Awareness a maximálně pět Spoor. |
| Cestování | 148–150 | `hmk-trekking-routine.js`, `hmk-episode-travel-detail.js`, `hmk-trekking-weather-roll.js` | Všech deset výsledků obou tabulek Hazard, maximální hod Direction, deset terénů a světelné varianty vzdálenosti, hranice Cold/Heat. |
| Zdraví & Expozice | 183–186 | `ailments.js`, `hmk-disease-course.js`, `hmk-weather-trauma-completion.js` | Obě škály d20 pro nemoc a všech deset příznaků, Outcome a změna HR v Course/Advance/Healing, plné a půl dávky, všechny dvojice d20 omrzlin a pět kategorií pleti × deset hodů. |
| Obory a projekty | 51, 66, 91, 121 | `craft-workshop-p121.js`, `hmk-skill-crafts-600.js`, `hmk-skill-timed-work-591.js` | Kvalita běžné i alchymistické dílny, práh ML50, čtyři rozdílné hmotnosti mezi řemeslem a Knihovnou. |
| Knihovna a Stáj | 121–122 | `possessions-printed.js`, `conveyance-printed-p122.js`, `hmk-stable-operations-575.js` | Všech 14 řádků Vehicles & Tack, ceny a MB všech 16 zvířat, šest kombinací nosnosti, odmítnutí nepodporované kombinace, hmotnost vody. |

## Závady a rozhodnutí

1. **Cold Hazard, HMK 149.** Karta v Kalendáři nabízela d10 při souvislé plískanici i v úkrytu. Náhled Pochodu navíc předal příznak plískanice skrytému Heat výpočtu a vyvolal výjimku. V této verzi postava bez úkrytu používá d10, postava v doloženém úkrytu d6 a Cold příznak nevstupuje do Heat. Změna velikosti ruší rozpracovaný Cold hod při změně úkrytu. Nové doklady nesou příznak úkrytu, starší doklady bez něj se validují podle původního záznamu. Zvířecí návrh nově kontroluje, že jde skutečně o plískanici, i když jde o nepřetržité srážky.
2. **Outcome, HMK 184–186.** Encyklopedie naznačovala, že slabost narůstá i pod HR4. Pravidlový kód správně nahrazuje slabost z téhož zdroje stavem Shock. Výklad a tabulka byly opraveny.
3. **Hmotnosti, HMK 66, 91, 121.** Oba sudy, zdobená dřevěná krabička a keramická nádoba s víkem mají odlišné publikované hodnoty. Každý zdroj JavaScriptu odpovídá své tištěné tabulce. Encyklopedie uvádí obojí. Hmotnost již existujících inventárních položek a kalkulace projektů se nemění.
4. **Lockcraft, HMK 78.** Aplikace zaokrouhluje zlomkové kolo při CS nahoru. Encyklopedie to výslovně označuje za její konvenci.

## Důkazy a hranice

- **PASS · Node.js.** 2 161 porovnání a kontrol hranic ve `tools/audit-ency-94425/check.mjs`, včetně nového přehrání dokladu i starého chráněného záznamu s d10.
- **PASS · Chromium 131.** Karta Cold Hazard při otevření v syntetické izolované kampani a skutečná volba jeskyně. v94.424 nabízela d10, v94.425 d6, po odebrání úkrytu opět d10. Minutový formulář otestován také stejným DOM handlerem na přednastaveném scénáři. Reprodukční skript používá pomocný vstup k formulářům, aby odpadly nesouvisející hody. Tento test neukládá cestovní interval a nevytváří zdravotní následky.
- **PASS · Chromium 131.** Proklik 57 odkazů a vyhledávání při šířkách 1510, 390 a 320 px. Regresní proklik Knihovny u čtyř položek včetně uložení a reloadu Buckler a založení i zrušení sklářské zakázky s vratkou.
- **NEOVĚŘENO v této etapě.** Kompletní scénář plískanice od rozdělení skupiny přes uložení intervalu a reload po zdravotní návaznost, živá zvířecí větev, všechny zbylé specializované Skill Checky a kombinace výstroje, komplety zbrojí, všechny výrobní řetězce a zbývající katalogové položky. Audit se vztahuje k uvedeným tabulkám a výpočtům.

Změny jsou v `app.js`, `index.html`, `hmk-app.bundle.js`, `src/encyclopedia/view.js`, `hmk-trekking-weather-roll.js`, `hmk-episode-travel-detail.js` a `hmk-time-episodes.js`. Manifest změněných souborů je v `docs/HMK-Encyklopedie-Pravidlove-Tabulky-v94.425.sha256`. Balíčky se ověřují CRC, syntaktickou kontrolou a porovnáním stromů.
