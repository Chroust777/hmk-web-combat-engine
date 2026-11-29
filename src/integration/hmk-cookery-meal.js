import {healingBase} from '../rules/healing.js';
import {cookeryEffect994} from './hmk-skill-crafts-600.js';
import {resolveSkillTest} from './hmk-skill-test-engine.js';
import {fateRoll93866,fateSkillResult93866} from './hmk-fate-routine-93866.js';

export function cookeryNauseaTest({endurance,will,roll,fate=null}){
 if(![endurance,will].every(n=>Number.isSafeInteger(n)&&n>0))
  throw Error('Strávník potřebuje doložené END a WIL.');
 const hb=healingBase({endurance,will});
 const original=resolveSkillTest({ml:hb*5,roll});
 const result=fate?fateSkillResult93866(original,fate):original;
 return {hb,eml:original.eml,roll,originalLevel:original.level,level:result.level,nauseated:result.sl<2};
}

export function isPersuasionSkill(name){
 return /^(Charm|Command|Discourse|Guile|Theatrics)(?:\s*(?:\(|:)|$)/.test(name||'');
}

export function cookeryPersuasionContext(row,campaignId,minute,actorId){
 const meal=row?.calendarCookeryMeal;
 if(!meal||row.calendarCampaignId!==campaignId||!Number.isSafeInteger(minute)||minute<row.campaignMinute||minute>=meal.endMinute||
  (actorId!==row.characterId&&actorId!==meal.hostId))return null;
 return {sourceId:row.id,modifier:cookeryEffect994(meal.sv).persuasion};
}

const sameEvent=(a,b)=>a.calendarCampaignId===b.calendarCampaignId&&a.campaignMinute<=b.campaignMinute;
const assert=(ok,message)=>{if(!ok)throw Error(message);};
const isId=value=>typeof value==='string'&&value.length>0;

export function validateCookeryMeals(journal){
 const rows=new Map(),served=new Set(),tested=new Map();
 for(const row of journal){
  const meal=row.calendarCookeryMeal,check=row.calendarCookeryNausea,{id,characterId,campaignMinute}=row;
  if(meal){
   const source=rows.get(meal.sourceId),start=rows.get(source?.calendarSkillProjectSV591?.startId);
   const proof=source?.skillTestProof;
   assert(!check&&source&&start?.calendarSkillProjectStart591?.kind==='cookery'&&sameEvent(source,row)&&
    source.characterId===characterId&&!served.has(source.id)&&meal.sv===(proof?.a??proof?.result)?.sv&&
    Number.isSafeInteger(meal.endMinute)&&meal.endMinute>campaignMinute&&
    (meal.hostId===null||isId(meal.hostId))&&Array.isArray(meal.dinerIds)&&
    new Set(meal.dinerIds).size===meal.dinerIds.length&&meal.dinerIds.every(isId)&&
    meal.dinerIds.length<=Number(start.calendarSkillProjectStart591.scope)&&
    (!cookeryEffect994(meal.sv).nauseaCheck||meal.dinerIds.length>0),
   'Cookery: jídlo vyžaduje uložený Cookery SV a skutečné účastníky.');
   served.add(source.id);
  }
  if(check){
   const source=rows.get(check.mealId),service=source?.calendarCookeryMeal;
   const diners=tested.get(check.mealId)??new Set();
   assert(service&&sameEvent(source,row)&&cookeryEffect994(service.sv).nauseaCheck&&
    service.dinerIds.includes(characterId)&&!diners.has(characterId)&&['manual','software'].includes(check.rollOrigin),
   'Cookery: opakovaný nebo nedoložený hod strávníka.');
   const fate=check.fate;
   if(fate){
    const expectedFate=fateRoll93866({...fate,csChoice:fate.csChoice??1});
    assert(fate.skill==='Healing Base'&&fate.actorId===characterId&&
     Object.keys(expectedFate).every(key=>expectedFate[key]===fate[key]),
     'Cookery: Fate neodpovídá hodu strávníka.');
   }
   const expected=cookeryNauseaTest({...check,roll:check.result?.roll});
   assert(Object.keys(expected).every(key=>expected[key]===check.result[key]),
    'Cookery: hod proti nevolnosti neodpovídá HB × 5.');
   diners.add(characterId);
   tested.set(check.mealId,diners);
  }
  const proof=row.skillTestProof;
  for(const [context,actorId,skill] of [[proof?.cookeryA,characterId,proof?.skills?.[0]],[proof?.cookeryB,proof?.opponentId,proof?.skills?.[1]]]){
   if(!context)continue;
   const expected=cookeryPersuasionContext(rows.get(context.sourceId),row.calendarCampaignId,campaignMinute,actorId);
   assert(expected&&isPersuasionSkill(skill)&&context.modifier===expected.modifier,'Cookery: úprava Persuasion vyžaduje skutečné probíhající jídlo.');
  }
  rows.set(id,row);
 }
}

export function assertCookeryAppendOnly(previous,next){
 const rows=new Map(next.map(row=>[row.id,row]));
 for(const row of previous){
  if(!row.calendarCookeryMeal&&!row.calendarCookeryNausea)continue;
  assert(JSON.stringify(row)===JSON.stringify(rows.get(row.id)),
   'Cookery: potvrzený doklad o jídle nebo nevolnosti nelze změnit.');
 }
}
