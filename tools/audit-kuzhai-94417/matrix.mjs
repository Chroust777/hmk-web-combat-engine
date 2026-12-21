/** Exhaustive order-independent checks of the changed deterministic prerequisites. */
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const [tree, fixtureDir]=process.argv.slice(2);
const url=pathToFileURL(resolve(tree,'src/integration')+'/');
const {applyCreationPatch,assertCreationInvariants,syncCreationSkills}=await import(new URL('hmk-character-creation.js',url));
const {parentOccupationFromRoll}=await import(new URL('hmk-parent-occupation-tables.js',url));
const fixtures=readdirSync(fixtureDir).filter(x=>x.endsWith('.json')&&!x.includes('specs'))
 .map(name=>JSON.parse(readFileSync(resolve(fixtureDir,name),'utf8')).characters[0]);
const native=fixtures.filter(a=>a.hmk.society==='Kúzhan');
const ranges=(n)=>Array.from({length:n},(_,i)=>i+1);
const same=(actor,before,fields)=>fields.forEach(field=>assert.deepEqual(actor.hmk.creation.values[field],before.hmk.creation.values[field],field));
const tables={
 signs:[4,4,3,4,5,7,6,5,4,3,3,2],
 realms:[[30,'Ázadmêre Kingdom'],[80,'Êrdar Kingdom'],[87,'Hârhakeim city'],[100,'Kóndasgel city']],
 classes:['Larkuz','Tolkuz','Azkuz','Erkuz','Zerkuz','Konkuz','Yankuz'],
 classEnds:{20:[1,3,7,9,15,19,20],100:[15,25,45,50,80,99,100]},
};
const point=(day)=>tables.signs.findLastIndex((first,month)=>day>=month*30+first);
const normalized=(day)=>day<tables.signs[0]?day+360:day;
function printedSigns(month,day){
 const y=30*(month-1)+day;
 const primary=point(y)===-1?11:point(y);
 const current=primary*30+tables.signs[primary];
 const next=primary===11?360+tables.signs[0]:(primary+1)*30+tables.signs[primary+1];
 const secondary=normalized(y)-current<=1?(primary+11)%12:next-normalized(y)<=2?(primary+1)%12:null;
 return {primary,secondary};
}
const counters={birthdate:0,estrangement:0,nativeRealm:0,nativeClass:0,equivalentParentRoll:0};
function patch(fixture,step,values){
 const source=structuredClone(fixture);
 source.hmk.creation.step=step;
 const result=applyCreationPatch(source,{step,values,advance:true});
 let uid=0;
 syncCreationSkills(result.hmk,()=>`qa-skill-${++uid}`);
 assertCreationInvariants(result);
 const history=source.hmk.creation.auditEvents;
 assert.deepEqual(result.hmk.creation.auditEvents.slice(0,history.length),history);
 return result;
}
for(const fixture of fixtures){
 const original=fixture.hmk.creation, old=original.values;
 for(const month of ranges(12))for(const day of ranges(30)){
  const actual=patch(fixture,3,{birthMonth:month,birthDay:day});
  const c=actual.hmk.creation,actualSign=c.values.sunsignProof;
  const {primary,secondary}=printedSigns(month,day);
  assert.equal(actualSign.primaryIndex,primary);assert.equal(actualSign.secondaryIndex,secondary);
  const sameSign=primary===old.sunsignProof.primaryIndex&&secondary===old.sunsignProof.secondaryIndex;
  if(sameSign){
   assert(c.completed[4]);same(actual,fixture,['sunsignTraits','sunsignTraitSecondary','mysteriesProof']);
   assert.deepEqual(c.skillDP['Sunsign Skills'],original.skillDP['Sunsign Skills']);
  }else{
   assert(!c.completed[4]);assert(!Object.hasOwn(c.skillDP,'Sunsign Skills'));
  }
  same(actual,fixture,['wealthProof']);
  counters.birthdate++;
 }
 for(const roll of ranges(100)){
  const actual=patch(fixture,9,{estrangementRoll:roll});
  const group=['Outcast','Unpopular','Accepted','Popular','Favourite'][[10,40,60,95,100].findIndex(x=>roll<=x)];
  assert.equal(actual.hmk.estrangement,group+' '+roll);
  if(group===fixture.hmk.estrangement.split(' ')[0])same(actual,fixture,['wealthProof']);
  else assert(!actual.hmk.creation.completed[13]);
  assert.deepEqual(actual.hmk.creation.skillDP,original.skillDP);
  counters.estrangement++;
 }
}
for(const fixture of native){
 const h=fixture.hmk,c0=h.creation,v0=c0.values;
 for(const roll of ranges(100)){
  const realm=tables.realms.find(([last])=>roll<=last)[1];
  const next=patch(fixture,5,{birthRegion:h.birthRegion,regionRoll:roll});
  const c=next.hmk.creation;
  assert.equal(next.hmk.birthplace,realm);
  if(realm===h.birthplace)same(next,fixture,['wealthProof','gmBonusLanguageProof','backgroundCityLanguageDistribution','folkLanguageDistribution']);
  else for(const i of [6,7,8,12,13,14])assert(!c.completed[i]);
  assert.deepEqual(c.attributeProof,c0.attributeProof);
  counters.nativeRealm++;
 }
 for(const die of [20,100])for(const roll of ranges(die)){
  const cls=tables.classes[tables.classEnds[die].findIndex(x=>roll<=x)];
  const next=patch(fixture,6,{classDie:die,classRoll:roll});
  assert.equal(next.hmk.socialClass,cls);
  if(cls===h.socialClass)same(next,fixture,['parentOccupationProof','wealthProof','startingElixirProof']);
  else for(const i of [7,8,12,13,14])assert(!next.hmk.creation.completed[i]);
  counters.nativeClass++;
 }
 for(const roll of ranges(100)){
  const p=parentOccupationFromRoll({society:'Kúzhan',socialClass:h.socialClass,roll,classDie:v0.classDie,classRoll:v0.classRoll});
  if(p.name!==h.familyOccupation||p.urbanChance!==v0.parentOccupationProof.urbanChance)continue;
  const next=patch(fixture,7,{parentOccupationRoll:roll});
  same(next,fixture,['wealthProof','backgroundCityLanguageDistribution','familyWeaponcrafterType']);
  assert.deepEqual(next.hmk.creation.skillDP,c0.skillDP);
  counters.equivalentParentRoll++;
 }
}
console.log(JSON.stringify({status:'PASS',fixtures:fixtures.length,native:native.length,...counters},null,2));
