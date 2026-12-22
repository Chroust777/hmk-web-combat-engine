import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root = pathToFileURL(resolve(process.argv[2]??'.')+'/');
const c = await import(new URL('src/integration/hmk-character-creation.js',root));
const t = await import(new URL('src/integration/hmk-creation-tables.js',root));
const p = await import(new URL('src/integration/hmk-creation-psyche.js',root));
const q = await import(new URL('src/integration/hmk-parent-occupation-tables.js',root));
let checks = 0;
const eq = (actual,expected)=>{assert.deepEqual(actual,expected);checks++;};
const faces = (n)=>Array.from({length:n},(_,i)=>i+1);
const result = (ranges,n)=>ranges.find(([end])=>n<=end)[1];
const bands = [[90,'Human'],[95,'Kúzhai'],[96,'Ænarin'],[99,'Sinái'],[100,'Sidhé']];
for (const n of faces(100)) {
  eq(c.folkFromDie(n),result(bands,n));
  for (const folk of ['Human','Ænarin','Nâdi'])eq(c.ageFromDie(n,folk),n<=35?'Young':n<=85?'Mature':'Old');
}
const starts = [4,4,3,4,5,7,6,5,4,3,3,2].map((day,month)=>month*30+day);
const signs = ['Ùlándus','Arálius','Fenéri','Áhnù','Angberélius','Nadái','Hîrin','Táræl','Tai','Skôrus','Masâra','Ládo'];
const mods = [[15,5,-5,-15,-5,5],[10,10,0,-10,-10,0],[5,15,5,-5,-15,-5],[0,10,10,0,-10,-10],
  [-5,5,15,5,-5,-15],[-10,0,10,10,0,-10],[-15,-5,5,15,5,-5],[-10,-10,0,10,10,0],
  [-5,-15,-5,5,15,5],[0,-10,-10,0,10,10],[5,-5,-15,-5,5,15],[10,0,-10,-10,0,10]];
const dp = [[3,1,0,0,0,1],[2,2,0,0,0,0],[1,3,1,0,0,0],[0,2,2,0,0,0],
  [0,1,3,1,0,0],[0,0,2,2,0,0],[0,0,1,3,1,0],[0,0,0,2,2,0],
  [0,0,0,1,3,1],[0,0,0,0,2,2],[1,0,0,0,1,3],[2,0,0,0,0,2]];
for (const month of faces(12)) for (const day of faces(30)) {
  const pos=(month-1)*30+day;
  const i=starts.findLastIndex(start=>start<=pos);
  const primary=i<0?11:i;
  const preceding=(primary+11)%12, following=(primary+1)%12;
  const since=(pos-starts[primary]+360)%360, until=(starts[following]-pos+360)%360;
  const secondary=since<2?preceding:until<=2?following:null;
  const proof=c.signFromBirthday(month,day);
  eq(proof.primary,signs[primary]);
  eq(proof.secondary,secondary===null?null:signs[secondary]);
  eq(proof.modifiers.map(x=>x.value),mods[primary].map((n,j)=>secondary===null?n:Math.max(n,mods[secondary][j])));
  eq(proof.dp.map(x=>x.value),dp[primary].map((n,j)=>secondary===null?n:Math.max(n,dp[secondary][j])));
}
const groups=['Unfree','Free','Guilded','Military','Priestly','Noble'];
const kuzh=['Larkuz','Tolkuz','Azkuz','Erkuz','Zerkuz','Konkuz','Yankuz'];
for (const [society, die, ends, labels] of [
  ['Feudal',100,[65,80,90,95,96,100],groups],['Feudal',20,[9,14,17,18,20],groups.slice(1)],
  ['Kúzhan',100,[15,25,45,50,80,99,100],kuzh],['Kúzhan',20,[1,3,7,9,15,19,20],kuzh],
  ['Mizúni',100,[90,99,100],['Free','Crafter','Noble']],['Mizúni',20,[16,19,20],['Free','Crafter','Noble']],
  ['Malák',100,[100],['Military']],['Malák',20,[20],['Military']],
]) for (const n of faces(die)) eq(t.classFromRoll(society,n,die),labels[ends.findIndex(m=>n<=m)]);
const erkuz = [[10,'Alchemist',100],[18,'Apothecary',100],[34,'Cook',100],[41,'Hunter',25],[43,'Miller',25],
  [58,'Physician',100],[69,'Salter',90],[91,'Servant',100],[96,'Teamster',100],[98,'Tentmaker',100],[100,'Timberwright',25]];
for (const n of faces(100)) {
  const proof=q.parentOccupationFromRoll({society:'Kúzhan',socialClass:'Erkuz',roll:n});
  eq([proof.name,proof.urbanChance],erkuz.find(([max])=>n<=max).slice(1));
  for (const u of [0,10,11,25,99,100]) {
    const expected=n<=u?n%5===0?'City':'Urban':u<=10&&n%5===0?'Wilderness':'Rural';
    eq(c.backgroundFromRoll(n,u),expected);
  }
}
const mod = {
 Human:[0,0,0,0,0,0,0,0,0,0,0,0], 'Ænarin':[0,0,1,1,2,1,2,1,0,1,3,1],
 Kúzhai:[2,2,1,0,1,0,-2,3,0,0,-2,0], Sinái:[0,0,2,2,3,2,4,2,0,2,2,3],
 Sidhé:[0,0,3,3,5,4,6,2,0,3,1,4], Malákta:[2,3,4,6,2,0,-2,3,-1,-2,-2,0],
 Nâdi:[0,0,2,0,0,-2,0,0,0,1,0,0],
};
for (const [folk,array] of Object.entries(mod)) for (const [i,name] of c.ATTRIBUTES.entries()) {
  eq(c.evaluateAttributeDice({name,folk,ageGroup:'Mature',dice:[1,1,1,1]}).score,5+array[i]);
  eq(c.evaluateAttributeDice({name,folk,ageGroup:'Mature',dice:[1,2,3,4]}).score,9+array[i]);
}
for (const n of faces(20)) {
  eq(t.graceFromDie(n),{roll:n,grace:n>=19?2:n>=17?1:0, marked:n===15||n===16,sourcePage:40});
}
for (const [i,n] of [1,2,3,4,5].entries())eq(t.wealthDiceCounts(['Outcast','Unpopular','Accepted','Popular','Favourite'][i],'Mature','Kúzhai'),{family:n,occupation:3});
eq(c.skillBase(13,10),12);eq(c.skillBase(10,13),11);eq(t.standingFromWealth(16).coinsPence,160);
eq(t.standingFromWealth(16).possessionsPence,1600);eq(t.OCCUPATIONS.Cook.skills.Herblore,3);
eq(p.creationPsycheCount('Kúzhai','Mature'),1);eq(p.creationPsycheCount('Sinái','Young'),4);
eq(t.folkSkillsFromDice('Kúzhai',[1,2]).skills,{Melee:1,Language:3,Engineering:3});
for(const [a, ml] of [[4,35],[5,35],[6,40],[9,45],[10,50],[13,55],[14,60],[17,65],[19,70],[21,75],[23,80]])eq(c.fateML(a),ml);
console.log(JSON.stringify({status:'PASS',checks,scope:'HMK 20–23, 26, 31, 33, 38, 40, 42, 45, 51–53, 423'}));
