export const CREATION = [
  ['Folk', 'Původ postavy', 'Urči původ v rámci kampaně. Folk ovlivňuje věkové skupiny, atributy, rodné znalosti a některé dostupné volby.', '20'],
  ['Age', 'Věk', 'Urči věkovou skupinu Young, Mature nebo Old podle původu. Věk ovlivní hody na tělesné atributy i zkušenost při rozdělování DP.', '21'],
  ['Sunsign', 'Znamení', 'Stanov datum narození a znamení, případně druhé znamení na rozhraní. Tato volba ovlivňuje DP pro skupiny dovedností a pozdější Fate Rolls.', '22'],
  ['Sunsign Traits', 'Povahové rysy', 'Vyber odpovídající rysy a promítni je do představ o chování postavy při hře.', '23'],
  ['Birthplace', 'Místo narození', 'Urči oblast, společnost a kulturní prostředí. Z oblasti vychází místní jazyk a možnosti víry či rodného pantheonu.', '24–25'],
  ['Parent Social Class', 'Společenská vrstva rodiny', 'Vyber či vyhodnoť vrstvu podle typu společnosti. Podle ní se omezí nabídka rodinných povolání.', '26–32'],
  ['Parent Occupation', 'Povolání rodiny', 'Zvol povolání rodiče nebo domácnosti. Přináší dovednosti z dětství a pomáhá určit, v jakém prostředí postava vyrůstala.', '26–33, 42–44'],
  ['Background', 'Prostředí dětství', 'Zohledni povolání a oblast. Prostředí, například městské, venkovské nebo divočina, určuje nabídku dovedností získaných v dětství.', '33'],
  ['Estrangement', 'Vztah k rodině', 'Urči míru odloučení od příbuzných. Výsledek pomáhá vysvětlit, zda se postava může opřít o vazby z dětství.', '34–35'],
  ['Characteristics', 'Atributy a charakteristika', 'Vyhodnoť šest tělesných a šest duševních atributů s úpravami původu a věku. Zapiš vzhled, handedness, morálku a další osobní údaje.', '38–40'],
  ['Occupation', 'Povolání postavy', 'Zvol způsobilé povolání a případnou variantu. Určuje odborné dovednosti a podklady pro počáteční postavení a prostředky.', '41–44'],
  ['Skills', 'Rozvoj dovedností', 'Otevři automatické i vyučené dovednosti, rozděl DP v příslušných etapách a spočítej jejich ML ze Skill Base a Skill Multiple.', '45–50'],
  ['Standing', 'Postavení a majetek', 'Zapiš své postavení, domov a počáteční prostředky podle zvolené životní dráhy. Majetek a hotovost eviduj zvlášť podle pravidel příslušné volby.', '51–52'],
  ['The Mysteries', 'Osud, víra a esoterika', 'Urči počáteční Fate a údaje související s vírou. Specializované esoterické údaje se zapisují podle toho, které předpoklady postava splňuje.', '53–56'],
];

export const DEVELOPMENT = [
  ['Folk Skills', 'Přirozené nebo kulturní předpoklady určené původem.'],
  ['Arcane Talent Skills', 'Jen konkrétní talent doložený v tvorbě.'],
  ['Family Skills', 'Vliv rodinného povolání, s limity pro jednotlivé dovednosti. Rodný jazyk a víra mají vlastní příděly.'],
  ['Background Skills', 'Dovednosti získané prostředím, v němž postava vyrostla.'],
  ['Occupation Skills', 'Vzdělání a praxe z vlastního povolání.'],
  ['Optional Skills', 'Výběr zájmových dovedností v rámci dostupných bodů.'],
  ['Veteran Skills', 'Další zkušenost podle věkové skupiny a příslušných podmínek.'],
  ['Sunsign Skills', 'Body určené znamením pro odpovídající skupiny dovedností.'],
];

export const TEST_TYPES = [
  ['Success Test', 'd100 proti EML', 'Krátká nejistá akce. Vyhodnoť úspěch a případnou kritičnost.'],
  ['Opposed Success Test', 'Každá strana d100 proti svému EML', 'Dvě akce se přímo střetávají. Porovnej stupně výsledku a pravidlo pro remízu.'],
  ['Success Value (SV)', 'Index základního ML + úprava za stupeň d100', 'Vypovídá o kvalitě, výtěžnosti nebo pokroku. Konkrétní činnost může mít vlastní tabulku SV.'],
  ['Secondary Modifier', 'Index doplňující dovednosti nebo atributu', 'Upraví EML hlavního d100 podle pravidla činnosti. Vyžadovaná dovednost musí mít osvojené ML.'],
  ['Secondary Roll (SR)', 'Samostatný d10 proti TN', 'Vedlejší okolnost s vlastním následkem. TN obvykle vychází z Indexu. Pokud dovednost pro SR chybí, daný SR je při potřebě rozhodnout neúspěšný.'],
  ['Test atributu', 'Obvykle d100 proti hodnotě atributu × 5', 'Použij při činnosti, kterou pravidlo opírá přímo o atribut. Za stejných podmínek může být i protihodem.'],
  ['Fate Roll', 'Samostatný d100', 'Zvaž po způsobilém d100. Základ je ML 50 a Secondary Modifier z Aura, dále mohou působit Sunsign skupiny a Fate Attunement.'],
];

export const TRAVEL_STEPS = [
  ['Prostředí', 'Urči roční dobu, klima a denní světlo. Zvol trasu, účastníky a společný časový interval.', '141–142'],
  ['Krajina', 'Zvol krajinu a povrch, cestu či pohyb mimo ni. Urči skupiny, jejich průvodce a jednotlivé způsoby dopravy.', '143'],
  ['Počasí', 'Použij počasí pro danou oblast a den. Při výpočtu zohledni srážky a podmínky, které skutečně zasahují do intervalu.', '144'],
  ['Orienteering', 'Průvodce provede Survival SV. Zohledni znalost kraje, velikost skupiny, noc a případný Drover Test. Rozděl získané hvězdy.', '144–145'],
  ['Pohyb', 'Vezmi sazbu pro krajinu a nejpomalejší způsob dopravy. Vyřeš Progress, Slow a Loaded, potom vzdálenost poměř skutečnou dobou pohybu.', '146'],
  ['Činnosti v divočině', 'Vyhodnoť vybrané Foraging nebo Stalking a případný Tracking. Oddělené stacionární činnosti mají vlastní dobu práce.', '147'],
  ['Nebezpečí', 'Ověř Direction, Survival a Weather Hazard podle podmínek příslušné větve. Navazující test posuzuje konkrétní událost.', '148–149'],
  ['Únava', 'Rozliš pěší účastníky, jezdce, vodiče a cestující. V příslušné větvi uplatni END SR, zatížení, tempo, počasí a odpočinek.', '149, 176'],
  ['Setkání', 'Zohledni prostředí, světlo a ostražitost stran. Podle situace vyhodnoť Surprise a vzdálenost prvního zaznamenání.', '149–150'],
];

export const TRAVEL_MODES = [
  ['Bearing', 'Pomáhá udržet směr v krajině a podmínkách, které orientaci vyžadují.'],
  ['Progress', 'Nejdřív ruší Slow po jednom. Přebytek dovolí hod na zvýšení sazby pohybu.'],
  ['Foraging', 'Každá přidělená hvězda dovolí samostatný d10 na jídlo s vodou nebo na zvolené byliny. Krajina a podmínky určují dostupnost. Při souběžném pohybu se přidá jeden Slow.'],
  ['Stalking', 'Jednou za interval. Pomáhá při nenápadném postupu a otevírá Tracking, současně přidává Slow.'],
  ['Vigilance', 'Jednou za interval. Zvyšuje ostražitost pro posouzení překvapení.'],
  ['Lax, Slow, Loaded a Wearied', 'Lax snižuje ostražitost. Slow půlí sazbu opakovaně. Loaded ji půlí po vyhodnocení Slow. Wearied přináší Slow, když je některý účastník příliš unavený.'],
];

export const TRAVEL_BRANCHES = [
  ['Pěší přesun a doprava', 'Před vyhodnocením přiřaď role, zvíře, výstroj a případný vůz. Pro jízdu se používá Riding, pro nákladní zvířata a spřežení Animalcraft. Drover F nebo CF snižuje Orienteering SV o 1.', '141, 145'],
  ['Odpočinek, spánek a ostraha', 'Pochod a odpočinek vedou vlastní záznamy účasti. Ostraha hodnotí pozorování. Pravidlový odpočinek a spánek snižují weariness podle splněné doby a denního limitu.', '149, 176–177'],
  ['Ztráta směru', 'Lost a Misdirection mají vlastní dopad na orientaci a postup. Vyhodnoť směr a nápravu podle konkrétního výsledku. Započti zdolání terénu po skutečně zvolené trase.', '148'],
  ['Complication a Accident', 'Překážka může způsobit zdržení nebo další test. U nehody eviduj její skutečnou minutu, ztracený pohyb a dotčenou postavu či zvíře. Újmu posuzuj samostatně podle příčiny.', '148'],
  ['Foraging a zásoby', 'Vyber cíl hledání před hodem. Nález převeď na dávky jídla, vody nebo bylin podle výsledku. Potřeby, vykryté zásoby a jejich účinky sleduj za jednotlivé účastníky.', '74, 147, 186'],
  ['Tracking a zakrytí stopy', 'Tracking je SV s místními a časovými úpravami. Při nízkém SV může určitý výsledek dovolit Awareness. Získané hvězdy lze použít k následování stopy nebo ke ztížení vlastní stopy.', '87, 147'],
  ['Fishing a Trapping', 'Jde o samostatnou práci na vhodném místě. Fishing používá vlastní rybářský postup, Trapping zpravidla Survival s vybavením pro pasti.', '70–71, 85, 147'],
  ['Chlad, horko a ponoření', 'Po povětrnostním hazardu rozliš prostou únavu, Cold či Heat Exposure a případné Shock nebo poškození jednotlivých lokací. Ponoření do vody má zvláštní postup.', '149, 185–186'],
  ['Převoz zraněného', 'Rozliš člověka schopného chůze, cestujícího a nepohyblivého pacienta. Pro převoz dolož výstroj, nosnost a dopravní roli. Při dalším intervalu znovu posuď pohyblivost podle stavu.', '141, 145–146, 170'],
  ['Setkání a Surprise', 'Porovnej ostražitost obou stran. Podle rozdílu může překvapení nastat automaticky, stačí jeden test, nebo se porovnají oba průvodci. Stalking používá Stealth, běžná pozornost a Vigilance Awareness.', '149–150'],
];

export const HEALTH = [
  ['Záznam rány', 'Uveď postiženého, lokaci, stranu, typ poranění, Injury Level a skutečný okamžik. M1 je Minor, S2–S3 Serious a G4–G5 Grievous.', '168–170, 177–182'],
  ['Shock a Injury Morale', 'Shock určuje bezprostřední akceschopnost. Další Shock Reroll má vlastní okamžik podle stavu a příčiny. Injury Morale a Mishap vyhodnoť, pokud je vyžaduje konkrétní rána.', '162, 169–170'],
  ['Krvácení', 'Bleeder a jeho kontrolu sleduj po pětiminutových úsecích. Blood Stoppage používá Physician. Podle výsledku může pacient ještě čelit Blood Loss Advance. Ztracená krev má vlastní účinek a následné hojení.', '177–178, 181'],
  ['Extended Shock', 'Vyhodnocuje se samostatně v pravidlových termínech. Běžný Course je po 4 hodinách proti HB × HR s příslušnými modifikátory. U tohoto postupu může pomoci doložený Physician SV.', '179'],
  ['Coma', 'Kóma má vlastní příčinu, HR a Course každých d10 dní. Záleží na prostředí. U klasické rány lze vyjít z lokace a Injury Level, jiné příčiny mají vlastní podmínky.', '169, 179'],
  ['Treatment', 'Po zvládnutí krvácení a Extended Shock zvol léčitele a metodu podle typu a závažnosti rány. Výsledek stanoví HR či jiný následek. Stejný léčitel má pro konkrétní ránu jediný pokus. Další potřebuje vyšší Physician Index než všichni předchozí.', '178–180'],
  ['Hojení a infekce', 'Samostatný Healing Roll pro každou ránu se běžně vyhodnocuje každých 5 dní proti HB × HR. S ubere 1 IL, CS ubere 2 IL, F ránu nezlepší a CF může při náchylnosti spustit infekci. Infection Course je denní.', '181'],
  ['Blood Loss Healing', 'Anémie z Blood Loss Points vytváří weakness. Příslušný test Endurance pro obnovu krevních bodů se vyhodnocuje v desetidenním rytmu podle původu ztráty.', '181'],
  ['Impairment a Grim Wound', 'Postih vychází z lokace, závažnosti a fáze hojení. Trvalý následek zkontroluj podle výsledku léčby a tabulky. Grim Wound může vyvolat nové pravidelné hody na Shock.', '179–182'],
  ['Expozice a jiné příčiny', 'Horko, chlad, omrzliny, spálení, dušení, nedostatek zásob, nemoc a otrava mají samostatné termíny a postupy. Stejná postava může mít více zdravotních povinností z různých zdrojů.', '182–189'],
];

export const PROJECTS = [
  ['Agriculture', 'Péče o plodiny a získávání úrody', 'Prostředí, sezóna a vhodné náčiní.', '64'],
  ['Alchemy', 'Příprava a použití elixíru, Decay', 'Alchemy, povinné Herblore a Mineralogy, Mathematics SR, dílna a podle výstupu nádoba.', '265–274'],
  ['Animalcraft', 'Výcvik zvířat', 'Urči zvíře, zázemí a dobu výcviku. Sleduj vznik skutečné schopnosti zvířete.', '65'],
  ['Brewing', 'Vaření a kvašení nápojů', 'Suroviny, vhodné nádoby a čas podle konkrétního produktu.', '66'],
  ['Ceramics', 'Keramické nádoby a jiné výrobky', 'Hlína, formování a výpal podle druhu výrobku.', '66–67'],
  ['Cookery', 'Příprava jídla, pečení chleba', 'Potraviny, odpovídající vybavení a rozsah práce. Pečení je přístupné také v přehledu Milling.', '68, 80'],
  ['Drawing', 'Kresba a návrhy, obrazový opis', 'Podklad, kreslířské vybavení a rozsah. Běžná kresba vychází ze 4 hodin práce na 1 ft².', '69, 83'],
  ['Embalming', 'Balzamování a zkoumání těla', 'Podklady a vybavení podle zvoleného postupu. Bylinné prostředky mohou doplnit Herblore.', '70'],
  ['Engineering', 'Technický návrh', 'Zaznamenej co se navrhuje a jaké pomocné znalosti či podklady jsou potřeba.', '70'],
  ['Faeriecraft', 'Výroba faerského díla', 'Faeriecraft vyžaduje Ælrhin a podmínky konkrétního díla. Při výrobě se uplatní příslušné řemeslo.', '93, 308'],
  ['Fishing', 'Lov ryb v časovaném úseku', 'Příhodný revír, technika a vybavení. Běžný postup vyhodnocuje čtyři hodiny.', '70–71'],
  ['Fletching', 'Šípy, střely a luky', 'Doplňkové obory se řídí výrobkem. Například u šípů je důležitá práce se dřevem a kovové hroty.', '71–72'],
  ['Glassworking', 'Sklo a skleněné výrobky', 'Dílna, suroviny a pomůcky podle konkrétního výrobku.', '73'],
  ['Herblore', 'Nález, posouzení, uchování a zpracování bylin', 'Sleduj dávky, jejich potenci, termín ztráty účinnosti a prostředky pro vybraný recept.', '74–75'],
  ['Hideworking', 'Kůže, kožená výstroj, praky a vybrané zbroje', 'Dolož kůži a postup. U některých výrobků se přidá Woodworking nebo jiná dovednost.', '72, 76, 91–92'],
  ['Jewelcraft', 'Šperky a zdobené výrobky', 'Kov či kámen, nástroje, složitost, čas práce a případný doplňkový výrobní krok.', '76'],
  ['Lockcraft', 'Zámky a příslušenství', 'Náročnost a cena vycházejí z vybraného zámku.', '78'],
  ['Mercantilism', 'Obchod, odhady a rozvoj odborností', 'Důležité jsou trh, komodita a znalost příslušné odbornosti. Rozvoj ML se řídí pravidly kampaně.', '80, 413'],
  ['Metalcraft', 'Zpracování kovů, kovová výstroj, střely a napínáky', 'Surovina, dílna a přesný plán výrobku. Kovový díl může být vstupem práce jiného řemesla.', '72, 80, 91–92'],
  ['Milling', 'Provoz mlýna a roční výsledek mletí', 'Rozsah zákazníků nebo dodávek, chod mlýna a jeho výtěžnost. Pečení má vlastní postup.', '80'],
  ['Mineralogy', 'Určování a příprava minerálních surovin', 'Zvol práci podle materiálu. Dovednost může také upravovat přípravu elixíru.', '81, 268'],
  ['Perfumery', 'Vůně a vonné směsi', 'Dolož základ směsi, suroviny a použití. Podle receptu se přidá Herblore.', '82'],
  ['Shipwright', 'Stavba plavidel', 'Urči typ plavidla, materiál, odpovídající dílnu a dobu stavby.', '84'],
  ['Construction', 'Dřevěné a zděné stavby', 'Rozliš Engineering Design a samotné provedení přes Woodworking či Masonry.', '70, 78, 91'],
  ['Survival', 'Trapping', 'Oka či pasti, vhodné území a osm hodin práce. Woodworking nebo Metalcraft mohou doplnit postup, když odpovídají výbavě.', '85'],
  ['Textilecraft', 'Tkaniny, oděvy a textilní výstroj', 'Vlákna či látka, správné nástroje a rozsah výrobku.', '86–87, 91–92'],
  ['Timbercraft', 'Práce se stromy, těžba a příprava dřeva', 'Druh dřeva, náčiní a pracovní podmínky. Proces může dodat surovinu pro Woodworking.', '87, 91'],
  ['Weaponcraft', 'Dílenská výroba a opravy zbraní', 'Model, materiál, dílna a příslušné řemeslné předpoklady.', '88–90'],
  ['Weather Lore', 'Předpověď a popis povětrnostních podmínek', 'Pro předpověď zvaž dovednost odpovídající metodě. Skutečné podmínky větru určuje GM.', '63, 144'],
  ['Woodworking', 'Dřevěné předměty, konstrukce a štíty', 'Opracovaný materiál, nářadí a čas podle výrobku. Další řemeslo může dodat dílčí materiál.', '91–92'],
  ['Writing, Scribing a Reading', 'Psaní, opis, čtení a práce s pramenem', 'U textu rozliš jazyk, písmo a původní dokument. Vizuální opis může používat Drawing.', '83, 132'],
];
