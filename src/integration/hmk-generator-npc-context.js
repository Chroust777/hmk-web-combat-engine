import {LANGUAGES,SCRIPTS} from './hmk-skill-instances.js';
import {VERIFIED_REGIONS,regionAllowedForFolk,realmFromRegionSelection} from './hmk-creation-tables.js';

export const foldNpcText=value=>String(value??'').normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/æ/g,'ae').replace(/œ/g,'oe');
export const plainNpcText=text=>text.replace(/„[^“”]*[“”]|“[^”]*”|"[^"\n]*"|\[(?:K|F|G|O)[^\]]*\]|\b(?:KÁNON|FANON):/gu,m=>' '.repeat(m.length));
const name=String.raw`[\p{Lu}][\p{L}\d’'\-]*(?:\s+(?:(?:of|z|ze)\s+)?[\p{Lu}][\p{L}\d’'\-]*){0,3}`;
const uncertainty=/\b(?:udajne|domnel\w*|mozna|pravdepodobne|neni dolozen\w*|nedolozen\w*|podle legendy|pracovni predpoklad|neni potvrzen\w*|neurcen\w*|nejsou dolozen\w*|neni urcen\w*|neni znamo|pramen neurcuje|nelze urcit)\b/;
const fields=[
 ['appearance',/\b(?:vlas\w*|vous\w*|jizv\w*|oblec\w*|odev\w*|kabatec|kabatek|boty|obuv|zaster\w*|sat(?:y|ech|u)|tunik\w*|oblicej\w*|pleti|plet|kabat\w*|vystroj|hlas|oci)\b/],
 ['temperament',/\b(?:povah\w*|vystupuj\w*|pusobi|chovani|projev\w*|jedna|reagu\w*|ctnost\w*|odpovedn\w*|zarputil\w*|pragmatick\w*|disciplin\w*|trpeliv\w*|cestn\w*|ctizadost\w*|sebejist\w*|peciliv\w*|ostrazit\w*|loajal\w*|zvidav\w*|rozvazn\w*|praktick\w*|skromn\w*|mlcenliv\w*|hrd\w*)\b/],
 ['relationships',/\b(?:syn\w*|dcer\w*|deti|dite|otec|otce|matk\w*|manzel\w*|vychov\w*|vdov\w*|pritel\w*|bratr\w*|sestr\w*|rodin\w*|klan\w*|rodn\w*|pribuz\w*|pestoun\w*|dvojce|stryc\w*|svagr\w*|rozena|rozeny)\b/],
 ['interests',/\b(?:rad|rada|nejradeji|zajima se|vyhledava|ve volnu|zalyb\w*|zajm\w*|venuje se|uprednostnuje|ma rad[ao]?|bavi j[ie])\b/],
 ['motives',/\b(?:chce|usiluje|touzi|snazi se|odmita|obava se|boji se|sleduje zajem|uprednostnuje|cen[iy]|vazi si|cilem|touh\w*|chrani|povazuj\w*|ocenuje|vernost|zalezi|hodnot\w*)\b/],
 ['expertise',/\b(?:obchod\w*|sprav\w*|pracuje|ziv\w* se|vyrabi|cvici|tren\w*|zkusen\w*|znal\w*|rozpozna\w*|rozlisuje|ovlada|umi|zna|schopn\w*|vede|vel[iy]|dovednost\w*|ucn\w*|vyuc\w*|specializ\w*|mistr\w*|cech\w*|zivnost\w*|sluzb\w*|obstarav\w*)\b/],
 ['assets',/\b(?:drzi|vlastn\w*|majet\w*|podnik\w*|diln\w*|dluh\w*|zavazk\w*|zadlu\w*|minc\w*|panstv\w*|akr\w*|drzav\w*|veno|poklad\w*|vynos\w*|zbozi|sklad\w*)\b/],
 ['health',/\b(?:zranen\w*|nemoc\w*|zdravi|komatu|slep\w*|ztratil\w* oko|bez oci|prisel o oko|ochrnut\w*|postizen\w*|telesne omezen\w*|trpi|smrt\w*|zabili|zavra\w*|zemrel\w*)\b/],
 ['chronology',/\b(?:dospiv\w*|detstvi|roku|narodil\w*|narozen\w*|tr\s*\d|drive|kdysi|nekdejs\w*|byval\w*|v minulosti|veteran\w*|drivejs\w*|opustil\w*|navrat\w*)\b/],
 ['affiliation',/\b(?:klan\w*|cech\w*|radn\w*|komunit\w*|knez\w*|vira|veric\w*|chram\w*|kapl\w*|guard|claws|sentinels|lia.kavair|svatyn\w*|vernost|obec\w*|spolecenstv\w*|kapitul\w*)\b/],
];
const institutions=[
 ['King’s Guard',/\bking.s guard\b/],['Rear Guard',/\brear guard\b/],['Low Guard',/\blow guard\b/],
 ['Lion’s Claws',/\blion.s claws\b/],['Lìa-Kaváir',/\blia.kavair\b/],['Fývria',/\bfyvri\w*\b/],
 ['Jmôrvi',/\bjmorvi\b/],['Sávè-K’nôr',/\bsave.k.nor\w*\b/],
];
const names=new Map([...LANGUAGES.map(value=>[foldNpcText(value),value]),
 ['harnsky','Hârnic'],['kuzhansky','Kúzhan'],['khuzansky','Kúzhan'],['jarinsky','Járin'],
 ['sinaisky','Sináin'],['sinainsky','Sináin'],['orbaalsky','Orbáaler'],['ivinsky','Ivínian'],
 ['taeldan','Taeldan'],['taeldansky','Taeldan']]);
const languageAdverbs={vyborne:'výborně',plynne:'plynně',dobre:'dobře',obstojne:'obstojně',castecne:'částečně',trochu:'trochu'};
const appearanceLabels={
 hair:[['Black','cern'],['Brown','hned'],['Auburn','kastanov'],['Red','zrzav|rus|rysav'],
  ['Dark Blonde','tmav(?:e|ou) blond'],['Blonde','plav|blond'],['White / Silver','siv|sed|bil|stribrn']],
 eyes:[['Brown','hned'],['Hazel','oriskov'],['Blue','modr'],['Grey','sed|siv'],['Green','zelen'],['Violet','fialov']],
 complexion:[['Very Light','velmi svetl'],['Light','svetl'],['Medium','stredn'],['Dark','tmav'],['Very Dark','velmi tmav']],
};
const appearanceNouns={hair:'vlas(?:y|u|ech)|kstric\\w*',eyes:'oc(?:i|ima|ich)',complexion:'plet(?:i|ou)?|pokozk\\w*'};
const shadePatterns=Object.entries(appearanceLabels).flatMap(([field,labels])=>labels.map(([value,raw])=>{
 const shade='(?:'+raw+')\\w*',noun='(?:'+appearanceNouns[field]+')';
 return {field,value,pattern:new RegExp('\\b(?:'+shade+'\\s+'+noun+'|'+noun+'\\s+(?:ma\\s+)?'+shade+')\\b','g')};
}));
const handPatterns=[['Left',/\b(?:levak\w*|levack\w*|levoruk\w*|pise levou rukou)\b/g],['Right',/\b(?:pravak\w*|pravack\w*|pravoruk\w*|pise pravou rukou)\b/g],['Ambidextrous',/\b(?:obouruk\w*|pise obema rukama)\b/g]];
const personAfter=(text,pattern)=>[...text.matchAll(pattern)].flatMap(hit=>{
 const found=new RegExp('^'+name,'u').exec(text.slice(hit.index+hit[0].length));
 return found?[[hit[1].toLowerCase(),found[0]]]:[];
});

export function readNpcSignals(description,ownDescriptionMatch){
 const source=plainNpcText(description),details=[],warnings=new Set(),cultures=new Set(),organizations=new Set(),categories=new Set();
 const languages=new Map(),scripts=new Set(),looks=new Map(),gender=new Set(),birth=new Set();
 const add=(field,value)=>{if(!looks.has(field))looks.set(field,new Set());looks.get(field).add(value);};
 let unsupported=null,youth=false;
 // Keep the original phrasing. Classification never creates calendar, health,
 // family or property records, and quoted claims do not feed rule choices.
 for(const sentence of description.match(/[^.!?;\n]+(?:\.(?=\s+\d{3,4}\b)[^.!?;\n]*)?/gu)??[]){
  const text=sentence.trim();if(!text)continue;
  const clause=foldNpcText(plainNpcText(text)), uncertain=uncertainty.test(clause)||/\[(?:F|G|O)(?:\b|\s*–)/.test(text);
  const known=fields.filter(([,test])=>test.test(clause)).map(([key])=>key);
  known.forEach(key=>categories.add(key));details.push({text,categories:known,status:uncertain?'qualification':'description'});
  if(uncertain)warnings.add('Nejisté údaje zůstanou v životopisu s původní formulací.');
  for(const [label,test] of institutions)if(test.test(clause))organizations.add(label);
  const culture=/^\s*(?:(?:human|clovek)\s*,\s*)?(jarin|ivinian|altic|azeri|taeld)(?=\s*(?:$|,|z\b))/i.exec(clause);
  if(culture)cultures.add(({jarin:'Járin',ivinian:'Ivínian',altic:'Áltic',azeri:'Azéri',taeld:'Taeld'})[culture[1]]);
  if(/^\s*(?:(?:ledovy|ohnivy)\s+)?(?:drak|dhiverin|pradeyalkri|gargun\w*|duch zavrazdeneho)\b/.test(clause)||
     /\b(?:je|jsem)\s+(?:skutecny\s+)?(?:drak|pradeyalkri|gargun\w*)\b/.test(clause)||
     /^\s*duch lady\b/.test(clause)||/\bgargunsk\w*\s+(?:vudce|kral|bytost)\b/.test(clause))unsupported='Bestiář';
  if(!unsupported&&/(?:^\s*nepouzivat v zivem generatoru\b|\bnikoli jako zivy muz\b|\bje postava legendy\b)/.test(clause))unsupported='Historická postava';
  if(!unsupported&&/\b(?:bezny generator nepouzivat|nepouzivat bez splneni uvedene podminky)\b/.test(clause))unsupported='Situační karta';
  if(/\b(?:detska npc|nezletila postava|mladistv\w* npc|dite narozen\w*|kojenec|batole|bez automatickeho dospeleho profilu|vlastni tempo dospivani)\b/.test(clause))youth=true;
  const ownHere=(hit,kind)=>ownDescriptionMatch(clause,hit,kind);
  const ownPhrase=(hit,kind)=>{
   const start=clause.lastIndexOf(',',hit.index)+1;
   return ownDescriptionMatch(clause.slice(start),{index:hit.index-start,0:hit[0]},kind);
  };
  for(const [label,test] of [['žena',/\b(?:zena|divka|trpaslice)\b/g],['muž',/\b(?:muz|chlapec|trpaslik)\b/g]])
   for(const hit of clause.matchAll(test))if(ownHere(hit,'identity'))gender.add(label);
  for(const hit of clause.matchAll(/\b(?:nar\.|narozen(?:a|y)?|narodil[ay]?(?: jsem)? se)\s+(?:(?:koncem|zacatkem|kolem|roku|v tr)\s+)?(\d{3,4})\b/g))
   if(ownPhrase(hit,'birth'))birth.add(Number(hit[1]));
  for(const hit of clause.matchAll(/\b(?:mluvi|hovori|umi|ovlada|rozumi|jazyk(?:em|y)?)\s+(?:(vyborne|plynne|dobre|obstojne|castecne|trochu)\s+)?([a-z]+(?:\s+[a-z]+){0,3})/g)){
   if(!ownPhrase(hit,'skill'))continue;
   const alias=[...names.keys()].filter(k=>hit[2]===k||hit[2].startsWith(k+' ')).sort((a,b)=>b.length-a.length)[0];
   if(alias){const language=names.get(alias);if(!languages.has(language)||hit[1])languages.set(language,{language,proficiency:languageAdverbs[hit[1]]??null});}
  }
  for(const hit of clause.matchAll(/\b(?:mluvi|hovori|zna|ovlada)\s+(?:(dobrou|plynnou|obstojnou|vybornou)\s+)?(?:harnstin(?:ou|u)|harnskou reci)(\s+s prizvukem)?\b/g)){
   if(ownPhrase(hit,'skill'))languages.set('Hârnic',{language:'Hârnic',proficiency:({dobrou:'dobře',plynnou:'plynně',obstojnou:'obstojně',vybornou:'výborně'})[hit[1]]??null,...(hit[2]?{accent:true}:{})});
  }
  for(const key of SCRIPTS){
   const code=foldNpcText(key);
   for(const hit of clause.matchAll(new RegExp('\\b(?:pismo|pise|cte|zapisuje|script)\\s+(?:v\\s+)?'+code+'\\b','g')))
    if(ownPhrase(hit,'skill'))scripts.add(key);
  }
  for(const {field,value,pattern} of shadePatterns)for(const hit of clause.matchAll(pattern)){
   if(ownHere(hit,'appearance')&&!/\bve stinu|\bve svetle/.test(clause.slice(hit.index+hit[0].length)))add(field,value);
  }
  for(const [value,pattern] of handPatterns)
   if([...clause.matchAll(pattern)].some(hit=>ownHere(hit,'appearance')))add('handedness',value);
 }
 const appearance={};
 for(const [field,values] of looks){
  if(values.size===1)appearance[field]=[...values][0];
  else warnings.add('V popisu jsou různé hodnoty vzhledu. Průvodce žádnou automaticky nevybere.');
 }
 return {
  attributes:{gender:gender.size===1?[...gender][0]:null,birthYear:birth.size===1?[...birth][0]:null},
  origin:personAfter(source,/(?:^|[\s,.;])([Kk]lan|[Cc]ech|[Rr]od)\s+/gu).map(([kind,name])=>({kind,name})),
  kinship:personAfter(source,/(?:^|[\s,.;])([Ss]yn|[Dd]cera|[Mm]anželka|[Mm]anžel|[Bb]ratr|[Ss]estra|[Vv]dova po|[Rr]ozená|[Rr]ozený|[Ss]ynovec|[Dd]vojče)\s+/gu).map(([relation,person])=>({relation,person})),
  places:personAfter(source,/(?:^|[\s,.;])([Bb]ailiff|[Rr]eeve|[Kk]onstábl|[Šš]erif|[Ss]právce|[Dd]ržitel)\s+/gu).map(([,name])=>({kind:'působiště',name})),
  details,categories:[...categories],institutions:[...organizations],cultures:[...cultures],languages:[...languages.values()],scripts:[...scripts],appearance,
  cautions:[...warnings],unusual:unsupported||(youth?'Dětská NPC':null),
 };
}

const realmAliases=Object.freeze({
 azadmere:'Ázadmêre Kingdom',azadmeru:'Ázadmêre Kingdom',kaldor:'Káldôr Kingdom',kaldoru:'Káldôr Kingdom',
 melderyn:'Mèlderýn Kingdom',melderynu:'Mèlderýn Kingdom',chybisa:'Chybísa Kingdom',chybise:'Chybísa Kingdom',
 rethem:'Réthem Kingdom',rethemu:'Réthem Kingdom',erdar:'Êrdar Kingdom',erdaru:'Êrdar Kingdom',
});
export function describedBirthRealm(places,folk){
 const stated=places.filter(place=>place.kind==='rodiště / původ');
 if(stated.length!==1)return null;
 const declared=foldNpcText(stated[0].name),alias=realmAliases[declared];
 for(const [region,rows] of Object.entries(VERIFIED_REGIONS)){
  if(!regionAllowedForFolk(region,folk))continue;
  const row=rows.find(x=>x.realm===alias||foldNpcText(x.realm)===declared);
  if(!row)continue;
  try{realmFromRegionSelection(region,row.realm);return {region,realm:row.realm};}
  catch{/* A subtable that requires another input stays for explicit selection. */}
 }
 return null;
}
