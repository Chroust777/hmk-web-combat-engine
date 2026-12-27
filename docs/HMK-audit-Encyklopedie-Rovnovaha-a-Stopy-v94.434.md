# Encyklopedie · Balance, Gymnastics, Jumping a Tracking · v94.434

Výchozí FULL v94.433 má SHA-256 `fd26da2e157ffd665a11c2ed59d0282d135678c380093a0cde0f470c1475cd53`. Ověřen jeho manifest a rozbaleno 2 294 souborů. Zdroj pravidel je projektové PDF HMK 1.2 se SHA-256 `598c8eeb76251abc9707c81f82b490a7ce7950b630e24dd4156378969f8a99ca`. Tabulka Balance a Gymnastics byla ověřena přímo v obrazu str. 64.

## Pravidla a funkce

| Oblast | HMK | Zdroj v aplikaci | Výsledek auditu |
| --- | --- | --- | --- |
| Balance a Gymnastics | 64, 68 | `skillAcrobaticsContext` a `balanceMovementSource` v `app.js`, `hmk-skill-workbench-ui.js`, `hmk-skill-critical-activities.js` | V původní verzi mohl Acrobatics SV za několikaminutovou činnost uložit Difficult Movement z krátkého manévru. Test SV nabízí samostatnou volbu Balance. Běžný Acrobatics SV vyhodnotí hvězdy a pětisekundový manévr se vybírá v obyčejném Acrobatics Testu. Zvolený Balance má vlastní následky po F a CF. Starší doklady zachovávají cestu potvrzení, kterou měly při vzniku. |
| Šířka, vůle a dostupný pohyb | 64, 160 | `balanceWidthOutcome` v `hmk-skill-balance-547.js`, `projectChronicleMovement` v `hmk-chronicle-movement-556.js` | Prověřeny celé šířky 1–3 palce pro Acrobatics, 4–6 pro Agility, postih pod 4 palce, nula pohybu při upraveném SV ≤2, Will při SV 3–4 a 5 ft za hvězdu do Half Move. Half Move se zaokrouhluje dolů na násobek 5 ft. |
| Stumble po Jumping CF | 67, 77, 161 | `hmk-skill-critical-activities.js`, `hmk-jumping-distance.js`, `jumpingDistanceSource` a zápis Prone v `app.js` | Doplněna čitelná návaznost v Encyklopedii. Úspěšný Stumble ponechá původní SV a dovolí skok, neúspěšný vyvolá Prone a bez dalšího skoku. |
| Tracking CF a Bearing | 145–148 | `pendingTrackingCFBearing`, `calculateTimeEpisode` a `computeEpisodeOrientation` v `hmk-time-episodes.js` | Opraven popis. Družina získává jeden Bearing zdarma pro následující skutečný pochod. Výpočet už byl správný. Kontrola ověřila, že tento Bearing se nepřičítá jako navigační deficit a při pokrytí povinného Bearing nevzniká dodatečný Direction Hazard. |

## Ověření

- [Reprodukce v94.433](../tools/audit-ency-94434/evidence/baseline.jsonl) provedla běžný Acrobatics SV d100 (41) v otevřené volbě krátkého manévru a uložila Difficult Movement.
- [Chromium · Skill Checky](../tools/audit-ency-94434/evidence/skills.jsonl) potvrdilo správné rozdělení Acrobatics SV a manévru. Při S měl manévr Difficult Movement, při CS běžný pohyb. Při Balance na třípalcové cestě vznikl ze SV 5 upravený SV 4 a po úspěšném Will pohyb 5 ft. Agility SV 6 na čtyřpalcové cestě dalo 10 ft. Balance CF → Agility S uložilo příští tah bez pohybu. Po Jumping CF byl se Stumble S uložen skok ze stejného SV, při Stumble F vznikl Prone bez skoku. Opětovné načtení ponechalo všechny doklady.
- [Chromium · cestování](../tools/audit-ency-94434/evidence/tracking.jsonl) uložilo samostatný interval Tracking CF, po něm dva pochody po 30 minutách. První pochod lesnatým terénem použil jeden bezplatný Bearing a nevytvořil Direction Hazard. Druhý na zpevněné cestě neměl přenesený Bearing. Každý interval posunul čas právě jednou a záznamy zůstaly po reloadu.
- [Chromium · Encyklopedie](../tools/audit-ency-94434/evidence/encyclopedia.jsonl) ověřilo 67 odkazů, kontrast, fokus a mobilní obsah při šířkách 1510, 390 a 320 px.
- [Strojové kontroly](../tools/audit-ency-94434/evidence/check.jsonl) zahrnují 220 kontrol aktuální etapy, 29 regresních skupin k Bearing a 2 052 porovnání z v94.431. Upravené JS, HTML se zobrazenou verzí a produkční bundle prošly syntaktickou nebo spouštěcí kontrolou.

Pro zopakování použij `node tools/audit-ency-94434/check.mjs`, `skills-browser.py` a `tracking-browser.py` s cestou na rozbalenou aplikaci a proměnnou `CHROMIUM` nastavenou na lokální binárku. Oba prohlížečové testy používají izolovanou místní kampaň.

## Otevřené kontroly a předání

Živý průchod pokrývá samostatné Tracking CF u jedné postavy. Dosud zbývá průchod ze Stalking během pochodu s výměnou stopaře ve vícečlenné družině. Zůstává otevřený Fishing CF a svislý skok při záporném SV. Pád z výšky po Stumble F nebyl v této etapě přehrán až po zranění.

PATCH je pro výchozí FULL v94.433. `HMK-Encyklopedie-Rovnovaha-a-Stopy-v94.434.sha256` uvádí SHA-256 změněných a přidaných souborů. Aplikace patche na výchozí FULL vytvořila stejný seznam souborů a jejich SHA-256 jako nový FULL.
