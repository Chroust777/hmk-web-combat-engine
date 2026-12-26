# HMK Keeper’s Ledger · audit volných popisů NPC v94.430

Výchozí FULL v94.429 má SHA‑256 `20c75135e6145868a23906135a53ee6f382126799452b6ee0243c0923b91727c`. Použitý soubor `Azadmere_NPC_karty.pdf` má SHA‑256 `29c875e8f2893f1156063f6d95034802e38f9af32b4a7dcb51b8e4654118aaaa`. Zpracována byla vyhrazená pole **Volný popis postavy pro generátor dle rysů [G]** na fyzických stranách PDF 4–345. Čísla stránek dole odpovídají pořadí v souboru.

## Rozbor a jeho hranice

Porovnány byly výstupy původního rozboru a nové verze na 342 kartách. Na každé kartě vznikl alespoň jeden životopisný nebo pravidlový podklad, případně upozornění na zvláštní postup. V souboru `corpus.jsonl` je záznam každé strany a souhrn. Počty výskytů měří pokrytí rozboru a upozorňují na změny, samy o sobě neověřují význam každé věty. Výslovné případy níže mají test očekávaného významu a vybrané případy celý průchod prohlížečem.

- Strojový test přímo ověřuje kanonické názvy a české popisy zaměstnání, věkový údaj i dobu od události, minulou profesi, vztah k cizímu subjektu, farní a úřední role, vztah k organizaci, známé a nedoložené jazyky, vzhled i výjimky pro dětské, historické a situační karty.
- Místa z popisu zůstávají rozlišená podle úlohy. Pouze výslovný původ s odpovídající položkou Appendix I může vstoupit do kroku Realm. Například Human s textem o narození v Azadmere dostane zachovanou životopisnou zmínku. Průvodce respektuje dostupný katalog Realm pro Human a nepoužije k tomu tabulku Kúzhai.
- Původ slučitelný s povoláním je dosvědčen existující tabulkou Realm a platnými d20 třídami. Pokud kombinace neprojde pravidly, uživatel potvrdí náhradní postup. Původní znění, rozpory a nejistoty zůstanou dostupné v deníku.
- Textový rok narození se drží vedle věku a připravené věkové skupiny. Propagace roku bez přesného dne by měnila význam podkladů. Věk a původ respektují HMK 1.2 str. 21 a Appendix I. Přidělování DP jde existující cestou podle § tvorby postavy a katalogových profesí.
- Jasný odstín očí, vlasů, pleti nebo dominantní ruka vstoupí do volby pouze v přípustném sloupci Appendix III, str. 427–428. Vysoká či nízká postava může zvolit krajní hodnotu dostupnou již doloženému Folk a STR. Životopisné zdraví, majetek, rodinné vztahy a scénické podmínky se ukládají jako podklady. Tvorba eviduje pravidlové výpočty standardním způsobem.

## Příklady ověření

| Strana PDF | Ověřené rozlišení |
| --- | --- |
| 52 Koru | Kaštanové vlasy, částečně šedivějící. Hârnic je rozpoznán i z věty o dobré hârnské řeči s přízvukem. Uložený jazyk ověřen proti volbě DP. |
| 71 Tanye | Járin jako kulturní původ, správce jako současná funkce a pastevec jako dřívější povolání. |
| 95, 144, 151, 164, 166 | Ostler, Timberwright, Hideworker, Tentmaker a Lexigrapher z různých způsobů zápisu. Každá ověřená profese vstoupila do skutečného průvodce. |
| 130 a 212 | Larániho Serolan má dostupný profil Priest (Laráni). Práce Jamyse v kapli zůstává samostatnou informací bez nedoloženého kněžství. |
| 175 Aras | Výslovný Taeldan zůstává uloženým jazykovým údajem. Tvorba nepřiděluje nedostupná jazyková DP. |
| 197 Dregald | Věk 45 let a 19 let hraběcí služby se navzájem nezamění. |
| 260 Largo | Reeve a Tenant Officer (Reeve) jsou doloženy současně. |
| 235, 308, 326, 345 | Historický případ, dětská karta, duch a závislost na konkrétní scéně. V těchto případech průvodce vysvětlí vhodný postup před uložením. |
| Samostatný vstup | Human Apothecary narozená v Kaldoru. Zkouška současně ověřila volby pleti, vlasů, očí a levé ruky v povolených sloupcích a návrat do deníku po obnovení. |

Živá regrese používala lokální produkční sestavení a izolované prohlížeče Chromium. Hody zůstaly skutečnými softwarovými hody. Po úspěchu se ověřovalo všech 14 potvrzených kroků, uložení a načtení. Dříve doložené cesty podle karet, ruční tvorba ve dvou dotčených krocích, samotné rysy, čistě náhodná tvorba a zrušení mají samostatné záznamy. Všechny výsledky jsou v `tools/audit-generator-94430/evidence`.

Tato verze rozšiřuje rozpoznávání formulací obsažených v dodaných kartách. Katalog, jednoznačnost zdroje a pravidla tvorby dál omezují, co lze převzít jako herní údaj. Při čtení neurčitého textu zůstává dostupný původní popis. Nasazený web a vzdálené údaje nebyly při auditu použity.

## Vydání

PATCH je určen pro v94.429. Porovnání archivů ověřuje shodný souborový strom a SHA‑256 každé položky po překrytí patche na původním FULL.
