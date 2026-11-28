/** HMK pp. 60–61, 190, 296–297. Turns after the opening Medium misfire. */
import {SL,successLevel} from '../rules/tests.js';
import {spiritConflict,possessionAfterSpiritConflict} from '../rules/spirit-conflict.js?v=94.199';
import {possessionRecovery} from '../rules/mental-trauma.js';
import {ROUNDS_PER_MINUTE as ROUNDS} from '../state/scheduler.js';

const DAY=1440;
const check=(ok,message)=>{if(!ok)throw Error(message);};
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const validDie=(d,faces)=>whole(d?.roll,1,faces)&&['manual','software'].includes(d.origin);
const level=sl=>sl>SL.CS?'CS+'+(sl-SL.CS):Object.keys(SL)[sl];
const moment=(minute,phase)=>minute*ROUNDS+phase-1;

export function initialShadeConflict(opening){
 const p=opening.mediumShadeProof;
 return {step:p.auralShock?'decision':'turn',shade:p.shade,shadeML:p.shadeML,modifier:p.modifier,
  minute:opening.campaignMinute,phase:p.phase,side:p.auralShock?'shade':'medium',recovery:false,bonus:0};
}

export function mediumConflictTurns(journal,opening){
 return journal.filter(row=>row.mediumConflictProof?.openingId===opening.id);
}

export function mediumConflictStep(opening,rows){
 return rows.at(-1)?.mediumConflictProof.next??initialShadeConflict(opening);
}

export function resolveMediumConflictTurn(previous,input,{preview=false}={}){
 const {minute,phase,action,choice,note,shadeDie,mediumDie,ties,mediumML,modifier,aural,willML,recoveryFrom}=input;
 check(whole(minute,0,1e9)&&whole(phase,1,ROUNDS)&&minute>=previous.minute,'Neplatný čas Spirit Conflict.');
 check(['turn','decision','possessed','waiting'].includes(previous.step),'Spirit Conflict už byl uzavřen.');
 const now={...previous,minute,phase},base={input,next:now,windedness:0,auralShock:0,psycheStress:0,dissolutionDays:0};
 if(action==='release'){
  check((['possessed','waiting'].includes(previous.step)||previous.step==='turn'&&previous.recovery)&&['withdraw','exorcised','death'].includes(choice),
   'Vyberte doložený důvod ukončení Possession.');
  check(typeof note==='string'&&note.trim()&&note.length<=200,'Uveďte, jak Possession skončilo.');
  return {...base,next:{...now,step:'closed'},summary:'Possession skončilo · '+note.trim()};
 }
 if(previous.step==='decision'){
  check(action==='possession'&&['accept','decline'].includes(choice),'Potvrďte rozhodnutí o Possession.');
  check(minute===previous.minute&&phase===previous.phase||choice==='decline','Possession je možné pouze v tahu, kdy stín rozpustil duši média.');
  const result=possessionAfterSpiritConflict({conflict:{winner:'a'},initiatorIsNaturalSpirit:true,
   sameAstralLocale:true,sameTurn:minute===previous.minute&&phase===previous.phase,choosePossess:choice==='accept'});
  return {...base,next:{...now,step:result.possessed?'possessed':'closed'},
   summary:result.possessed?'Stín ovládá tělo · duše stínu je dormant · osobnost média je mute.':'Stín nevyužil Possession.'};
 }
 if(previous.step==='possessed'){
  check(action==='schedule'&&aural===0&&whole(recoveryFrom,previous.minute,minute)&&validDie(mediumDie,6),
   'Po úplném Aural Recovery zadejte d6 pro termín Possession Recovery.');
  const dueMinute=recoveryFrom+mediumDie.roll*DAY;
  return {...base,next:{...now,step:'waiting',dueMinute},summary:'Possession Recovery · termín za '+mediumDie.roll+' herních dní od obnovy.'};
 }
 if(previous.step==='waiting'){
  check(action==='recover'&&aural===0&&minute>=previous.dueMinute&&whole(willML,5,200)&&validDie(mediumDie,100),
   'Will d100 je splatný až v termínu Possession Recovery bez Aural Shock.');
  const sl=successLevel(mediumDie.roll,willML),outcome=possessionRecovery({sl});
  return {...base,psycheStress:outcome.psycheStressGained,
   next:{...now,step:outcome.awakened?'turn':'possessed',recovery:outcome.awakened,
    bonus:outcome.pending?.bonus??0,side:'medium',recoveryStarted:false},
   summary:'Will d100 ('+mediumDie.roll+') · '+level(sl)+(outcome.awakened?
    ' · médium obnovuje Spirit Conflict'+(outcome.pending.bonus?' s bonusem +20.':'.'):
    ' · Possession trvá · Psyche Stress +'+outcome.psycheStressGained+'.')};
 }
 const nextMoment=moment(previous.minute,previous.phase)+(previous.side==='shade'?1:0);
 check(moment(minute,phase)>=nextMoment,'Tento tah předchází poslední potvrzené výměně.');
 check(['attack','pass','physical','spirit','separate'].includes(action),'Zvolte akci pro tento tah.');
 const mediumAttacks=previous.side==='medium';
 if(action==='separate')check(!previous.recovery,'Střet při obnově ukončí výsledek nebo odchod posedajícího.');
 if(action==='separate'||action==='physical'||action==='spirit')
  check(typeof note==='string'&&note.trim()&&note.length<=200,'Doplňte provedenou akci nebo okolnost ukončení střetu.');
 if(action==='physical')check(mediumAttacks&&!previous.recovery,'Fyzickou akci v tomto střetu může zapsat pouze médium ovládající tělo.');
 if(action==='spirit')check(!mediumAttacks&&!previous.recovery,'V tomto střetu může jinou astrální akci zapsat pouze aktivní stín.');
 const next={...now,step:action==='separate'?'closed':'turn',side:mediumAttacks?'shade':'medium'};
 if(action!=='attack'){
  check(action==='separate'||!previous.recovery||previous.side!=='medium'||previous.recoveryStarted,
   'Probuzené médium musí zahájit obnovu útokem Spirit.');
  return {...base,next,summary:action==='pass'?'Pass · bez hodu a únavy.':note.trim()};
 }
 check(!mediumAttacks||previous.recovery,'Médium po Crucial Misfire nemá aktivní duši potřebnou k útoku.');
 check(whole(aural,0,99)&&validDie(shadeDie,100),'Potvrďte Spirit d100 stínu.');
 check(aural>0?mediumDie===null:whole(mediumML,1,1000)&&whole(modifier,-400000,1000)&&validDie(mediumDie,100),
  'Potvrďte skutečný Spirit d100 média. Při Aural Shock má médium vynucený CF bez hodu.');
 const medium={ml:mediumML,roll:mediumDie?.roll,sl:aural>0?SL.CF:successLevel(mediumDie.roll,mediumML+modifier+previous.bonus)};
 const shade={ml:previous.shadeML,roll:shadeDie.roll,sl:successLevel(shadeDie.roll,previous.shadeML+previous.modifier)};
 const fight={attacker:mediumAttacks?medium:shade,defender:mediumAttacks?shade:medium,defenderNativeSoul:!mediumAttacks,
  loserKind:mediumAttacks?{attacker:'physical',defender:'spirit'}:{attacker:'spirit',defender:'physical'}};
 check(Array.isArray(ties)&&ties.every(d=>validDie(d,10)),'Neplatné d10 pro rozstřel.');
 let result=spiritConflict(fight),used=0;
 while(result.needsFinalD10&&used+1<ties.length){
  result=spiritConflict({...fight,finalD10Attacker:ties[used++].roll,finalD10Defender:ties[used++].roll});
 }
 if(result.needsFinalD10&&preview)return {tieDiceNeeded:used+2};
 check(!result.needsFinalD10&&used===ties.length,'Nerozhodné úspěchy vyžadují dvojici d10, dokud se výsledky neliší.');
 const mediumWon=(result.winner==='a')===mediumAttacks;
 const winner=result.winner?(mediumWon?'medium':'shade'):null;
 next.recoveryStarted=previous.recovery;
 if(winner==='medium')next.step='closed';
 if(winner==='shade')next.step=previous.recovery?'possessed':'decision';
 return {...base,next,windedness:5,auralShock:result.dissolution?.auralShock??0,
  dissolutionDays:result.dissolution?.durationDays??0,winner,stars:result.stars,
  summary:'Spirit · stín '+level(shade.sl)+' ('+shadeDie.roll+') · médium '+level(mediumAttacks?medium.sl:result.defenderSL)+
   (mediumDie?' ('+mediumDie.roll+')':' (automatický CF před bonusem Native Soul)')+
   ' · '+(winner?(winner==='shade'?previous.shade:'Médium')+' vítězí za '+result.stars+' ★':'bez vítěze')+
   (result.dissolution?.durationDays?' · Dissolution stínu '+result.dissolution.durationDays+' dní':'')+
   (result.dissolution?.auralShock?' · Aural Shock +'+result.dissolution.auralShock:'')+' · Windedness +5.'};
}

export function validateMediumConflictJournal(journal){
 const openings=new Map(),last=new Map();
 for(const row of journal){
  if(row.mediumShadeProof)openings.set(row.id,row);
  const proof=row.mediumConflictProof;
  if(!proof)continue;
  const opening=openings.get(proof.openingId);
  check(opening&&opening.calendarCampaignId===row.calendarCampaignId&&opening.characterId===row.characterId&&
   row.campaignMinute===proof.input.minute,'Spirit Conflict nemá doloženou úvodní výměnu a čas.');
  const state=last.get(opening.id)??initialShadeConflict(opening);
  const expected={openingId:opening.id,...resolveMediumConflictTurn(state,proof.input)};
  check(JSON.stringify(proof)===JSON.stringify(expected),'Neplatný výsledek navazujícího Spirit Conflict.');
  last.set(opening.id,expected.next);
 }
}

export function assertMediumConflictAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.mediumConflictProof).map(row=>[row.id,row]));
 check(before.every(row=>!row.mediumConflictProof||JSON.stringify(row)===JSON.stringify(next.get(row.id))),
  'Potvrzený tah Spirit Conflict nelze přepsat.');
}
