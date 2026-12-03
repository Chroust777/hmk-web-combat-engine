# Kalendář · čekající zdravotní termíny · v94.380

Patch na v94.379.

- Odkaz na Thirst nebo Starvation vede na konkrétní zdravotní kartu zvolené postavy ve Zásobách a výživě. Před splatností pouze ukazuje stav a datum. Splatná kontrola otevře a zaměří d100. Oba vstupy využívají dosavadní zdravotní formulář.
- Obecný odkaz na budoucí událost ponechá oznámení v Kalendáři, pokud nemá určenou zdravotní nebo inventářovou kapitolu. Výchozí větev pro čekající události již nepoužívá Combat & Conditions. Starší cíl `status` je směrován na Zdraví & Expozici.
- Oba texty u omráčení z podvýživy ukazují na Zdraví & Expozici. Zdravotní kontrola hladu a žízně se dál provádí v Zásobách a výživě.

V izolované kopii byl zopakován původní chybný odkaz na v94.379. V opraveném sestavení se pro obě nesplatné kontroly otevřela správná karta s neaktivním hodem, bez změny uložených dat. Při splatné žízni se zaměřil d100 a hod 99 zapsal HR4 → HR3 v původní minutě. Nápověda u HR3 uváděla Zdraví & Expozici. Po načtení prošel druhý Coma Course, který ukončil Coma a zachoval STN z žízně.
