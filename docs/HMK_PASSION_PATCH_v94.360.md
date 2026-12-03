# HMK Keeper’s Ledger · Passion v Chronicle Spread · v94.360

Rozdílový patch na v94.359. Pravidlová reference je HMK 1.2 str. 188, 269–270 a 273.

Při vypití Passion se doložený trait z přípravy propíše do přehledu aktivních účinků jako Disorder. Chronicle Spread dříve zobrazoval jen AS. Nyní uvádí také název traitu a případný samostatně doložený Impulse, jeho trait a PSY. Oba se zobrazují po dobu účinku příslušné dávky.

Při účinném CF nebo souběhu, který spouští vedlejší účinek aktivního Passion, vyžádá původní formulář d10 pro Impulse a zaměří jeho pole. Lze použít generátor nebo ručně zadat skutečný hod. Opakované potvrzení zapíše hod, jeho původ, trait a PSY společně se spotřebou dávky, která výsledek vyvolala. Starší doklad bez uvedeného původu d10 zůstává platný.

V izolovaném Chromium byly Passion, Aqua a Physic připraveny a naplněny přes běžné formuláře. Živě ověřeny byly zobrazení Disorder, vypití a vyprázdnění lahvičky, odstranění aktivního zobrazení po snížení AS 10 → 0 pomocí Physic, přímý CF Passion s generovaným d10 a Aqua CF při aktivním Passion s ručním d10. Větve CF čekaly na d10 bez zápisu a dokončené záznamy přežily obnovu stránky.

Při ověření kompatibility byla ve v94.359 vypita původní dávka s CF a uložen samostatný Impulse. Týž uložený případ přešel do v94.360 se shodnými daty a zobrazil správný Impulse. Patch nebyl nasazen.
