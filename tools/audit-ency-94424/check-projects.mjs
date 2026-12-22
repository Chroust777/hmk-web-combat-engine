import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const root = resolve(process.argv[2] ?? '.');
const source = path => import(pathToFileURL(resolve(root,'src',path)));
const time=await source('integration/hmk-skill-timed-work-591.js');
const {CRAFT_WORK_600:c,projectTiming600,brewingPrice995}=await source('integration/hmk-skill-crafts-600.js');
const {workshopCraftItem}=await source('integration/hmk-fletching-work.js');
const {SHIPWRIGHT_VESSELS,shipwrightStylePenalty}=await source('integration/hmk-shipwright.js');
const {workshopQuality}=await source('rules/craft-workshop-p121.js');
const {alchemySunsignModifier}=await source('integration/hmk-alchemy-preparation.js');
let comparisons=0;
const eq=(a,b,label)=>{assert.deepEqual(a,b,label);comparisons++;};
const craftPrint={
 glassworking:{beads12:[12,1],bottle2p:[6,2],jar1p:[6,0.75],flask1p:[6,1],hourglass:[150,0.3],
  inkwell:[30,1],lenses:[120,0.1],vial4oz:[4,0.25],clearWindow:[2,3],stainedWindow:[12,4]},
 woodworking:{barrel10:[12,30],barrel50:[36,90],bedSingle:[48,85],bench:[18,22],cup:[3,1],
  ladder8:[6,19],chair:[12,7],chest:[18,24],table:[36,47],wheelbarrow:[10,24],
  decoratedBox:[2,3],bucket3:[8,10],cabinet:[144,60],cage27:[15,40],cage1:[7,4],
  trunk:[12,40],wagon:[220,800],cartSled:[80,200],wheel:[18,20],oxYoke:[3,2]},
};
for(const [kind,items] of Object.entries(craftPrint)){
  eq(Object.keys(time.TIMED_CRAFT_ITEMS_599[kind]).sort(),Object.keys(items).sort(),kind);
  for(const [id,[priceD,weightLb]] of Object.entries(items)){
    const row=time.TIMED_CRAFT_ITEMS_599[kind][id];
    eq([row.priceD,row.weightLb],[priceD,weightLb],id);
    const glass=kind==='glassworking';
    eq(time.timedSkillBaseMinutes591(kind,id),priceD*(glass?240:200),id);
    eq(time.printedCraftMaterialCost(kind,id),glass?priceD*5/12:weightLb/30,id);
  }
}
for(const [drink,cost,hours,agingBase,dice,faces,sale] of [
  ['ale',2,20,0,2,2,8],['mead',10,10,24,6,6,15],['spirits',92,20,4,2,2,120],['wine',18,30,76,4,10,20],
]){
  const item=c.brewing[drink];
  eq([item.costD,item.hours,item.agingBaseDays,item.agingDice,item.agingFaces,item.salePriceD],
    [cost,hours,agingBase,dice,faces,sale],drink);
  for(const roll of [1,faces]){
    const result=projectTiming600('brewing',drink,100,{agingRolls:Array(dice).fill(roll),exactCalendar:true});
    eq([result.dueMinute,result.aging.readyMinute],[100+hours*60,100+hours*60+(agingBase+dice*roll)*1440],drink);
  }
  eq(projectTiming600('brewing',drink,100,{agingRolls:Array(dice).fill(faces+1)}),null,drink);
}
const ceramicsPrint={
  amphora15:[28,28],bottle2p:[2,1],boxLidded:[3,2],religiousIcon:[2,1],liddedJar1qt:[5,3],pot2qt:[4,3],
  tile:[1,2],beads:[6,2],brick:[6,3],bowl:[6,3],urn:[12,9],plate:[3,2],jug:[9,5],vase:[4,2],
};
eq(Object.keys(c.ceramics).sort(),Object.keys(ceramicsPrint).sort());
for(const [id,[price,weight]] of Object.entries(ceramicsPrint)){
  const item=c.ceramics[id];
  eq([item.salePriceD,item.weightLb,item.costD,item.hours],[price,weight,price/2,price*4],id);
  eq(projectTiming600('ceramics',id,480,{exactCalendar:true}).dueMinute,480+price*4*60,id);
}
eq(brewingPrice995('wine',8,3,[1,3,4,10]).priceD,30);
eq(time.millingBaseline(20),{households:20,bushels:720,typicalWeightLb:40000});
eq(time.timedSkillBaseMinutes591('milling',20),360*1440);
eq(time.timedSkillBaseMinutes591('breadBaking',132),132);
for(const [i,[cost,hours]] of [[2,50],[3,75],[4,100],[6,150],[12,240],[24,400],[36,450],[60,600],[120,1000]].entries()){
  const id='lock'+(i+1),item=workshopCraftItem('lockcraft',id);
  eq([item.costD,item.hours,item.secondary],[cost,hours,['Metalcraft']],id);
  eq(time.timedSkillBaseMinutes591('lockcraft',id),hours*60,id);
}
for(const [id,length,months,cost] of [
  ['dak',48,110,68],['karune',60,200,120],['karvik',54,100,60],['laru',60,125,75],['larumar',90,340,203],
  ['nivik',36,45,27],['pinda',15,5,3],['raem',48,80,48],['talbar',24,15,10],['vaserskab',60,150,90],
]){
  const row=SHIPWRIGHT_VESSELS[id];
  eq([row.length,row.workerMonths,row.costD],[length,months,cost*240],id);
}
eq(shipwrightStylePenalty('pinda','both','carvel','clinker'),-20);
eq(shipwrightStylePenalty('pinda','clinker','carvel','clinker'),-40);
eq(shipwrightStylePenalty('pinda','shipyard','carvel',null),0);
for(const [id,minutes] of Object.entries({missive:10,tract:7200,treatise:43200,disquisition:172800})){
  eq(time.timedSkillBaseMinutes591('writing',id),minutes,id);
}
for(const [wealth,stars] of [[10,1],[12,1],[13,2],[16,2],[17,3],[19,3],[20,4],[29,4],[30,5]]){
  eq(workshopQuality(wealth,{alchemy:true}).quality,stars,wealth);
}
eq(alchemySunsignModifier('Ùlándus','Neutral'),0);
eq(alchemySunsignModifier('Ùlándus','Fyvria'),15);
eq(alchemySunsignModifier('Ùlándus','Lyahvi'),-15);
console.log(JSON.stringify({status:'PASS',comparisons}));
