import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const base = pathToFileURL(resolve(process.argv[2]) + '/src/integration/');
const rules = await import(new URL('hmk-creation-tables.js', base));
const parents = await import(new URL('hmk-parent-occupation-tables.js', base));
const create = await import(new URL('hmk-character-creation.js', base));
const eligibility = await import(new URL('hmk-creation-eligibility.js', base));
const languages = await import(new URL('hmk-skill-instances.js', base));
const names = ['Larkuz','Tolkuz','Azkuz','Erkuz','Zerkuz','Konkuz','Yankuz'];
const realms = [['Ázadmêre Kingdom',30],['Êrdar Kingdom',80],['Hârhakeim city',87],['Kóndasgel city',100]];
const byClass = [
 [[1,'Labourer, Semi-skilled',99],[10,'Labourer, Unskilled',99],[100,'Miner',10]],
 [[10,'Chandler',100],[20,'Charcoaler',50],[95,'Mason',99],[100,'Woodcrafter',95]],
 [[10,'Clothier',100],[15,'Hideworker',99],[55,'Jeweller',100],[65,'Locksmith',100],[95,'Metalsmith',80],[100,'Potter',100]],
 [[10,'Alchemist',100],[18,'Apothecary',100],[34,'Cook',100],[41,'Hunter',25],[43,'Miller',25],[58,'Physician',100],[69,'Salter',90],[91,'Servant',100],[96,'Teamster',100],[98,'Tentmaker',100],[100,'Timberwright',25]],
 [[1,'Astrologer',100],[3,'Embalmer',100],[6,'Glassworker',100],[8,'Herald',100],[16,'Harper/Skald',100],[23,'Innkeeper',95],[31,'Lexigrapher',100],[32,'Litigant',100],[74,'Mercantyler',100],[75,'Priest',99],[76,'Runemaster',100],[89,'Scholar',100],[93,'Scribe',100],[98,'Shèk-Pvâr (Jmôrvi)',100],[99,'Shèk-Pvâr (Fývria)',100],[100,'Thespian',100]],
 [[25,'Man-at-arms',99],[35,'Man-at-arms (Sapper)',100],[39,'Mercenary',100],[40,'Swordmaster',100],[100,'Weaponcrafter',100]],
 [[100,'Clanhead (Royal)',100]]
];
const range = n => Array.from({length:n}, (_,i)=>i+1);
const result = {region:0,class:0,parent:0,background:0,folkDice:0,occupationContexts:0,wealth:0};
const eligibleCombinations = new Map(), expectedDies={Chandler:3,Thespian:2,'Lìa-Kaváir':3};
for(const die of range(100)){
 const actual=rules.realmFromRegionRoll('Kúzhai (Elder Folk)',die);
 assert.deepEqual([actual.realm,actual.society,actual.pantheon,actual.nativeLanguage],
 [realms.find(([,max])=>die<=max)[0],'Kúzhan','Seréniel','Kúzhan']);
 result.region++;
}
for(const [sides,limits] of [[100,[15,25,45,50,80,99,100]],[20,[1,3,7,9,15,19,20]]]){
 for(const die of range(sides)){
  assert.equal(rules.classFromRoll('Kúzhan',die,sides),names[limits.findIndex(n=>die<=n)]);
  result.class++;
 }
}
for(const [idx,socialClass] of names.entries()){
 for(const die of range(100)){
  const [maximum,name,urban]=byClass[idx].find(([max])=>die<=max);
  const proof=parents.parentOccupationFromRoll({society:'Kúzhan',socialClass,roll:die});
  assert.equal(proof.name,name);assert.equal(proof.urbanChance,urban);
  result.parent++;
 }
 for(const [,familyOccupation,urban] of byClass[idx]){
  const backgrounds=new Set();
  for(const die of range(100)){
   const actual = create.backgroundFromRoll(die,urban,{folk:'Kúzhai',society:'Kúzhan'});
   const expected=die<=urban?'City':urban<=10&&die%5===0?'Wilderness':'Rural';
   assert.equal(actual,expected);
   backgrounds.add(actual);result.background++;
  }
  for(const [birthplace] of realms){
   for(const background of backgrounds){
    const actor={kind:'PC',hmk:{folk:'Kúzhai',ageGroup:'Mature',birthplace, birthRegion:'Kúzhai (Elder Folk)',society:'Kúzhan',pantheon:'Seréniel',nativeLanguage:'Kúzhan',socialClass,familyOccupation, background,creation:create.defaultCreation()}};
    assert.equal(languages.nativeLanguageDP(actor),5);
    assert.equal(languages.nativeRitualDP(actor),2);
    const jobs=eligibility.eligibleOccupations(actor);
    assert(jobs.length>=1);
    const familyDie=rules.printedParentWealthDie(familyOccupation, null,socialClass);
    assert(Number.isInteger(familyDie)&&familyDie>0,familyOccupation);
    if(expectedDies[familyOccupation])assert.equal(familyDie,expectedDies[familyOccupation]);
    for(const job of jobs){
     assert(rules.occupationProfile(actor,job)?.skills);
     const ownDie=rules.priestReligionOf(job)?null:rules.occupationWealthDie(job,socialClass);
     assert(ownDie===null||Number.isInteger(ownDie)&&ownDie>0,job);
     const entries=eligibleCombinations.get(socialClass)??new Set();
     entries.add(job);eligibleCombinations.set(socialClass,entries);
     result.occupationContexts++;
     for(const sides of ownDie===null?[2,4,6]:[ownDie]){
      for(const [classIndex,value] of ['Outcast','Unpopular','Accepted','Popular','Favourite'].entries()){
       for(const advantage of [false,true]){
        const count=classIndex+1,bonus=Number(advantage);
        const actual=rules.evaluateWealthDice({estrangement:value,ageGroup:'Mature',folk:'Kúzhai',occupation:job,occupationDie:sides,parentDie:familyDie,familyRolls:[...Array(count).fill(familyDie),...(bonus?[1]:[])],occupationRolls:[...Array(3).fill(sides),...(bonus?[1]:[])],advantage,socialClass});
        const expected=count*familyDie+3*sides;
        assert.equal(actual.wealth,expected);
        assert.equal(actual.possessionsPence,expected*100);
        assert.equal(actual.coinsPence,expected*10);
        result.wealth++;
       }
      }
     }
    }
   }
  }
 }
}
const skills=['Engineering','Engineering','Jewelcraft','Lockcraft','Masonry','Masonry','Metalcraft','Metalcraft','Mineralogy','Weaponcraft'];
for(const left of range(10))for(const right of range(10)){
 const a=skills[left-1], b=skills[right-1];
 const expected=a===b?{Melee:1,Language:3,[a]:3}:{Melee:1,Language:3,[a]:2,[b]:2};
 assert.deepEqual(rules.folkSkillsFromDice('Kúzhai',[left,right]).skills,expected);
 result.folkDice++;
}
assert.equal(create.evaluateVoiceDice({folk:'Kúzhai',dice:[1,3,4,5]}).score,12);
assert.equal(create.evaluateVoiceDice({folk:'Kúzhai',kind:'NPC',dice:[1,3,4]}).score,8);
assert.throws(()=>create.evaluateVoiceDice({folk:'Kúzhai',kind:'NPC',dice:[1,3,4,5]}));
assert.equal(rules.occupationWealthDie('Lìa-Kaváir'),3);
console.log(JSON.stringify({status:'PASS',...result,options:Object.fromEntries([...eligibleCombinations].map(([key,set])=>[key,[...set]]))},null,2));
