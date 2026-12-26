import assert from 'node:assert/strict';
import {
  TIMED_CRAFT_ITEMS_599, printedCraftMaterialCost, timedSkillBaseMinutes591,
} from '../../src/integration/hmk-skill-timed-work-591.js';
import {CRAFT_WORK_600, projectTiming600} from '../../src/integration/hmk-skill-crafts-600.js';
import {reconcileSuitArticles} from '../../src/integration/armour-suit-article-crosswalk.js';

// HMK 73 and 91. Each pair is printed price in d and weight in lb.
const timed = {
  glassworking: {
    beads12:[12,1], bottle2p:[6,2], jar1p:[6,0.75], flask1p:[6,1], hourglass:[150,0.3],
    inkwell:[30,1], lenses:[120,0.1], vial4oz:[4,0.25], clearWindow:[2,3], stainedWindow:[12,4],
  },
  woodworking: {
    barrel10:[12,30], barrel50:[36,90], bedSingle:[48,85], bench:[18,22], cup:[3,1],
    ladder8:[6,19], chair:[12,7], chest:[18,24], table:[36,47], wheelbarrow:[10,24],
    decoratedBox:[2,3], bucket3:[8,10], cabinet:[144,60], cage27:[15,40], cage1:[7,4],
    trunk:[12,40], wagon:[220,800], cartSled:[80,200], wheel:[18,20], oxYoke:[3,2],
  },
};
// HMK 76, 80 and 86. Each pair is work in hours and material cost in d.
const crafts = {
  hideworking: {
    backpack:[30,18],bag:[10,8],beltPouch:[5,2.5],binding:[40,5],bowCase:[20,10],waterskin:[50,9],
    quiver24:[15,7],quiver12:[10,4],saddleRiding:[150,18],saddleWar:[300,36],sling:[5,0.5],whip:[25,4],
  },
  textilecraft: {
    arrowBag:[20,36],bedroll:[16,72],bedrollHeavy:[20,108],blanket:[12,60],horseBlanket:[10,24],
    carpet:[60,36],carpetDecorated:[120,36],cloakCloth:[13,53],cloakPadded:[20,99],pouch:[1,5],
    purseSilk:[0.5,48],sack50:[4,20],sack20:[2,10],tarpaulin:[6,84],tent1:[10,288],tent2:[15,432],tent3:[20,518],
  },
  metalcraft: {
    wagonAxle:[15,6],brandingIron:[15,4],cauldron:[50,13],chain:[10,2],crowbar:[10,5],
    fetters:[15,3],goblet:[5,1.25],grapplingHook:[40,5],hammer:[10,2],pan:[20,10],pitons:[10,3],
    platePewter:[10,1.75],plateTin:[10,2.5],ploughshare:[60,15],spade:[15,3],nails:[5,1.25],
    horseshoes:[10,2.5],surgeryTools:[50,10],scythe:[720,6],
  },
};
let count=0;
for(const [kind,cases] of Object.entries(timed)){
  assert.deepEqual(Object.keys(TIMED_CRAFT_ITEMS_599[kind]).sort(),Object.keys(cases).sort());
  for(const [key,[priceD,weightLb]] of Object.entries(cases)){
    const row=TIMED_CRAFT_ITEMS_599[kind][key];
    assert.deepEqual([row.priceD,row.weightLb],[priceD,weightLb],kind+'/'+key);
    const glass=kind==='glassworking';
    const workHours=glass?24*(priceD/6):10*(priceD/3);
    const materials=glass?2.5*(priceD/6):weightLb/30;
    assert.ok(Math.abs(timedSkillBaseMinutes591(kind,key)-workHours*60)<1e-8);
    assert.ok(Math.abs(printedCraftMaterialCost(kind,key)-materials)<1e-10);
    count++;
  }
}
for(const [kind,cases] of Object.entries(crafts)){
  assert.deepEqual(Object.keys(CRAFT_WORK_600[kind]).sort(),Object.keys(cases).sort());
  for(const [key,[hours,cost]] of Object.entries(cases)){
    const row=CRAFT_WORK_600[kind][key];
    assert.deepEqual([row.hours,row.costD],[hours,cost],kind+'/'+key);
    assert.equal(projectTiming600(kind,key,481,{exactCalendar:true}).dueMinute,481+hours*60);
    count++;
  }
}
const crosswalk=reconcileSuitArticles();
assert.deepEqual([crosswalk.suits,crosswalk.parts,crosswalk.matched,crosswalk.unmatched.length,crosswalk.ambiguous.length],[12,113,113,0,0]);
console.log(JSON.stringify({status:'PASS',projectRows:count,suits:12,suitComponentLinks:113}));
