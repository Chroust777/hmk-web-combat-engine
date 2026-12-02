import {atlasProjectPoint,atlasSectorAt,normalizeAtlasCartography,atlasCartographyEmpty,validateAtlasCartography} from '../src/ui/atlas-cartography.js?v=94.343';
import {atlasDistanceKm,atlasRouteDistancesKm,ATLAS_SECTORS,validateAtlasMarkers,atlasView} from '../src/ui/atlas-viewer.js?v=94.343';
import assert from 'node:assert/strict';
for(const id of ['K4','K5','K6','L4','L5','J4','L6','J5','J6','I6']){
 const bar=id==='I6'?141.211*4031/728.5:id==='J6'?141.663*4172/763.5:141.28*400/72;
 for(const x of [0,1,1000,2000,4171.99])for(const y of [0,1,1000,2000,4030.99]){
  const p={x,y};const q=atlasProjectPoint(p,id,'overview');assert.equal(atlasSectorAt(q),id);const back=atlasProjectPoint(q,'overview',id);assert.ok(Math.hypot(back.x-p.x,back.y-p.y)<1e-8);
 }
 assert.ok(Math.abs(atlasDistanceKm(id,{x:0,y:0},{x:bar,y:0})-20)<1e-9);
 assert.ok(Math.abs(atlasRouteDistancesKm(id,[{x:0,y:0},{x:bar,y:0},{x:bar,y:bar}]).totalKm-40)<1e-9);
}
assert.deepEqual(ATLAS_SECTORS.filter(s=>s.detailMap).map(s=>s.id),['J4','K4','L4','J5','K5','L5','I6','J6','K6','L6']);
assert.equal(ATLAS_SECTORS.length,16);
for(const id of ['K4','K5','K6','L4','L5','J4','L6','J5','J6','I6'])assert.ok(atlasView().includes('Otevřít detailní mapu '+id));
const old=atlasCartographyEmpty();delete old.maps.K4;delete old.maps.K6;delete old.maps.L4;delete old.maps.L5;delete old.maps.J4;delete old.maps.L6;delete old.maps.J5;delete old.maps.J6;delete old.maps.I6;old.maps.overview.fog.baseK5Only=true;old.maps.K5.features.push({id:'r',title:'old',note:'',date:'',type:'route',color:'#a03b24',points:[{x:1,y:2},{x:3,y:4}]});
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
for(const y of [0,1000,2000,4031]){const a=atlasProjectPoint({x:4172,y},'K6','overview'),b=atlasProjectPoint({x:0,y},'L6','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
for(const x of [0,1000,2000,4172]){const a=atlasProjectPoint({x,y:4031},'L5','overview'),b=atlasProjectPoint({x,y:0},'L6','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
const preL6=atlasCartographyEmpty();delete preL6.maps.L6;preL6.maps.overview.fog.baseDetailSectors=['K6','L5'];preL6.maps.K6.fog.enabled=true;preL6.maps.L5.fog.enabled=true;const withL6=normalizeAtlasCartography(preL6);for(const id of Object.keys(preL6.maps))assert.deepEqual(withL6.maps[id],preL6.maps[id]);assert.equal(withL6.maps.L6.fog.enabled,false);assert.ok(validateAtlasCartography(withL6));assert.ok(validateAtlasMarkers({L6:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}]}));assert.throws(()=>validateAtlasMarkers({L6:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
withL6.maps.L6.fog.enabled=true;withL6.maps.overview.fog.baseDetailSectors.push('L6');assert.ok(validateAtlasCartography(withL6));
for(const y of [0,1000,2000,4031]){const a=atlasProjectPoint({x:4172,y},'J5','overview'),b=atlasProjectPoint({x:0,y},'K5','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
for(const x of [0,1000,2000,4172]){const a=atlasProjectPoint({x,y:4031},'J4','overview'),b=atlasProjectPoint({x,y:0},'J5','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
const preJ5=atlasCartographyEmpty();delete preJ5.maps.J5;preJ5.maps.overview.fog.baseDetailSectors=['J4','K5'];preJ5.maps.J4.fog.enabled=true;preJ5.maps.K5.fog.enabled=true;preJ5.maps.K5.features.push({id:'route1',title:'old',note:'',date:'',type:'route',color:'#a03b24',points:[{x:1,y:2},{x:3,y:4}]});const withJ5=normalizeAtlasCartography(preJ5);for(const id of Object.keys(preJ5.maps))assert.deepEqual(withJ5.maps[id],preJ5.maps[id]);assert.equal(withJ5.maps.J5.fog.enabled,false);assert.ok(validateAtlasCartography(withJ5));assert.ok(validateAtlasMarkers({J5:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}]}));assert.throws(()=>validateAtlasMarkers({J5:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
withJ5.maps.J5.fog.enabled=true;withJ5.maps.overview.fog.baseDetailSectors.push('J5');assert.ok(validateAtlasCartography(withJ5));
for(const y of [0,1000,2000,4031]){const a=atlasProjectPoint({x:4172,y},'J6','overview'),b=atlasProjectPoint({x:0,y},'K6','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
for(const x of [0,1000,2000,4172]){const a=atlasProjectPoint({x,y:4031},'J5','overview'),b=atlasProjectPoint({x,y:0},'J6','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
const preJ6=atlasCartographyEmpty();delete preJ6.maps.J6;preJ6.maps.overview.fog.baseDetailSectors=['J5','K6'];preJ6.maps.J5.fog.enabled=true;preJ6.maps.K6.fog.enabled=true;preJ6.maps.J5.features.push({id:'route1',title:'old',note:'',date:'',type:'route',color:'#a03b24',points:[{x:1,y:2},{x:3,y:4}]});const withJ6=normalizeAtlasCartography(preJ6);for(const id of Object.keys(preJ6.maps))assert.deepEqual(withJ6.maps[id],preJ6.maps[id]);assert.equal(withJ6.maps.J6.fog.enabled,false);assert.ok(validateAtlasCartography(withJ6));assert.ok(validateAtlasMarkers({J6:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}]}));assert.throws(()=>validateAtlasMarkers({J6:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
withJ6.maps.J6.fog.enabled=true;withJ6.maps.overview.fog.baseDetailSectors.push('J6');assert.ok(validateAtlasCartography(withJ6));
for(const y of [0,1000,2000,4031]){const a=atlasProjectPoint({x:4172,y},'I6','overview'),b=atlasProjectPoint({x:0,y},'J6','overview');assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}
const preI6=atlasCartographyEmpty();delete preI6.maps.I6;preI6.maps.overview.fog.baseDetailSectors=['J6'];preI6.maps.J6.fog.enabled=true;preI6.maps.J6.features.push({id:'route1',title:'old',note:'',date:'',type:'route',color:'#a03b24',points:[{x:1,y:2},{x:3,y:4}]});
const withI6=normalizeAtlasCartography(preI6);for(const id of Object.keys(preI6.maps))assert.deepEqual(withI6.maps[id],preI6.maps[id]);assert.equal(withI6.maps.I6.fog.enabled,false);assert.ok(validateAtlasCartography(withI6));assert.ok(validateAtlasMarkers({I6:[{id:'p',x:10,y:20,type:'party',name:'',description:'',events:[]}]}));assert.throws(()=>validateAtlasMarkers({I6:[{id:'p',x:5000,y:20,type:'party',name:'',description:'',events:[]}]}));
withI6.maps.I6.fog.enabled=true;withI6.maps.overview.fog.baseDetailSectors.push('I6');assert.ok(validateAtlasCartography(withI6));
console.log('PASS 250 coordinate round trips, shared boundaries including I6/J6, scales, navigation markup, legacy migration and validation');
