# HMK Keeper’s Ledger v94.365 · Decay u Quiescence

Příklad uložené dávky na str. 269 HMK 1.2 používá −1 AS po úspěchu a −2 AS po neúspěchu. Položka Quiescence na str. 273 uvádí obrácený pokles. Tato verze rozlišuje stav dávky podle příkladu na str. 269 a aplikuje obrácený pokles na účinek po vypití. Termín nadále běží od dokončení lahvičky.

| Dávka | Úspěch Decay | Neúspěch Decay |
| --- | --- | --- |
| Uložená v lahvičce | −1 AS | −2 AS |
| Aktivní po vypití | −2 AS | −1 AS |

Formulář splatného d10 ukazuje, které pravidlo se právě použije. U aktivní dávky se ověřuje skutečná AS po vypití a po všech dřívějších změnách. Pokles je nejvýše na nulu. Vyčerpáním aktivní dávky končí nehybnost způsobená Quiescence.

U starších uložených zápisů aplikace zachovává jejich výsledek i použitou variantu pravidla. Nový hod navazuje na již doloženou AS. Ve v94.364 se uložené lahvičce při d10 10 snížila AS 6 → 5. Po načtení tohoto záznamu v nové verzi zůstala AS 5 a další neúspěch ji snížil na 3.

## Živé ověření

Dvě lahvičky AS 6 byly připraveny a naplněny přes běžné formuláře. Každý průchod běžel v izolované kampani v lokálním Chromiu. Při vypití jedné dávky zvýšil výsledek F její AS na 7. Kalendář po každých 30 dnech otevřel splatný formulář a zaměřil d10.

| Měsíční kontrola | Uložená dávka | Aktivní účinek |
| --- | --- | --- |
| 1 | F · 6 → 4 | S · 7 → 5 |
| 2 | S · 4 → 3 | F · 5 → 4 |
| 3 | F · 3 → 1 | S · 4 → 2 |
| 4 | F · 1 → 0 | S · 2 → 0 |

Po každém měsíci zůstaly záznamy i stav postavy zachovány po obnovení stránky. Po čtvrtém měsíci zmizela nehybnost a šlo pokračovat v čase. V samostatném průchodu byla tatáž lahvička nejdřív uložena (AS 6 → 5) a pak vypita s F (AS 5 → 6). Další splatnost zůstala v původním termínu a účinek při S klesl z AS 6 na 4.

Patch vychází z v94.364 a obsahuje průběžný harmonogram `docs/HMK-plan-a-zaznam-auditu.md`. Ověření proběhlo bez nasazení.
