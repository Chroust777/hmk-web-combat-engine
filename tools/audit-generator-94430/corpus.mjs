import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {interpretCharacterDescription as parse} from '../../src/integration/hmk-generator-traits.js';

const cards=JSON.parse(readFileSync(process.argv[2],'utf8'));
const records=new Map(cards.map(({page,text})=>[page,parse(text)]));
assert.equal(records.size,342);
for(const {page,text} of cards){
 const row=records.get(page),bio=row.biography;
 assert.equal(row.description,text);
 assert.deepEqual(parse(text),row,'determinism on page '+page);
 assert(bio.details.length>0&&bio.details.every(detail=>text.includes(detail.text)),page);
 assert(bio.categories.length||row.occupationCandidates.length||bio.offices.length||bio.unusual,page);
 assert(!bio.age||bio.age.kind!=='conflict','unresolved age conflict on page '+page);
}
const job=(page,expected)=>assert.equal(records.get(page).occupationCandidates[0],expected,page);
job(15,'Apothecary');job(44,'Litigant');job(95,'Ostler');job(126,'Shèk-Pvâr (Jmôrvi)');
job(130,'Priest (Laráni)');job(140,'Seaman');job(144,'Timberwright');job(151,'Hideworker');
job(164,'Tentmaker');job(166,'Lexigrapher');job(169,'Embalmer');job(173,'Ratter');
job(220,'Hideworker');job(223,'Salter');job(260,'Tenant Officer (Reeve)');job(264,'Tenant Officer (Woodward)');
job(275,'Cook');job(279,'Litigant');job(294,'Tenant Officer (Reeve)');job(297,'Thatcher');job(303,'Gaoler');
const bio=page=>records.get(page).biography;
assert.equal(bio(4).age.value,215);
assert.equal(bio(197).age.value,45);
assert.equal(bio(185).age.value,8);
assert.equal(bio(316).attributes.birthYear,672);
assert.equal(bio(308).attributes.birthYear,706);
assert.equal(bio(52).appearance.hair,'Auburn');
assert.deepEqual(bio(52).languages,[{language:'Hârnic',proficiency:'dobře',accent:true}]);
assert.deepEqual(bio(71).cultures,['Járin']);
assert.deepEqual(bio(58).cultures,['Járin']);
assert(bio(71).formerOccupations.includes('Herder'));
assert(!records.get(71).occupationCandidates.includes('Herder'));
assert(bio(219).formerOccupations.includes('Thespian'));
assert(!records.get(219).occupationCandidates.includes('Thespian'));
assert(!records.get(208).occupationCandidates.includes('Scribe'));
assert(!records.get(212).occupationCandidates.some(job=>job.startsWith('Priest')));
assert(!records.get(343).occupationCandidates.includes('Mercenary'));
assert.equal(bio(175).languages[0].language,'Taeldan');
for(const [page,type] of [[106,'Dětská NPC'],[125,'Bestiář'],[235,'Historická postava'],[281,'Bestiář'],
 [307,'Dětská NPC'],[308,'Dětská NPC'],[326,'Bestiář'],[333,'Bestiář'],[335,'Situační karta'],[341,'Bestiář'],[345,'Situační karta']])
 assert.equal(bio(page).unusual,type,page);
const example=text=>parse(text).biography;
assert.deepEqual(example('Narodil jsem se v Kaldoru. Pracuje v Habe.').places.slice(0,1),[{kind:'rodiště / původ',name:'Kaldoru'}]);
assert.deepEqual(example('Jsem levák a mám modré oči.').appearance,{eyes:'Blue',handedness:'Left'});
assert.deepEqual(example('Matka má modré oči. Já mám zelené oči.').appearance,{eyes:'Green'});
assert(!example('Není levák. Knihy má uložené v modré skříni.').appearance.handedness);
assert.equal(example('Vlasy má hnědé, někdy je světlo ukáže jinak.').appearance.hair,'Brown');
assert.equal(example('Nosí modrý plášť. Má mocenské zájmy.').appearance.eyes,undefined);
assert.equal(example('Narodila se roku 690 a do Kaldoru se přestěhovala v TR 720.').attributes.birthYear,690);
assert.equal(example('Je mladší než 30 let.').age.kind,'bound');
assert.equal(example('Má 31 let. Bratr má 68 let.').age.value,31);
assert.equal(example('36 let. 41 let.').age.kind,'conflict');
const metrics={};
for(const [key,predicate] of Object.entries({
 folk:r=>r.folkPreference,age:r=>r.biography.age,office:r=>r.biography.offices.length,job:r=>r.occupationCandidates.length,
 skill:r=>r.skillPreferences.length,trait:r=>r.narrativeTraits.length,place:r=>r.biography.places.length,
 exception:r=>r.biography.unusual,relationships:r=>r.biography.kinship.length,birthYear:r=>r.biography.attributes.birthYear,
 looks:r=>Object.keys(r.biography.appearance).length,context:r=>r.biography.categories.length,
})) metrics[key]=[...records.values()].filter(predicate).length;
console.log(JSON.stringify({type:'summary',count:records.size,metrics}));
for(const [page,r] of records)console.log(JSON.stringify({page,folk:r.folkPreference,age:r.biography.age?.label,job:r.occupationCandidates,
 offices:r.biography.offices,places:r.biography.places,unusual:r.biography.unusual,categories:r.biography.categories,
 birthYear:r.biography.attributes.birthYear,language:r.biography.languages.map(item=>item.language)}));
