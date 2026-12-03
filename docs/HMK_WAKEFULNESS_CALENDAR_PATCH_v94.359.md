# HMK Keeper’s Ledger · Wakefulness v Kalendáři · v94.359

Rozdílový patch na v94.358. Pravidlová reference je HMK 1.2 str. 176, 186, 273–274. Navazuje na již opravený ruční zápis spánkové deprivace.

Ve v94.358 po vypití Wakefulness zůstal v otevřené epizodě splatný původní Endurance SR. Kalendář a původní formulář teď sdílejí výpočet nejbližšího úplného 24hodinového období bez ochrany. Při zkrácení účinku se bere v úvahu skutečná minuta vypití Physic. Další termín navazuje na minutu posledního potvrzeného hodu v téže kampani a epizodě. U staršího záznamu bez doložené minuty se zachovává odvození z původní kotvy.

Čtyřhodinový odpočinek za účinku dál odečítá nejvýše 5 Weariness, jednou za herní den. Jeho skutečný čas se dokládá tlačítkem zápisu. U Endurance SR v deníku zůstává skutečná hodnota a rozlišení softwarového a ručního hodu.

V izolovaném Chromium z rozbaleného patche prošly přirozený konec Wakefulness i ukončení přes Physic. Po 24 hodinách bez ochrany Kalendář otevřel d10 u správné postavy. Po hodu uložil jediný další záznam a termín +24 hodin. Předčasné opakování zápisu bylo odmítnuto. Při čtyřhodinovém odpočinku klesla únava z 10 na 5 a druhý zápis ve stejný den byl blokován. Devět výpočtových příkladů ověřilo hranice účinku, překrývající se dávky a oddělení postav a kampaní.

Přehled nyní označuje počet vyhodnocených 24hodinových období. Délka ochrany se do něj nezapočítává jako další hod. Živé průchody proběhly přes Kalendář a Zdraví a Expozici. Časovaný hod uprostřed cestovního intervalu nebyl v tomto kroku znovu živě testován. Patch nebyl nasazen.
