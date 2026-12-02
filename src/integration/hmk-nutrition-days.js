import {gmCalendarCancellationMatches} from './hmk-calendar-gm-cancellation.js';
/** HMK 1.2 p.186: proof-based daily nutrition accounting, not a fabricated
 * inventory or completed malnutrition Course Roll. The GM explicitly opts
 * characters into a Foraging-only provisioning profile. Those without an
 * attested sole source are NOT automatically declared hungry or thirsty.
 * Only the GM's clock mutation closes a 24-hour interval. Receipts and
 * shortages are atomic; the daily ledger never advances the clock.
 */
import {shelteredOrProvisionedMinutes,pcShelteredStayAt} from './hmk-pc-sheltered-stay-93730.js';
import {availableSupplyLots,createSupplyUse} from './hmk-foraging-supply-ledger.js';
import {foragedCarriedFood,createForagingCarryEat} from './hmk-foraging-carried-food.js';
import {assertExclusiveForagingProven} from './hmk-inventory-provisions.js';
import {availableRationLots,createPhysicalRationUse,projectCampaignRationInventory} from './hmk-physical-ration-ledger.js';
import {availablePhysicalWater,createPhysicalWaterUse} from './hmk-physical-water-ledger.js';
import {dailyNutritionNeeds} from './hmk-nutrition-activity.js';
import {isStableAnimalProfile93813} from './hmk-character-registry-separation-93813.js';
import {animalAccessForDay,animalLoadedItemAt,ANIMAL_USE_FORMAT} from './hmk-nutrition-animal-access.js';
export const NUTRITION_POLICY_FORMAT='hmk-nutrition-policy-v1';
export const NUTRITION_DAY_FORMAT='hmk-nutrition-day-v1';
export const NUTRITION_PROVISION_SWITCH_FORMAT='hmk-nutrition-provision-switch-v1';
const DAY=1440;
const check=(v,m)=>{if(!v)throw Error(m)};
const validMinute=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000000;
const ration=x=>[0.5,1,2].includes(x);
const round=x=>Math.round(x*2)/2;
const exactWater=x=>Math.round(x*1e6)/1e6;
const accountingRound=(unit,needs)=>unit==='waterDays'&&needs?.aquaMinutes?exactWater:round;
const policyEntries=(journal=[],campaignId)=>journal.filter(x=>x.calendarCampaignId===campaignId&&x.calendarNutritionPolicy?.format===NUTRITION_POLICY_FORMAT);
/** Timed GM supply attestation. This is NOT a new 24h policy: the current
 * nutrition day stays whole and the GM-covered minutes are counted at closure. */
export function gmProvisionedAt(journal=[],campaignId,actorId,minute=Infinity){
 const base=policyEntries(journal,campaignId).filter(r=>r.characterId===actorId&&r.campaignMinute<=minute).at(-1);
 const latest=[...journal].reverse().find(r=>r.calendarCampaignId===campaignId&&r.characterId===actorId&&
  r.calendarNutritionProvisionSwitch?.format===NUTRITION_PROVISION_SWITCH_FORMAT&&r.campaignMinute<=minute&&
  (!base||r.campaignMinute>=base.campaignMinute));
 return latest?latest.calendarNutritionProvisionSwitch.provisioned:!!base?.calendarNutritionPolicy.gmProvisioned;
}
export function createNutritionProvisionSwitch({campaignId,actorId,minute,provisioned}={}){
 check(typeof campaignId==='string'&&campaignId&&typeof actorId==='string'&&actorId&&validMinute(minute)&&typeof provisioned==='boolean',
  'Změna zásobování vyžaduje doloženou postavu, čas a nové rozhodnutí GM.');
 return {format:NUTRITION_PROVISION_SWITCH_FORMAT,campaignId,actorId,minute,provisioned,sourcePages:[186]};
}
export function gmProvisionedMinutes(journal=[],campaignId,actorId,policyRow,start,end){
 check(end>start&&end-start===DAY,'Časový výpočet jídla a pití vyžaduje úplný 24h účet.');
 // Original GM-provisioned switches and new timestamped PC safe stay may
 // overlap. Count their UNION by minute; never double-charge or invent stock.
 const gmAt=(minute)=>{
  let state=!!policyRow.calendarNutritionPolicy.gmProvisioned;
  for(const row of journal){
   if(row.calendarCampaignId!==campaignId||row.characterId!==actorId||
      row.calendarNutritionProvisionSwitch?.format!==NUTRITION_PROVISION_SWITCH_FORMAT||
      row.campaignMinute<policyRow.campaignMinute||row.campaignMinute>minute)continue;
   state=row.calendarNutritionProvisionSwitch.provisioned;
  }
  return state;
 };
 return shelteredOrProvisionedMinutes(journal,campaignId,actorId,start,end,gmAt);
}

/** Ration quantities use HMK half-day units, but the exact elapsed minutes
 * are retained for the GM audit. Multiple switches never round separately. */
export function gmProvisionedQuantity(journal=[],campaignId,actorId,policyRow,start,end,need){
 return Math.min(need,Math.max(0,(ration(need)?round:exactWater)(need*gmProvisionedMinutes(journal,campaignId,actorId,policyRow,start,end)/DAY)));
}
/** The shelter attestation and the separate GM-supply switch describe two
 * independent sources of real provisioning. Their UI is one effective
 * yes/no indication, but the immutable receipts must never be duplicated. */
export function effectivelyProvisionedAt(journal=[],campaignId,actorId,minute=Infinity){
 return pcShelteredStayAt(journal,campaignId,actorId,minute)||gmProvisionedAt(journal,campaignId,actorId,minute);
}
/** Preview the *earliest possible* new Healing obligation when an already
 * malnourished character has enough confirmed intake or continuing GM
 * access for the next FULL nutrition day. This is a forecast only, not a new injury, ration or die.
 * It prevents a calendar showing only the old distant Advance while a closer
 * daily Healing becomes mandatory at the next 24h closure. */
export function projectedVerifiedMalnutritionHealingMinute(journal=[],campaignId,actorId,now,kind,originalDueMinute,
 {inventory=[],characters=[]}={}){
 if(!['starvation','thirst'].includes(kind)||!validMinute(now)||!validMinute(originalDueMinute))return null;
 const current=activeNutritionPolicies(journal,campaignId,[actorId])[0];
 if(!current)return null;
 const p=current.calendarNutritionPolicy;
 const last=dayRecords(journal,campaignId,actorId).filter(x=>x.calendarNutritionDay.policyId===current.id).at(-1);
 const start=last?.calendarNutritionDay.endMinute??current.campaignMinute,end=start+DAY;
 if(start>now||end<=now||end>=originalDueMinute)return null;
 const needs=p.autoNeeds===true?dailyNutritionNeeds({journal,campaignId,actorId,policyId:current.id,startMinute:start,endMinute:end}):
  {foodNeed:p.foodNeed,waterNeed:p.waterNeed};
 const need=kind==='starvation'?needs.foodNeed:needs.waterNeed;
 const unit=kind==='starvation'?'foodDays':'waterDays';
 const witnessed=consumeBeforeDay(journal,actorId,campaignId,start,now,unit,start===current.campaignMinute);
 const covered=gmProvisionedQuantity(journal,campaignId,actorId,current,start,end,need);
 // Owner's dated, edible and accessible supplies are consumed automatically
 // by the existing 24h executor. The same read-only evidence may therefore
 // anticipate its Healing deadline without a separate "I ate" click.
 const personal=personalNutritionStock({journal,inventory},campaignId,actorId,start,end,now);
 return accountingRound(unit,needs)(witnessed+covered+personal[unit])>=need?end:null;
}
export function activeNutritionPolicies(journal=[],campaignId,actorIds=null){
 const byActor=new Map(),allowed=actorIds?new Set(actorIds):null;
 for(const row of policyEntries(journal,campaignId))if(!allowed||allowed.has(row.characterId))byActor.set(row.characterId,row);
 return [...byActor.values()].filter(row=>row.calendarNutritionPolicy.enabled!==false).map(row=>({
  ...row,calendarNutritionPolicy:{...row.calendarNutritionPolicy,gmProvisioned:gmProvisionedAt(journal,campaignId,row.characterId)}
 }));
}
/** Explicitly confirmed source restriction, activity and climate. A different
 * carried ration source is not inferable from the Foraging supply ledger.
 */
export function createNutritionPolicy({campaignId,minute,actorId,foodNeed=1,waterNeed=1,foragingOnly=false,inventoryRations=false,inventoryWater=false,enabled=true,autoNeeds=false,gmProvisioned=false}={}){
 check(typeof campaignId==='string'&&campaignId&&validMinute(minute),'Denní režim potřebuje doložený čas kampaně');
 check(typeof actorId==='string'&&actorId,'Denní režim musí mít konkrétní postavu');
 check(ration(foodNeed)&&[0.5,1,2].includes(waterNeed)&&foodNeed<=1,'HMK 186: neplatný denní příděl');
 check(typeof autoNeeds==='boolean'&&(!autoNeeds||(foodNeed===1&&waterNeed===1)),'Automatický den vyžaduje běžný výchozí příděl 1/1');
 check(typeof gmProvisioned==='boolean'&&(!gmProvisioned||enabled===true),'GM zásobování může být jen aktivní režim');
 check(!gmProvisioned||(!foragingOnly&&!inventoryRations&&!inventoryWater),'GM zajištěné zásoby nesmějí vytvářet inventární ani Foraging výdej');
 check(typeof enabled==='boolean'&&typeof inventoryWater==='boolean'&&(!inventoryWater||inventoryRations===true),'Neplatný režim pitné vody');
 check(!enabled||gmProvisioned||(foragingOnly===true)!==(inventoryRations===true),'Vyžadováno doložení právě jednoho režimu: výhradně Foraging nebo vlastní fyzické příděly + Foraging');
 return {format:NUTRITION_POLICY_FORMAT,campaignId,minute,actorId,foodNeed,waterNeed,foragingOnly:enabled&&foragingOnly,enabled,
  ...(inventoryRations?{inventoryRations:true}:{}),...(inventoryWater?{inventoryWater:true}:{}),...(autoNeeds?{autoNeeds:true}:{}),...(gmProvisioned?{gmProvisioned:true}:{}),sourcePages:gmProvisioned?[186]:inventoryWater?[120,121,147,186]:inventoryRations?[120,147,186]:[147,186]};
}
const dayRecords=(journal,campaignId,actorId)=>journal.filter(x=>x.calendarCampaignId===campaignId&&x.characterId===actorId&&x.calendarNutritionDay?.format===NUTRITION_DAY_FORMAT);
/** A policy change is a dated source transition, not permission to erase
 * the unfinished old day's consumption or to reopen an already closed day.
 * HMK 186 has no arbitrary fractions of a 24-hour nutrition day. */
export function assertNutritionPolicyBoundary(journal=[],campaignId,actorId,atMinute){
 const previous=policyEntries(journal,campaignId).filter(x=>x.characterId===actorId).at(-1);
 if(!previous||previous.calendarNutritionPolicy.enabled===false)return true;
 const last=dayRecords(journal,campaignId,actorId).filter(x=>x.calendarNutritionDay.policyId===previous.id).at(-1);
 const start=last?.calendarNutritionDay.endMinute??previous.campaignMinute;
 check(atMinute===start || (atMinute>start&&(atMinute-start)%DAY===0),
  'Změnu zásobovacího režimu potvrďte na 24h hranici sledovaného dne; rozpracovaný den nelze zahodit.');
 return true;
}
/** First activation at a confirmed clock advance: existing character/campaign
 * policy decisions (including paused policies) are never overridden. No
 * inventory or medical result is fabricated by enrolling a member. */
export function enrollUnmonitoredNutrition(database,{fromMinute,idFactory,stamp}={}){
 const clock=database?.campaignClock;if(!clock)return [];
 check(validMinute(fromMinute)&&fromMinute<=clock.minute&&typeof idFactory==='function'&&typeof stamp==='function',
  'Automatické sledování potřebuje potvrzený výchozí čas');
 const campaignId=clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`;
 const registered=new Set(policyEntries(database.journal,campaignId).map(x=>x.characterId));
 const allowed=new Set(clock.characterIds??database.characters.map(x=>x.id));const added=[];
 // Canonical Stable veterinary actors are stored among characters for Health/Combat
 // identity, but must never be enrolled in HUMAN HMK 186 food/water courses.
 for(const actor of database.characters.filter(x=>allowed.has(x.id)&&!registered.has(x.id)&&!isStableAnimalProfile93813(x))){
  const proof=createNutritionPolicy({campaignId,minute:fromMinute,actorId:actor.id,
   autoNeeds:true,inventoryRations:true,inventoryWater:true});
  const row={id:idFactory(),characterId:actor.id,calendarCampaignId:campaignId,
   campaignMinute:fromMinute,createdAt:stamp(),title:'HMK · automatické sledování výživy',
   body:'Zahájeno při potvrzeném posunu času GM. Pouze skutečně doložené zdroje; bez fiktivního jídla či vody.',
   calendarNutritionPolicy:proof};
  database.journal.push(row);added.push(row);
 }
 return added;
}
/** Only genuinely carried assets are automatically reachable. Stock stored
 * on a stable animal or inside a chest remains owned but cannot be eaten
 * merely because the owner and the container exist in the same campaign.
 * Attested hand-off receipts are carried until explicitly relocated. */
function itemSlotAtMinute(database,campaignId,item,atMinute){
 // The inventory field is the CURRENT custody snapshot. Reconstruct an
 // earlier day's custody from immutable load/unload receipts, not from that
 // current snapshot (which might already reflect a later relocation).
 const events=(database.journal??[]).filter(j=>j.calendarCampaignId===campaignId&&
  j.stableHub574?.inventoryId===item.id&&
  ['inventory-load','inventory-unload'].includes(j.stableHub574.type));
 const recent=events.filter(j=>j.campaignMinute<=atMinute).at(-1);
 if(recent)return recent.stableHub574.type==='inventory-load'?'stable':'carried';
 const earliest=events.find(j=>j.campaignMinute>atMinute);
 if(earliest)return earliest.stableHub574.type==='inventory-load'?'carried':'stable';
 return item.slot;
}
function rationCustody(data,campaignId,actorId,itemId,start,end){
 const item=(data.inventory||[]).find(i=>i.id===itemId&&i.characterId===actorId);
 if(item&&['carried','main_hand','off_hand'].includes(itemSlotAtMinute(data,campaignId,item,end)))return null;
 const loaded=animalLoadedItemAt(data,campaignId,actorId,itemId,end);
 if(!loaded)return undefined;
 const access=animalAccessForDay(data,campaignId,actorId,loaded.animalId,start,end);
 return access?{animalId:loaded.animalId,loadId:loaded.loadId,accessId:access.id}:undefined;
}
function reachableFoodLots(database,campaignId,actorId,start,end){
 const inventory=new Map((database.inventory??[]).map(x=>[x.id,x]));
 return availableRationLots(database.journal,campaignId,actorId,end).flatMap(l=>{
  const item=inventory.get(l.itemId);
  if(!item)return database.journal.some(j=>j.id===l.sourceId&&j.calendarCampaignId===campaignId&&
    j.calendarInventoryRationTransfer?.recipientId===actorId&&j.calendarInventoryRationTransfer?.receivedItemId===l.itemId)?[{...l}]:[];
  if(item.characterId!==actorId)return [];
  const slot=itemSlotAtMinute(database,campaignId,item,end);
  if(['carried','main_hand','off_hand'].includes(slot))return [{...l}];
  if(slot!=='stable')return [];
  const animal=rationCustody(database,campaignId,actorId,l.itemId,start,end);
  return animal?[{...l,animal}]:[];
 });
}
function reachableWaterLots(database,campaignId,actorId,start,end,minimum=0.5){
 const inventory=new Map((database.inventory??[]).map(x=>[x.id,x]));
 return availablePhysicalWater(database.journal,campaignId,actorId,end,{minimum}).flatMap(l=>{
  const item=inventory.get(l.itemId);
  if(!item||item.characterId!==actorId)return [];
  const slot=itemSlotAtMinute(database,campaignId,item,end);
  if(slot==='carried')return [{...l}];
  if(slot!=='stable')return [];
  const animal=rationCustody(database,campaignId,actorId,l.itemId,start,end);
  return animal?[{...l,animal}]:[];
 });
}


/** Read-only coverage from CURRENT, individually assigned supplies. This is
 * deliberately not a new meal receipt: daily closing still posts the one
 * authoritative immutable debit. Storage outside the character's actual
 * custody never counts as portable food or water. */
export function personalNutritionStock(database,campaignId,actorId,start,end,atMinute){
 if(!database||!validMinute(atMinute)||!validMinute(start)||!validMinute(end)||end<=start)
  return {foodDays:0,waterDays:0,sourceIds:[]};
 const p=activeNutritionPolicies(database.journal||[],campaignId,[actorId])[0]?.calendarNutritionPolicy;
 if(!p)return {foodDays:0,waterDays:0,sourceIds:[]};
 const sourceIds=[];
 const food=p.inventoryRations===true||p.gmProvisioned===true?
  reachableFoodLots(database,campaignId,actorId,start,atMinute).filter(l=>l.expiresAt>=end):[];
 const foraged=p.inventoryRations===true||p.foragingOnly===true||p.gmProvisioned===true?
  foragedCarriedFood(database.journal||[],campaignId,atMinute).filter(l=>l.actorId===actorId&&(l.edibleRemaining??l.remaining)>=0.5&&!l.freshnessDue&&(!Number.isSafeInteger(l.freshUntilMinute)||l.freshUntilMinute>=end)):[];
 const water=p.inventoryWater===true||p.gmProvisioned===true?
  reachableWaterLots(database,campaignId,actorId,start,atMinute):[];
 for(const l of [...food,...foraged,...water])sourceIds.push(l.sourceId??l.sourceJournalId??l.fillId);
 return {foodDays:round(food.reduce((n,l)=>n+l.remaining,0)+foraged.reduce((n,l)=>n+(l.edibleRemaining??l.remaining),0)),
  waterDays:round(water.reduce((n,l)=>n+l.remaining,0)),sourceIds};
}

const consumeBeforeDay=(journal,actorId,campaignId,start,end,unit,includeStart=false)=>(unit==='waterDays'?exactWater:round)(journal.filter(x=>x.characterId===actorId&&x.calendarCampaignId===campaignId&&
 (includeStart?x.campaignMinute>=start:x.campaignMinute>start)&&x.campaignMinute<=end).reduce((n,x)=>n+
 (x.calendarForagingSupplyUse?.unit===unit&&x.calendarForagingSupplyUse.disposition==='consumed'&&x.calendarForagingSupplyUse.nutritionDayId===undefined?x.calendarForagingSupplyUse.quantity:0)+
 (unit==='foodDays'&&x.calendarForagingCarryEat?.nutritionDayId===undefined?x.calendarForagingCarryEat?.quantity||0:0)+
 // A separately witnessed physical ration/water use IS a meal/drink unless
 // its original evidence explicitly says the OWNER fed a STABLED ANIMAL.
 // Animal-care use belongs to the animal, not the owner's daily needs.
 (x.stableHub574?.type==='care'?0:unit==='foodDays'&&x.calendarInventoryRationUse?.nutritionDayId===undefined?
   x.calendarInventoryRationUse?.quantity||0:unit==='waterDays'&&x.calendarInventoryWaterUse?.nutritionDayId===undefined?
   x.calendarInventoryWaterUse?.quantity||0:0),0));
/** A deficit is **accounted**, not an applied medical ailment. The original
 * Starvation/Thirst onset, HR and Advance/Healing Rolls remain unresolved
 * until committed in the persistent ailment executor.
 */
export function nutritionRisk(journal=[],campaignId,actorId){
 const records=dayRecords(journal,campaignId,actorId).sort((a,b)=>a.calendarNutritionDay.endMinute-b.calendarNutritionDay.endMinute);
 const risks={starvation:false,thirst:false};
 for(const [unit,risk] of [['foodDays','starvation'],['waterDays','thirst']]){
  let zeros=0,halves=0;
  for(const row of records){const p=row.calendarNutritionDay,need=unit==='foodDays'?p.foodNeed:p.waterNeed,got=unit==='foodDays'?p.foodReceived:p.waterReceived;
   if(got>=need){zeros=0;halves=0;risks[risk]=false;continue;}
   if(got===0){zeros++;halves=0;}else if(got===need/2){halves++;zeros=0;}
   else {zeros=0;halves=0;}
   risks[risk]=zeros>=1||halves>=2;
  }
 }
 return risks;
}
/** When a common pool cannot cover several characters for one day, its
 * distribution is a GM choice, not something that follows from HMK or ID order.
 * Existing manual provisions are counted first; private dated stock is reserved
 * to its owner. Reject only a PARTIALLY sufficient common pool, not an empty
 * one (all short) nor a full one (all supplied). This preflight is read-only. */
function requireUnambiguousSharedAllocation(database,campaignId,cohort){
 if(cohort.length<2)return;
 const journal=database.journal;
 for(const unit of ['foodDays','waterDays']){
  const end=cohort[0].start+DAY;
  const demands=[];
  for(const c of cohort){
   const p=c.policy.calendarNutritionPolicy,actorId=c.policy.characterId;
   const assured=gmProvisionedQuantity(journal,campaignId,actorId,c.policy,c.start,end,p.autoNeeds===true?dailyNutritionNeeds({journal,campaignId,actorId,policyId:c.policy.id,startMinute:c.start,endMinute:end})[unit==='foodDays'?'foodNeed':'waterNeed']:p[unit==='foodDays'?'foodNeed':'waterNeed']);
   if(assured>0&&assured===p[unit==='foodDays'?'foodNeed':'waterNeed'])continue;
   const need=p.autoNeeds===true?dailyNutritionNeeds({journal,campaignId,actorId,policyId:c.policy.id,startMinute:c.start,endMinute:end}):{foodNeed:p.foodNeed,waterNeed:p.waterNeed};
   const required=unit==='foodDays'?need.foodNeed:need.waterNeed;
   const manual=Math.min(required,consumeBeforeDay(journal,actorId,campaignId,c.start,end,unit,c.start===p.minute));
   const amount=accountingRound(unit,need);
   let leftover=amount(required-manual-assured);
   const personal=unit==='foodDays'&&(p.inventoryRations===true||p.gmProvisioned===true)?
     (reachableFoodLots(database,campaignId,actorId,c.start,end).reduce((n,l)=>n+l.remaining,0)+
     foragedCarriedFood(journal,campaignId,end).filter(l=>l.actorId===actorId&&!l.freshnessDue&&(!Number.isSafeInteger(l.freshUntilMinute)||l.freshUntilMinute>=end)).reduce((n,l)=>n+(l.edibleRemaining??l.remaining),0)):
     unit==='waterDays'&&(p.inventoryWater===true||p.gmProvisioned===true)?
     reachableWaterLots(database,campaignId,actorId,c.start,end).reduce((n,l)=>n+l.remaining,0):0;
   leftover=amount(Math.max(0,leftover-Math.min(leftover,personal)));
   if(leftover>0)demands.push({actorId,quantity:leftover});
  }
  if(demands.length<2)continue;
  const total=round(demands.reduce((n,x)=>n+x.quantity,0));
  const shared=round(availableSupplyLots(journal,campaignId).filter(l=>l.unit===unit&&l.minute<=end)
    .reduce((n,l)=>n+l.remaining,0));
  if(shared>0&&shared<total)throw Error('Společných zásob '+(unit==='waterDays'?'pitné vody':'potravy')+
   ' je méně, než potřebují současně zásobované postavy. GM musí nejdříve přidělit dostupné dávky jednotlivým postavám ve Společném zásobování; nelze je automaticky přidělit podle pořadí ID.');
 }
}
/** Called ONLY inside the confirmed GM clock mutation. Works for multi-day
 * jumps; no reruns or duplicate debits after reload. Avoid future lots and
 * count existing manually recorded food/water first. */
export function finishDueNutritionDays(database,{idFactory,stamp}={}){
 const clock=database?.campaignClock;if(!clock)return [];
 check(typeof idFactory==='function'&&typeof stamp==='function','Nutriční účetnictví vyžaduje auditní identifikátory');
 const campaignId=clock.campaignId||`legacy:${clock.events?.[0]?.id||''}`;
 const members=new Set(clock.characterIds??database.characters.map(c=>c.id));
 // Honor historical append-only animal receipts, but do not generate any further
 // human nutrition days for verified Stable animals, even if an earlier release
 // enrolled them automatically. Veterinary animal care remains independent.
 const stableAnimalIds=new Set((database.characters||[]).filter(isStableAnimalProfile93813).map(c=>c.id));
 const policies=policyEntries(database.journal,campaignId).filter(x=>members.has(x.characterId)&&!stableAnimalIds.has(x.characterId)&&
  !gmCalendarCancellationMatches(clock,{id:'nutrition-policy:'+x.id,sourceId:x.id,kind:'nutrition-conditions',characterId:x.characterId,minute:x.campaignMinute},database.journal));
 const completed=[];
 // Preserve every historically effective policy, even if a later GM decision
 // replaced or paused it. Process by day-end across all actors; no old policy
 // can spend supplies that became available only after a later timestamp.
 const cursors=policies.filter(x=>x.calendarNutritionPolicy.enabled!==false).map(policy=>{
  const last=dayRecords(database.journal,campaignId,policy.characterId).filter(x=>x.calendarNutritionDay.policyId===policy.id).at(-1);
  const successor=policies.slice(policies.indexOf(policy)+1).find(x=>x.characterId===policy.characterId);
  return {policy,start:last?.calendarNutritionDay.endMinute??policy.campaignMinute,
   limit:Math.min(clock.minute,successor?.campaignMinute??clock.minute)};
 });
 let steps=0;
 while(true){
  const due=cursors.filter(c=>c.start+DAY<=c.limit).sort((a,b)=>(a.start-b.start)||a.policy.characterId.localeCompare(b.policy.characterId))[0];
  if(!due)break;
  requireUnambiguousSharedAllocation(database,campaignId,cursors.filter(c=>c.start===due.start&&c.start+DAY<=c.limit));
  check(++steps<=3660,'Příliš mnoho nutričních dnů v jediném posunu; rozdělte dlouhý časový skok GM');
  const {policy,start}=due,end=start+DAY,actorId=policy.characterId,p=policy.calendarNutritionPolicy;
  const needs=p.autoNeeds===true?dailyNutritionNeeds({journal:database.journal,campaignId,actorId,policyId:policy.id,startMinute:start,endMinute:end}):
   {foodNeed:p.foodNeed,waterNeed:p.waterNeed};
  const actor=database.characters.find(c=>c.id===actorId);
  check(actor&&members.has(actorId),'Nutriční režim postavy mimo aktuální kampaň');
  // A dead character cannot keep consuming supplies and cannot be forced
  // into a new ration-source decision merely by a later GM clock advance.
  if(actor.hmk?.healthState?.shock==='KIA'){due.start=clock.minute;continue;}
  // Character-specific purchased/owned rations invalidate a former
  // Foraging-only claim, unless all of that CAMPAIGN's physical stock has
  // really been debited in the immutable physical ration ledger.
  if(p.foragingOnly){assertExclusiveForagingProven({inventory:projectCampaignRationInventory(database.inventory??[],database.journal,campaignId),actorId});
   if(availablePhysicalWater(database.journal,campaignId,actorId,end).length)throw Error('Výhradní Foraging není prokázán: postava nese doloženou pitnou vodu.');}
  const automatic=[],received={};
  const assuredFood=gmProvisionedQuantity(database.journal,campaignId,actorId,policy,start,end,needs.foodNeed);
  const assuredWater=gmProvisionedQuantity(database.journal,campaignId,actorId,policy,start,end,needs.waterNeed);
  for(const [unit,required] of [['foodDays',needs.foodNeed],['waterDays',needs.waterNeed]]){
   const manual=Math.min(required,consumeBeforeDay(database.journal,actorId,campaignId,start,end,unit,start===policy.campaignMinute));
   const assured=unit==='foodDays'?assuredFood:assuredWater;
   if(assured===required){received[unit]=required;continue;}
   const fractional=unit==='waterDays'&&!!needs.aquaMinutes;
   const amount=accountingRound(unit,needs);
   let remaining=amount(Math.max(0,required-manual-assured));
   // Only a GM-attested, time-stamped physical ration stock can supply food.
   // Expired lots are NOT consumed, and carried waterskins do not imply water.
   if(unit==='foodDays'&&(p.inventoryRations===true||p.gmProvisioned===true)){
    while(remaining>0){
     const lot=reachableFoodLots(database,campaignId,actorId,start,end)[0];
     if(!lot)break;
     const quantity=Math.min(remaining,lot.remaining);
     const proof=createPhysicalRationUse({journal:database.journal,campaignId,actorId,minute:end,sourceId:lot.sourceId,quantity});
     proof.nutritionDayId=`${policy.id}:${end}`;
     const row={id:idFactory(),characterId:actorId,calendarCampaignId:campaignId,campaignMinute:end,createdAt:stamp(),
      title:'HMK · automatická fyzická potrava',body:`${quantity} food-days · ${actor.name} · inventární stack ${lot.itemId}; bez posunu času`,
      calendarInventoryRationUse:proof,
      ...(lot.animal?{calendarNutritionAnimalUse:{format:ANIMAL_USE_FORMAT,actorId,inventoryId:lot.itemId,...lot.animal}}:{})};
     database.journal.push(row);automatic.push(row);remaining=round(remaining-quantity);
    }
   }
   // Actually collected and GM weighed food is private carried property;
   // do not use it for other party members. Consume it before the communal
   // pool, and only if this character's real nutrition mode allows supplies.
   if(unit==='foodDays'&&(p.inventoryRations===true||p.gmProvisioned===true||p.foragingOnly===true)){
    while(remaining>0){
     const lot=foragedCarriedFood(database.journal,campaignId,end).find(x=>x.actorId===actorId&&(x.edibleRemaining??x.remaining)>=0.5&&!x.freshnessDue&&(!Number.isSafeInteger(x.freshUntilMinute)||x.freshUntilMinute>=end));
     if(!lot)break;
     const quantity=Math.min(remaining,lot.edibleRemaining??lot.remaining);
     const proof=createForagingCarryEat({journal:database.journal,campaignId,minute:end,actorId,
      carryId:lot.sourceJournalId,quantity,nutritionDayId:`${policy.id}:${end}`});
     const row={id:idFactory(),characterId:actorId,calendarCampaignId:campaignId,campaignMinute:end,
      createdAt:stamp(),title:'HMK · automaticky snědená nalezená potrava',
      body:`${quantity} food-days · ${actor.name} · ze skutečně neseného balíku ${lot.itemName}; bez samostatného posunu času`,
      calendarForagingCarryEat:proof};
     database.journal.push(row);automatic.push(row);remaining=round(remaining-quantity);
    }
   }
   if(unit==='waterDays'&&(p.inventoryWater===true||p.gmProvisioned===true)){
    while(remaining>=(fractional?0.000001:0.5)){
     const bottle=reachableWaterLots(database,campaignId,actorId,start,end,fractional?0.000001:0.5)[0];if(!bottle)break;
     const quantity=Math.min(remaining,bottle.remaining,0.5);
     const proof=createPhysicalWaterUse({journal:database.journal,campaignId,actorId,minute:end,fillId:bottle.fillId,
      quantity,automaticFraction:quantity!==0.5});
     proof.nutritionDayId=`${policy.id}:${end}`;
     const row={id:idFactory(),characterId:actorId,calendarCampaignId:campaignId,campaignMinute:end,createdAt:stamp(),
      title:'HMK · automatický výdej pitné vody',body:`${quantity} gal pitné vody · ${actor.name} · Waterskin ${bottle.itemId}; bez posunu času`,
      calendarInventoryWaterUse:proof,
      ...(bottle.animal?{calendarNutritionAnimalUse:{format:ANIMAL_USE_FORMAT,actorId,inventoryId:bottle.itemId,...bottle.animal}}:{})};
     database.journal.push(row);automatic.push(row);remaining=amount(remaining-quantity);
    }
   }
   while(remaining>0){
    const lot=availableSupplyLots(database.journal,campaignId).find(l=>l.unit===unit&&l.minute<=end&&l.remaining>=(fractional?0.000001:0.5));
    if(!lot)break;
    const quantity=Math.min(remaining,lot.remaining);
    const recordId=idFactory();
    const proof=createSupplyUse({journal:database.journal,campaignId,minute:end,sourceId:lot.sourceId,resultIndex:lot.resultIndex,
     unit,quantity,actorId,disposition:'consumed',automaticFraction:fractional&&!Number.isInteger(quantity*2)});
    proof.nutritionDayId=`${policy.id}:${end}`;
    const row={id:recordId,characterId:actorId,calendarCampaignId:campaignId,campaignMinute:end,createdAt:stamp(),
     title:'HMK · automatický denní příděl',body:`${quantity} ${unit} · ${actor.name} · zdroj ${lot.sourceId}; bez samostatného posunu času.`,calendarForagingSupplyUse:proof};
    database.journal.push(row);automatic.push(row);remaining=amount(remaining-quantity);
   }
   received[unit]=amount(required-remaining);
   // HMK 186 specifies 0, half and full daily rations; a quarter or
   // three-quarter ration cannot silently reset a Starvation/Thirst course.
   // Require a GM source/dose decision instead of inventing a rule.
   const fraction=required>0?received[unit]/required:0;
   check(fractional||fraction===0||fraction===0.5||fraction===1,
    'HMK 186 neurčuje zdravotní účinek čtvrtinových ani jiných nestandardních dávek '+
    (unit==='waterDays'?'vody':'potravy')+'. GM musí doložit plný, poloviční nebo nulový příděl.');
  }
  const dayProof={format:NUTRITION_DAY_FORMAT,policyId:policy.id,actorId,campaignId,startMinute:start,endMinute:end,
   foodNeed:needs.foodNeed,waterNeed:needs.waterNeed,foodReceived:received.foodDays,waterReceived:received.waterDays,
   foodShortfall:round(needs.foodNeed-received.foodDays),waterShortfall:accountingRound('waterDays',needs)(needs.waterNeed-received.waterDays),
   automaticDebitIds:automatic.map(x=>x.id),medicalApplied:false,...(p.autoNeeds?{activityNeeds:needs}:{}),...(assuredFood||assuredWater?{gmProvisionedFood:assuredFood,gmProvisionedWater:assuredWater,gmProvisionedMinutes:gmProvisionedMinutes(database.journal,campaignId,actorId,policy,start,end)}:{}),...(assuredFood===needs.foodNeed&&assuredWater===needs.waterNeed?{gmProvisioned:true}:{}),sourcePages:[186]};
  const row={id:idFactory(),characterId:actorId,calendarCampaignId:campaignId,campaignMinute:end,createdAt:stamp(),
   title:'HMK · 24h zásobování · '+actor.name,
   body:`24h: potrava ${dayProof.foodReceived}/${needs.foodNeed}, voda ${dayProof.waterReceived}/${needs.waterNeed}; `+
    (assuredFood||assuredWater?'GM doložil zajištění po část dne: '+assuredFood+' food-days, '+assuredWater+' water-days. ':'')+
    (dayProof.foodShortfall||dayProof.waterShortfall?'Nedostatek – přezkoumat Starvation/Thirst podle HMK 186.':'Denní dávky účetně doložené.')+
    ' Lékařský Course/Healing Roll se bez výsledku neprovádí.',
   calendarNutritionDay:dayProof};
  database.journal.push(row);completed.push(row);due.start=end;
 }
 return completed;
}
/** Replay audit of policy/day identity and receipts. Older saves do not
 * carry these records and are unaffected. */
export function validateNutritionJournal(journal=[]){
 const known=new Map(),last=new Map(),days=new Set(),seen=new Map(),prior=[];
 for(const row of journal){
  const p=row.calendarNutritionPolicy;
  if(row.calendarNutritionProvisionSwitch){
   const q=row.calendarNutritionProvisionSwitch;
   check(JSON.stringify(q)===JSON.stringify(createNutritionProvisionSwitch(q))&&row.characterId===q.actorId&&row.calendarCampaignId===q.campaignId&&row.campaignMinute===q.minute&&
    prior.some(r=>r.calendarNutritionPolicy?.actorId===q.actorId&&r.calendarCampaignId===q.campaignId&&r.campaignMinute<=q.minute),
    'Neplatné časované rozhodnutí GM o zásobování.');
  }
  if(p){check(row.characterId===p.actorId&&row.calendarCampaignId===p.campaignId&&row.campaignMinute===p.minute&&
   JSON.stringify(createNutritionPolicy({...p}))===JSON.stringify(p),'Poškozený nebo nedoložený denní režim');
   known.set(row.id,row);last.set(row.id,p.minute);
  }
  const physical=row.calendarInventoryRationUse;
  if(physical?.nutritionDayId){check(typeof physical.nutritionDayId==='string','Neplatný výdej fyzických dávek');
   if(!seen.has(physical.nutritionDayId))seen.set(physical.nutritionDayId,[]);seen.get(physical.nutritionDayId).push(row);}
  const water=row.calendarInventoryWaterUse;
  if(water?.nutritionDayId){check(typeof water.nutritionDayId==='string'&&water.nutritionDayId,'Poškozená vazba automatického výdeje vody');
   if(!seen.has(water.nutritionDayId))seen.set(water.nutritionDayId,[]);seen.get(water.nutritionDayId).push(row);}
  const use=row.calendarForagingSupplyUse;
  if(use?.nutritionDayId){check(typeof use.nutritionDayId==='string'&&use.nutritionDayId,'Poškozená vazba automatického výdeje');
   if(!seen.has(use.nutritionDayId))seen.set(use.nutritionDayId,[]);seen.get(use.nutritionDayId).push(row);
  }
  const carriedFood=row.calendarForagingCarryEat;
  if(carriedFood?.nutritionDayId){check(typeof carriedFood.nutritionDayId==='string'&&carriedFood.nutritionDayId,'Poškozená vazba automaticky snědené nalezené potravy');
   if(!seen.has(carriedFood.nutritionDayId))seen.set(carriedFood.nutritionDayId,[]);seen.get(carriedFood.nutritionDayId).push(row);
  }
  const d=row.calendarNutritionDay;
  if(!d){prior.push(row);continue;}
  const policy=known.get(d.policyId)?.calendarNutritionPolicy;
  const nextPolicy=journal.find(x=>x.calendarNutritionPolicy&&x.calendarCampaignId===d.campaignId&&
   x.characterId===d.actorId&&x.id!==d.policyId&&x.campaignMinute>=policy?.minute&&
   journal.indexOf(x)>journal.findIndex(y=>y.id===d.policyId));
  check(!nextPolicy||d.endMinute<=nextPolicy.campaignMinute,
   'Denní spotřeba překračuje doloženou změnu zásobovacího režimu');
  const effective=policy?.autoNeeds?dailyNutritionNeeds({journal:prior,campaignId:d.campaignId,actorId:d.actorId,policyId:d.policyId,startMinute:d.startMinute,endMinute:d.endMinute}):null;
  const assistance=d.assistedIntakeId?prior.find(x=>x.id===d.assistedIntakeId):null;
  if(d.assistedIntakeId)check(assistance?.calendarNutritionAssistedIntake?.format==='hmk-nutrition-assisted-intake-v1'&&
   assistance.calendarCampaignId===d.campaignId&&assistance.characterId===d.actorId&&
   assistance.calendarNutritionAssistedIntake.startMinute===d.startMinute&&
   assistance.calendarNutritionAssistedIntake.endMinute===d.endMinute,
   'Denní vyúčtování má neplatný či cizí doklad asistovaného příjmu.');
  const allowedFood=assistance?.calendarNutritionAssistedIntake.foodAccepted!==false;
  const allowedWater=assistance?.calendarNutritionAssistedIntake.waterAccepted!==false;
  const token=`${d.policyId}:${d.endMinute}`;
  check(d.format===NUTRITION_DAY_FORMAT&&policy?.enabled===true&&d.actorId===row.characterId&&d.actorId===policy.actorId&&
   d.campaignId===row.calendarCampaignId&&d.campaignId===policy.campaignId&&
   d.startMinute===last.get(d.policyId)&&d.endMinute===d.startMinute+DAY&&row.campaignMinute===d.endMinute&&
   (ration(d.foodNeed)||effective?.alchemyFood&&d.foodNeed===0)&&(ration(d.waterNeed)||effective?.aquaMinutes>0)&&d.foodNeed===(effective?.foodNeed??policy.foodNeed)&&d.waterNeed===(effective?.waterNeed??policy.waterNeed)&&
   (!policy.autoNeeds||JSON.stringify(d.activityNeeds)===JSON.stringify(effective))&&
   (d.gmProvisioned===true)===(gmProvisionedQuantity(journal,d.campaignId,d.actorId,known.get(d.policyId),d.startMinute,d.endMinute,d.foodNeed)===d.foodNeed&&gmProvisionedQuantity(journal,d.campaignId,d.actorId,known.get(d.policyId),d.startMinute,d.endMinute,d.waterNeed)===d.waterNeed)&&
   [d.foodReceived,d.foodShortfall].every(x=>Number.isFinite(x)&&x>=0&&Number.isInteger(x*2))&&
   [d.waterReceived,d.waterShortfall].every(x=>Number.isFinite(x)&&x>=0&&(effective?.aquaMinutes?exactWater(x)===x:Number.isInteger(x*2)))&&
   round(d.foodReceived+d.foodShortfall)===d.foodNeed&&accountingRound('waterDays',effective)(d.waterReceived+d.waterShortfall)===d.waterNeed&&
   d.medicalApplied===false&&JSON.stringify(d.sourcePages)==='[186]'&&!days.has(token),
   'Neplatná nebo duplicitní denní evidence HMK zásobování');
  const debitRows=seen.get(token)||[];
  const assuredFood=gmProvisionedQuantity(journal,d.campaignId,d.actorId,known.get(d.policyId),d.startMinute,d.endMinute,d.foodNeed);
  const assuredWater=gmProvisionedQuantity(journal,d.campaignId,d.actorId,known.get(d.policyId),d.startMinute,d.endMinute,d.waterNeed);
  if(d.gmProvisionedFood!==undefined||d.gmProvisionedWater!==undefined)
   check((d.gmProvisionedFood??0)===assuredFood&&(d.gmProvisionedWater??0)===assuredWater&&
    d.gmProvisionedMinutes===gmProvisionedMinutes(journal,d.campaignId,d.actorId,known.get(d.policyId),d.startMinute,d.endMinute),
    'Nesouhlasí časované zásobování GM nebo počet jeho minut.');
  else check(!journal.some(r=>r.calendarNutritionProvisionSwitch?.actorId===d.actorId&&r.campaignMinute>=d.startMinute&&r.campaignMinute<d.endMinute), 'Časovaný režim musí mít průkaz poměrných přídělů.');
  const expectedFood=!allowedFood?0:round(Math.min(d.foodNeed,assuredFood+consumeBeforeDay(prior,d.actorId,d.campaignId,d.startMinute,d.endMinute,'foodDays',d.startMinute===policy.minute)+
   debitRows.filter(x=>x.calendarForagingSupplyUse?.unit==='foodDays').reduce((n,x)=>n+x.calendarForagingSupplyUse.quantity,0)+
   debitRows.filter(x=>x.calendarInventoryRationUse?.unit==='foodDays').reduce((n,x)=>n+x.calendarInventoryRationUse.quantity,0)+
   debitRows.filter(x=>x.calendarForagingCarryEat?.quantity).reduce((n,x)=>n+x.calendarForagingCarryEat.quantity,0)));
  const expectedWater=!allowedWater?0:accountingRound('waterDays',effective)(Math.min(d.waterNeed,assuredWater+consumeBeforeDay(prior,d.actorId,d.campaignId,d.startMinute,d.endMinute,'waterDays',d.startMinute===policy.minute)+
   debitRows.filter(x=>x.calendarForagingSupplyUse?.unit==='waterDays').reduce((n,x)=>n+x.calendarForagingSupplyUse.quantity,0)+
   debitRows.filter(x=>x.calendarInventoryWaterUse?.unit==='waterDays').reduce((n,x)=>n+x.calendarInventoryWaterUse.quantity,0)));
  check(d.foodReceived===expectedFood&&d.waterReceived===expectedWater&&debitRows.every(x=>{
    const unit=x.calendarForagingSupplyUse?.unit??x.calendarInventoryWaterUse?.unit??'foodDays';
    return unit==='foodDays'?assuredFood!==d.foodNeed:assuredWater!==d.waterNeed;
   })&&
   (allowedFood||d.foodReceived===0)&&(allowedWater||d.waterReceived===0),
   'Doložená denní spotřeba neodpovídá výdejům nebo skutečnému příjmu potvrzenému GM');
  check(JSON.stringify(d.automaticDebitIds)===JSON.stringify(debitRows.map(x=>x.id))&&
   debitRows.every(x=>x.characterId===d.actorId&&x.calendarCampaignId===d.campaignId&&x.campaignMinute===d.endMinute),
   'Automatické denní dávky nemají souvislý audit původu');
  days.add(token);last.set(d.policyId,d.endMinute);prior.push(row);
 }
 for(const [token] of seen)check(days.has(token),'Osiřelý automatický výdej denních dávek');
 return true;
}
export function assertNutritionJournalAppendOnly(previous=[],next=[]){
 for(const row of previous.filter(r=>r.calendarNutritionProvisionSwitch)){
  const preserved=next.find(r=>r.id===row.id);
  check(preserved&&JSON.stringify(preserved)===JSON.stringify(row),'Historické rozhodnutí GM o zásobování nelze přepsat ani smazat.');
 }
 const ids=new Map(next.map(x=>[x.id,x]));
 for(const row of previous)if(row.calendarNutritionPolicy||row.calendarNutritionDay){
  check(ids.has(row.id)&&JSON.stringify(ids.get(row.id))===JSON.stringify(row),'Původní denní výživu ani její rozhodnutí nelze běžně přepsat');
 }
 return true;
}
