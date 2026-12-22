// Reference figures transcribed from HMK 1.2. The encyclopedia has no wizard or campaign dependency.
export const CREATION_ANCHORS = [
  'puvod','vek','znameni','rysy','narozeni','trida','rodina','prostredi',
  'vztah','atributy','povolani','rozvoj','majetek','mysteries',
];

const chart = (caption, columns, rows) => ({caption, columns, rows});

export const CREATION_REFERENCE = {
  puvod: {
    text: [
      'V základním postupu hráč může rovnou zvolit Human, nebo hodit d100. GM může pro svou kampaň schválit jiný původ či vlastní tabulku. Keeper’s Ledger umožňuje přímý výběr všech sedmi uvedených původů.',
      'Ænarin přebírají lidská pravidla a Sidhé pravidla Sinái všude, kde příručka uvádí společný postup bez vlastní výjimky. Původ zapiš před věkem a narozením, protože určuje přípustné věkové skupiny i některé rodové bonusy.',
    ],
    tables: [chart('Původ a základní d100 · HMK 20, 423', ['Původ','d100','Co ovlivňuje v dalších krocích'], [
      ['Human','01–90','Volba věku nebo d100. Rodný jazyk a Ritual závisejí na prostředí.'],
      ['Kúzhai','91–95','Mature. Vlastní tabulka domovin. Rodové d10, dvě kola Veteran a Ritual Seréniel.'],
      ['Ænarin','96','Lidské věkové skupiny s delším Old. Vlastní úpravy atributů.'],
      ['Sinái','97–99','Young, tabulka Ælrhin, zvláštní Voice a rodové d10.'],
      ['Sidhé','00 (100)','Young. Společný postup Sinái s odlišnými úpravami atributů.'],
      ['Malákta','Volba se souhlasem GM','Obvykle Young, domovina Malákrhyn. Rodný Ritual nemá příděl.'],
      ['Nâdi','Volba se souhlasem GM','Věk se určuje jako u Human, domovina Mizúna. Rodný Ritual nemá příděl.'],
    ])],
  },
  vek: {
    text: ['Human, Ænarin a Nâdi volí věkovou skupinu nebo házejí d100. Přesný věk je součástí osobního příběhu. Skupina mění hody na tělesné atributy, Veteran DP a počet kostek vlastního Wealth. Zvláštní příděly podle původu mají přednost v příslušném kroku.'],
  },
  znameni: {
    text: [
      'Hoď d12 pro měsíc a d30 pro den. První a poslední dva dny každého znamení patří na rozhraní (cusp). Z obou znamení při rozhraní vyber výhodnější modifikátor a vyšší počet DP vždy pro každou skupinu samostatně.',
      'Modifikátor znamení se u běžné dovednosti nepřičítá přímo k jejímu ML. Později se využívá například při Fate. DP se přidělují až v osmém stadiu Skills.',
    ],
    example: '6. Ágrazhâr náleží Angberéliu a leží v jeho posledních dvou dnech. Na rozhraní s Nadái vyjdou Combat 3 DP, Physical 2 DP a Craft 1 DP. DP z obou znamení se v téže skupině nesčítají.',
    tables: [chart('Měsíce pro hod d12 · HMK 22', ['d12','Měsíc','d12','Měsíc'], [
      [1,'Núzyæl',7,'Azúra'],[2,'Peónu',8,'Halánè'],[3,'Kelén',9,'Savôr'],
      [4,'Nólus',10,'Ilvín'],[5,'Laránè',11,'Návek'],[6,'Ágrazhâr',12,'Morgát'],
    ]),chart('Modifikátory znamení · HMK 22', ['Znamení','Nature','Craft','Combat','Physical','Lore','Social'], [
      ['Ùlándus','+15','+5','−5','−15','−5','+5'],['Arálius','+10','+10',0,'−10','−10',0],
      ['Fenéri','+5','+15','+5','−5','−15','−5'],['Áhnù',0,'+10','+10',0,'−10','−10'],
      ['Angberélius','−5','+5','+15','+5','−5','−15'],['Nadái','−10',0,'+10','+10',0,'−10'],
      ['Hîrin','−15','−5','+5','+15','+5','−5'],['Táræl','−10','−10',0,'+10','+10',0],
      ['Tai','−5','−15','−5','+5','+15','+5'],['Skôrus',0,'−10','−10',0,'+10','+10'],
      ['Masâra','+5','−5','−15','−5','+5','+15'],['Ládo','+10',0,'−10','−10',0,'+10'],
    ])],
  },
  rysy: {
    text: ['Zvol jeden rys z řádku svého znamení, nebo použij d6. Na rozhraní zvol či vylosuj po jednom rysu z každého znamení. Dva rysy popisují povahu postavy a jejich pořadí vychází z primárního a sousedního znamení.'],
    tables: [chart('Povahové rysy podle d6 · HMK 23', ['Znamení','1','2','3','4','5','6'], [
      ['Ùlándus','trpělivý','sebevědomý','klidný','odměřený','neústupný','tvrdohlavý'],
      ['Arálius','energický','optimistický','nadšený','impulzivní','náročný','nestálý'],
      ['Fenéri','pracovitý','produktivní','neklidný','netrpělivý','svárlivý','posedlý'],
      ['Áhnù','ctižádostivý','experimentující','idealistický','perfekcionistický','kritický','prchlivý'],
      ['Angberélius','živý','vášnivý','vytrvalý','přímočarý','agresivní','ničivý'],
      ['Nadái','bujarý','nápaditý','spontánní','nesoustředěný','vyhýbavý','marnotratný'],
      ['Hîrin','svobodomyslný','instinktivní','oportunistický','vzpurný','nečitelný','nemilosrdný'],
      ['Táræl','oddaný','hloubavý','nepřímý','záhadný','nerozhodný','poslušný'],
      ['Tai','filozofický','pravdomluvný','zdrženlivý','necitový','bezohledný','naivní'],
      ['Skôrus','sympatický','zvídavý','inspirativní','horlivý','vtíravý','diktátorský'],
      ['Masâra','láskyplný','houževnatý','citový','náladový','záštiplný','panovačný'],
      ['Ládo','vyrovnaný','tolerantní','přizpůsobivý','ústupný','požitkářský','bezstarostný'],
    ])],
  },
  narozeni: {
    text: [
      'S GM urči region a území (Realm) přímo. Pro náhodný výběr obecného regionu slouží d1000 z Appendix I a d100 z příslušné tabulky regionu. Kúzhai, Ælrhin, Malákta a Nâdi mají vlastní tabulky domovin na str. 423.',
      'Výsledek určuje Society pro krok 6, místní panteon a obvykle jeden rodný a další regionální jazyky. U podtabulek, například druhého d10 pro některé výsledky v Ivínia, nebo volby rodné řeči v Huriséa, se řiď poznámkou příslušného regionu.',
    ],
    tables: [chart('Domoviny Elder Folk · HMK 423', ['Původ','d100','Území','Society','Rodný jazyk'], [
      ['Kúzhai','01–30','Ázadmêre Kingdom','Kúzhan','Kúzhan'],
      ['Kúzhai','31–80','Êrdar Kingdom','Kúzhan','Kúzhan'],
      ['Kúzhai','81–87','Hârhakeim city','Kúzhan','Kúzhan'],
      ['Kúzhai','88–00','Kóndasgel city','Kúzhan','Kúzhan'],
      ['Sinái / Sidhé','01–45','Eváel Kingdom','Sináin','Sináin'],
      ['Sinái / Sidhé','46–00','Hwæthârwyn lands','Sináin','Sináin'],
      ['Malákta','01–00','Malákrhyn fort','Malák','Malánuk'],
      ['Nâdi','01–00','Mizúna site','Mizúni','Mizúni'],
    ]),chart('Kdy přidat další volbu nebo hod · HMK 416–422', ['Region','Doplňující krok'], [
      ['Áltôr','West/East Álti lands používají další d100 na skupinu a její způsob obživy. V Amláchtu a Lýbathu může rodný jazyk zvolit GM.'],
      ['Ázeryàn','Výsledky 98–00 mají územní d10. Některé řádky nabízejí volbu dialektu Nâsik Azéri.'],
      ['Dalkésh','Tam, kde tabulka uvádí dvě rodné řeči se stejnou pravděpodobností, použij d2. Druhá řeč je regionální.'],
      ['Hârn','Tribal lands mají d100 na kmen. Lidský výsledek Elder Realms patří místním Járin.'],
      ['Hèpekéria / Huriséa','Podle konkrétního řádku vyber rodinnou komunitu nebo rodný jazyk.'],
      ['Ivínia / Tríerzòn','Ivínia má d10 při d100 80 nebo 97, Tríerzòn při d100 00.'],
      ['Palíthanè','Podle území může být pálithanská či tríerzská řeč určena hodem nebo volbou při přímém výběru území.'],
    ])],
  },
  trida: {
    text: ['Použij tabulku Society z kroku 5. Základní d100 odráží četnost tříd, alternativní d20 dává příznivější rozdělení. Keeper’s Ledger dovoluje také přímý výběr přípustné třídy. Výsledek určí, kterou rodičovskou profesní tabulku použiješ.'],
    tables: [chart('Feudal · HMK 26', ['Třída','d100','d20'], [
      ['Unfree','01–65','—'],['Free','66–80','01–09'],['Guilded','81–90','10–14'],
      ['Military','91–95','15–17'],['Priestly','96','18'],['Noble','97–00','19–20'],
    ]),chart('Kúzhan a Mizúni · HMK 31, 423', ['Society','Třída','d100','d20'], [
      ['Kúzhan','Larkuz','01–15','01'],['Kúzhan','Tolkuz','16–25','02–03'],['Kúzhan','Azkuz','26–45','04–07'],
      ['Kúzhan','Erkuz','46–50','08–09'],['Kúzhan','Zerkuz','51–80','10–15'],['Kúzhan','Konkuz','81–99','16–19'],
      ['Kúzhan','Yankuz','00','20'],['Mizúni','Free','01–90','01–16'],
      ['Mizúni','Crafter','91–99','17–19'],['Mizúni','Noble','00','20'],['Malák','Military','01–00','01–20'],
    ])],
  },
  rodina: {
    text: [
      'Hoď d100 pro rodičovské povolání v tabulce odpovídající Society a Parent Class. Zapiš také Urban Chance. Některé řádky vyžadují podhod nebo konkrétní variantu povolání. V aplikaci je přímá volba dostupná v kontextech, kde ji průvodce nabízí.',
      'Kmenová Free tabulka vychází z obživy. Při variantách Priest, Shaman nebo řemeslníka se rozhodni podle dostupných možností víry, obživy či odbornosti. Výsledek přejde do Family Skills a Family Wealth.',
    ],
    tables: [chart('Příklad úplné rodičovské skupiny Erkuz · HMK 31', ['d100','Povolání','Urban Chance'], [
      ['01–10','Alchemist','100 %'],['11–18','Apothecary','100 %'],['19–34','Cook','100 %'],
      ['35–41','Hunter','25 %'],['42–43','Miller','25 %'],['44–58','Physician','100 %'],
      ['59–69','Salter','90 %'],['70–91','Servant','100 %'],['92–96','Teamster','100 %'],
      ['97–98','Tentmaker','100 %'],['99–00','Timberwright','25 %'],
    ])],
  },
  prostredi: {
    text: ['V běžné Society hoď d100 proti Urban Chance z kroku 7. Při City-State urči druhý d10 pro desítky a použij nižší desítkovou číslici. Background určí, ze kterých skupin lze rozdělit 5 DP.'],
    example: 'Urban Chance 10 a hod 35 dávají Wilderness. Hod 36 v téže situaci dává Rural.',
    tables: [chart('Vyhodnocení prostředí · HMK 28, 29, 31–33, 423', ['Podmínka','Prostředí'], [
      ['d100 ≤ Urban Chance','Urban. Při číslici 0 nebo 5 je City. U Kúzhai je každý Urban výsledek City, u Ælrhin zůstává Urban.'],
      ['d100 > Urban Chance','Rural. Při Urban Chance ≤ 10 a číslici 0 nebo 5 je Wilderness.'],
      ['Tribal bez usedlého typu','Wilderness. U Tribal-Settled se používá hod.'],
      ['Malákta a Nâdi','V domovských tabulkách mají Wilderness.'],
    ])],
  },
  vztah: {
    text: ['Hoď d100 a zapiš zároveň číslo i slovní výsledek. Z kategorie se později určí počet Family Wealth kostek. Číslo lze během hry použít při žádosti o rodinnou pomoc jako cílovou hodnotu Kinship Roll podle pravidel kampaně.'],
    tables: [chart('Estrangement · HMK 34, 51', ['d100','Kategorie','Family Wealth před výhodou PC'], [
      ['01–10','Outcast',1],['11–40','Unpopular',2],['41–60','Accepted',3],['61–95','Popular',4],['96–00','Favourite',5],
    ])],
  },
  atributy: {
    text: ['Házej zvlášť za STR, END, DEX, AGL, PER, CML a za AUR, WIL, REA, CRE, EMP, ELO. Po výběru kostek nejprve použij dospělé minimum 5, potom přičti úpravu původu. Voice pro Singing se hází samostatně.',
      'Morality zvol nebo hoď 4d6 a ponech libovolné tři. K hodu přičti +2 u Kúzhai a +4 u Sinái a Sidhé. Vzhled a dominantní ruku lze určit samostatně podle Appendix III.'],
    example: 'Kúzhai Mature PC hodí na STR 1, 2, 4, 5. Po odložení nejnižší má 11 a Folk +2 dá STR 13.',
    tables: [chart('Atributové modifikátory podle původu · HMK 38, 423', ['Původ','STR · END · DEX · AGL · PER · CML','AUR · WIL · REA · CRE · EMP · ELO'], [
      ['Human','0 · 0 · 0 · 0 · 0 · 0','0 · 0 · 0 · 0 · 0 · 0'],
      ['Ænarin','0 · 0 · +1 · +1 · +2 · +1','+2 · +1 · 0 · +1 · +3 · +1'],
      ['Kúzhai','+2 · +2 · +1 · 0 · +1 · 0','−2 · +3 · 0 · 0 · −2 · 0'],
      ['Sinái','0 · 0 · +2 · +2 · +3 · +2','+4 · +2 · 0 · +2 · +2 · +3'],
      ['Sidhé','0 · 0 · +3 · +3 · +5 · +4','+6 · +2 · 0 · +3 · +1 · +4'],
      ['Malákta','+2 · +3 · +4 · +6 · +2 · 0','−2 · +3 · −1 · −2 · −2 · 0'],
      ['Nâdi','0 · 0 · +2 · 0 · 0 · −2','0 · 0 · 0 · +1 · 0 · 0'],
    ]),chart('Volitelná samostatná Perception · HMK 38, 57', ['Původ','EYE','HRG','SML'], [
      ['Human',0,0,0],['Ænarin','+2','+1','+1'],['Kúzhai',0,'+2',0],
      ['Malákta','+3',0,'+2'],['Nâdi','−2','−2','+2'],['Sidhé','+6','+4','+4'],['Sinái','+4','+3','+3'],
    ]),chart('Jak získat Arcane Talent · HMK 40, 42, 47', ['Výsledek z Aura × d20','Příděl'], [
      ['Bez přídělu','Nevznikne Talent ani DP do Spirit z tohoto hodu.'],
      ['1 DP / 2 DP','Přidej příslušné body do Spirit.'],
      ['1 (−1) / 1 (0)','Hoď jeden d100 na Talent, uplatni příslušný Dormancy a přidej 2 Spirit DP.'],
      ['1 až 8','Hoď uvedený počet d100 na Talent, přidej 2 Spirit DP. Opakování přidává DP do stejného Talentu.'],
      ['Rodič Invoker','Pro určení Talent Possession hoď čtyři d20 a použij nejvyšší.'],
    ]),chart('Hody na Voice · HMK 49', ['Postava','Hod'], [
      ['PC obecně','4d6, odlož nejnižší'],['Sinái a Sidhé PC','5d6, odlož dvě nejnižší'],
      ['NPC · volba aplikace','3d6'],
    ])],
  },
  povolani: {
    text: [
      'Vlastní povolání vyber. Příručka připouští výjimku se souhlasem GM a oporou v příběhu. Keeper’s Ledger používá omezenou nabídku pro aktuální Society a Parent Class. V Dalkéshi se standardně dědí rodičovské povolání podle kastovní poznámky na str. 417.',
      'U profese zvol potřebnou specializaci. Doklad příslušného Talentu se pořizuje před výběrem Invokera. Při přidělení profesních DP se přidělí celý vytištěný profil a případná specializace.',
    ],
    tables: [chart('Typické návaznosti povolání · HMK 40–44, 51', ['Profese','Doplňující údaj','Wealth'], [
      ['Farmer','Free / Unfree podle postavení','d2 / d1'],['Cook','Přiděl 3 DP do Herblore v profesní fázi','d2'],
      ['Priest','Vyber konkrétní náboženství a odvoď Circle ze skutečného Ritual ML','Vlastní d(Circle × 2), rodičovský d6'],
      ['Weaponcrafter','Armourer nebo Bowyer','d6'],['Shèk-Pvâr','Primární konvokace','d4'],
      ['Invoker','Dva doložené Arcane Talents','Podle konkrétního profilu'],
    ])],
  },
  rozvoj: {
    text: [
      'Kúzhai mají ve Folk Skills 1 DP do Melee a 3 DP do jazyků a provedou dva d10. Sinái a Sidhé mají pevné rodové příděly včetně 5 jazykových DP a provedou čtyři d10. První výsledek pro danou dovednost přidá 2 DP, opakování přidá po 1 DP.',
      'Osm stadií má vlastní zdroje a limity. Konkrétní Language, Script a Ritual se vyberou při přidělení přidružených bodů. Do Family Skills lze dát nejvýše polovinu DP tištěného profesního profilu dané dovednosti, zaokrouhlenou dolů.',
      'Na dosud nevyvíjenou dovednost lze během jedné fáze Optional, Veteran či Sunsign dát až 2 DP. Na dříve vyvíjenou zpravidla 1. Pro specializované jazykové příděly platí vlastní pravidla. U esoterických Optional a Veteran je třeba mít přinejmenším SM 1 po kroku Occupation Skills.',
    ],
    tables: [chart('Zkušenost a volitelné jazykové DP · HMK 48–49', ['Skupina','Veteran','Volitelné jazyky se souhlasem GM'], [
      ['Young','0','2 DP'],['Mature','1 × 5 DP','3 DP'],['Old','2 × 5 DP','4 DP'],
      ['Kúzhai, Sinái a Sidhé','2 × 5 DP','4 DP'],
    ]),chart('Rodové hody d10 · HMK 45', ['d10','Kúzhai','Sinái a Sidhé'], [
      [1,'Engineering','Ceramics'],[2,'Engineering','Glassworking'],[3,'Jewelcraft','Jewelcraft'],
      [4,'Lockcraft','Musician'],[5,'Masonry','Perfumery'],[6,'Masonry','Shipwright'],
      [7,'Metalcraft','Textilecraft'],[8,'Metalcraft','Timbercraft'],[9,'Mineralogy','Weaponcraft'],[10,'Weaponcraft','Woodworking'],
    ]),chart('Rodné příděly · HMK 47, 419', ['Skupina','Jazyk / víra'], [
      ['Kúzhai','5 DP rodný jazyk. 2 DP do Ritual Seréniel.'],
      ['Sinái / Sidhé','5 DP rodný jazyk. 3 DP do Ritual Siém.'],
      ['Malákta / Nâdi','Jazyk dle běžného rozpočtu. Rodný Ritual 0 DP.'],
      ['Human / Ænarin','Obvykle 4 DP jazyk, 5 v privilegovaných kontextech. Obvykle 1 DP do rodného Ritualu. Karéjská větev podle str. 419 dává po 1 DP do tří Ritualů.'],
    ])],
  },
  majetek: {
    text: ['Hoď dvě skupiny kostek odděleně. Estrangement stanoví počet rodinných kostek, věk či zvláštní pravidlo původu počet vlastních. Velikost kostky určuje příslušné povolání či titul. U PC přidej jednu kostku do každé použitelné skupiny a nejnižší výsledek každé skupiny zvlášť zahodíš.',
      'Věci mají rozpočet Wealth × 100 d. Mince mají samostatný rozpočet Wealth × 10 d. Věci nelze při tvorbě směnit za nevyčerpaný rozpočet v hotovosti.'],
    example: 'Pokud máš ve skupině rodiny hody 1, 2, 3, 5 a ve skupině povolání 2, 2, 4, po vyřazení nejnižšího z každé skupiny je Wealth 16. Rozpočet věcí činí 1 600 d a hotovost 160 d.',
    tables: [chart('Pásma životní úrovně · HMK 52', ['Wealth','Lifestyle'], [
      ['0–4','Poor'],['5–9','Meagre'],['10–19','Comfortable'],['20–49','Affluent'],['50–149','Ostentatious'],
    ])],
  },
  mysteries: {
    text: [
      'PC začíná s 5 Fate Points. Počáteční ML pro Fate se odvodí z Aura. D20 na Divine Grace a případné d20 na Psyche vyplň podle skutečných hodů. Při Marked nebo Grace zvol Divine Aspect.',
      'Odvoď náboženské postavení z ML konkrétního Ritualu. Příslušnost k Clergy nebo Fighting Order má samostatná pravidla. Pvârism, Spirit a Alchemy mají startovní volby jen při splněných předpokladech.',
    ],
    example: 'Dva hody Psyche 19 a 18 dávají 2 + 1 = 3. Výsledek je jeden Impulse. Konkrétní typ vyber nebo hoď d10.',
    tables: [
      chart('Divine Grace · HMK 40, 310–311', ['d20','Výsledek'], [
        ['1–14','0'],['15–16','0, Marked'],['17–18','1 Grace'],['19–20','2 Grace'],
      ]),
      chart('Psyche při tvorbě · HMK 40', ['Věk či původ','Počet d20'], [
        ['Human, Ænarin, Nâdi','Young 1, Mature 2, Old 3'],['Kúzhai, Malákta','1'],['Sinái, Sidhé','4'],
      ]),
      chart('Vyhodnocení Psyche · HMK 40', ['Hod d20','Příspěvek','Součet','Intenzita'], [
        ['1–17',0,0,'Žádná'],[18,1,'1–2','Trait'],[19,2,'3–4','Impulse'],[20,3,'5–6','Disorder'],
        ['—','—','7–8','Disorder a Trait'],['—','—','9–10','Disorder a Impulse'],['—','—','11+','Dva Disorders'],
      ]),
      chart('Volba Psyche podle d10 · HMK 40', ['d10','Rys','d10','Rys'], [
        [1,'Angry',6,'Hyperactive'],[2,'Depressed',7,'Nervous'],[3,'Detached',8,'Paranoid'],[4,'Hallucinatory',9,'Phobic'],[5,'Haunted',10,'Reckless'],
      ]),
      chart('Počáteční podmíněné údaje · HMK 54–56, 269', ['Dovednost','Údaj při tvorbě'], [
        ['Pvârism','Počáteční ARP z ML a věku. Od ML 40 jsou dostupná uvedená tři neutral kouzla.'],
        ['Ritual','Konkrétní víra, Follower nebo příslušný kruh. Podle stavu vznikne odpovídající Doctrine a Piety.'],
        ['Spirit','U Shamana stanoví Spirit Index rozpočet počátečních Spirit Powers.'],
        ['Alchemy','Počáteční počet elixírů podle Indexu Alchemy. Síla prvního vychází z Indexu, další klesá po jednom.'],
      ]),
    ],
  },
};
