import {atlasProjectPoint,atlasSectorAt,normalizeAtlasCartography,atlasCartographyEmpty,validateAtlasCartography} from '../src/ui/atlas-cartography.js';
import {atlasDistanceKm,atlasRouteDistancesKm,ATLAS_SECTORS,validateAtlasMarkers,atlasView} from '../src/ui/atlas-viewer.js';
import assert from 'node:assert/strict';
for(const id of ['K4','K5']){
 for(const x of [0,1,1000,2000,4171.99])for(const y of [0,1,1000,2000,4030.99]){
  const p={x,y};const q=atlasProjectPoint(p,id,'overview');assert.equal(atlasSectorAt(q),id);const back=atlasProjectPoint(q,'overview',id);assert.ok(Math.hypot(back.x-p.x,back.y-p.y)<1e-8);
 }
 assert.ok(Math.abs(atlasDistanceKm(id,{x:0,y:0},{x:141.28*400/72,y:0})-20)<1e-9);
 assert.ok(Math.abs(atlasRouteDistancesKm(id,[{x:0,y:0},{x:141.28*400/72,y:0},{x:141.28*400/72,y:141.28*400/72}]).totalKm-40)<1e-9);
}
assert.deepEqual(ATLAS_SECTORS.filter(s=>s.detailMap).map(s=>s.id),['K4','K5']);assert.equal(ATLAS_SECTORS.length,16);assert.ok(atlasView().includes('Otevřít detailní mapu K4'));assert.ok(atlasView().includes('Otevřít detailní mapu K5'));
const old=atlasCartographyEmpty();delete old.maps.K4;old.maps.overview.fog.baseK5Only=true;old.maps.K5.features.push({id:'r',title:'old',note:'',date:'',type:'route',color:'#a03b24',points:[{x:1,y:2},{x:3,y:4}]});
old.maps.K5.fog.strokes.push({action:'cover',radiusKm:1,points:[{x:100,y:100}],syncOrder:1});
const n=normalizeAtlasCartography(old);assert.deepEqual(n.maps.K5,old.maps.K5);assert.deepEqual(n.maps.overview.fog.baseDetailSectors,['K5']);assert.ok(validateAtlasCartography(n));assert.ok(validateAtlasMarkers({overview:[],K5:[],K4:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}]}));
assert.throws(()=>validateAtlasMarkers({K4:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
const bad=structuredClone(n);bad.maps.K4.fog.strokes.push({action:'cover',radiusKm:1,points:[{x:100,y:100}],syncOrder:1});assert.throws(()=>validateAtlasCartography(bad));
assert.deepEqual(atlasProjectPoint({x:0,y:4031},'K4','overview'),atlasProjectPoint({x:0,y:0},'K5','overview'));
console.log('PASS 50 coordinate round trips, common boundary, scales, navigation markup, K5 legacy migration, validation and rejection of invalid input');
