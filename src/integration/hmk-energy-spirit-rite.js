import {successLevel,successValue} from '../rules/tests.js';
import {successValueTier} from './hmk-skill-test-engine.js';
import {DAY_MINUTES} from './hmk-campaign-calendar.js';
import {campaignKey} from './hmk-calendar-multi-campaign.js';
import {calendarMemberIds} from './hmk-calendar-campaign-lifecycle.js';

const PERIOD=30*DAY_MINUTES;
const valid=(value,min,max)=>Number.isSafeInteger(value)&&value>=min&&value<=max;
const knownOrigin=origin=>['manual','software'].includes(origin);
const physicalD10=die=>valid(die?.value,1,10)&&knownOrigin(die.origin);
const requireRite=(condition,message)=>{if(!condition)throw Error(message);};
const events=(journal,campaignId)=>journal.filter(row=>row.energyRiteProof&&row.calendarCampaignId===campaignId);

export function energyRitePowers(actor){
 const lost=actor?.hmk?.liveEffects?.lostSpiritPowers||[];
 return (actor?.hmk?.startingSpiritPowers?.powers||[]).flatMap((power,index)=>
  power.family==='Energy'&&power.anima===3&&!lost.includes(index)?[{...power,index}]:[]);
}
export function energyRiteFatePoints(actor){
 const fp=actor?.hmk?.fatePoints??0;
 return actor?.kind==='PC'&&valid(fp,0,999)?fp:null;
}
function currentRites(journal,minute,campaignId){
 return events(journal,campaignId).filter(row=>row.campaignMinute===minute&&row.energyRiteProof.kind==='rite');
}
export function energyRiteChoices(journal,actor,minute,campaignId){
 if(energyRiteFatePoints(actor)===null||!Number.isSafeInteger(minute))return [];
 const used=new Set(events(journal,campaignId).filter(row=>row.characterId===actor.id).map(row=>row.energyRiteProof.riteId));
 return currentRites(journal,minute,campaignId).filter(row=>row.energyRiteProof.stars>0&&!used.has(row.id));
}
function checkTest(test){
 requireRite(valid(test?.roll,1,100)&&valid(test?.eml,5,95)&&valid(test?.ml,1,999)&&
  valid(test.traumaSLPenalty??0,0,1)&&knownOrigin(test.rollOrigin)&&
  test.sl===Math.max(0,successLevel(test.roll,test.eml)-(test.traumaSLPenalty??0))&&
  test.level===['CF','F','S','CS'][test.sl]&&test.sv===successValue({ml:test.ml,sl:test.sl}),
  'Energy Spirit Rite vyžaduje platný výsledek d100.');
}
function riteProof(power,trance,will,minute){
 checkTest(trance);
 const cf=trance.level==='CF';
 requireRite(Boolean(will)===cf,'Will d100 je povinný právě při Trance CF.');
 if(cf)checkTest(will);
 return {kind:'rite',powerIndex:power.index,subject:power.subject,trance,will,
  stars:successValueTier(trance.sv).stars,durationHours:15-Math.floor(trance.ml/10),until:minute+PERIOD,
  shock:will?.level==='CF'?3:will?.level==='F'?2:0};
}
function liveCampaign(document,actorId){
 const clock=document.campaignClock;
 requireRite(clock&&calendarMemberIds(clock,document.characters).some(c=>c.id===actorId),
  'Postava musí patřit do otevřené kampaně.');
 return {minute:clock.minute,campaignId:campaignKey(clock)};
}
function entry(actorId,id,createdAt,minute,campaignId,title,body,energyRiteProof){
 return {id,createdAt,characterId:actorId,campaignMinute:minute,calendarCampaignId:campaignId,title,body,energyRiteProof};
}

export function recordEnergyRite({document,actor,powerIndex,trance,will,id,createdAt}){
 const {minute,campaignId}=liveCampaign(document,actor.id);
 const power=energyRitePowers(actor).find(x=>x.index===powerIndex);
 requireRite(power&&!actor.hmk?.arcane?.auralShockLevels,'Obřad vyžaduje použitelnou Anima III Energy Spirit Power a Trance bez Aural Shock.');
 requireRite(!currentRites(document.journal,minute,campaignId).some(row=>row.characterId===actor.id),
  'Trance tohoto šamana je pro tuto minutu už zapsaný.');
 const proof=riteProof(power,trance,will,minute);
 requireRite(proof.durationHours>=0,'Trance Index překračuje rozsah doby obřadu.');
 const body='Trance d100 ('+trance.roll+') · '+trance.level+' · SV '+trance.sv+' · '+proof.stars+'★. Obřad trval '+proof.durationHours+' h.'+
  (will?' Will d100 ('+will.roll+') · '+will.level+'.':'')+
  (proof.shock?' Aural Shock +'+proof.shock+', Weakness +'+proof.shock*5+'.':'')+
  (!proof.stars?' Věštba nevznikla.':'');
 return entry(actor.id,id,createdAt,minute,campaignId,'Energy Spirit Rite · '+power.subject,body,proof);
}
function oracleResult({before,outsider,spiritIndex,dice,stars}){
 requireRite(valid(before,0,999)&&Array.isArray(dice)&&dice.length===stars&&
  (outsider?valid(spiritIndex,0,99):spiritIndex===null),'Počet hodů nebo Spirit Index neodpovídá obřadu.');
 let total=before;
 const rolls=dice.map(({spirit,oracle})=>{
  const beginning=total;
  requireRite(outsider?physicalD10(spirit):spirit===null,'Outsider hází vlastní Spirit SR pro každou hvězdu.');
  const allowed=!outsider||spirit.value<=spiritIndex;
  requireRite(allowed?physicalD10(oracle):oracle===null,'Orakulární d10 odpovídá pouze úspěšnému Spirit SR.');
  if(allowed&&oracle.value>total)total++;
  return {spirit,oracle,before:beginning,after:total};
 });
 return {candidate:total-before,rolls};
}
function priorIncrease(journal,actorId,campaignId,minute){
 return events(journal,campaignId).reduce((highest,row)=>{
  const proof=row.energyRiteProof;
  return row.characterId===actorId&&proof.kind==='oracle'&&row.campaignMinute<=minute&&proof.until>minute?
   Math.max(highest,proof.candidate):highest;
 },0);
}
export function recordEnergyOracle({document,actor,riteId,outsider,spiritIndex,dice,id,createdAt}){
 const {minute,campaignId}=liveCampaign(document,actor.id);
 const rite=energyRiteChoices(document.journal,actor,minute,campaignId).find(row=>row.id===riteId);
 requireRite(rite,'Tato věštba už byla zapsaná nebo v aktuální minutě není dostupná.');
 requireRite(!outsider||rite.characterId!==actor.id,'Vedoucí šaman hází orakulární d10 přímo.');
 const before=energyRiteFatePoints(actor),{stars,until}=rite.energyRiteProof;
 const {candidate,rolls}=oracleResult({before,outsider,spiritIndex,dice,stars});
 const previous=priorIncrease(document.journal,actor.id,campaignId,minute);
 const after=before+Math.max(0,candidate-previous);
 const proof={kind:'oracle',riteId,outsider,spiritIndex,rolls,before,candidate,previous,after,until};
 const diceText=rolls.map(({spirit,oracle})=>(spirit?'Spirit d10 ('+spirit.value+') · ':'')+
  (oracle?'orakulární d10 ('+oracle.value+')':'Spirit SR neuspěl')).join(', ');
 const body=diceText+'. Fate Points '+before+' → '+after+'. Zisk z hodů +'+candidate+
  (previous?', nejvyšší předchozí věštba za platné období +'+previous:'')+'.';
 return entry(actor.id,id,createdAt,minute,campaignId,'Energy Spirit Rite · výsledek věštby',body,proof);
}

export function validateEnergyRiteJournal(journal){
 const recorded=new Map(),used=new Set(),leaders=new Set(),history=[];
 for(const row of journal){
  const proof=row.energyRiteProof;
  if(!proof)continue;
  const {campaignMinute:minute,calendarCampaignId:campaignId}=row;
  requireRite(row.id&&row.characterId&&campaignId&&valid(minute,0,Number.MAX_SAFE_INTEGER-PERIOD)&&
   proof.until===minute+PERIOD&&!recorded.has(row.id),'Neplatný čas, postava nebo identita Energy Spirit Rite.');
  if(proof.kind==='rite'){
   const checked=riteProof({index:proof.powerIndex,subject:proof.subject},proof.trance,proof.will,minute);
   const key=JSON.stringify([campaignId,minute,row.characterId]);
   requireRite(valid(proof.powerIndex,0,999)&&proof.subject&&checked.stars===proof.stars&&
    checked.durationHours===proof.durationHours&&checked.shock===proof.shock&&!leaders.has(key),
    'Energy Spirit Rite má duplicitní Trance nebo neplatný výsledek.');
   leaders.add(key);
  }else{
   const rite=recorded.get(proof.riteId),key=JSON.stringify([proof.riteId,row.characterId]);
   requireRite(proof.kind==='oracle'&&rite?.energyRiteProof.kind==='rite'&&rite.energyRiteProof.stars>0&&
    rite.calendarCampaignId===campaignId&&rite.campaignMinute===minute&&!used.has(key)&&
    typeof proof.outsider==='boolean'&&(!proof.outsider||row.characterId!==rite.characterId),
    'Výsledek věštby má neplatný nebo duplicitní zdroj.');
   const {candidate,rolls}=oracleResult({...proof,dice:proof.rolls,stars:rite.energyRiteProof.stars});
   const previous=priorIncrease(history,row.characterId,campaignId,minute);
   requireRite(candidate===proof.candidate&&previous===proof.previous&&proof.after===proof.before+Math.max(0,candidate-previous)&&
    rolls.every((roll,i)=>roll.before===proof.rolls[i].before&&roll.after===proof.rolls[i].after),
    'Změna Fate Points neodpovídá zaznamenaným hodům.');
   used.add(key);
  }
  recorded.set(row.id,row);
  history.push(row);
 }
}

export function assertEnergyRiteAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.energyRiteProof).map(row=>[row.id,row]));
 for(const old of before.filter(row=>row.energyRiteProof))
  requireRite(JSON.stringify(next.get(old.id))===JSON.stringify(old),'Potvrzený Energy Spirit Rite nelze přepsat.');
}
