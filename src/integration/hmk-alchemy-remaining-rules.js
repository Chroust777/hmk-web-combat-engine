import {successLevel} from '../rules/tests.js';
import {planAlchemyIllEffect} from './hmk-alchemy-ill-effects.js';
import {CREATION_PSYCHE_TRAITS} from './hmk-creation-psyche.js';

export const REMAINING_ALCHEMY_NAMES=Object.freeze([
 'Aqua','Dreamwalk','Equipoise','Formfix','Ghostsight','Might','Passion','Shout','Soulbuffer',
 'Sustenance','Traumashield','Wakefulness'
]);
export const REMAINING_ALCHEMY_INSTANT=['Dreamwalk','Sustenance','Wakefulness'];
export const REMAINING_ALCHEMY_TEMPORARY=REMAINING_ALCHEMY_NAMES.filter(name=>!REMAINING_ALCHEMY_INSTANT.includes(name));
export const PSYCHE_ALCHEMY_TRAITS=[...new Set(CREATION_PSYCHE_TRAITS)];
export const ALCHEMY_DAY=1440;
export const REMAINING_ALCHEMY_WEARY=['Aqua','Soulbuffer','Sustenance','Traumashield'];
export const checkRemaining=(valid,message)=>{if(!valid)throw Error('Alchemy: '+message);};
const whole=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export function remainingIllEffect(name,baseAS){
 const plan=planAlchemyIllEffect({elixirName:name,baseAS});
 return plan.kind==='weariness'?{kind:name.toLowerCase()+'-weariness',amount:plan.amount}:plan;
}

/** One operation with its physical dice. The live dose and targets are
 * resolved separately under the campaign's append-only journal. */
export function remainingActionOutcome(name,as,action,input){
 const done=(effect,loss=0)=>({effect,loss,asAfter:Math.max(0,as-loss)});
 const d10=()=>{checkRemaining(whole(input.d10,1,10),'potvrďte skutečný d10.');return input.d10<=as;};
 checkRemaining(whole(as,1,12),'chybí aktivní AS.');
 switch(name+' / '+action){
 case 'Equipoise / fate':{
  checkRemaining(['CF','F','S','CS'].includes(input.level),'zadejte doložený výsledek Fate.');
  const successful=['S','CS'].includes(input.level);
  if(!successful){checkRemaining(input.d10===null&&input.d10Origin===undefined,'po neúspěšném Fate se další d10 nehází.');return done({benefit:0});}
  checkRemaining(input.d10Origin===undefined||['manual','cryptographic-software-die'].includes(input.d10Origin),'neplatný původ d10 Equipoise.');
  const good=d10();return done({benefit:Number(good)},good?2:1);
 }
 case 'Formfix / casting':{
  checkRemaining(['CF','F'].includes(input.level)&&['spellcasting','invocation'].includes(input.test),'Formfix se vztahuje jen na F nebo CF.');
  const good=d10();
  return done({level:good?(input.level==='CF'?'F':'S'):input.level},Number(good));
 }
 case 'Ghostsight / astral':
  return done({perspective:'astral',maxRounds:Math.max(1,Math.round(as/2))});
 case 'Ghostsight / physical':
  return done({perspective:'physical',rounds:input.rounds},1);
 case 'Ghostsight / sensing':
  return done({perspective:'astral',observation:input.note});
 case 'Might / burst':
  return done({strengthDelta:4,rounds:as});
 case 'Might / end-burst':
  return done({strengthDelta:0,rounds:input.rounds},1);
 case 'Traumashield / shock':{
  checkRemaining(whole(input.shock,0,50),'zadejte původní SHK.');
  const good=d10();
  return done({shock:Math.max(0,input.shock-Number(good))},Number(good));
 }
 case 'Shout / shout':
  return done({deafnessMinutes:10,hr:5,shock:6,targets:input.targets},1);
 case 'Soulbuffer / absorb':{
  checkRemaining(whole(input.levels,1,99),'zadejte doložené úrovně Aural Shock.');
  const absorbed=Math.min(as,input.levels);
  return done({absorbed,remaining:input.levels-absorbed},absorbed);
 }
 case 'Dreamwalk / reembody':{
  checkRemaining(whole(input.spiritML,1,1000)&&whole(input.d100,1,100)&&whole(input.rounds,1,as),
   'návrat vyžaduje Spirit ML, skutečný d100 a astrální kola v rámci AS.');
  const baseSL=successLevel(input.d100,input.spiritML);
  const hasTrance=['tranceML','tranceD10','tranceOrigin'].some(key=>Object.hasOwn(input,key));
  if(hasTrance)checkRemaining(whole(input.tranceML,1,1000)&&whole(input.tranceD10,1,10)&&
   ['manual','cryptographic-software-die'].includes(input.tranceOrigin),'Trance SR vyžaduje doložené ML a skutečný d10.');
  const secondarySuccess=hasTrance&&input.tranceD10<=Math.floor(input.tranceML/10);
  const sl=Math.min(3,baseSL+Number(secondarySuccess)),levels=['CF','F','S','CS'];
  return done({level:levels[sl],weariness:[20,10,5,0][sl],stunned:sl<2,
   ...(hasTrance?{baseLevel:levels[baseSL],secondarySuccess}:{})});
 }
 default: throw Error('Alchemy: neplatný úkon tohoto elixíru.');
 }
}
