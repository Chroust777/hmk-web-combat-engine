# Odstranění starého bojového rozhraní · v94.382

Základ je v94.381. Po rozbalení ZIPu přepište stejnojmenné soubory včetně jejich podsložek.

| Místo | Výsledek |
| --- | --- |
| Deník postavy | Kapitola Combat & Conditions a její obsah byly odstraněny. |
| Hlavní menu | Tlačítko Combat otevře kapitolu obsahující jen nadpis. |
| Kalendář | Nové plány používají Zdraví & Expozici. U starých bojových postupů se zobrazí informace o dočasné nedostupnosti. |
| Alchymie | Přehled magických zdrojů zůstává dostupný ve Dovednostech a projektech. |

Uložené postavy, rány, doklady, historie a kontrolní body boje se nadále načítají ze stejného formátu. Rozpracovanou Initiative tento patch neukončuje. Její dosavadní omezení pro účastníky a posun času dál platí.

V Chromium při šířce 1500 i 430 px ověřeno otevření Combat a historie navigace, odstranění kapitoly postavy, dostupnost zdravotní kapitoly a nastavení plánů, zachování kontrolního bodu ukončeného boje po obnově i zdravotní a dovednostní regrese popsané v průběžném auditu.
