import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root = pathToFileURL(resolve(process.argv[2]??'.')+'/');
const {SKILL_DEFINITIONS} = await import(new URL('src/integration/hmk-character-creation.js',root));
const {SKILL_INDEX} = await import(new URL('src/encyclopedia/skill-index.js',root));
const {resolveSkillTest, resolveOpposedTests, resolveOptionalOpposedTie,testSecondaryRoll,successValueTier} =
  await import(new URL('src/integration/hmk-skill-test-engine.js',root));
const {secondaryModifier}=await import(new URL('src/rules/tests.js',root));
const {fateRoll93866, fateEligibility93866}=await import(new URL('src/integration/hmk-fate-routine-93866.js',root));
// HMK 46, read visually in column order. Each token gives name, two attributes, SM.
const printed={
 Lore:'Brewing:perrea0 Cookery:perrea2 Embalming:reaper0 Engineering:reacre0 Folklore:reawil1 Heraldry:reawil0 Law:reawil0 Mathematics:reacre0 Mercantilism:reaper0 Perfumery:perrea0 Physician:reaper1 Ritual:wilrea0 Script:reaper0 Shipwright:reacre0',
 Social:'Charm:cmlemp3 Command:wilelo2 Discourse:reaelo2 Guile:empcre3 Intrigue:emprea3 Language:elorea0 Singing:voicre3 Theatrics:creelo1',
 Nature:'Agriculture:perwil0 Animalcraft:empwil0 Fishing:perwil0 Herblore:perrea0 Mineralogy:perrea0 Piloting:reaper0 Seamanship:wilper0 Survival:wilrea1 Timbercraft:perrea0 Tracking:reaper0',
 Physical:'Acrobatics:aglend0 Awareness:perwil3 Climbing:agldex3 Dancing:aglcre2 Jumping:aglstr3 Legerdemain:dexper0 Riding:empagl1 Stealth:aglwil3 Swimming:aglend1',
 Combat:'Archery:perdex1 Initiative:wilrea3 Melee:dexagl2 Slings:dexper0 Throwing:dexper2',
 Craft:'Ceramics:dexper0 Drawing:dexcre1 Fletching:dexper0 Glassworking:perdex0 Hideworking:dexper0 Jewelcraft:perdex0 Lockcraft:dexper0 Masonry:dexstr0 Metalcraft:dexstr0 Milling:perstr0 Musician:percre0 Textilecraft:dexper0 Weaponcraft:dexstr0 Woodworking:dexstr0',
 Esoterica:'Alchemy:aurper0 Astrology:auremp0 Pvârism:aurrea0 Runecraft:auremp0 Summoning:aurelo0 Talent:aurwil0 Spirit:aurwil3 Tarotry:auremp0 Trance:aurcre0',
};
let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};
for (const [group,entries] of Object.entries(printed)) {
  const tuples=entries.split(' ').map(row=>{
    const [name,f]=row.split(':');
    return [group,name,f.slice(0,3),f.slice(3,6),Number(f.slice(6))];
  });
  const inEngine=SKILL_DEFINITIONS.filter(x=>x.group===group).map(x=>[group,x.name,x.primary,x.secondary,x.baseSM]);
  const inReference=SKILL_INDEX.filter(row=>row[0]===group&&row[4]!==null);
  eq(inEngine.sort(),tuples.sort());
  eq(inReference.sort(),tuples);
}
const result=(roll,eml)=>roll%5===0?(roll<=eml?3:0):(roll<=eml?2:1);
for (const ml of [1,4,5,20,45,50,67,89,95,96,110,150]) for (const gmModifier of [-90,-10,0,20,150]) {
  const eml=Math.max(5,Math.min(95,ml+gmModifier));
  for (let roll=1;roll<=100;roll++) {
    const actual=resolveSkillTest({ml,roll,gmModifier});
    const sl=result(roll,eml);
    eq([actual.eml,actual.sl,actual.sv],[eml,sl,Math.floor(ml/10)+sl-2]);
  }
}
for (const n of [0,1,2,3,4,5,6,7,8,9,10,11,15,20])eq(secondaryModifier(n*10),(n-5)*5);
eq(resolveSkillTest({ml:72,roll:75,assistants:[43,16]}).eml,76);
eq(resolveSkillTest({ml:72,roll:75,assistants:[80,90]}).assistance,10);
eq(resolveSkillTest({ml:82,roll:40,secondaryMLs:[43,54]}).sv,9);
for (const n of [-2,0,1,5,9,10,12]) for (let roll=1;roll<=10;roll++)eq(testSecondaryRoll({ml:50,tnAdjust:n-5,roll}).success,roll<=n);
eq(testSecondaryRoll({ml:0,roll:1}).success,false);
for(const n of [-2,0,1,2,3,4,5,6,7,8,9,10])eq(successValueTier(n).stars,Math.max(0,Math.min(5,n-4)));
const pairs=(sl,roll,ml)=>({sl,roll,ml});
const a=pairs(2,32,42), b=pairs(2,61,74);
eq(resolveOpposedTests(a,b).tie,true);
eq(resolveOptionalOpposedTie(a,b).winner,'b');
eq(resolveOptionalOpposedTie(pairs(2,32,42),pairs(2,32,50)).winner,'b');
eq(resolveOptionalOpposedTie(a,a,{d10A:9,d10B:4}).winner,'a');
eq(resolveOpposedTests(pairs(0,55,50),pairs(1,63,50)).bothFailed,true);
eq(resolveOpposedTests(pairs(0,55,50),pairs(1,63,50),{persuasion:true}).winner,'b');
eq(resolveOpposedTests(pairs(0,55,50),pairs(2,41,50)).stars,2);
for(const [roll,csChoice,level,delta,cost] of [[55,1,'CF',0,1],[57,1,'F',0,0],[32,1,'S',1,1],[30,1,'CS',1,0],[30,2,'CS',2,1]]){
  const fate=fateRoll93866({originalLevel:'CF',eml:50,roll,csChoice});
  eq([fate.level,fate.increase,fate.cost],[level,delta,cost]);
}
eq(fateEligibility93866({kind:'NPC',hmk:{fatePoints:5}}).ok,false);
eq(fateEligibility93866({kind:'PC',hmk:{fatePoints:5}},{skillGroup:'Esoterica'}).ok,false);
console.log(JSON.stringify({status:'PASS',checks,baseSkills:SKILL_DEFINITIONS.length,pages:[46,60,61,62,138,276]}));
