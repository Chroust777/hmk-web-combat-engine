import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const root = resolve(process.argv[2] ?? '.');
const source = path => import(pathToFileURL(resolve(root,'src',path)));
const h = await source('rules/healing.js');
const {SL} = await source('rules/tests.js');
const {TREATMENT_OUTCOMES} = await source('encyclopedia/treatment-reference.js');
let comparisons=0;
const eq=(a,b,label)=>{assert.deepEqual(a,b,label);comparisons++;};
const methods=[
 ['cmp',30],['set',10],['sur',0],['cln',20],['cln',10],['sur',0],
 ['cln',10],['cln',0],['sur',-10],['cln',10],['ext',0],['ext',-10],
 ['cmp',20],['cln',10],['cln',0],['wrm',40],['wrm',20],['amp',0],
];
for(const [row,[aspect,severity,...outcomes]] of TREATMENT_OUTCOMES.entries()){
  const injuryLevel={M:1,S:3,G:5}[severity];
  const c=h.treatmentContract({aspect,injuryLevel});
  eq([c.treatment,c.modifier],methods[row],aspect+' '+severity);
  for(const [i,level] of [SL.CF,SL.F,SL.S,SL.CS].entries()){
    const r=c.results[level];
    const flags=[r.infectionPossible?'I':'',r.permanentImpairmentEligible?'P':'',r.bleeding?'B':'',r.eliminateMinorImpairment?'R':''].join('');
    const value=r.kind==='heal'?'Heal':r.kind==='edge-injury'?({2:'S2e',3:'S3e',4:'G4e',5:'G5e'}[r.injuryLevel]):String(r.healingRate);
    eq(flags?value+' '+flags:value,outcomes[i],aspect+' '+severity+' '+level);
  }
}
eq(h.treatmentContract({aspect:'projectile',injuryLevel:2,broadhead:true}).treatment,'cln');
eq(h.treatmentContract({aspect:'projectile',injuryLevel:2,broadhead:true}).modifier,-20);
eq(h.treatmentContract({aspect:'projectile',injuryLevel:5,broadhead:true}).modifier,-40);
for(let roll=1;roll<=100;roll++){
  eq(h.healingFailureIsCritical({roll}),[0,5].includes(roll%10));
  eq(h.healingFailureIsCritical({roll,cauterised:true}),[0,3,5,8].includes(roll%10));
}
for(const [sl,delta] of [[SL.CF,-2],[SL.F,-1],[SL.S,1],[SL.CS,2]]){
  for(let n=1;n<=5;n++){
    const c=h.resolveInfectionCourse({hr:n,sl});
    eq([c.hr,c.dead,c.defeated],[n+delta,n+delta<=0,n+delta>=6]);
    const r=h.resolveInjuryHealingRoll({injuryLevel:n,sl,infectionPossible:true});
    eq([r.injuryLevel,r.infected],[Math.max(0,n-Math.max(0,delta)),sl===SL.CF]);
  }
}
for(const [days,value] of [[0,0],[19,0],[20,5],[39,5],[40,10],[59,10],[60,15],[79,15],[80,20],[99,20],[100,25],[150,25]]){
  eq(h.permanentHealingImpairment({daysToMinor:days,eligible:true}),value);
  eq(h.permanentHealingImpairment({daysToMinor:days,eligible:false}),0);
}
eq(h.healingBase({endurance:13,will:12}),13);
eq(h.healingBase({endurance:12,will:13}),12);
eq(h.treatmentDelayModifier(2),-10);
eq(h.mayAttemptAdditionalTreatment({physicianIndex:6,previousPhysicianIndexes:[4,6]}),false);
eq(h.mayAttemptAdditionalTreatment({physicianIndex:7,previousPhysicianIndexes:[4,6]}),true);
console.log(JSON.stringify({status:'PASS',comparisons,treatmentCells:72}));
