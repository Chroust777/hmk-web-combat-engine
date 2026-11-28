/** HMK p.236. A witnessed View Spellfire and its round-specific sight rolls. */
import {SL,successLevel} from '../rules/tests.js';
import {alchemyArcaneCasterDossier} from './hmk-alchemy-arcane-casting-readiness.js';

const requireView=(value,error)=>{if(!value)throw Error(error);};
const int=(value,min,max)=>Number.isSafeInteger(value)&&value>=min&&value<=max;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const dieOrigin=source=>source==='manual'||source==='software';

export function knowsView(caster){
 const known=caster?.hmk?.arcane?.knownSpells;
 if(Array.isArray(known)&&known.some(spell=>spell==='View'||spell==='Lyáhvi::View'))return true;
 const p=caster?.hmk?.startingPvarSpells;
 if(!p||!same(p,caster.hmk.creation?.values?.startingPvarSpellsProof))return false;
 try{
  const dossier=alchemyArcaneCasterDossier(caster);
  return dossier.verified&&dossier.known.includes('Lyáhvi::View');
 }catch{return false;}
}

function castProof({casterId,observerId,spellML,eml,d100,origin,distance,point,touch,phase}){
 requireView(casterId&&observerId&&int(spellML,10,1000)&&int(eml,-1000,1000)&&int(d100,1,100)&&dieOrigin(origin)&&int(phase,1,6),
  'Potvrďte Spell ML, Casting EML a původní d100.');
 const sl=successLevel(d100,eml);
 requireView(sl>=SL.S,'Spellfire selhal. View SR se otevírá po S nebo CS.');
 const si=Math.floor(spellML/10),baseRange=si*(sl===SL.CS?100:50);
 requireView(typeof point==='string'&&point.trim().length>=2&&point.length<=120&&
  Number.isFinite(distance)&&distance>0&&distance<=baseRange*(si>=7?2:1),
  'Zadejte bod v přímé viditelnosti a povoleném dosahu View.');
 requireView(casterId===observerId?touch===false:si>=8&&touch===true,'Jiný pozorovatel vyžaduje View SI 8+ a dotyk.');
 return {kind:'cast',casterId,observerId,spellML,eml,d100,origin,point:point.trim(),distance,touch,phase,
  si,level:sl===SL.CS?'CS':'S',baseRange,extended:distance>baseRange};
}

export function recordViewCast({caster,observer,...input}){
 requireView(knowsView(caster)&&observer?.id,'View vyžaduje známé kouzlo a konkrétního pozorovatele.');
 return castProof({...input,casterId:caster.id,observerId:observer.id});
}

const belongs=(row,campaignId)=>row.calendarCampaignId===campaignId&&Boolean(row.viewSpellProof);
export function viewRounds(journal,cast,minute){
 const source=cast.viewSpellProof;
 const used=journal.reduce((last,row)=>belongs(row,cast.calendarCampaignId)&&row.viewSpellProof.sourceId===cast.id?
  Math.max(last,row.viewSpellProof.round):last,0);
 return Array.from({length:source.si},(_,i)=>i+1).filter(round=>{
  return round>used&&minute===cast.campaignMinute+Math.floor((source.phase+round-2)/6);
 });
}

export function recordViewRound(journal,cast,{round,minute,obscurity,rangeDie,obscurityDie}){
 requireView(cast?.viewSpellProof?.kind==='cast'&&viewRounds(journal,cast,minute).includes(round),
  'Toto kolo účinku už bylo zapsáno nebo neodpovídá času seslání.');
 requireView(typeof obscurity==='boolean','Potvrďte průsvitnou překážku v tomto kole.');
 const {si,extended}=cast.viewSpellProof;
 requireView(extended?int(rangeDie?.roll,1,10)&&dieOrigin(rangeDie.origin):rangeDie===null,
  'Pro prodloužený dosah je potřeba právě jeden View d10.');
 requireView(obscurity?int(obscurityDie?.roll,1,10)&&dieOrigin(obscurityDie.origin):obscurityDie===null,
  'Průsvitná překážka vyžaduje samostatný View d10.');
 const clear=(!extended||rangeDie.roll<=si)&&(!obscurity||obscurityDie.roll<=si);
 return {kind:'round',sourceId:cast.id,round,obscurity,rangeDie,obscurityDie,tn:si,clear};
}

export function validateViewJournal(journal){
 const casts=new Map(),checked=[],ids=new Set(),slots=new Set();
 for(const row of journal){
  const proof=row.viewSpellProof;
  if(!proof)continue;
  requireView(row.id&&row.calendarCampaignId&&int(row.campaignMinute,0,1e9)&&!ids.has(row.id),'Chybí platná identita záznamu View.');
  if(proof.kind==='cast'){
   const slot=JSON.stringify([row.calendarCampaignId,row.campaignMinute,proof.casterId,proof.phase]);
   requireView(!slots.has(slot)&&row.characterId===proof.observerId&&same(proof,castProof(proof)),'Neplatný nebo duplicitní Spellfire View.');
   slots.add(slot);
   casts.set(row.id,row);
  }else{
   const cast=casts.get(proof.sourceId);
   requireView(proof.kind==='round'&&cast?.characterId===row.characterId&&cast.calendarCampaignId===row.calendarCampaignId&&
    same(proof,recordViewRound(checked,cast,{...proof,minute:row.campaignMinute})),'Výsledek kola View neodpovídá původnímu seslání.');
  }
  checked.push(row);
  ids.add(row.id);
 }
}
export function assertViewAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.viewSpellProof).map(row=>[row.id,row]));
 requireView(before.every(row=>!row.viewSpellProof||same(row,next.get(row.id))),'Potvrzené View nelze přepsat.');
}
