/** HMK pp.300, 305–307, 398. Confirmed Energy Wielding and its immediate use. */
import {DAY_MINUTES} from './hmk-campaign-calendar.js';
import {availableMasteries,resolveSkillTest,adjustSkillResultForTrauma,SUCCESS_LEVEL_NAMES} from './hmk-skill-test-engine.js';
import {STARTING_ENERGIES} from './hmk-creation-spirit-powers.js';

export const ENERGY_USES={
 Temperature:{element:'Air',daily:true,help:'Vyhodnoťte dodatečné Temperature d10 a nástup změny podle str. 306.'},
 Wind:{element:'Air',daily:true,help:'Vyhodnoťte dodatečné Windforce d100, volbu síly větru a nástup změny podle str. 306.'},
 Survival:{element:'Earth',daily:true,help:'Doložte dodatečné Foraging Results d10 a vybraný výsledek podle str. 306.'},
 Herbs:{element:'Earth',daily:true,help:'Doložte dodatečné Potency d10 a konkrétní dávky podle str. 306.'},
 Flame:{element:'Fire',oncePerTarget:true,help:'Existující oheň. Doložte nárůst či pokles Fire Size o vybranou úroveň Anima a stav paliva.'},
 Warmth:{element:'Fire',oncePerTarget:true,help:'Existující oheň. Doložte zvýšení účinného tepla o vybranou úroveň Anima.'},
 Current:{element:'Water',cooldown:240,help:'Voda s přirozeným proudem. Doložte změnu Current Force o 1, nástup a desetiminutové působení podle str. 307.'},
 Precipitation:{element:'Water',daily:true,help:'Vyhodnoťte dodatečné Precipitation d10 a nástup změny podle str. 307.'},
};

const insist=(valid,reason)=>{if(!valid)throw Error(reason);};
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const textKey=value=>String(value??'').trim().replace(/\s+/g,' ').toLocaleLowerCase('cs');
const sourceRoll=source=>source==='manual'||source==='software';
const attempts=(journal,{actorId,campaignId,minute})=>journal.filter(row=>row.ambientEnergyProof&&
 row.characterId===actorId&&row.calendarCampaignId===campaignId&&row.campaignMinute<=minute);

export function energyWieldingProfile(actor){
 const powers=actor?.hmk?.startingSpiritPowers?.powers??[];
 const lost=new Set(actor?.hmk?.liveEffects?.lostSpiritPowers??[]);
 const known=powers.flatMap((p,index)=>!lost.has(index)?[{...p,index}]:[]);
 const masteries=availableMasteries(actor);
 const spirit=masteries.find(x=>x.name==='Spirit'),trance=masteries.find(x=>x.name==='Trance');
 const burden=known.reduce((sum,p)=>sum+p.anima+(p.talisman===true?1:0),0);
 const free=Math.max(0,(spirit?.index??0)-burden);
 const stored=known.filter(p=>p.family==='Energy'&&STARTING_ENERGIES.includes(p.subject));
 const qualified=/^Shaman(?:\s*\(|$)/i.test(actor?.occupation??'')||Boolean(powers.length);
 return {qualified,spirit,trance,burden,free,stored};
}
export function energyWieldingBonus(journal,context,element){
 const latest=attempts(journal,context).findLast(row=>row.ambientEnergyProof.element===element);
 return latest?.ambientEnergyProof.level==='CS'?latest.id:null;
}
export function energyWieldingLevel(primary,secondary){
 const lowered=secondary!==null&&(secondary.roll===null||secondary.roll>secondary.tn);
 return SUCCESS_LEVEL_NAMES[Math.max(0,primary.sl-(lowered?1:0))];
}
function verifyD100(test){
 insist(test&&sourceRoll(test.rollOrigin)&&int(test.traumaSLPenalty??0,0,1),'Potvrďte skutečný d100.');
 const expected=adjustSkillResultForTrauma(resolveSkillTest({ml:test.ml,roll:test.roll,gmModifier:test.gmModifier}),
  {slPenalty:test.traumaSLPenalty??0});
 insist(test.sl===expected.sl&&test.level===expected.level&&test.eml===expected.eml&&test.rawEML===expected.rawEML,
  'Úroveň d100 neodpovídá potvrzenému hodu a EML.');
}
function makeProof({mode,use,element,anima,field,target,manifestation,free,storedIndex,primary,secondary,will,bonusId,baseModifier}){
 insist((mode==='ambient'||mode==='stored')&&Object.hasOwn(ENERGY_USES,use)&&
  ENERGY_USES[use].element===element&&int(anima,1,3)&&textKey(target).length>=2&&target.length<=120,
  'Zvolte účinek, Anima a konkrétní cíl ovládnutí energie.');
 insist(mode==='ambient'?textKey(field).length>=2&&field.length<=120&&int(free,anima*2,100)&&storedIndex===null:
  field===null&&free===null&&int(storedIndex,0,999),'Chybí doložené pole, volný Spirit Index nebo konkrétní uložená síla.');
 verifyD100(primary);
 insist(int(baseModifier,-1000,1000)&&primary.gmModifier===baseModifier+(bonusId?20:0),
  'EML nesouhlasí s doloženým bonusem Energy Wielding.');
 insist(mode==='ambient'?
  (int(secondary?.roll,1,10)&&int(secondary?.tn,0,100)&&sourceRoll(secondary.origin)||
   secondary?.roll===null&&secondary.tn===0&&secondary.origin==='untrained'):
  secondary===null,'Ambient Field vyžaduje Trance SR d10.');
 const level=energyWieldingLevel(primary,secondary);
 insist(level==='CF'?!!will:will===null,'Will d100 následuje právě po konečném CF.');
 if(will)verifyD100(will);
 const success=level==='S'||level==='CS';
 insist(success?textKey(manifestation).length>=3&&manifestation.length<=500:manifestation===null,
  'Při úspěchu zapište skutečné okamžité použití zvolené síly.');
 const auralShock=will?.level==='CF'?anima+1:will?.level==='F'?anima:0;
 return {mode,use,element,anima,field,target,manifestation,free,storedIndex,cost:mode==='ambient'?anima*2:0,
  primary,secondary,will,bonusId,baseModifier,level,auralShock};
}
function enforceLimits(journal,context,proof){
 const rows=attempts(journal,context);
 insist(context.minute>=10&&!rows.some(row=>row.campaignMinute>context.minute-10),
  'Dokončených deset minut soustředění se nesmí překrývat s předchozím Energy Wielding.');
 insist(proof.bonusId===energyWieldingBonus(journal,context,proof.element),
  'Bonus +20 musí pocházet z posledního Energy Wielding stejného elementu.');
 if(!proof.manifestation)return;
 const {daily,oncePerTarget,cooldown}=ENERGY_USES[proof.use];
 const blocked=rows.some(row=>{
  const prior=row.ambientEnergyProof;
  if(prior.use!==proof.use||!prior.manifestation)return false;
  return daily?Math.floor(row.campaignMinute/DAY_MINUTES)===Math.floor(context.minute/DAY_MINUTES):
   oncePerTarget?textKey(prior.target)===textKey(proof.target):cooldown&&row.campaignMinute+cooldown>context.minute;
 });
 insist(!blocked,'Tato síla v daném období nebo na stejném existujícím ohni už působila.');
}
export function recordEnergyWielding(journal,context,actor,input){
 const profile=energyWieldingProfile(actor);
 insist(profile.qualified&&!(actor.hmk?.arcane?.auralShockLevels>0),'Energy Wielding vyžaduje šamana bez Aural Shock.');
 const ambient=input.mode==='ambient',stored=profile.stored.find(p=>p.index===input.storedIndex);
 insist(ambient?profile.spirit&&input.primary.ml===profile.spirit.ml&&(input.secondary?.tn??-1)===(profile.trance?.index??0)&&
  Boolean(profile.trance)===(input.secondary?.roll!=null):
  stored?.subject===input.element&&stored?.anima===input.anima&&input.primary.ml===profile.trance?.ml,
  'Použijte aktuální Spirit a Trance nebo skutečnou uloženou sílu a Trance ML.');
 const proof=makeProof({...input,free:ambient?profile.free:null});
 enforceLimits(journal,context,proof);
 return proof;
}
export function validateEnergyWieldingJournal(journal){
 const checked=[],seen=new Set();
 for(const row of journal){
  const p=row.ambientEnergyProof;
  if(!p)continue;
  const {id,characterId:actorId,calendarCampaignId:campaignId,campaignMinute:minute}=row;
  insist(id&&actorId&&campaignId&&int(minute,0,1e9)&&!seen.has(id),'Neplatný původ Energy Wielding.');
  insist(JSON.stringify(p)===JSON.stringify(makeProof(p)),'Neplatný uložený výsledek Energy Wielding.');
  enforceLimits(checked,{actorId,campaignId,minute},p);
  checked.push(row);
  seen.add(id);
 }
}
export function assertEnergyWieldingAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.ambientEnergyProof).map(row=>[row.id,row]));
 insist(before.filter(row=>row.ambientEnergyProof).every(row=>JSON.stringify(row)===JSON.stringify(next.get(row.id))),
  'Potvrzené Energy Wielding nelze přepsat.');
}
