# Tvorba Kúzhai · uzavření okrajových větví · v94.418

Audit ze dne 22. 12. 2026 navazuje na úplný ZIP v94.417 se SHA-256 `746640bbae0dec5f810c1aed8834db23c340ae4e5a2a37a2c7dc59d505eafe6a`. Položky ze základních 14 kroků a nativních domovin už mají vlastní důkazy ve v94.415–v94.417.

## Výsledky

| Oblast | Stav | Skutečně provedená kontrola |
| --- | --- | --- |
| Přímý výběr místa narození mimo domoviny | PASS | Nabídka v produkčním Chromium obsahovala 298 voleb Realm ve všech 22 obecných regionech. Každá se potvrdila, následoval návrat do Ázadmêre. U změny místa se ověřila ztráta neplatného Wealth a přidělení GM Language, znovuotevření třídy a zachování dokladů atributů. Nabídka byla porovnána s aktuální implementací, jedná se o rozsah aplikace. |
| Dokončení postavy po změně regionu | PASS | V každém z 22 regionů proběhlo alespoň jedno potvrzení až do deníku a kontrola po načtení. Doplňkové přechody použily fyzický Region d1000/d100, podhody, rodinné prostředí, výběr jazyka či dialektu a opakované přesuny téže postavy. |
| Řetěz závislých změn | PASS | Přechod do Karéjii, změna rodičovského povolání, nový Background a Estrangement ve stejné uložené postavě, znovupřidělení potřebných Skills a potvrzení Wealth. Poté návrat do Ázadmêre a další úplná obnova průchodu. Potvrzeny zápisy v deníku, shodné ID a zachování staršího úseku auditních dokladů. |
| Lidský výsledek „Elder Realms“ v Hârnu | PASS | Pro Kúzhai je 02 na obecné tabulce odmítnut s vysvětlením a bez uložení neplatného výsledku. Po opravě na Káldôr je možné pokračovat. Vlastní tabulka Kúzhai je na HMK 423. |
| Opakovaná změna po hodu ze zvláštní podtabulky | PASS | Přechod z Tríerzònu do Áltôru po doloženém d10 původně odmítal pokračovat kvůli skrytému starému d10. Oprava používá současný stav formuláře. Původní hod zůstane v historii a jako platný se uchová pouze nový potřebný podhod. Ověřen samostatný návrat i řetězec s dalšími regiony. |
| Přechod z d1000 na ruční volbu | PASS | Dříve se po výběru jiného Regionu nabídka sama vrátila k výsledku starého d1000. Ruční výběr nyní odebere aktivní d1000 a původní hod zůstane dohledatelný v auditní historii. |
| Pravidlová nápověda pro Karéjii | PASS | Na v94.417 regionový krok pro Kúzhai nesprávně ohlašoval tři rodné Ritualy z azérského panteonu. Opravený text uvádí Seréniel a 2 DP podle HMK 47, pravidlo pro karéjský panteon ze str. 419 se zobrazuje v příslušném kontextu. Ověřen formulář při 390 px, skutečné přidělení 2 DP a dokončení. |
| Tlačítko načtení po cloudovém zápisu | PASS | Na nasazené v94.417 bylo viditelné zastaralé neaktivní tlačítko. Stejná situace reprodukována odděleným prohlížečovým testem. Ve v94.418 se aktivita tlačítka okamžitě aktualizuje podle stavu přenosu. |
| Cloud na nasazené v94.417 | PASS v jedné relaci | Skutečný zápis testovací postavy do soukromého GitHubu, příkaz načíst aktualizaci a pokračování od kroku 3. |
| Cloud ve dvou samostatných profilech | PASS se simulovaným GitHub Contents | Profil A uložil změnu před Wealth. Profil B se stejnou databází bez místních dat dostal tutéž postavu v kroku 13, potvrdil Wealth a Mysteries, uložil a ověřil deník po obnově. Test porovnal i dekódovaný vzdálený dokument. Stejný průchod ve dvou skutečně připojených profilech zůstává NEOVĚŘENO. |

Matice zapsala 4424 kliknutí a 59 dokončení v prohlížečových scénářích s výrobním bundle. Geografická sada běžela na původní v94.417 i při opakování jednotlivých případů na v94.418. Úplné dokončení představuje vybrané kontexty u každého regionu. Pokrytí nezahrnuje všechny permutace podhodů, profesí, přídělů bodů nebo libovolného ručně evidovaného místa GM.

Navíc prošla cílená regrese osmi dřívějších scénářů v94.417, vytvoření Kúzhai NPC generátorem podle rysů, 33 kontrol cloudového adaptéru a strojový souběh se SHA konfliktem.

Změny aplikace jsou v `app.js`, `index.html`, `hmk-app.bundle.js` a `src/integration/hmk-character-creation-ui.js`. [Protokol a reprodukce](../tools/audit-kuzhai-94418/README.md) · [Skutečné GitHub ověření](../tools/audit-kuzhai-94418/live-cloud.md) · [SHA-256](HMK-audit-Kuzhai-okrajove-vetve-v94.418.sha256) · [Průběžný audit](HMK-plan-a-zaznam-auditu.md).
