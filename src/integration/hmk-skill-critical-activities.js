/** HMK v1.2 verified skill-specific critical failure continuations.
 * A CF alone never authorizes a universal mishap. Activity is selected AFTER
 * the original roll, but BEFORE resolving its dependent consequence.
 * The ordinary Combat engine remains authority for combat attacks.
 */
import {successLevel,SL} from '../rules/tests.js';
export const CF_ACTIVITIES=Object.freeze({
 Acrobatics:Object.freeze([
  {id:'acro-balance',label:'Balance · úzká lávka / rovnováha',page:64,mode:'test',test:'Agility'},
  {id:'acro-gymnastics',label:'Gymnastics · salto / přemet během pohybu',page:64,mode:'prone'}]),
 Climbing:Object.freeze([
  {id:'climb-easy',label:'Easy Climbing · snadný výstup',page:67,mode:'test',test:'Stumble'},
  {id:'climb-difficult',label:'Difficult Climbing · výstup SV',page:67,mode:'split'}]),
 Jumping:Object.freeze([{id:'jumping-sv',label:'Jumping · skok SV',page:77,mode:'test',test:'Stumble'}]),
 Fishing:Object.freeze([{id:'fishing-sv',label:'Fishing · lov ryb SV',page:71,mode:'split-fishing'}]),
 Survival:Object.freeze([{id:'trek-survival-hazard',label:'Trekking · náhodný Survival Hazard',page:148,mode:'hazard'}]),
 Language:Object.freeze([{id:'writing-routine',label:'Writing Routine · Will po CF při tvorbě',page:132,mode:'test',test:'Will'}]),
 Animalcraft:Object.freeze([{id:'animal-training',label:'Animal Training · CF: dodatečný d3 měsíců',page:65,mode:'animal-training'}]),
 Lockcraft:Object.freeze([{id:'lock-picking',label:'Picking Locks · otevírání zámku',page:77,mode:'lock'}])
});
/** Failures are not universally rerolled. These are activity-specific F links. */
export const FAILURE_ACTIVITIES=Object.freeze({
 Acrobatics:Object.freeze([
  {id:'acro-gymnastics-failure',label:'Gymnastics · F: Strength, při neúspěchu prone',page:64,mode:'test',test:'Strength'},
  {id:'acro-balance-failure',label:'Balance · F: bez zvláštního pokračovacího hodu',page:64,mode:'decision'}]),
 Climbing:Object.freeze([
  {id:'climb-easy-strength-failure',label:'Easy Climbing · F: 1 round + Strength test',page:67,mode:'test',test:'Strength'},
  {id:'climb-easy-turn-failure',label:'Easy Climbing · F: neúspěch po 1 turn (bez hodu)',page:67,mode:'decision'},
  {id:'climb-difficult-failure',label:'Difficult Climbing · F: výsledek SV bez nového testu',page:67,mode:'decision'}])
});
export function skillFollowupActivities(skill,level,{climbingMode,writingPoetics,acrobaticsContext}={}){
 if(skill==='Agility'&&level==='CF'&&acrobaticsContext==='agility-balance')return [CF_ACTIVITIES.Acrobatics[0]];
 const options=level==='CF'?(skill==='Creativity'&&writingPoetics?CF_ACTIVITIES.Language:criticalActivities(skill)):level==='F'?(FAILURE_ACTIVITIES[String(skill)]||[]):[];
 if(skill==='Acrobatics'&&acrobaticsContext==='acrobatics-performance')return [];
 if(skill==='Acrobatics'&&acrobaticsContext==='acrobatics-balance')
  return options.filter(option=>option.id.startsWith('acro-balance'));
 if(skill==='Acrobatics'&&acrobaticsContext==='gymnastics')
  return options.filter(option=>option.id.startsWith('acro-gymnastics'));
 if(skill!=='Climbing'||!climbingMode)return options;
 return options.filter(option=>option.id.startsWith('climb-'+climbingMode));
}
export function criticalActivities(skill){const name=String(skill);return CF_ACTIVITIES[name]||(/^Language(?:\s|\(|:|$)/.test(name)||/\(Language\)$/.test(name)?CF_ACTIVITIES.Language:[]);}
/** HMK p.60–61 gives no universal reroll on F/CF. Only source-backed
 * consequences are stated; separate activity subsystems remain authoritative.
 */
export function skillFailureGuidance(skill,level,{acrobaticsContext}={}){
 if(!['F','CF'].includes(level))return null;
 const base=String(skill||'').split(' (')[0].trim();
 if(['Charm','Command','Discourse','Guile','Theatrics'].includes(base))
  return {page:138,kind:'persuasion',text:level==='CF'?'Persuasion CF: cíl nebyl přesvědčen, pokus nelze opakovat; GM posoudí možnou nepřátelskou reakci. Bez automatického nového Skill Testu.':'Persuasion F: nepřesvědčeno; případné opakování GM může vést jako nový Opposed Test, nikoli jako automatický dodatečný hod.'};
 if(base==='Stealth')return {page:84,kind:'stealth',text:level==='CF'?'Stealth CF: cíl o postavě ví; další hod není součástí tohoto testu.':'Stealth F: podezření; případný nový pokus při alertním cíli se řeší Opposed Stealth vs Awareness.'};
 if(base==='Tracking')return {page:147,kind:'trekking-tracking',text:level==='CF'?'Tracking CF při Stalking: původní družina získá pro příští pochod 1 Bearing zdarma v cestovním vyhodnocení.':'Tracking F při Stalking: zhodnoťte skutečné SV; Awareness se nabízí až při doloženém SV 3–4 (HMK str.147).'};
 if(base==='Lockcraft')return {page:78,kind:'lockcraft',text:level==='CF'?'Lockcraft CF: zámek neotevřen; na další pokusy kumulativní −20 ML.':'Lockcraft F: zámek neotevřen; pravidla dovolují další samostatný pokus.'};
 if(base==='Animalcraft'&&level==='CF')return {page:65,kind:'training',text:'Animalcraft CF při Training Routine: prodlužuje výcvik o d3 měsíců; skutečný d3 a zvíře doložte v navazující činnosti.'};
 if((base==='Language'||/\(Language\)$/.test(String(skill)))&&level==='CF')return {page:132,kind:'writing',text:'Writing Routine CF je Language (Creativity SR) Success Value test a vyžaduje Will test. F/CF Will prodlužuje čas o 50/100 %. Samotné Script CF toto pravidlo nespouští.'};
 if(base==='Climbing'&&level==='F')return {page:67,kind:'activity-dependent',text:'Easy Climbing F: GM volí neúspěch po jednom turnu, nebo pokus po jednom roundu se Strength d100; Difficult Climbing F se vyhodnotí podle SV bez tohoto hodu.'};
 if(base==='Acrobatics'){
  const text=acrobaticsContext==='acrobatics-performance'?'Výsledek vystoupení určuje počet hvězd SV.':
   acrobaticsContext==='acrobatics-balance'?(level==='CF'?'Balance CF: ověřte rovnováhu testem Agility.':'Balance F: vyhodnoťte SV po úpravě za šířku cesty.') :
   'Acrobatics: při Gymnastics F následuje Strength Test; při CF se typ následku liší podle Balance/Gymnastics.';
  return {page:64,kind:'activity-dependent',text};
 }
 if(criticalActivities(base).length&&level==='CF')return {page:criticalActivities(base)[0].page,kind:'activity-dependent',text:'CF může spustit konkrétní pravidlový následek. Vyberte skutečně prováděnou činnost v navazujícím formuláři.'};
 return {page:60,kind:'gm-context',text:'HMK nepředepisuje univerzální další d100 za F/CF u této dovednosti. GM musí ověřit konkrétní činnost či její samostatnou rutinu; bez takového předpisu nový hod nevzniká.'};
}
export function criticalFollowupPlan(skill,activity,original,context){
 if(!original||!['CF','F'].includes(original.level)||original.forcedCF===true)return null;
 const r=skillFollowupActivities(skill,original.level,context).find(x=>x.id===activity);if(!r)return null;
 const unit=original.roll%10,cf0=unit===0,cf5=unit===5;
 const t=r.mode==='split'||r.mode==='split-fishing'?(cf0?'Fumble':'Stumble'):r.test;
 if(r.mode==='decision')return {...r,requiresRoll:false,detail:r.id==='climb-easy-turn-failure'?'Easy Climbing F: lezení selhalo po jednom turnu, bez nového d100.':r.id==='climb-difficult-failure'?'Difficult Climbing F: pokračujte původním Success Value a jeho minutovou evidencí; žádný nový d100 nelze přidat automaticky.':'Balance F: bez zvláštního dalšího testu; GM vyhodnotí původní neúspěch a pohyb.'};
 if(r.mode==='prone')return {...r,requiresRoll:false,detail:'CF: manévr selhal; postava padá prone. Další hod pravidlo nevyžaduje.'};
 if(r.mode==='animal-training')return {...r,requiresRoll:false,detail:'HMK 65: již provedená Animal Training Routine (6 měsíců při ~1 hodině denně) s CF prodlužuje výcvik o skutečný d3 měsíců. Potvrďte zvíře, výcvik a fyzický d3; přesný den dokončení vyžaduje skutečný kalendářní plán.'};
 if(r.mode==='hazard')return {...r,requiresRoll:false,detail:'CF Trekking: vyhodnoťte Survival Hazard d10 (1–3 Equipment, 4–6 Accident, 7–10 Complication). Accident vyžaduje Agility test náhodně určené postavy a při neúspěchu skutečné zranění d6+4b.'};
 if(r.mode==='lock')return {...r,requiresRoll:false,detail:'CF: zámek se neotevře; další pokusy mají kumulativní postih −20 ML. Bez dalšího d100.'};
 if(r.mode==='split-fishing')return {...r,requiresRoll:true,test:t,
  detail:cf0?'Fishing CF0: test Dexterity. F poškodí nebo ztratí výbavu, CF vyvolá náhodné zranění d10e.':
   'Fishing CF5: test Agility. F poškodí nebo ztratí výbavu, CF vyvolá náhodné zranění d10e.'};
 return {...r,requiresRoll:true,test:t,detail:t==='Fumble'?'Test Dexterity nebo doložené Legerdemain.':t==='Stumble'?'Test Agility nebo doložené Acrobatics.':`Následuje test ${t}.`};
}
export function criticalFollowupResult(plan,roll,eml){
 if(!plan?.requiresRoll)throw Error('Tato činnost žádný další hod nevyžaduje');
 if(!Number.isSafeInteger(roll)||roll<1||roll>100||!Number.isFinite(eml))throw Error('Následný d100 a EML musí být ověřené');
 const sl=successLevel(roll,eml),level=['CF','F','S','CS'][sl];
 let effect='';
 switch(plan.id){
 case 'climb-easy-strength-failure':effect=sl<SL.S?'Strength F/CF: Easy Climbing selhalo po jednom roundu; pád z výšky není pouhým F doložen.':'Strength S/CS: Easy Climbing uspělo po jednom roundu.';break;
 case 'acro-gymnastics-failure':effect=sl<SL.S?'Strength selhal: postava padá prone.':'Strength uspěl: gymnastický manévr selhal, ale postava se udržela na nohou.';break;
 case 'acro-balance':effect=sl<SL.S?'Postava spadne.':sl===SL.S?'Příští tah obnovuje rovnováhu, nepohybuje se.':'Rovnováha udržena bez dalšího následku.';break;
 case 'acro-gymnastics':effect='Postava spadne prone.';break;
 case 'climb-easy':case 'climb-difficult':effect=sl<SL.S?'Následný Mishap selhal: postava padá; případné zranění se určí podle pravidel pádu, str. 67.':'Mishap odvrácen; základní Climbing CF se tím nemění.';break;
 case 'jumping-sv':effect=sl<SL.S?'Stumble F/CF: postava před odrazem spadne prone. Skok se neprovede. Pád nad 5 stop pokračuje Falling Routine (HMK 67).':'Stumble S/CS: skok pokračuje s původním Jumping SV.';break;
 case 'fishing-sv':effect=sl===SL.CF?'Následné CF: náhodné zranění d10e Impact; pokračujte povinnou Injury Sequence.':sl===SL.F?'Vybavení je ztraceno nebo poškozeno.':'Vybavení uchráněno, původní Fishing CF trvá.';break;
 case 'writing-routine':effect=sl===SL.CF?'Dokončení práce trvá o 100 % déle.':sl===SL.F?'Dokončení práce trvá o 50 % déle.':'Bez dodatečného časového postihu.';break;
 default:effect='Následek podle pravidla činnosti';
 }
 return {roll,eml,sl,level,effect};
}
export function criticalEMLRange(result,ctx){
 const d=ctx?.loadEvidence;
 const low=d?.modifiedENC??d?.knownMinimumENC;
 const high=d?.modifiedENC??d?.knownMaximumENC;
 const applies=ctx?.condition?.applicability?.kind==='applies';
 if(!result||!Number.isSafeInteger(result.eml)||!applies||!Number.isSafeInteger(low)||!Number.isSafeInteger(high)||high<low)return null;
 const upper=result.eml,lower=Math.max(5,Math.min(95,upper-(high-low)));
 if(lower===upper&&!ctx?.armourIsProvisional)return null;
 return {low:lower,high:upper,encLow:low,encHigh:high,provisional:!!ctx?.armourIsProvisional,prohibited:!!d?.prohibitedOutfit,otherUnknown:ctx?.trauma?.bulk?.mode==='provisional-unresolved'||ctx?.trauma?.perception?.mode==='provisional-unresolved'};
}
