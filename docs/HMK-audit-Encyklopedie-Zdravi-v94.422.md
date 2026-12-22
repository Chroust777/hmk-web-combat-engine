# Encyklopedie · Zdraví & Expozice · v94.422

Výchozí FULL v94.421. HMK 1.2 strany 162, 169–170 a 177–189. Doplněny Shock, Morale, termíny, rizika léčby, rozhodnutí po krvácení, tabulka Treatment a trvalý Impairment.

| HMK | Místo | Původní stav | Změna a kontrola |
|---|---|---|---|
| 180 | `src/rules/healing.js`, `TREATMENT_ROLL_TABLE.blunt` | Minor CF, Serious CF a Grievous F či S označeny jako rizikové pro infekci. | Uvedené čtyři buňky jsou v tištěné tabulce bez šedého podkladu. Odebrán pouze příznak infekce. Grievous CF jej zachovává. HR, krvácení i impairment zůstávají podle stejné tištěné buňky. |
| 180–182 | `resolveInjuryHealingRoll`, `resolveInfectionCourse`, `permanentHealingImpairment` | Výsledky závisí na IL, HR a příznaku z Treatment. | Ověřeno strojově na hranicích, včetně výjimek pro koncové číslice d100. |

**Chromium:** 43 odkazů na šířkách 1510, 390 a 320 px. Stejná izolovaná QA rána M1 Blunt byla ve v94.421 i v94.422 v produkčním formuláři Zdraví & Expozice zapsána jako neošetřená. Obě verze uložily HR 4. Stará verze uložila `infectionPossible: true`, nová `false`. Obnovení stránky hodnotu zachovalo. Prošlo bez dialogových nebo JS chyb.

**Strojově:** 362 porovnání včetně všech 72 výsledků Treatment, 18 kombinací metody a náročnosti, variant Broadhead, hodů 1–100 a hranic trvalých následků. Vstupy pro test jsou v `tools/audit-ency-94422/`.

Zbývá nový živý audit jednotlivých větví Morale, Psyche Recovery, Amputation, Shock Course, zvířat a větví expozice. Starší již uložené léčebné záznamy se nemigrují, aby se nepřepsala faktická historie kampaně.
