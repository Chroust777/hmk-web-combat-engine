import {DAY_MINUTES} from './hmk-campaign-calendar.js';
import {activeSpecialEffects} from './hmk-special-outcome-commit.js?v=94.187';
import {availableMasteries,resolveOpposedTests,successValueTier,resolveSkillTest,adjustSkillResultForTrauma} from './hmk-skill-test-engine.js';
import {BESTIARY_ENTRIES_564} from './hmk-bestiary-runtime-564.js';

export const IVASHU_SPECIES=BESTIARY_ENTRIES_564.filter(entry=>entry.group==='Ívashù');
export const IVASHU_PROXIMITIES=[
 {id:'near',label:'Méně než 1 000 stop',tn:6},
 {id:'mile',label:'1 000 stop až méně než 1 míle',tn:4},
 {id:'league',label:'1 míle až méně než 1 league',tn:2},
 {id:'area',label:'1 až méně než 5 leagues',tn:1},
 {id:'distant',label:'5 leagues a více nebo žádný Ívashù v dosahu',tn:0},
];
export const IVASHI='Language (Ivashi)';
const ensure=(ok,message)=>{if(!ok)throw Error(message);};
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const normalize=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase().replace(/\s+/g,' ');
const ilvir=name=>normalize(name)==='ilvir'||normalize(name)==='ritual (ilvir)';
const day=minute=>Math.floor(minute/DAY_MINUTES);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const dict=(journal,campaignId)=>journal.filter(row=>row.calendarCampaignId===campaignId&&row.ivashuHailing);

export function ivashuCleric(actor,minute){
 const status=actor?.hmk?.religiousStatus;
 const masteries=availableMasteries(actor);
 const ritual=masteries.find(x=>ilvir(x.name));
 const language=masteries.find(x=>normalize(x.name)===normalize(IVASHI));
 const qualified=status?.clergy===true&&status.circle>=3&&ilvir(status.ritualSkill??status.religion)&&!!language;
 const live=activeSpecialEffects(actor,minute);
 const piety=live.currentPiety??actor?.hmk?.piety??live.maxPiety??0;
 return {ritual,language,qualified,piety};
}
export function ivashuAssistants(people,actor,ritualML){
 return people.flatMap(c=>{
  const status=c.hmk?.religiousStatus;
  if(c.id===actor.id||c.hmk?.healthState?.shock==='KIA'||!ilvir(status?.ritualSkill??status?.religion))return [];
  const ritual=availableMasteries(c).find(x=>ilvir(x.name));
  return ritual&&ritual.ml*2>=ritualML?[{id:c.id,name:c.name,ml:ritual.ml}]:[];
 });
}
export function hailingStars(ritual,creativity,tn){
 return successValueTier(ritual.sv+(creativity<=tn?1:0)).stars;
}
function checkRecordedTest(test,secondaryMLs=[],assistants=[]){
 ensure(['manual','software'].includes(test?.rollOrigin)&&whole(test?.traumaSLPenalty??0,0,1),
  'Chybí řádně potvrzený d100.');
 const expected=adjustSkillResultForTrauma(resolveSkillTest({ml:test.ml,roll:test.roll,
  gmModifier:test.gmModifier,secondaryMLs,assistants}),{slPenalty:test.traumaSLPenalty??0});
 ensure(test.eml===expected.eml&&test.level===expected.level&&test.sl===expected.sl&&test.sv===expected.sv&&
  test.victorySL===expected.victorySL&&test.assistance===expected.assistance,
  'Uložený výsledek nesouhlasí s potvrzenými hody a modifikátory.');
}
function attemptProof({area,proximity,ritual,languageML,assistants,piety,creativity,creativityTN,hailing}){
 const region=normalize(area);
 const bracket=IVASHU_PROXIMITIES.find(x=>x.id===proximity);
 ensure(region.length>=2&&region.length<=100&&bracket,'Uveďte stálé označení oblasti o 5 leagues a skutečnou vzdálenost.');
 ensure(whole(piety,1,200)&&whole(creativity,1,10)&&whole(creativityTN,0,100)&&whole(languageML,1,1000)&&
  whole(ritual?.roll,1,100)&&Number.isSafeInteger(ritual.sv)&&Array.isArray(assistants),'Chybí Piety nebo některý řádný hod.');
 ensure(assistants.every(a=>a.id&&whole(a.ml,1,1000)&&a.ml*2>=ritual.ml)&&
  new Set(assistants.map(a=>a.id)).size===assistants.length,'Pomocníci nesplňují požadované Ritual ML.');
 checkRecordedTest(ritual,[languageML],assistants.map(a=>a.ml));
 const stars=hailingStars(ritual,creativity,creativityTN);
 ensure(hailing.length===stars&&hailing.every(n=>whole(n,1,10)),'Patří sem přesně jeden Hailing d10 za každou hvězdu Ritual SV.');
 return {kind:'attempt',area:area.trim(),region,proximity,ritual,languageML,assistants,creativity,creativityTN,
  pietyBefore:piety,pietyAfter:piety-1,sv:ritual.sv+(creativity<=creativityTN?1:0),
  stars,hailing,tn:bracket.tn,successes:hailing.filter(n=>n<=bracket.tn).length};
}
export function ivashuHailAttempt(journal,context,input){
 const proof=attemptProof(input);
 ensure(context.minute>=10,'Před zápisem musí uplynout 10 minut od začátku volání.');
 ensure(!dict(journal,context.campaignId).some(row=>row.characterId===context.actorId&&day(row.campaignMinute)===day(context.minute)&&
  row.ivashuHailing.kind==='attempt'&&row.ivashuHailing.region===proof.region),
  'Tento kněz už dnes volal v téže oblasti o 5 leagues.');
 return proof;
}
export function awaitingIvashu(journal,actorId,minute,campaignId){
 const rows=dict(journal,campaignId).filter(row=>row.characterId===actorId&&row.campaignMinute<=minute);
 const completed=new Set(rows.filter(row=>row.ivashuHailing.kind==='arrival').map(row=>row.ivashuHailing.sourceId));
 return rows.filter(row=>row.ivashuHailing.kind==='attempt'&&row.ivashuHailing.successes>0&&!completed.has(row.id));
}
export function ivashuArrival({sourceId,successes,species,group,dice,ids}){
 ensure(IVASHU_SPECIES.some(x=>x.id===species)&&['solitary','per-success','d6-per-success'].includes(group)&&
  whole(successes,1,5)&&Array.isArray(dice)&&Array.isArray(ids),'Určete přivolaný druh a počet.');
 ensure((group==='d6-per-success'?dice.length===successes&&dice.every(n=>whole(n,1,6)):dice.length===0),
  'Při skupině d6 na úspěch potvrďte jeden d6 za každý úspěch.');
 const count=group==='solitary'?1:group==='per-success'?successes:dice.reduce((sum,n)=>sum+n,0);
 ensure(ids.length===count&&new Set(ids).size===count,'Počet jednoznačných tvorů nesouhlasí s výsledkem Hailing.');
 return {kind:'arrival',sourceId,species,group,dice,ids};
}
export function ivashuControlSource(journal,actorId,campaignId,targetId){
 return dict(journal,campaignId).find(row=>row.characterId===actorId&&row.ivashuHailing.kind==='arrival'&&row.ivashuHailing.ids.includes(targetId))?.id??null;
}
export function ivashuControlWindow(journal,campaignId,targetId,minute){
 return dict(journal,campaignId).findLast(row=>row.ivashuHailing.kind==='control'&&row.ivashuHailing.targetId===targetId&&
  row.campaignMinute<=minute&&row.ivashuHailing.until>minute);
}
export function ivashuOpposed(language,will,ties){
 ensure(whole(language?.roll,1,100)&&whole(will?.roll,1,100)&&Array.isArray(ties),'Potvrďte oba původní d100.');
 let outcome=resolveOpposedTests(language,will,{breakTie:true});
 for(const [a,b] of ties){
  ensure(outcome.needsFinalD10&&whole(a,1,10)&&whole(b,1,10),'Rozstřel d10 je povinný jen při trvající shodě úspěšných hodů.');
  if(a!==b)outcome=resolveOpposedTests(language,will,{breakTie:true,finalD10A:a,finalD10B:b});
 }
 return outcome;
}
export function ivashuControl({sourceId,targetId,language,will,ties,minute}){
 const outcome=ivashuOpposed(language,will,ties);
 ensure(!outcome.needsFinalD10,'Shoda trvá. Potvrďte další dvojici d10.');
 const until=minute+(outcome.winner==='a'?outcome.stars:outcome.winner==='b'?DAY_MINUTES:0);
 return {kind:'control',sourceId,targetId,language,will,ties,outcome,until};
}
export function validateIvashuJournal(journal){
 const checked=[],attemptIds=new Set(),arrived=new Set(),seen=new Set();
 const profiles=new Map(journal.filter(row=>row.bestiaryEncounter?.action==='create').map(row=>[row.bestiaryEncounter.id,row]));
 for(const row of journal){
  const p=row.ivashuHailing;
  if(!p)continue;
  const {campaignMinute:minute,calendarCampaignId:campaignId,characterId:actorId}=row;
  ensure(row.id&&actorId&&campaignId&&whole(minute,0,1e9)&&!seen.has(row.id),'Neplatná identita nebo čas Hailing Ívashù.');
  if(p.kind==='attempt'){
   const previous=JSON.stringify([campaignId,actorId,day(minute),p.region]);
   ensure(minute>=10&&!attemptIds.has(previous)&&same(p,attemptProof({...p,piety:p.pietyBefore})),'Neplatný nebo opakovaný doklad Hailing Ívashù.');
   attemptIds.add(previous);
  }else if(p.kind==='arrival'){
   const source=awaitingIvashu(checked,actorId,minute,campaignId).find(entry=>entry.id===p.sourceId);
   ensure(source&&same(p,ivashuArrival({...p,successes:source.ivashuHailing.successes}))&&p.ids.every(id=>{
    const profile=profiles.get(id);
    return !arrived.has(id)&&profile?.calendarCampaignId===campaignId&&profile.campaignMinute===minute&&
     profile.bestiaryEncounter.templateId===p.species;
   }),'Příchod Ívashù musí odpovídat původnímu volání a doložené soupisce.');
   p.ids.forEach(id=>arrived.add(id));
  }else{
   const profile=profiles.get(p.targetId);
   const wil=profile?.bestiaryEncounter?.profile?.attributes?.wil;
   const commandIndex=p.language?.secondary?.[0]?.index;
   ensure(whole(commandIndex,0,100)&&whole(p.will?.ml,5,200)&&p.will.ml%5===0&&
    p.will.gmModifier===0&&(!wil||p.will.ml===wil*5),'Control Test musí použít Command a doložený Will tvora.');
   checkRecordedTest(p.language,[Math.max(1,commandIndex*10)]);
   checkRecordedTest(p.will);
   ensure(p.kind==='control'&&profile?.calendarCampaignId===campaignId&&profile.campaignMinute<=minute&&
    IVASHU_SPECIES.some(x=>x.id===profile.bestiaryEncounter.templateId)&&
    p.sourceId===ivashuControlSource(checked,actorId,campaignId,p.targetId)&&
    !ivashuControlWindow(checked,campaignId,p.targetId,minute)&&same(p,ivashuControl({...p,minute})),
    'Kontrola Ívashù nemá odpovídající výsledek nebo její dřívější účinek stále běží.');
  }
  checked.push(row);
  seen.add(row.id);
 }
}
export function assertIvashuAppendOnly(before,after){
 const next=new Map(after.filter(row=>row.ivashuHailing).map(row=>[row.id,row]));
 ensure(before.filter(row=>row.ivashuHailing).every(row=>same(row,next.get(row.id))), 'Potvrzený Hailing Ívashù nelze přepsat.');
}
