import {SL,successLevel,effectiveMasteryLevel} from '../rules/tests.js';

export const CONSPIRACY_PERSUASION_SKILLS=Object.freeze(['Charm','Command','Discourse','Guile','Theatrics']);

export function kinshipStanding(actor){
 const text=actor?.hmk?.estrangement??actor?.hmk?.creation?.values?.estrangementRoll??'';
 const value=String(text).match(/\b(100|[1-9]\d?)\s*$/)?.[1];
 return value?Number(value):null;
}
export function kinshipPenalty(journal,actorId){
 const last=journal.findLast(row=>row.characterId===actorId&&row.skillTestProof?.type==='kinship-roll');
 return last?.skillTestProof.result.nextPenalty??0;
}
export function kinshipOutcome(standing,penalty,roll,fateIncrease=0){
 const sl=Math.min(SL.CS,successLevel(roll,standing+penalty)+fateIncrease),level=['CF','F','S','CS'][sl];
 const nextPenalty=sl===SL.CF?-10:sl>=SL.S?0:penalty;
 const effect=['Pomoc odepřena a vztahy se zhoršily.','Pomoc odepřena.',
  'Rodina poskytla pomoc.','Rodina poskytla pomoc a další informaci nebo podporu.'][sl];
 return {sourcePage:34,ml:standing,index:Math.floor(standing/10),eml:effectiveMasteryLevel(standing+penalty),roll,sl,level,penalty,nextPenalty,effect};
}
export function conspiracyLanguageModifier(index,{translator=false,secondaryPenalty=0}={}){
 return (index<=2?-1:index<=5?0:index<=8?1:2)-(translator?2:0)-secondaryPenalty;
}
export function conspiracyNextStep(journal,origin){
 if(!origin?.skillTestProof?.conspiracy)return null;
 const {adjustedSV,critical}=origin.skillTestProof.conspiracy;
 const steps=journal.filter(row=>row.skillTestProof?.type==='conspiracy-persuasion'&&row.skillTestProof.originId===origin.id)
  .map(row=>row.skillTestProof.stage);
 if(critical&&!steps.includes('exposure'))return 'exposure';
 if(adjustedSV>=3&&adjustedSV<=4&&!steps.includes('salvage'))return 'salvage';
 return null;
}
export function conspiracyPersuasionOutcome(stage,level){
 const success=['S','CS'].includes(level);
 return {success,
  exposed:level==='F'||(level==='CF'&&stage==='exposure'),
  threatened:level==='CF'&&stage==='salvage',
  possibleViolence:level==='CF'&&stage==='exposure',
  stars:stage==='salvage'&&success?1:0};
}
