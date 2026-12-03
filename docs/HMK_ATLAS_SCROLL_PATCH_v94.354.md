# Atlas · stabilita detailů při posouvání · v94.354

Rozdílový patch na v94.353. Zdrojové PDF, legendy, kalibrace a uložená data kampaní používají dosavadní formát. Patch nebyl nasazen.

Všech deset detailů už používalo tentýž vykreslovač. K5 je otočené vektorové PDF bez vložených rastrových obrázků. Například K6 má kromě vektorové kresby také vložené obrázky a průhledné masky a PDF vykazuje výrazně víc písem. Při delším tahu původní vykreslovač dočasně odkryl okraj za posledním výřezem. V mobilním Chromium zůstal okraj u K6 a I6 při kontrolním snímku viditelný, zatímco u K5 a J6 byl už nový výřez hotový.

Vykreslovač nyní podrží ostrý výřez s větší rezervou. Dokud pokrývá aktuální pohled v potřebném rozlišení, posun ho znovu nevykresluje. Pod výřezem je podklad celé mapy vytvořený ze stejného PDF, který zakryje i vzdálenější část mapy při dlouhém tahu. Nový ostrý výřez se zobrazí po dokončení, pokud odpovídá aktuálnímu měřítku a poloze. Souřadnice výřezů používají společnou pixelovou mřížku. PDF se načítá na vyžádání, při odchodu ze sektoru se práce ukončí a prohlížeč dostane pokyn uvolnit paměť obou pláten.

Desktopový Chromium a mobilní profil Chromium s dotykem prověřily v izolovaných relacích K5 i všech devět dalších detailů. Průchod zahrnoval posun stránky a legendy, malé tahy bez výměny plátna, opakované dlouhé tahy, kontrolu krytí aktuálního pohledu, shodu pixelů v překryvu sousedních snímků, návrat na hlavní mapu a v mobilním profilu také přiblížení dvěma prsty a změnu výšky okna. Mobilní ověření proběhlo v emulaci Chromium.

Z rozbaleného ZIPu prošlo také 400% přiblížení v desktopovém profilu s DPR 2, zobrazení původních legend a měření ve všech deseti sektorech. Rychlé opuštění načítaného sektoru, znovuotevření mapy a uložení poznámky ke značce prošly samostatnou regresí.
