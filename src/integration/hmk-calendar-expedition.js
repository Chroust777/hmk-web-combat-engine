/** HMK v1.2 pp.62, 145–150, 176: certified travel fatigue / rest timing.
 * NOT a substitute for Orienteering, Weather, Survival or Encounter procedures.
 * A watch is four hours; Double Time uses four separately rolled hourly SRs.
 */
import {windednessRecovery,wearinessRecovery} from '../rules/fatigue.js';
import {initialCombatState,validateCombatState} from './persistent-combat-state.js';
const whole=(v,min=0,max=100000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const assert=(v,msg)=>{if(!v)throw Error(msg);};
const DAY=1440;
export function secureHMKDie(sides){
 assert(whole(sides,2,100),'Neplatná kostka');
 if(!globalThis.crypto?.getRandomValues)throw Error('Bezpečný generátor není dostupný');
 const max=2**32,top=Math.floor(max/sides)*sides,a=new Uint32Array(1);
 do{globalThis.crypto.getRandomValues(a);}while(a[0]>=top);
 return a[0]%sides+1;
}
/** UI-to-rules boundary: preserve the exact dice the GM entered or clicked.
 * A cryptographic provenance claim survives only if all visible values still
 * match this form's generated witness for the currently chosen travel mode.
 */
export function expeditionDiceSubmission({kind,rawValues,generated=null,durationMinutes=240}={}){
 assert(['walk','ride','drive','double-walk','double-drover'].includes(kind),'Hody jsou pouze pro cestovní END SR');
 const count=kind.startsWith('double-')?Math.ceil(durationMinutes/60):1;
 assert(whole(durationMinutes,1,240),'Trvání cesty musí být 1–240 minut');
 assert(Array.isArray(rawValues)&&rawValues.length===count,'Nesoulad počtu polí pro END SR');
 const rolls=rawValues.map(value=>String(value??'').trim()===''?NaN:Number(value));
 assert(rolls.every(x=>whole(x,1,10)),'Vyplňte '+count+' platný hod(y) d10 (1 až 10)');
 const software=generated&&generated.kind===kind&&Array.isArray(generated.rolls)&&
   generated.rolls.length===count&&generated.rolls.every((n,i)=>n===rolls[i]);
 return {rolls,origin:software?'cryptographic-software-die':'manual'};
}
export function trekkingDoubleTimeBase(role,onFoot){
 return (role?role==='walker':onFoot)?10:5;
}
export function expeditionSecondaryRoll({endurance,roll,riding=false}={}){
 assert(whole(endurance,0,50)&&whole(roll,1,10),'END SR vyžaduje potvrzené END a hod d10');
 const tn=Math.floor(endurance/2)+(riding?2:0);
 return {tn,roll,success:roll<=tn,sourcePage:62};
}
export function expeditionWatchFatigue({mode='walk',endurance,rolls,modifiedENC=0,ignoreLoaded=false,weatherExtra=0,animalExtraLoad=0,durationMinutes=240}={}){
 assert(['walk','ride','drive','double-walk','double-drover'].includes(mode),'Neznámý cestovní režim');
 assert(whole(modifiedENC,0,10000)&&[0,5,10].includes(weatherExtra),'ENC nebo weather hazard nemá doloženou hodnotu');
 assert(typeof ignoreLoaded==='boolean'&&whole(animalExtraLoad,0,10000)&&animalExtraLoad%10===0,'Neplatný doložený příplatek za naložená zvířata');
 assert(whole(durationMinutes,1,240),'Cesta může trvat 1–240 minut');
 assert(Array.isArray(rolls)&&rolls.length===(mode.startsWith('double-')?Math.ceil(durationMinutes/60):1),'Počet hodů END SR neodpovídá počtu časových intervalů');
 const riding=mode==='ride'||mode==='drive',double=mode.startsWith('double-');
 const base=double?trekkingDoubleTimeBase(mode==='double-drover'?'drover':'walker'):5;
 // HMK p.145/149: ignoring a foot Loaded Mode costs +10 Weariness
 // per FULL 10 ENC for the entire WATCH.  This still applies when the
 // traveller undertakes Double Time: four hourly END SRs do not multiply
 // the single watch load surcharge, nor cancel it.
 assert(!ignoreLoaded||['walk','double-walk'].includes(mode),
  'Ignorovat Loaded Mode smí pouze pěší cestovatel');
 assert(!ignoreLoaded||modifiedENC>=10,
  'Ignorovaný Loaded Mode vyžaduje doloženou hodnotu ENC alespoň 10');
 assert(ignoreLoaded||modifiedENC===0,
  'Bez ignorovaného Loaded Mode se zvláštní ENC nezadává');
 const extraLoad=ignoreLoaded?Math.floor(modifiedENC/10)*10:0;
 const results=rolls.map(roll=>expeditionSecondaryRoll({endurance,roll,
  riding})); // Drover on foot is NOT a rider/driver (+2 applies only to riders/drivers).
 // Hourly Double Time is calculated before the ONCE-PER-WATCH surcharge.
 const surcharge=extraLoad+animalExtraLoad+weatherExtra;
 const fullPeriod=results.reduce((a,r)=>a+Math.max(0,base-(r.success?5:0)),0);
 const proportional=durationMinutes<240;
 const actualPeriod=double?results.reduce((sum,r,i)=>{const minutes=Math.min(60,Math.max(0,durationMinutes-i*60));return sum+Math.floor(Math.max(0,base-(r.success?5:0))*minutes/60);},0):
  Math.floor(fullPeriod*durationMinutes/240);
 const accrual=(proportional?actualPeriod+Math.floor(surcharge*durationMinutes/240):fullPeriod+surcharge);
 return {durationMinutes,mode,accrual,rolls:results,base,extraLoad,animalExtraLoad,weatherExtra,
  ...(proportional?{timeScaling:'gm-proportional-floor-v1'}:{}),
  sourcePages:[62,149,150,176],requiresHazardResolution:true};
}
export function expeditionRestRecovery({minute,current,kind,startedMinutesAgo=0,claims={}}={}){
 assert(whole(minute,0,1e9)&&whole(current,0,10000)&&whole(startedMinutesAgo,0,1440),'Neplatný čas nebo Fatigue');
 assert(['winded','rest','sleep'].includes(kind),'Neznámý druh odpočinku');
 const duration=kind==='winded'?10:kind==='rest'?240:480;
 const last=kind==='winded'?claims.lastWinded:kind==='rest'?claims.lastFourHour:claims.lastEightHour;
 const period=kind==='winded'?60:DAY;
 // Eligibility is based on the start of the new rest, not a day reset at midnight.
 assert(!whole(last,0,1e9)||minute-last>=period,'Tento druh odpočinku lze využít pouze jednou za příslušné časové období');
 const result=kind==='winded'?windednessRecovery({current,restMinutes:10}):
  wearinessRecovery({current,restHours:kind==='rest'?4:0,sleepHours:kind==='sleep'?8:0});
 return {kind,durationMinutes:duration,remaining:result.remaining,recovered:result.recovered,
  claimKey:kind==='winded'?'lastWinded':kind==='rest'?'lastFourHour':'lastEightHour',sourcePages:[150,176]};
}
/** The original Combat State is the single fatigue authority.  A generated
 * character may not have visited Combat yet, so a first *committed* travel/
 * rest event must initialize the same canonical state used by Combat.
 * Never replace a malformed/non-empty saved Combat State with defaults. */
export function expeditionCombatState(actor){
 assert(actor&&typeof actor.id==='string'&&actor.id,'Chybí skutečná postava pro záznam únavy');
 assert(actor.hmk===undefined||(actor.hmk&&typeof actor.hmk==='object'&&!Array.isArray(actor.hmk)),
  'Poškozený HMK profil postavy');
 actor.hmk??={};
 if(actor.hmk.healthState===undefined||actor.hmk.healthState===null){
  actor.hmk.healthState=initialCombatState();
 }
 validateCombatState(actor.hmk.healthState);
 return actor.hmk.healthState;
}
/** Builds a durable, human-readable certified result; the existing combat
 * state remains the ONE authoritative fatigue calculator. */
export function commitExpeditionFatigue(actor,plan,minute,origin,sourceId){
 assert(whole(minute,0,1e9)&&typeof sourceId==='string'&&sourceId,'Chybí čas či identita události');
 const current=expeditionCombatState(actor), expedition=actor.hmk.expedition??={claims:{}};
 expedition.claims??={};
 assert(typeof expedition.claims==='object'&&!Array.isArray(expedition.claims),
  'Neplatná evidence již vyčerpaného odpočinku');
 const target=plan.kind==='winded'?'windedness':'weariness';
 const before=current.fatigue[target];assert(whole(before,0,10000),'Neplatná výchozí únava');
 const delta=plan.kind==='travel'?plan.accrual:(plan.recovered===0?0:-plan.recovered);
 const after=Math.max(0,before+delta);current.fatigue[target]=after;
 if(plan.claimKey&&plan.recovered>0)expedition.claims[plan.claimKey]=minute-plan.durationMinutes;
 const evidence={format:'hmk-expedition-time-v1',kind:plan.kind,sourceId,campaignMinute:minute,
  durationMinutes:plan.durationMinutes,origin,priorFatigue:before,finalFatigue:after,
  ...(plan.trekSourceId?{trekSourceId:plan.trekSourceId,orienteeringId:plan.orienteeringId,travelledLeagues:plan.travelledLeagues,travelledKilometres:plan.travelledKilometres,
   ...(plan.travelGroup?{travelGroup:structuredClone(plan.travelGroup)}:{})}:{}),
  delta,sourcePages:plan.sourcePages,physicalDice:(plan.rolls??[]).map(r=>({faces:10,value:r.roll,origin})),
  ...(plan.mode?{travelMode:plan.mode,endSR:plan.rolls.map(r=>({tn:r.tn,roll:r.roll,success:r.success}))}:{})};
 return evidence;
}
