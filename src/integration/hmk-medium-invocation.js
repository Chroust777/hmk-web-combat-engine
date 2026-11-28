/** HMK pp. 259–260, 262. Invocation after a GM-witnessed séance. */
import {effectiveMasteryLevel,indexOf,SL,successLevel} from '../rules/tests.js';

export const MEDIUM_AURAL_EVENT='hmk-medium-talent-aural';
const check=(ok,message)=>{if(!ok)throw Error(message);};
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const die=d=>int(d?.roll,1,100)&&['manual','software'].includes(d.origin);
const roundsPerMinute=6;
const at=(minute,phase)=>minute*roundsPerMinute+phase-1;

export function mediumInvocationLevel(ml,fatigue,noise,roll){
 check(int(ml,20,1000)&&int(fatigue,0,400000)&&typeof noise==='boolean',
  'Aktivní Medium vyžaduje Talent ML 20+ a doloženou únavu.');
 const eml=effectiveMasteryLevel(ml-fatigue-(noise?10:0));
 return {eml,level:Object.keys(SL)[successLevel(roll,eml)]};
}

export function mediumInvocation({ml,fatigue,noise,seanceConfirmed,phase,locale,invocation,misfire}){
 check(seanceConfirmed===true&&typeof locale==='string'&&locale.trim().length>0&&locale.length<=120&&
  int(phase,1,6)&&die(invocation),'Potvrďte deset minut soustředění, místní astrální oblast, kolo a Invocation d100.');
 const {eml,level}=mediumInvocationLevel(ml,fatigue,noise,invocation.roll);
 const cf0=level==='CF'&&invocation.roll%10===0;
 check(cf0?die(misfire):misfire===null,'Samostatný Talent Misfire d100 patří právě k CF0.');
 const auralShock=cf0?(misfire.roll<=50?1:misfire.roll<=85?3:5):level==='CF'?1:0;
 const windedness=cf0?10:level==='CS'?0:5;
 const duration=level==='CS'?3*indexOf(ml):level==='S'?indexOf(ml):0;
 return {ml,fatigue,noise,seanceConfirmed,phase,locale:locale.trim(),invocation,misfire,eml,level,auralShock,windedness,
  duration,hostileShade:cf0&&misfire.roll%5===0};
}

export function mediumRemainingRounds(row,minute){
 const p=row.mediumInvocationProof;
 if(!p?.duration)return [];
 const start=at(row.campaignMinute,p.phase);
 const minuteStart=at(minute,1);
 return Array.from({length:roundsPerMinute},(_,i)=>i+1).filter(phase=>{
  const elapsed=minuteStart+phase-1-start;
  return elapsed>=0&&elapsed<p.duration;
 });
}

export function validateMediumJournal(journal){
 const ends=new Map(),ids=new Set();
 for(const row of journal){
  const proof=row.mediumInvocationProof;
  if(!proof)continue;
  check(row.id&&!ids.has(row.id)&&row.characterId&&row.calendarCampaignId&&int(row.campaignMinute,10,1e9)&&
   same(proof,mediumInvocation(proof)),'Neplatný záznam aktivního Medium.');
  const key=JSON.stringify([row.calendarCampaignId,row.characterId]);
  const moment=at(row.campaignMinute,proof.phase);
  const last=ends.get(key);
  check(last===undefined||moment>=last+10*roundsPerMinute,'Dvě desetiminutové seance Medium se překrývají.');
  ends.set(key,moment);
  ids.add(row.id);
 }
}

export function assertMediumAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.mediumInvocationProof).map(row=>[row.id,row]));
 check(before.every(row=>!row.mediumInvocationProof||same(row,next.get(row.id))),'Potvrzené Medium nelze přepsat.');
}
