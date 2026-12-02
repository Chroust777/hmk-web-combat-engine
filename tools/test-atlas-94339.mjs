import {atlasProjectPoint,atlasSectorAt,normalizeAtlasCartography,atlasCartographyEmpty,validateAtlasCartography} from '../src/ui/atlas-cartography.js?v=94.339';
import {atlasDistanceKm,atlasRouteDistancesKm,ATLAS_SECTORS,validateAtlasMarkers,atlasView} from '../src/ui/atlas-viewer.js?v=94.339';
import assert from 'node:assert/strict';
for(const id of ['K4','K5','K6','L4','L5','J4']){
 for(const x of [0,1,1000,2000,4171.99])for(const y of [0,1,1000,2000,4030.99]){
  const p={x,y};const q=atlasProjectPoint(p,id,'overview');assert.equal(atlasSectorAt(q),id);const back=atlasProjectPoint(q,'overview',id);assert.ok(Math.hypot(back.x-p.x,back.y-p.y)<1e-8);
 }
 assert.ok(Math.abs(atlasDistanceKm(id,{x:0,y:0},{x:141.28*400/72,y:0})-20)<1e-9);
 assert.ok(Math.abs(atlasRouteDistancesKm(id,[{x:0,y:0},{x:141.28*400/72,y:0},{x:141.28*400/72,y:141.28*400/72}]).totalKm-40)<1e-9);
}
assert.deepEqual(ATLAS_SECTORS.filter(s=>s.detailMap).map(s=>s.id),['J4','K4','L4','K5','L5','K6']);
assert.equal(ATLAS_SECTORS.length,16);
for(const id of ['K4','K5','K6','L4','L5','J4'])assert.ok(atlasView().includes('Otevřít detailní mapu '+id));
const old=atlasCartographyEmpty();delete old.maps.K4;delete old.maps.K6;delete old.maps.L4;delete old.maps.L5;delete old.maps.J4;old.maps.overview.fog.baseK5Only=true;old.maps.K5.features.push({id:'r',title:'old',note:'',date:'',type:'route',color:'#a03b24',points:[{x:1,y:2},{x:3,y:4}]});
old.maps.K5.fog.strokes.push({action:'cover',radiusKm:1,points:[{x:100,y:100}],syncOrder:1});
const n=normalizeAtlasCartography(old);assert.deepEqual(n.maps.K5,old.maps.K5);assert.deepEqual(n.maps.overview.fog.baseDetailSectors,['K5']);assert.ok(validateAtlasCartography(n));assert.ok(validateAtlasMarkers({overview:[],K5:[],K4:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}],K6:[],L4:[],L5:[]}));
assert.throws(()=>validateAtlasMarkers({L4:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
const bad=structuredClone(n);bad.maps.L4.fog.strokes.push({action:'cover',radiusKm:1,points:[{x:100,y:100}],syncOrder:1});assert.throws(()=>validateAtlasCartography(bad));
assert.deepEqual(atlasProjectPoint({x:0,y:4031},'K4','overview'),atlasProjectPoint({x:0,y:0},'K5','overview'));
assert.deepEqual(atlasProjectPoint({x:0,y:4031},'K5','overview'),atlasProjectPoint({x:0,y:0},'K6','overview'));
assert.deepEqual(atlasProjectPoint({x:4172,y:0},'K4','overview'),atlasProjectPoint({x:0,y:0},'L4','overview'));
assert.deepEqual(atlasProjectPoint({x:0,y:4031},'L4','overview'),atlasProjectPoint({x:0,y:0},'L5','overview'));
assert.deepEqual(atlasProjectPoint({x:4172,y:0},'K5','overview'),atlasProjectPoint({x:0,y:0},'L5','overview'));
for(const y of [0,1000,2000,4031]){const a=atlasProjectPoint({x:4172,y},'J4','overview'),b=atlasProjectPoint({x:0,y},'K4','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
const prior=atlasCartographyEmpty();delete prior.maps.J4;prior.maps.K4.fog.enabled=true;prior.maps.overview.fog.baseDetailSectors=['K4'];const migrated=normalizeAtlasCartography(prior);assert.deepEqual(migrated.maps.K4,prior.maps.K4);assert.deepEqual(migrated.maps.overview,prior.maps.overview);assert.equal(migrated.maps.J4.fog.enabled,false);assert.ok(validateAtlasMarkers({J4:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}]}));assert.throws(()=>validateAtlasMarkers({J4:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
console.log('PASS 150 coordinate round trips, shared J4-K4/K4-K5/K5-K6/K4-L4/L4-L5/K5-L5 boundaries, scales, navigation markup, K5 legacy migration, validation and rejection of invalid input');
