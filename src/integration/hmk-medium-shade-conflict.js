/** HMK pp. 60, 190, 262, 296–297, 396. First exchange provoked by Medium's Crucial Misfire. */
import {SL,effectiveMasteryLevel,successLevel} from '../rules/tests.js';
import {spiritConflict} from '../rules/spirit-conflict.js?v=94.199';
import {mediumStartPhase} from './hmk-medium-invocation.js?v=94.199';

export const MEDIUM_SHADE_AURAL_EVENT='hmk-medium-shade-aural';
const check=(value,message)=>{if(!value)throw Error(message);};
const int=(value,min,max)=>Number.isSafeInteger(value)&&value>=min&&value<=max;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function mediumShadeExchange(source,{shade,shadeML,modifier,roll,origin}){
 const p=source?.mediumInvocationProof;
 check(p?.hostileShade&&p.auralShock>0,'Tento záznam Medium neotevřel Spirit Conflict.');
 check(typeof shade==='string'&&shade.trim()&&shade.length<=100&&int(shadeML,1,1000)&&int(modifier,-100,100)&&
  int(roll,1,100)&&['manual','software'].includes(origin),'Doplňte označení stínu, Spirit ML a Spirit d100.');
 const eml=effectiveMasteryLevel(shadeML+modifier),sl=successLevel(roll,eml);
 // The misfire's Aural Shock forces CF (p.190). Native defence raises that
 // result to F (p.296). The medium remains in their body after failed invocation.
 const result=spiritConflict({attacker:{ml:shadeML,roll,sl},defender:{sl:SL.CF},
  defenderNativeSoul:true,loserKind:'physical'});
 return {sourceId:source.id,shade:shade.trim(),shadeML,modifier,roll,origin,eml,
  shadeLevel:Object.keys(SL)[sl],mediumLevel:Object.keys(SL)[result.defenderSL],
  phase:mediumStartPhase(p),stars:result.stars,windedness:result.fatigue.defender,
  auralShock:result.dissolution?.auralShock??0};
}

export function validateMediumShadeJournal(journal){
 const invocations=new Map();
 const used=new Set();
 for(const row of journal){
  if(row.mediumInvocationProof)invocations.set(row.id,row);
  const exchange=row.mediumShadeProof;
  if(!exchange)continue;
  const src=invocations.get(exchange.sourceId);
  check(src&&src.characterId===row.characterId&&src.calendarCampaignId===row.calendarCampaignId&&
   src.campaignMinute===row.campaignMinute&&!used.has(src.id)&&same(exchange,mediumShadeExchange(src,exchange)),
   'Neplatná nebo duplicitní úvodní výměna Spirit Conflict.');
  used.add(src.id);
 }
}

export function assertMediumShadeAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.mediumShadeProof).map(row=>[row.id,row]));
 check(before.every(row=>!row.mediumShadeProof||same(row,next.get(row.id))),
  'Potvrzený Spirit Conflict nelze přepsat.');
}
