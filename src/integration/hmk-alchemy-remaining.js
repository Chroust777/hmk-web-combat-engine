import {healingBase} from '../rules/healing.js';
import {exposureHealing} from '../rules/ailments.js';
import {successLevel} from '../rules/tests.js';
import {alchemyElixirStrength} from './hmk-alchemy-decay.js';
import {initialCombatState,validateCombatState,applyConfirmedAstralReembodiment} from './persistent-combat-state.js';
import {ALCHEMY_DAY,REMAINING_ALCHEMY_NAMES,REMAINING_ALCHEMY_INSTANT,PSYCHE_ALCHEMY_TRAITS,checkRemaining,remainingActionOutcome} from './hmk-alchemy-remaining-rules.js?v=94.361';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function remainingActionRows(journal,campaignId,useId,minute){
 return journal.filter(row=>row.calendarCampaignId===campaignId&&row.campaignMinute<=minute&&
  row.calendarAlchemyRemainingAction?.useId===useId);
}
export function remainingAlchemyCondition(journal,campaignId,actorId,minute){
 return journal.flatMap(row=>{
  const use=row.calendarAlchemyImbibing;
  if(row.calendarCampaignId!==campaignId||row.campaignMinute>minute||use?.targetId!==actorId||
   !REMAINING_ALCHEMY_NAMES.includes(use.elixirName)||use.finalAS<=0)return [];
  const name=use.elixirName,steps=remainingActionRows(journal,campaignId,row.id,minute);
  if(REMAINING_ALCHEMY_INSTANT.includes(name)){
   if(name==='Dreamwalk'&&steps.some(step=>step.calendarAlchemyRemainingAction.action==='reembody'))return [];
   const reduced=journal.filter(entry=>entry.calendarCampaignId===campaignId&&entry.campaignMinute<=minute)
    .reduce((amount,entry)=>{
     const effect=entry.calendarAlchemyImbibing?.physicEffects?.find(part=>part.sourceUseId===row.id);
     return effect?Math.max(0,amount-effect.asBefore+effect.asAfter):amount;
    },use.finalAS);
   if(name==='Wakefulness'&&minute>=row.campaignMinute+reduced*ALCHEMY_DAY)return [];
   const as=name==='Dreamwalk'?Math.max(1,reduced):name==='Sustenance'?sustenanceBalance(journal,campaignId,row,minute):reduced;
   return as>0?[{row,use,steps,name,as}]:[];
  }
  const state=alchemyElixirStrength(journal,campaignId,use.finishId,minute);
  if(!state.activeTemporary||state.imbibingId!==row.id)return [];
  return [{row,use,steps,name,as:state.currentAS,decayDue:state.nextDueMinute<=minute}];
 });
}
export // Find the first complete 24-hour window without Wakefulness. A Physic
// reduction can end protection at its own minute, never retroactively.
function nextUnprotectedSleeplessMinute(journal,campaignId,actorId,earliestEnd){
 const records=journal.filter(row=>row.calendarCampaignId===campaignId&&Number.isSafeInteger(row.campaignMinute))
  .sort((a,b)=>a.campaignMinute-b.campaignMinute);
 let due=earliestEnd;
 for(const row of records){
  const start=row.campaignMinute,use=row.calendarAlchemyImbibing;
  if(start>=due)break;
  if(use?.elixirName!=='Wakefulness'||use.targetId!==actorId||!(use.finalAS>0))continue;
  let as=use.finalAS,end=start+as*ALCHEMY_DAY;
  for(const entry of records){
   if(entry.campaignMinute<start)continue;
   if(entry.campaignMinute>=end)break;
   const reduction=entry.calendarAlchemyImbibing?.physicEffects?.find(effect=>effect.sourceUseId===row.id);
   if(!reduction)continue;
   as=Math.max(0,as-reduction.asBefore+reduction.asAfter);
   end=Math.min(end,Math.max(entry.campaignMinute,start+as*ALCHEMY_DAY));
  }
  if(end>start&&end>due-ALCHEMY_DAY)due=end+ALCHEMY_DAY;
 }
 return due;
}
export function sustenanceBalance(journal,campaignId,source,minute){
 const use=source.calendarAlchemyImbibing;
 let balance=use.finalAS;
 for(const row of journal){
  if(row.calendarCampaignId!==campaignId||row.campaignMinute>minute)continue;
  const food=row.calendarNutritionDay?.activityNeeds?.alchemyFood?.find(part=>part.useId===source.id)?.days??0;
  const physic=row.calendarAlchemyImbibing?.physicEffects?.find(effect=>effect.sourceUseId===source.id);
  balance=physic?Math.max(0,balance-physic.asBefore+physic.asAfter):Math.max(0,balance-food);
 }
 return balance;
}
export function dreamwalkSources(journal,campaignId,actorId,minute){
 return journal.filter(row=>row.calendarCampaignId===campaignId&&row.campaignMinute<=minute&&
  row.calendarAlchemyImbibing?.targetId===actorId&&row.calendarAlchemyImbibing.elixirName==='Dreamwalk'&&
  row.calendarAlchemyImbibing.finalAS>0&&!remainingActionRows(journal,campaignId,row.id,minute).some(step=>step.calendarAlchemyRemainingAction.action==='reembody'));
}
export function createRemainingAlchemyAction({journal,campaignId,actorId,minute,useId,action,input={},gmConfirmed=false}){
 const source=remainingAlchemyCondition(journal,campaignId,actorId,minute).find(item=>item.row.id===useId);
 checkRemaining(gmConfirmed&&source&&!source.decayDue,'potvrďte skutečný úkon a vyřešte případný splatný Decay.');
 const {row,use,steps,name,as}=source;
 const last=steps.at(-1)?.calendarAlchemyRemainingAction;
 const repeatable=['fate','casting','shock','shout','absorb','sensing'].includes(action);
 if(repeatable){
  checkRemaining(typeof input.reference==='string'&&input.reference.trim().length>=2&&input.reference.length<=160,
   'uveďte jednoznačné označení skutečného hodu, scény nebo události.');
  checkRemaining(!steps.some(step=>step.calendarAlchemyRemainingAction.action===action&&
   step.calendarAlchemyRemainingAction.input.reference===input.reference.trim()),'tento úkon už je uložen.');
 }
 if(name==='Ghostsight'){
  const shift=steps.findLast(step=>['astral','physical'].includes(step.calendarAlchemyRemainingAction.action))?.calendarAlchemyRemainingAction;
  if(action==='astral')checkRemaining(shift?.action!=='astral','astrální pohled již probíhá.');
  if(action==='sensing'||action==='physical')checkRemaining(shift?.action==='astral'&&whole(input.rounds,0,shift.effect.maxRounds)&&
   minute<=shift.minute+Math.ceil(shift.effect.maxRounds/12),'potvrďte kola v rámci aktuálního astrálního pohledu.');
  if(action==='sensing')checkRemaining(typeof input.note==='string'&&input.note.trim().length>0&&input.note.length<=240,
   'doplňte potvrzený výsledek Spirit Sensing.');
 }
 if(name==='Might'){
  if(action==='burst')checkRemaining(last?.action!=='burst','předchozí posílení ještě běží.');
  if(action==='end-burst')checkRemaining(last?.action==='burst'&&input.rounds===last.effect.rounds&&
   minute>=last.minute&&minute<=last.minute+Math.ceil(input.rounds/12),'potvrďte konec po všech kolech Might.');
 }
 if(name==='Dreamwalk')checkRemaining(minute<=row.campaignMinute+Math.ceil(as/12),'nejprve zaznamenejte návrat v původním termínu Dreamwalk.');
 if(name==='Shout')checkRemaining(Array.isArray(input.targets)&&new Set(input.targets.map(t=>t.actorId)).size===input.targets.length&&
  input.targets.every(t=>typeof t.actorId==='string'&&t.actorId&&t.actorId!==actorId&&Number.isFinite(t.distance)&&t.distance>=0&&t.distance<=30&&
   whole(t.d100,1,100)&&whole(t.eml,-1000000,1000)),'vyberte cíle do 30 ft a skutečný Shock d100 každého cíle.');
 const normalized={...input,...(repeatable?{reference:input.reference.trim()}:{})};
 const {effect,loss,asAfter}=remainingActionOutcome(name,as,action,normalized);
 if(name==='Shout')effect.targets=normalized.targets.map(target=>({...target,
  level:remainingShoutLevel(target.d100,target.eml)}));
 return {campaignId,actorId,minute,useId,finishId:use.finishId,name,action,input:normalized,
  asBefore:as,asAfter,loss,effect,gmConfirmed:true};
}
export function remainingShoutLevel(roll,eml){
 return ['CF','F','S','CS'][successLevel(roll,eml)];
}
export function validateRemainingAlchemy(journal){
 const prior=[];
 for(const row of journal){
  const proof=row.calendarAlchemyRemainingAction,ill=row.calendarAlchemyRemainingIll,healing=row.calendarAlchemyRemainingHealing;
  if(ill){
   const use=prior.find(x=>x.id===ill.useId)?.calendarAlchemyImbibing;
   const trigger=prior.find(x=>x.id===ill.triggerId)?.calendarAlchemyImbibing;
   const plan=ill.useId===ill.triggerId?use?.illEffect:trigger?.profusionIllEffects?.find(x=>x.sourceUseId===ill.useId)?.plan;
   checkRemaining(ill.campaignId===row.calendarCampaignId&&ill.minute===row.campaignMinute&&trigger?.minute===ill.minute&&
    ill.targetId===row.characterId&&use?.targetId===ill.targetId&&trigger?.targetId===ill.targetId&&ill.name===use.elixirName&&
    same(ill.plan,plan)&&!prior.some(x=>x.calendarAlchemyRemainingIll?.useId===ill.useId&&x.calendarAlchemyRemainingIll.triggerId===ill.triggerId)&&
    (plan.kind!=='exposure-penalty'||whole(ill.hpD6,1,6)&&ill.dueMinute===ill.minute+ill.hpD6*ALCHEMY_DAY)&&
    (plan.kind!=='psyche-impulse'||whole(ill.d10,1,10)&&ill.trait===PSYCHE_ALCHEMY_TRAITS[ill.d10-1]&&
     (ill.d10Origin===undefined||['manual','cryptographic-software-die'].includes(ill.d10Origin))),
    'neplatný doklad Ill Effect.');
  }
  if(healing)checkRemaining(healing.campaignId===row.calendarCampaignId&&healing.actorId===row.characterId&&
   healing.minute===row.campaignMinute&&same(healing,createRemainingAlchemyHealing({...healing,journal:prior})),
   'neplatný doklad Healing.');
  if(row.calendarAlchemyRemainingUse){
   const use=row.calendarAlchemyImbibing,trait=row.calendarAlchemyRemainingUse;
   const startId=prior.find(x=>x.id===use?.finishId)?.calendarAlchemyFinish?.startId;
   const recipeTrait=prior.find(x=>x.id===startId)?.calendarAlchemyStart?.passionTrait;
   checkRemaining(use?.elixirName==='Passion'&&use.finalAS>0&&typeof trait.trait==='string'&&trait.trait.length>=2&&trait.trait.length<=80&&
    trait.intensity==='Disorder'&&trait.fromPreparation===!!recipeTrait&&(!recipeTrait||trait.trait===recipeTrait),'Passion neodpovídá receptu.');
  }
  if(proof)checkRemaining(row.calendarCampaignId===proof.campaignId&&row.campaignMinute===proof.minute&&
   row.characterId===proof.actorId&&same(proof,createRemainingAlchemyAction({...proof,journal:prior})),
   'poškozený nebo duplicitní záznam účinku.');
  prior.push(row);
 }
 const illnesses=new Set(journal.filter(row=>row.calendarAlchemyRemainingIll)
  .map(row=>{const p=row.calendarAlchemyRemainingIll;return p.triggerId+'\0'+p.useId;}));
 for(const row of journal){
  const use=row.calendarAlchemyImbibing;
  if(!use)continue;
  if(use.elixirName==='Passion'&&use.finalAS>0)checkRemaining(row.calendarAlchemyRemainingUse,'chybí skutečný Passion trait.');
  if(REMAINING_ALCHEMY_NAMES.includes(use.elixirName)&&use.illEffect&&!use.illEffect.kind.endsWith('weariness'))
   checkRemaining(illnesses.has(row.id+'\0'+row.id),'chybí počáteční Ill Effect.');
  for(const effect of use.profusionIllEffects??[])if(effect.kind==='remaining-ill')
   checkRemaining(illnesses.has(row.id+'\0'+effect.sourceUseId),'chybí Ill Effect ze souběhu.');
 }
}
export function assertRemainingAlchemyAppendOnly(before,after){
 const current=new Map(after.map(row=>[row.id,row]));
 for(const row of before)if(row.calendarAlchemyRemainingAction||row.calendarAlchemyRemainingIll||row.calendarAlchemyRemainingHealing||row.calendarAlchemyNutritionAural)checkRemaining(same(row,current.get(row.id)),'historii účinků nelze přepsat.');
}

export function remainingAuralChange({state,arcane,levels,eventId,minute,useId,absorbed=0}){
 const next=structuredClone(state??initialCombatState()),magic=structuredClone(arcane??{});
 const before=magic.auralShockLevels??0,after=before+levels-absorbed;
 checkRemaining(whole(after,0,99)&&whole(next.fatigue.otherWeakness+(levels-absorbed)*5,0,99999)&&
  next.shock!=='KIA'&&!next.events.some(event=>event.id===eventId),'neplatná změna Aural Shock.');
 magic.auralShockLevels=after;
 next.fatigue.otherWeakness+=(levels-absorbed)*5;
 next.events.push({id:eventId,type:'hmk-alchemy-remaining-aural',round:Math.max(1,next.lastRound),
  details:{auralShock:levels,absorbed,auralBefore:before,auralAfter:after,calendarMinute:minute,sourceEventId:useId}});
 validateCombatState(next);return {state:next,arcane:magic};
}
export function resolveDreamwalkReturn(state,proof,eventId){
 return applyConfirmedAstralReembodiment({state,round:Math.max(1,state.lastRound),eventId,
  proof:{format:'hmk-reembodiment-audited-v1',gmConfirmed:true,...proof.effect,sourceId:proof.useId,
   d100:proof.input.d100,spiritML:proof.input.spiritML,adjustedSL:proof.effect.level,secondarySuccess:proof.effect.secondarySuccess??false}}).state;
}

/** Aqua replaces the water requirement for only the overlap of a verified
 * effect with the accounting interval. Actual carried water is separate. */
function nutritionAuralRows(journal,campaignId,actorId){
 return journal.filter(row=>row.calendarCampaignId===campaignId&&row.characterId===actorId&&
  row.calendarAlchemyNutritionAural);
}
export function auralNutritionSuspension(journal,campaignId,actorId,start,end){
 const rows=nutritionAuralRows(journal,campaignId,actorId);
 const atStart=rows.findLast(row=>row.campaignMinute<=start)?.calendarAlchemyNutritionAural.paused??false;
 const within=rows.filter(row=>row.campaignMinute>start&&row.campaignMinute<end);
 const transitions=new Map(within.map(row=>[row.campaignMinute,row.calendarAlchemyNutritionAural.paused]));
 return {atStart,transitions};
}
export function recordAlchemyNutritionAural(journal,campaignId,minute,actors,idFactory,stamp){
 const recipients=new Set(journal.filter(row=>row.calendarCampaignId===campaignId&&row.campaignMinute<=minute&&
  row.calendarAlchemyImbibing?.finalAS>0&&['Aqua','Sustenance'].includes(row.calendarAlchemyImbibing.elixirName))
  .map(row=>row.calendarAlchemyImbibing.targetId));
 for(const actor of actors){
  if(!recipients.has(actor.id))continue;
  const paused=actor.hmk?.arcane?.auralShockLevels>0;
  const previous=nutritionAuralRows(journal,campaignId,actor.id).at(-1);
  if(minute<(previous?.campaignMinute??0)||paused===(previous?.calendarAlchemyNutritionAural.paused??false))continue;
  journal.push({id:idFactory(),calendarCampaignId:campaignId,characterId:actor.id,campaignMinute:minute,createdAt:stamp(),
   title:'Alchymie · Aural Shock',body:(paused?'Pozastavení':'Obnovení')+' účinků pro denní výživu a vodu.',
   calendarAlchemyNutritionAural:{paused,sourcePage:270}});
 }
}
export function validateAlchemyNutritionAural(journal){
 const states=new Map();
 for(const row of journal){
  const entry=row.calendarAlchemyNutritionAural;
  if(!entry)continue;
  const key=JSON.stringify([row.calendarCampaignId,row.characterId]);
  const last=states.get(key);
  checkRemaining(row.calendarCampaignId&&row.characterId&&whole(row.campaignMinute,0,1e9)&&
   typeof entry.paused==='boolean'&&entry.sourcePage===270&&
   row.campaignMinute>=(last?.minute??0)&&entry.paused!==(last?.paused??false),
   'neplatné pořadí pozastavení účinku při Aural Shock.');
  states.set(key,{minute:row.campaignMinute,paused:entry.paused});
 }
}
export function aquaWaterNeed(journal,campaignId,actorId,start,end,normal){
 if(!journal.some(row=>row.calendarCampaignId===campaignId&&row.campaignMinute<end&&
  row.calendarAlchemyImbibing?.elixirName==='Aqua'&&row.calendarAlchemyImbibing.targetId===actorId))
  return {waterNeed:normal,aquaMinutes:0};
 const {atStart,transitions}=auralNutritionSuspension(journal,campaignId,actorId,start,end);
 const boundaries=new Set([start,end,...transitions.keys()]);
 for(const row of journal){
  if(row.calendarCampaignId!==campaignId||row.campaignMinute<=start||row.campaignMinute>=end)continue;
  const use=row.calendarAlchemyImbibing,decay=row.calendarAlchemyDecay,cast=row.calendarAlchemyNeutralCast;
  if(use?.elixirName==='Aqua'&&use.targetId===actorId||use?.elixirName==='Physic'||decay||cast?.spell==='Dispel')boundaries.add(row.campaignMinute);
 }
 const times=[...boundaries].sort((a,b)=>a-b);
 let minutes=0;
 let paused=atStart;
 for(let i=0;i<times.length-1;i++){
  paused=transitions.get(times[i])??paused;
  if(!paused&&remainingAlchemyCondition(journal,campaignId,actorId,times[i]).some(item=>item.name==='Aqua'&&!item.decayDue))minutes+=times[i+1]-times[i];
 }
 return {waterNeed:normal*(1-.75*minutes/(end-start)),aquaMinutes:minutes};
}

export function remainingAlchemyAilments(journal,campaignId,actorId,minute){
 const scoped=journal.filter(row=>row.calendarCampaignId===campaignId&&row.campaignMinute<=minute);
 return scoped.flatMap(row=>{
  const ill=row.calendarAlchemyRemainingIll;
  const shout=row.calendarAlchemyRemainingAction;
  const exposure=ill?.targetId===actorId&&ill.plan.kind==='exposure-penalty';
  const deafness=shout?.action==='shout'&&shout.effect.targets.some(t=>t.actorId===actorId);
  if(!exposure&&!deafness)return [];
  const last=scoped.findLast(entry=>entry.calendarAlchemyRemainingHealing?.originId===row.id&&entry.characterId===actorId)
   ?.calendarAlchemyRemainingHealing;
  if(last?.recovered)return [];
  const hp=exposure?ill.hpD6*ALCHEMY_DAY:10;
  return [{originId:row.id,name:exposure?ill.name:'Shout',attribute:exposure?ill.plan.attribute:'deafness',
   penalty:exposure?ill.plan.penalty:null,hp,hr:last?.hrAfter??5,nextMinute:last?.nextMinute??row.campaignMinute+hp}];
 });
}
export function createRemainingAlchemyHealing({journal,campaignId,actorId,minute,originId,endurance,will,d100,gmConfirmed}){
 const illness=remainingAlchemyAilments(journal,campaignId,actorId,minute).find(x=>x.originId===originId);
 checkRemaining(gmConfirmed&&illness?.nextMinute===minute&&whole(endurance,1,99)&&whole(will,1,99)&&whole(d100,1,100),
  'Healing vyžaduje správný termín, END, WIL a skutečný d100.');
 const hb=healingBase({endurance,will}),sl=successLevel(d100,hb*illness.hr);
 const result=exposureHealing({healingRate:illness.hr,sl}),hrAfter=Math.min(6,result.healingRate);
 return {campaignId,actorId,minute,originId,endurance,will,d100,hb,hrBefore:illness.hr,hrAfter,
  level:['CF','F','S','CS'][sl],recovered:hrAfter===6,
  nextMinute:hrAfter===6?null:minute+(result.skipNext?2:1)*illness.hp,gmConfirmed:true};
}
export function remainingAlchemyShockPenalty(journal,campaignId,actorId,minute){
 return Math.max(0,...remainingAlchemyAilments(journal,campaignId,actorId,minute)
  .filter(x=>x.attribute==='shock-roll').map(x=>x.penalty));
}
export function mightStrengthBonus(journal,campaignId,actorId,minute){
 return remainingAlchemyCondition(journal,campaignId,actorId,minute).some(source=>{
  if(source.name!=='Might'||source.decayDue)return false;
  const last=source.steps.at(-1)?.calendarAlchemyRemainingAction;
  return last?.action==='burst'&&minute<=last.minute+Math.ceil(last.effect.rounds/12);
 })?4:0;
}
export function requireRemainingAlchemyTime(journal,campaignId,actors,before,after){
 if(after<=before)return;
 for(const actor of actors){
  if(actor.hmk?.healthState?.shock==='KIA')continue;
  const dream=dreamwalkSources(journal,campaignId,actor.id,before)[0];
  const pending=remainingAlchemyCondition(journal,campaignId,actor.id,before).find(s=>{
   if(s.name!=='Might'&&s.name!=='Ghostsight')return false;
   const last=s.steps.findLast(r=>r.calendarAlchemyRemainingAction.action!=='sensing')?.calendarAlchemyRemainingAction;
   return (last?.action==='burst'||last?.action==='astral')&&
    after>last.minute+Math.ceil((last.effect.rounds??last.effect.maxRounds)/12);
  });
  const disease=remainingAlchemyAilments(journal,campaignId,actor.id,before).find(x=>x.nextMinute<after);
  checkRemaining(!dream||after<=dream.campaignMinute+Math.ceil(dream.calendarAlchemyImbibing.finalAS/12),
   'nejdřív zapište Reembodiment po Dreamwalk.');
  checkRemaining(!pending,'nejdřív zapište konec posílení Might nebo návrat pohledu Ghostsight.');
  checkRemaining(!disease,'nejdřív vyřešte Healing účinku '+(disease?.name??'')+'.');
 }
}
