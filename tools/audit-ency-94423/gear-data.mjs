import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const root = resolve(process.argv[2] ?? '.');
const source = path => import(pathToFileURL(resolve(root,'src',path)));
const app=readFileSync(resolve(root,'app.js'),'utf8');
const readCatalog = name => JSON.parse(app.match(new RegExp('^const '+name+'=(.*);$','m'))[1]).items;
const number=new Intl.NumberFormat('cs-CZ');
const impact=(mode)=>[mode.impactDie,mode.impactModifier||0,mode.aspect].join(' ');
const melee=['AXES_P99','CLUBS_P100','FLAILS_P100_101','KNIVES_P101','POLEARMS_P102','SWORDS_P105'].flatMap(x=>readCatalog('HMK_'+x));
const shields=readCatalog('HMK_SHIELDS_P104');
const {PRINTED_MISSILE_WEAPONS_P109_110: ranged} = await source('rules/missile-weapons-printed-p109-110.js');
const {annotatePrintedThrownWeapon} = await source('integration/hmk-printed-thrown-weapon-modes.js');
const {PRINTED_ARMOUR_ARTICLES_P118: articles} = await source('rules/armour-articles-printed.js');
const {locationArmourValue} = await source('rules/armour-options.js');
let comparisons=0;
function eq(actual,expected,label){assert.deepEqual(actual,expected,label);comparisons++;}
const shieldPrint = [
  ['Buckler',9,8,'1','d6',0,5,1,3,30],
  ['Kite Shield',11,11,'1','d8',1,15,4,7,72],
  ['Knight’s Shield',11,10,'1','d6',1,10,3,5,60],
  ['Roundshield',10,10,'1','d6',1,10,3,6,48],
  ['Tower Shield',11,12,'1','d8',1,20,5,8,96],
];
for(const [i,{name,properties:p}] of shields.entries()){
  eq([name,p.quality,p.heft,p.length,p.zoneDie,p.verifiedModes[0].impactModifier,p.shieldModifier,p.deflect,p.weightLb,p.pricePence],shieldPrint[i],name);
  eq([p.verifiedModes[0].impactDie,p.verifiedModes[0].aspect],['d6','b'],name);
}
const rangedPrint = [
  [11,40,150,1,2,72],[11,60,180,2,2,78],[11,80,210,3,3,84],
  [12,100,240,4,3,90],[12,120,270,5,4,96],[12,140,300,6,4,102],
  [10,50,150,1,2,36],[10,75,180,2,2,45],[10,100,210,3,3,54],
  [11,125,240,4,3,63],[11,150,270,5,4,72],[11,175,300,6,4,81],
  [11,200,270,4,7,144],[12,300,300,6,9,204],[10,80,180,1,3,60],
  [10,120,210,2,4,84],[10,160,240,3,5,96],[14,500,360,10,12,288],
];
for(const [i,{name,properties:p}] of ranged.entries()){
  if(i<18)eq([p.quality,p.draw,p.baseRangeFt,p.verifiedModes[0].impactModifier,p.weightLb,p.pricePence],rangedPrint[i],name);
  else eq([p.quality,p.baseRangeFt,p.volleyMaxMultiplier,p.verifiedModes[0].impactDie,p.weightLb,p.pricePence],
    i===18?[9,180,4,'d10',0.2,6]:[9,240,3,'d10',3,18],name);
}
const materials=[
  ['cloth','C · Cloth',0,1,0,1],['leather','L · Leather',1,2,1,3],['padded','D · Padded',2,2,1,2],
  ['quilted','Q · Quilted',4,3,2,3],['gambeson','G · Gambeson',6,5,4,5],
  ['kurbul','K · Kûrbúl',4,6,5,4],['scale','S · Scale',4,8,5,5],
  ['mail','M · Mail',2,8,7,3],['plate','P · Plate',6,11,9,5],
];
for(const [material,,...values] of materials){
  eq(['b','e','p','f'].map(aspect=>locationArmourValue({layers:[{material}],aspect}).av),values,material);
}
for(const [id,d,lb,enc,loc] of [
  ['hmk118-cloth-cap',4,0.2,0,['sk']],
  ['hmk118-leather-boots',76,2.9,0,['ca','ft']],
  ['hmk118-padded-cowl',12,0.5,'p',['sk','nk']],
  ['hmk118-kurbul-cuirass',120,9.1,5,['tx','ab']],
]){
  const a=articles.find(x=>x.id===id);
  eq([a.priceD,a.weightLb,a.enc,a.coveredLocations],[d,lb,enc,loc],id);
}
const names=Object.fromEntries(materials.map(([id,label])=>[id,label]));
function literal(rows){return '[\n'+rows.map(row=>'  '+JSON.stringify(row)+',').join('\n')+'\n]';}
const thrown=[
  ['Javelin','polearms:p102',11,60,6,2,'p'],
  ['Shôrkána','axes:p99',10,40,8,2,'e'],
  ['Spear','polearms:p102',13,40,8,3,'p'],
  ['Tabûri','knives:p101',7,30,6,0,'p'],
].map(([name,key,heft,range,die,bonus,aspect])=>{
  const entry=melee.find(x=>x.name===name);
  const t=annotatePrintedThrownWeapon(entry,key).properties.printedThrowingMode;
  eq([t.heft,t.baseRangeFt,t.volleyMaxMultiplier,t.pbZoneDie,t.impactDie,t.impactModifier,t.aspect],
    [heft,range,2,die,'d8',bonus,aspect],name);
  return [name,heft,range,'×2','d'+die,'d8 + '+bonus+aspect];
});
const tables={
  THROWN_REFERENCE:thrown,
  MELEE_REFERENCE:melee.map(({name,source,properties:p})=>[name,p.weaponClass,p.quality,p.heft,p.length,p.zoneDie,
    [...p.verifiedModes,...(p.alternateStrikeModes??[])].map(m=>m.name+' '+impact(m)).join(' / '),
    number.format(p.weightLb),p.pricePence,source.match(/p\.\s*(\d+)/)?.[1]??'99–106']),
  SHIELD_REFERENCE:shieldPrint.map(([name,wq,heft,length,zd,dmg,bonus,tn,lb,price])=>[name,wq,heft,length,zd,'d6 + '+dmg+'b',bonus,tn,number.format(lb),price]),
  RANGED_REFERENCE:ranged.map(({name,properties:p,source})=>[name,p.quality,p.draw??'—',p.baseRangeFt,p.draw?'+'+p.verifiedModes[0].impactModifier+' p':'d10 b + STR',
    p.volleyMaxMultiplier?'×'+p.volleyMaxMultiplier:'Dle střely',number.format(p.weightLb),p.pricePence,source.includes('110')?110:109]),
  MATERIAL_REFERENCE:materials.map(([,label,...av])=>[label,...av]),
  ARTICLE_REFERENCE:articles.map(a=>[a.name,names[a.material]??a.material,a.priceD,number.format(a.weightLb),a.enc,
    a.coveredLocations.map(loc=>loc+(a.coverageMarkers?.[loc]==='rear-only'?' (zezadu)':a.coverageMarkers?.[loc]==='front-only'?' (zepředu)':'')).join(', ')]),
};
const code='// Independent, read-only catalogue snapshot. See the chapter audit for coverage.\n'+Object.entries(tables).map(([name,rows])=>'export const '+name+' = '+literal(rows)+';\n').join('\n');
const path=resolve(root,'src/encyclopedia/gear-reference.js');
if(process.argv.includes('--write'))writeFileSync(path,code);
if(process.argv.includes('--verify'))eq(readFileSync(path,'utf8'),code,'Reference snapshot');
console.log(JSON.stringify({status:'PASS',comparisons,melee:melee.length,shields:shields.length,ranged:ranged.length,armourArticles:articles.length}));
