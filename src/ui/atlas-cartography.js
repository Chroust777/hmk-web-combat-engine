/** Hârn Atlas cartography v94.084. Independent annotations only, no rules engine linkage. */
// Registered detail maps; keep K5's established source coordinates unchanged.
export const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6','L4','L5','J4','L6','J5','J6','I6']);
const detailGeometry=Object.freeze({width:4172,height:4031,pixelsPerKm:141.28*(400/72)/20});
const GEO={overview:{width:2449,height:2363,pixelsPerKm:300/2.54/20},...Object.fromEntries(ATLAS_DETAIL_IDS.map(id=>[id,id==='I6'?Object.freeze({...detailGeometry,pixelsPerKm:141.211*4031/728.5/20}):id==='J6'?Object.freeze({...detailGeometry,pixelsPerKm:141.663*4172/763.5/20}):detailGeometry]))};
const MAP_IDS=['overview',...ATLAS_DETAIL_IDS];
const sectorWidth=GEO.overview.width/4,sectorHeight=GEO.overview.height/4;
const sectorRect=id=>({x:'IJKL'.indexOf(id[0])*sectorWidth,y:(Number(id[1])-4)*sectorHeight,width:sectorWidth,height:sectorHeight});
const toOverview=id=>{if(id==='overview')return {x:0,y:0,sx:1,sy:1};const r=sectorRect(id);return {x:r.x,y:r.y,sx:r.width/GEO[id].width,sy:r.height/GEO[id].height};};
function mapTransform(from,to){
 if(from===to)return {x:0,y:0,sx:1,sy:1};
 const a=toOverview(from),b=toOverview(to);
 return {x:(a.x-b.x)/b.sx,y:(a.y-b.y)/b.sy,sx:a.sx/b.sx,sy:a.sy/b.sy};
}
export function atlasProjectPoint(point,from,to){const t=mapTransform(from,to);return {x:t.x+point.x*t.sx,y:t.y+point.y*t.sy};}
export function atlasSectorAt(point){
 if(!point||point.x<0||point.y<0||point.x>=GEO.overview.width||point.y>=GEO.overview.height)return null;
 return 'IJKL'[Math.floor(point.x/sectorWidth)]+(4+Math.floor(point.y/sectorHeight));
}
// Clip a stroke to its source map, then project it. Test segment intersection
// with the expanded sector bounds even when both brush samples lie outside.
function intersectsSector(stroke,id){
 const rect=sectorRect(id);
 if(stroke.wholeMap)return true;
 const radius=stroke.radiusKm*GEO.overview.pixelsPerKm;
 const x0=rect.x-radius,y0=rect.y-radius,x1=rect.x+sectorWidth+radius,y1=rect.y+sectorHeight+radius;
 const points=stroke.points;
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[i+1]||a;let lo=0,hi=1;
  for(const [p,d,min,max] of [[a.x,b.x-a.x,x0,x1],[a.y,b.y-a.y,y0,y1]]){
   if(!d){if(p<min||p>max){lo=1;hi=0;}continue;}
   const u=(min-p)/d,v=(max-p)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  }
  if(lo<=hi)return true;
 }
 return false;
}
function nextFogOrder(snapshot){return 1+Math.max(0,...MAP_IDS.flatMap(id=>snapshot.maps[id].fog.strokes.map(s=>s.syncOrder||0)));}
function linkedFogStrokes(snapshot){return MAP_IDS.flatMap(id=>snapshot.maps[id].fog.strokes.filter(s=>s.syncOrder!==undefined).map(stroke=>({id,stroke}))).sort((a,b)=>a.stroke.syncOrder-b.stroke.syncOrder);}

const FEATURE_TYPES=['route','area','radius','draw','arrow','text'];
const singleAnchor=type=>type==='text'||type==='radius';
const LAYERS=['route','area','radius','draw','arrow','text','markers','partyHistory','fog'];
const VISIBLE_LAYER_TOGGLES=LAYERS.filter(key=>key!=='fog');
const DEFAULT_LAYERS=Object.freeze(Object.fromEntries(LAYERS.map(key=>[key,true])));
const COLORS=['#a03b24','#246d83','#547036','#724b94','#bb7622','#473629'];
const MAX_ITEMS=400,MAX_POINTS=750,MAX_FOG=1400;
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const validPoint=(p,map)=>p&&finite(p.x)&&finite(p.y)&&p.x>=0&&p.y>=0&&p.x<=map.width&&p.y<=map.height;
const makeId=()=>`a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const safeText=(s,max)=>typeof s==='string'?s.slice(0,max):'';
const blankMap=()=>({features:[],bookmarks:[],partyHistory:[],fog:{enabled:false,strokes:[]},layers:{...DEFAULT_LAYERS}});
export const atlasCartographyEmpty=()=>({version:1,maps:Object.fromEntries(MAP_IDS.map(id=>[id,blankMap()]))});
// Reject corrupted cloud snapshots rather than silently deleting records.
export function validateAtlasCartography(value,maps=GEO){
 if(value===undefined)return true;
 if(!value||value.version!==1||!value.maps||typeof value.maps!=='object')throw Error('Atlas: neplatné kartografické údaje.');
 const fogOrders=new Set();
 for(const [id,mapData] of Object.entries(value.maps)){
  const map=maps[id];if(!map||!mapData||typeof mapData!=='object')throw Error('Atlas: neplatná mapa kartografie.');
  const {features,bookmarks,partyHistory,fog,layers}=mapData;
  if(!Array.isArray(features)||features.length>MAX_ITEMS||!Array.isArray(bookmarks)||bookmarks.length>150||!Array.isArray(partyHistory)||partyHistory.length>1000||!fog||typeof fog.enabled!=='boolean'||!Array.isArray(fog.strokes)||fog.strokes.length>MAX_FOG||!layers||typeof layers!=='object')throw Error('Atlas: neplatný počet či struktura mapových objektů.');
  for(const [k,v] of Object.entries(layers))if(!LAYERS.includes(k)||typeof v!=='boolean')throw Error('Atlas: neplatná vrstva.');
  for(const feature of features){
   if(!feature||typeof feature.id!=='string'||feature.id.length>90||!FEATURE_TYPES.includes(feature.type)||typeof feature.title!=='string'||feature.title.length>120||typeof feature.note!=='string'||feature.note.length>1500||typeof feature.date!=='string'||feature.date.length>80||!COLORS.includes(feature.color)||!Array.isArray(feature.points)||feature.points.length>MAX_POINTS||feature.points.some(p=>!validPoint(p,map))||!['route','area','draw','arrow'].includes(feature.type)&&!validPoint(feature.points[0],map))throw Error('Atlas: neplatný uložený objekt.');
   if(['route','area','draw','arrow'].includes(feature.type)&&feature.points.length<(feature.type==='area'?3:2))throw Error('Atlas: objekt má příliš málo bodů.');
   if(feature.opacity!==undefined&&(!finite(feature.opacity)||feature.opacity<.05||feature.opacity>.8))throw Error('Atlas: neplatná průhlednost.');
   if(feature.type==='radius'&&(!finite(feature.radiusKm)||feature.radiusKm<=0||feature.radiusKm>20000))throw Error('Atlas: chybná kružnice.');
  }
  for(const b of bookmarks)if(typeof b.id!=='string'||typeof b.title!=='string'||b.title.length>120||!finite(b.x)||!finite(b.y)||!finite(b.zoom)||b.zoom<=0||!validPoint({x:b.x,y:b.y},map))throw Error('Atlas: neplatná záložka.');
  for(const h of partyHistory)if(typeof h.id!=='string'||!validPoint(h,map)||typeof h.date!=='string'||h.date.length>80||typeof h.note!=='string'||h.note.length>500)throw Error('Atlas: neplatná historie družiny.');
  if(fog.baseK5Only!==undefined&&(id!=='overview'||typeof fog.baseK5Only!=='boolean'))throw Error('Atlas: neplatný základ mlhy.');
  if(fog.baseDetailSectors!==undefined&&(id!=='overview'||!Array.isArray(fog.baseDetailSectors)||!fog.baseDetailSectors.length||new Set(fog.baseDetailSectors).size!==fog.baseDetailSectors.length||fog.baseDetailSectors.some(id=>!ATLAS_DETAIL_IDS.includes(id))))throw Error('Atlas: neplatné sektory základu mlhy.');
  for(const s of fog.strokes){
   if(!s||!['reveal','cover'].includes(s.action)||!finite(s.radiusKm)||s.radiusKm<=0||s.radiusKm>10000||!Array.isArray(s.points)||s.points.length>MAX_POINTS||s.points.some(p=>!validPoint(p,map)))throw Error('Atlas: neplatná mlha války.');
   if(s.syncOrder!==undefined){if(!Number.isSafeInteger(s.syncOrder)||s.syncOrder<1||fogOrders.has(s.syncOrder))throw Error('Atlas: neplatné pořadí mlhy.');fogOrders.add(s.syncOrder);}
   if(s.wholeMap!==undefined&&(s.wholeMap!==true||s.syncOrder===undefined||s.points.length!==0))throw Error('Atlas: neplatná celoplošná mlha.');
  }
  for(const arr of [features,bookmarks,partyHistory])if(new Set(arr.map(x=>x.id)).size!==arr.length)throw Error('Atlas: duplicitní identifikátory.');
 }
 return true;
}
export function normalizeAtlasCartography(value,maps=GEO){
 const result=atlasCartographyEmpty();
 if(value===undefined)return result;
 validateAtlasCartography(value,maps);
 for(const id of MAP_IDS){if(!value.maps[id])continue;const src=value.maps[id];result.maps[id]={...structuredClone(src),layers:{...DEFAULT_LAYERS,...src.layers}};}
 const fog=result.maps.overview.fog;
 if(fog.baseK5Only){fog.baseDetailSectors=[...new Set(['K5',...(fog.baseDetailSectors||[])])];}
 delete fog.baseK5Only;
 return result;
}
const formatKm=km=>new Intl.NumberFormat('cs-CZ',{maximumFractionDigits:2}).format(km);
const formatRouteSegment=km=>km<1?`${Math.round(km*1000).toLocaleString('cs-CZ')} m`:`${formatKm(km)} km`;

const distance=(a,b,map)=>Math.hypot(a.x-b.x,a.y-b.y)/map.pixelsPerKm;
const routeLength=(pts,map)=>pts.slice(1).reduce((acc,p,i)=>acc+distance(pts[i],p,map),0);
const polygonArea=(pts,map)=>Math.abs(pts.reduce((sum,p,i)=>{const q=pts[(i+1)%pts.length];return sum+p.x*q.y-p.y*q.x;},0))/(2*map.pixelsPerKm**2);
const names={route:'Trasa',area:'Oblast',radius:'Dosah',draw:'Kresba',arrow:'Šipka',text:'Text'};
export function atlasCartographyPanel(){
 return `<section class="atlas-tool-card atlas-cartography" aria-label="Kartografické nástroje" data-atlas-carto>
 <details class="atlas-tool-fold" data-carto-party-section><summary>Historie pohybu družiny</summary>
  <div class="atlas-party-points" data-carto-party-list></div>
  <p class="atlas-carto-hint" data-carto-party-hint></p>
 </details>
 <details class="atlas-tool-fold"><summary>Trasy, oblasti a kreslení</summary>
  <label>Nástroj<select data-carto-mode><option value="">— Vyberte nástroj —</option><option value="route">Zakreslit trasu</option><option value="area">Zakreslit oblast / změřit plochu</option><option value="radius">Kružnice dosahu (tažením)</option><option value="draw">Kreslení od ruky</option><option value="arrow">Šipka</option><option value="text">Text na mapě</option></select></label>
  <div class="atlas-carto-fields" data-carto-fields hidden>
   <label data-carto-for="route area radius draw arrow text">Název / text<input data-carto-title maxlength="120" placeholder="Volitelný název objektu"></label>
   <label data-carto-for="route area radius draw arrow text">Poznámka<textarea data-carto-note maxlength="1500" rows="2" placeholder="Zobrazí se po najetí na mapový objekt"></textarea></label>
   <label data-carto-for="route area radius draw arrow text">Barva<select data-carto-color>${COLORS.map((c,i)=>`<option value="${c}">${['Červená','Modrá','Zelená','Fialová','Zlatá','Hnědá'][i]}</option>`).join('')}</select></label>
   <label data-carto-for="area radius">Průhlednost vyplnění<select data-carto-opacity><option value="0.10">10 %</option><option value="0.18" selected>18 %</option><option value="0.35">35 %</option><option value="0.50">50 %</option></select></label>
  </div>
  <p class="atlas-carto-hint" data-carto-hint>Vyberte nástroj. Kružnici vytvoříte přímo tažením od středu k okraji; její dosah se při kreslení zobrazuje na mapě.</p>
  <div class="atlas-carto-actions"><button type="button" data-carto-save-meta hidden>Uložit změny</button><button type="button" data-carto-delete-route hidden>Odebrat celou trasu</button><button data-carto-finish type="button" hidden disabled>Dokončit objekt</button><button data-carto-point-undo type="button" hidden disabled>Odebrat bod</button></div>
  <details class="atlas-feature-history" data-carto-feature-history><summary>Historie mapových objektů (<span data-carto-feature-count>0</span>)</summary>
   <div class="atlas-carto-list" data-carto-feature-list></div>
  </details>
 </details>
 <details class="atlas-tool-fold" data-carto-fog-section data-hmk-gm-only><summary>Zakrytí mapy</summary><p class="atlas-carto-hint">Držte tlačítko myši a přejíždějte štětcem po mapě. Velikost kruhu štětce je při pohybu vidět na mapě. Tahy se promítají i do odpovídající části druhé mapy. Vypnutí mlhy a průsvitnost mění pouze náhled GM; hráči vidí jen odhalené území.</p>
  <label>Poloměr štětce mlhy (km)<input type="number" data-carto-fog-radius min="0.01" max="500" step="0.1" value="5"></label>
  <label class="atlas-fog-transparency">Průsvitnost mlhy (GM): <span data-carto-fog-transparency-value>0 %</span><input type="range" data-carto-fog-transparency min="0" max="100" step="1" value="0" aria-label="Průsvitnost mlhy (GM)" aria-valuetext="0 %"></label>
  <div class="atlas-carto-actions"><button type="button" data-carto-fog-brush="fog-reveal">Odhalovat</button><button type="button" data-carto-fog-brush="fog-cover">Vrátit mlhu</button></div>
  <div class="atlas-carto-actions"><button type="button" data-carto-fog-toggle>Zapnout mlhu</button></div>
  <details class="atlas-fog-advanced" data-carto-fog-advanced><summary>Další možnosti zakrytí</summary>
   <div class="atlas-carto-actions"><button type="button" data-carto-fog-reset>Úplně zahalit</button><button type="button" data-carto-fog-clear>Odstranit mlhu</button></div>
  </details>
 </details>
 </section>`;
}

/** The caller owns the map view and the EXISTING guarded campaign persistence. */
export function mountAtlasCartography({workspace,viewport,map,read,write,screenPoint,inMap,getCamera,setCamera,zoomTo,markers,selectMarker,openSector,status,onModeStart,onLayersChange,restoreMarkers,readMarkers,writeBundle,onPartyPreview}){
 const area=workspace.querySelector('[data-atlas-carto]');
 const svg=workspace.querySelector('[data-atlas-carto-overlay]');
 const partySvg=workspace.querySelector('[data-atlas-party-history-overlay]');
 const fogCanvas=workspace.querySelector('[data-atlas-fog]');
 const hoverDelete=workspace.querySelector('[data-carto-hover-delete]');
 const brushCursor=workspace.querySelector('[data-carto-fog-cursor]');
 if(!area||!svg||!partySvg||!fogCanvas)return null;
 let snapshot,corrupt=false;try{snapshot=normalizeAtlasCartography(read?.());}catch(e){console.error('Atlas cartography:',e);snapshot=atlasCartographyEmpty();corrupt=true;status.textContent='Atlas: uložená kartografie je neplatná. Zápisy jsou zablokovány, aby se nepřepsala původní data.';}
 const local=snapshot.maps[map.id],undo=[],redo=[];
 const loadSnapshot=source=>{const copy=structuredClone(source);Object.assign(local,copy.maps[map.id]);snapshot=copy;snapshot.maps[map.id]=local;};
 let mode='',draft=[],painting=false,currentBrush=null,highlightId=null,editingFeatureId=null,editVertex=null,editOriginal=null,editStartClient=null,routeExtendEndpoint=null;
 let partyDraft=[],partyBefore=[],partyUndo=[],partyRedo=[],partySelected=-1,partyGesture=null,partyExtend=false,partyAppendDrag=false,partyNoteId=null,partyNotesOnly=false;
 const partyMode=()=>mode==='party-edit';
 const isGM=()=>document.documentElement.dataset.hmkGm==='true';
 const canMoveParty=()=>isGM()&&!partyNotesOnly;
 const geometry=points=>JSON.stringify(points.map(({note,...p})=>p));
 const partyPositions=maps=>JSON.stringify(MAP_IDS.map(id=>maps?.[id]?.filter(p=>p.type==='party').map(({id,x,y})=>({id,x,y}))||[]));
 const snapshotAllowed=(entry,redoAction=false)=>{
  if(!entry)return false;if(isGM())return true;
  const next=entry.kind==='bundle'?(redoAction?entry.after:entry.before):entry.kind==='carto'?entry.snapshot:null;
  if(next&&MAP_IDS.some(id=>geometry(next.maps[id].partyHistory)!==geometry(snapshot.maps[id].partyHistory)||JSON.stringify(next.maps[id].fog)!==JSON.stringify(snapshot.maps[id].fog)))return false;
  if(entry.kind==='bundle'||entry.kind==='markers'){const pins=entry.kind==='bundle'?(redoAction?entry.afterMarkers:entry.beforeMarkers):(redoAction?entry.after:entry.before);if(partyPositions(pins)!==partyPositions(readMarkers?.()))return false;}
  return true;
 };
 const partyMarker=()=>markers?.().find(p=>p.type==='party');
 const partyPoint=p=>({x:Math.max(0,Math.min(map.width-.01,p.x)),y:Math.max(0,Math.min(map.height-.01,p.y))});
 const newPartyPoint=p=>({id:makeId(),...partyPoint(p),date:'',note:''});
 const $=selector=>area.querySelector(selector);
 const undoBtn=workspace.querySelector('[data-carto-undo]');
 const redoBtn=workspace.querySelector('[data-carto-redo]');
 const modeField=$('[data-carto-mode]'),title=$('[data-carto-title]'),note=$('[data-carto-note]'),color=$('[data-carto-color]'),opacity=$('[data-carto-opacity]');
 const fogRadius=$('[data-carto-fog-radius]'),layerArea=workspace.querySelector('[data-carto-layers]');
 // Per-map default brush size (km); the user can still change it during this view.
 const defaultFogRadius=map.id==='overview'?5:0.2;
 fogRadius.value=String(defaultFogRadius);
 const fogSection=$('[data-carto-fog-section]');
 const fogAdvanced=$('[data-carto-fog-advanced]');
 const fogTransparency=$('[data-carto-fog-transparency]'),fogTransparencyValue=$('[data-carto-fog-transparency-value]');
 // Local GM preview only: fade the final composited canvas, never the coverage mask or campaign data.
 const updateFogTransparency=()=>{
  const percent=isGM()&&fogSection.open?Number(fogTransparency.value):0;
  fogCanvas.style.opacity=String(1-percent/100);
  fogTransparencyValue.textContent=`${percent} %`;
  fogTransparency.setAttribute('aria-valuetext',`${percent} %`);
 };
 const resetFogTransparency=()=>{fogTransparency.value='0';updateFogTransparency();};
 fogTransparency.addEventListener('input',updateFogTransparency);
 fogSection.addEventListener('toggle',()=>{
  if(!fogSection.open){resetFogTransparency();fogAdvanced.open=false;if(mode.startsWith('fog-'))clearMode();}
 });
 // Only the interface role changes; the saved fog mask remains intact.
 workspace.addEventListener('hmk-gm-mode-change',event=>{
  if(!event.detail.active){
   fogSection.open=false;fogAdvanced.open=false;resetFogTransparency();
   if(mode.startsWith('fog-'))clearMode();
   if(partyMode()&&!partyNotesOnly){
    const notes=new Map(partyDraft.map(p=>[p.id,p.note]));
    const next=local.partyHistory.map(p=>({...p,note:notes.get(p.id)??p.note}));
    const changed=geometry(partyDraft)!==geometry(local.partyHistory);
    partyDraft=structuredClone(next);partyBefore=structuredClone(local.partyHistory);partyUndo=[];partyRedo=[];partyGesture=null;painting=false;partyExtend=false;partyAppendDrag=false;partyNotesOnly=true;
    partySelected=partyDraft.findIndex(p=>p.id===partyNoteId);if(partySelected<0)partyNoteId=null;
    if(!partyDraft.length)clearMode();
    if(changed)showStatus('Neuložené změny polohy družiny byly při odhlášení zrušeny. Poznámky existujících bodů lze uložit klávesou Esc.');
   }
  }
  hideHover();redraw();
 });
 const getFogRadius=()=>Math.max(.01,Math.min(500,Number(fogRadius.value)||defaultFogRadius));
 let draftRadiusKm=0;
 let hovered=null,selectedHit=null,hoverTimer=null,suppressHover=false;
 const hitMatches=(a,kind,id,index)=>!!a&&a.kind===kind&&a.id===id&&a.index===index;
 const hideHover=()=>{
  hovered=null;selectedHit=null;clearTimeout(hoverTimer);
  if(hoverDelete){hoverDelete.hidden=true;hoverDelete.classList.remove('is-party-history','atlas-carto-tip-only');}
 };
 const showHover=(kind,id,index,clientX,clientY)=>{
  if(suppressHover||mode&&mode!=='edit-points')return;
  // Hover can show an object's textual note, never the edit/delete controls.
  // A clicked selection stays fixed even when the pointer moves off the hit area.
  const chosen=hitMatches(selectedHit,kind,id,index);
  if(selectedHit&&!chosen)return;
  const same=hitMatches(hovered,kind,id,index);
  clearTimeout(hoverTimer);hovered={kind,id,index};if(!hoverDelete)return;
  if(!same){
   const rect=viewport.getBoundingClientRect(),w=rect.width,h=rect.height;
   const x=clientX-rect.left,y=clientY-rect.top;
   hoverDelete.style.left=`${Math.max(48,Math.min(w-48,x))}px`;
   hoverDelete.style.top=`${Math.max(4,Math.min(h-84,y+12))}px`;
  }
  const f=(kind==='feature'||kind==='vertex')?local.features.find(f=>f.id===id):null;
  hoverDelete.classList.toggle('is-party-history',kind==='history');
  hoverDelete.classList.toggle('atlas-carto-tip-only',!chosen);
  const tip=hoverDelete.querySelector('[data-carto-hover-tip]');
  const historyNote=kind==='history'?local.partyHistory[index]?.note:'';
  // A text label is already visible on the map, but its separate note must
  // remain available in the same popup as the notes of other map objects.
  if(tip){const hasTip=!!historyNote||!!f?.note;tip.textContent=historyNote|| (hasTip?`${f.title||names[f.type]}: ${f.note}`:'');tip.hidden=!hasTip;}
  // On a saved route vertex, offer BOTH editing (pencil) and shortening (cross).
  const edit=hoverDelete.querySelector('[data-carto-hover-edit]');if(edit)edit.hidden=!chosen||!(kind==='history'||kind==='feature'||kind==='vertex'&&f?.type==='route');
  const del=hoverDelete.querySelector('[data-carto-hover-remove]');if(del){
   const isWholeRoute=kind==='feature'&&f?.type==='route';
   del.hidden=!chosen||isWholeRoute||kind==='history'&&!isGM();
   del.title=kind==='history'?'Odstranit bod a všechny následující body historie družiny':kind==='vertex'?'Zkrátit trasu k tomuto bodu':'Odstranit mapový objekt';
  }
  hoverDelete.hidden=!chosen&&!tip?.textContent;
 };
 const refreshBrushCursor=(clientX,clientY)=>{
  if(!brushCursor)return;
  if(!mode.startsWith('fog-')||!local.fog.enabled||clientX===null||!inMap(clientX,clientY)){
   if(!brushCursor.hidden)brushCursor.hidden=true;
   return;
  }
  const r=getFogRadius()*map.pixelsPerKm*getCamera().zoom,rect=viewport.getBoundingClientRect();
  brushCursor.style.left=`${clientX-rect.left}px`;brushCursor.style.top=`${clientY-rect.top}px`;
  brushCursor.style.width=`${2*r}px`;brushCursor.style.height=`${2*r}px`;brushCursor.hidden=false;
 };
 const showStatus=s=>{status.textContent=s;};
 const save=(before,description='Změna')=>{
  const state=structuredClone(snapshot);
  let ok=false;try{if(!corrupt)ok=write?.(state)===true;}catch(e){console.error(e)}
  if(ok){undo.push({kind:'carto',snapshot:before});if(undo.length>30)undo.shift();redo.length=0;showStatus(`${description} byla uložena do kampaně.`);}
  else{loadSnapshot(before);showStatus('Atlas: cloudový zápis se nezdařil. Změna byla vrácena.');}
  redraw();return ok;
 };
 const commit=(change,label)=>{const before=structuredClone(snapshot);change();return save(before,label);};
 const commitBundle=(nextMarkers,nextCartography,label,beforeMarkers=readMarkers?.())=>{
  const before=structuredClone(snapshot);let ok=false;
  try{if(!corrupt)ok=writeBundle?.(structuredClone(nextMarkers),structuredClone(nextCartography))===true;}catch(e){console.error(e);}
  if(ok){undo.push({kind:'bundle',before,after:structuredClone(nextCartography),beforeMarkers:structuredClone(beforeMarkers),afterMarkers:structuredClone(nextMarkers)});if(undo.length>30)undo.shift();redo.length=0;loadSnapshot(nextCartography);showStatus(`${label}: uloženo do kampaně.`);}
  else showStatus('Atlas: společný zápis polohy a historie se nezdařil. Uložená data nebyla změněna.');
  redraw();return ok;
 };
 const savePartyPoints=(pts,label)=>{
  if(!pts.length||!partyMarker())return false;
  const next=structuredClone(snapshot),nextMarkers=structuredClone(readMarkers?.());
  next.maps[map.id].partyHistory=structuredClone(pts);
  const pin=nextMarkers[map.id].find(p=>p.type==='party');if(!pin)return false;
  Object.assign(pin,partyPoint(pts.at(-1)));return commitBundle(nextMarkers,next,label);
 };
 const applySnapshot=(target,to,redoAction=false)=>{
  if(!snapshotAllowed(target.at(-1),redoAction))return;
  const entry=target.pop();if(!entry)return;
  if(entry.kind==='bundle'){
   const next=redoAction?entry.after:entry.before, pins=redoAction?entry.afterMarkers:entry.beforeMarkers;
   let ok=false;try{if(!corrupt)ok=writeBundle?.(structuredClone(pins),structuredClone(next))===true;}catch(e){console.error(e);}
   if(ok){to.push(entry);loadSnapshot(next);hideHover();showStatus('Poloha i historie družiny byly vráceny/obnoveny.');}else{target.push(entry);showStatus('Atlas: vrácení polohy nebylo možné uložit.');}
   redraw();return;
  }
  if(entry.kind==='markers'){
   if(!corrupt&&restoreMarkers?.(redoAction?entry.after:entry.before)){
    to.push(entry);showStatus('Změna vlastní značky byla vrácena/obnovena.');
   }else{target.push(entry);showStatus('Značku nebylo možné obnovit v cloudu.');}
   redraw();return;
  }
  const current=structuredClone(snapshot),next=entry.snapshot;
  let ok=false;try{if(!corrupt)ok=write?.(structuredClone(next))===true;}catch(e){console.error(e)}
  if(ok){to.push({kind:'carto',snapshot:current});loadSnapshot(next);showStatus('Změna Atlasu byla vrácena/obnovena.');}
  else{target.push(entry);showStatus('Atlas: vrácení nebylo možné uložit.');}
  redraw();
 };
 const paintSvg=()=>{
  svg.replaceChildren();partySvg.replaceChildren();let target=svg;const ns='http://www.w3.org/2000/svg';
  const add=(tag,attrs,text)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;target.appendChild(el);return el;};
  const path=(points,close=false)=>points.map((p,i)=>`${i?'L':'M'}${screenPoint(p).x.toFixed(1)},${screenPoint(p).y.toFixed(1)}`).join(' ')+(close?' Z':'');
  const draw=(f,temporary=false)=>{
   const pts=f.points||[];if(!pts.length)return;
   const c=f.color||'#a03b24',sel=highlightId===f.id,sw=sel?5:temporary?3:2.6;
   if(f.type==='radius'){
    const p=screenPoint(pts[0]);const r=(f.radiusKm||0)*map.pixelsPerKm*getCamera().zoom;
    add('circle',{cx:p.x,cy:p.y,r,stroke:c,'stroke-width':sw,fill:c,'fill-opacity':f.opacity??'.10','stroke-dasharray':'7 5'});
    add('text',{x:p.x+10,y:p.y-9,fill:c,'font-size':'12','font-weight':'bold'},`${formatKm(f.radiusKm)} km`);
   }else if(f.type==='text'){
    const p=screenPoint(pts[0]);if(sel&&!temporary)add('circle',{cx:p.x,cy:p.y,r:7,fill:'none',stroke:c,'stroke-width':2,'pointer-events':'none'});add('text',{x:p.x+6,y:p.y-7,fill:c,'font-size':'14','font-weight':'bold',stroke:'#f6e8cc','stroke-width':'3','paint-order':'stroke'},f.title||'Text');
   }else{
    if(pts.length<2)return;
    add('path',{d:path(pts,f.type==='area'),stroke:c,'stroke-width':sw,'stroke-linejoin':'round','stroke-linecap':'round',fill:f.type==='area'?c:'none','fill-opacity':f.opacity??'.18','stroke-dasharray':temporary?'4 3':'none'});
    if(f.type==='arrow'){
     const a=screenPoint(pts[pts.length-2]),b=screenPoint(pts[pts.length-1]);const ang=Math.atan2(b.y-a.y,b.x-a.x),sz=13;
     const q1={x:b.x-sz*Math.cos(ang-.53),y:b.y-sz*Math.sin(ang-.53)},q2={x:b.x-sz*Math.cos(ang+.53),y:b.y-sz*Math.sin(ang+.53)};
     add('path',{d:`M${q1.x} ${q1.y} L${b.x} ${b.y} L${q2.x} ${q2.y}`,fill:'none',stroke:c,'stroke-width':sw});
    }
    const center=screenPoint(pts[Math.floor(pts.length/2)]);
    const label=f.type==='route'?(f.title?`${f.title} · `:'')+`${formatKm(routeLength(pts,map))} km`:f.type==='area'?`${f.title||'Oblast'} · ${formatKm(polygonArea(pts,map))} km²`:f.title;
    if(label)add('text',{x:center.x+8,y:center.y-21,fill:c,'font-size':'12','font-weight':'bold',stroke:'#f6e8cc','stroke-width':'3','paint-order':'stroke','pointer-events':'none'},label.slice(0,76));
    if(f.type==='route'){
     // Vertex dots and independent live segment lengths, also for drafts and edits.
     // Distances come from map coordinates, so moving a vertex recalculates them.
     pts.forEach((pt,i)=>{
      const sp=screenPoint(pt);
      add('circle',{cx:sp.x,cy:sp.y,r:3.9,fill:'#fff5db',stroke:c,'stroke-width':'2','pointer-events':'none'});
      if(i===0)return;
      const a=screenPoint(pts[i-1]),dx=sp.x-a.x,dy=sp.y-a.y,len=Math.hypot(dx,dy);
      if(len<1)return;
      const offset=14*((i%2)?-1:1),mx=(a.x+sp.x)/2-dy/len*offset,my=(a.y+sp.y)/2+dx/len*offset;
      const label=formatRouteSegment(distance(pts[i-1],pt,map));
      const width=Math.max(42,label.length*6.3+11);
      add('rect',{x:mx-width/2,y:my-10,width,height:20,rx:4,fill:'#fff3db','fill-opacity':'.96',stroke:c,'stroke-width':'.9','pointer-events':'none'});
      add('text',{x:mx,y:my+3.5,'text-anchor':'middle',fill:'#443026','font-size':'11','font-weight':'bold','pointer-events':'none'},label);
     });
    }
   }
   if(!temporary){
    const hitAttrs={'data-carto-hit':'feature','data-carto-id':f.id,'class':'atlas-carto-hit',fill:'transparent',stroke:'transparent','stroke-width':Math.max(18,sw+12),'pointer-events':'stroke'};
    if(f.type==='radius'){
     const center=screenPoint(pts[0]);add('circle',{...hitAttrs,cx:center.x,cy:center.y,r:f.radiusKm*map.pixelsPerKm*getCamera().zoom,fill:'none'});
     // A broad center target makes even very large circles easy to select.
     add('circle',{'data-carto-hit':'feature','data-carto-id':f.id,'class':'atlas-carto-hit',cx:center.x,cy:center.y,r:17,stroke:'transparent',fill:'transparent','pointer-events':'all'});
    }else if(f.type==='text'){
     const p=screenPoint(pts[0]);add('rect',{...hitAttrs,x:p.x,y:p.y-26,width:Math.max(28,Math.min(230,(f.title||'Text').length*9)),height:33,fill:'transparent','pointer-events':'all'});
    }else add('path',{...hitAttrs,d:path(pts,f.type==='area'),fill:f.type==='area'?'transparent':'none','pointer-events':f.type==='area'?'all':'stroke'});
    if(f.type==='route'){
     // The saved route's nodes must be clickable BEFORE opening its editor.
     // Hit disks are placed AFTER the wide route hit path so the line's pencil
     // cannot intercept the node's shorten-route cross.
     pts.forEach((pt,i)=>{
      const p=screenPoint(pt),chosen=selectedHit?.kind==='vertex'&&selectedHit.id===f.id&&selectedHit.index===i;
      add('circle',{'data-carto-hit':'vertex','data-carto-id':f.id,'data-carto-index':i,
       'class':'atlas-carto-hit atlas-carto-route-vertex',cx:p.x,cy:p.y,r:chosen?13:12,
       fill:'transparent',stroke:'transparent','pointer-events':'all',cursor:'pointer'});
      if(chosen)add('circle',{cx:p.x,cy:p.y,r:6.7,fill:'#e9ca72',stroke:c,'stroke-width':2,'pointer-events':'none'});
     });
    }
   }
  };
  for(const f of local.features)if((local.layers[f.type]||(!mode&&highlightId===f.id))&&!(mode==='edit-points'&&editingFeatureId===f.id))draw(f);
  if(mode==='edit-points'&&editingFeatureId){
   const f=local.features.find(x=>x.id===editingFeatureId);
   if(f){const points=singleAnchor(f.type)?(draft.length?draft:f.points).slice(0,1):draft.length?draft:f.points;draw({...f,points,radiusKm:f.type==='radius'?draftRadiusKm:f.radiusKm},true);
    points.forEach((pt,i)=>{const sp=screenPoint(pt),chosen=selectedHit?.kind==='vertex'&&selectedHit.id===f.id&&selectedHit.index===i;
     add('circle',{cx:sp.x,cy:sp.y,r:chosen?10:8,fill:chosen?'#e9ca72':'#fff6e5',stroke:'#b73520','stroke-width':2,'pointer-events':'all',cursor:'grab', 'data-carto-hit':'vertex','data-carto-id':f.id,'data-carto-index':i});
    });
    if(f.type==='radius'){const center=screenPoint(points[0]);add('circle',{cx:center.x+draftRadiusKm*map.pixelsPerKm*getCamera().zoom,cy:center.y,r:9,fill:'#fff8e4',stroke:'#1c5e78','stroke-width':3,'pointer-events':'all',cursor:'ew-resize'});}
   }
  }
  target=partySvg;
  if((local.layers.partyHistory||partyMode())&&(partyMode()?partyDraft.length:local.partyHistory.length)){
   const pts=partyMode()?partyDraft:local.partyHistory;
   add('path',{d:path(pts),stroke:'#33694e','stroke-width':'2.5','stroke-dasharray':partyMode()?'3 3':'5 5',fill:'none'});
   pts.forEach((p,i)=>{const s=screenPoint(p),chosen=partyMode()?partySelected===i:selectedHit?.kind==='history'&&selectedHit.index===i;
    add('circle',{cx:s.x,cy:s.y,r:chosen?7.2:4.5,fill:chosen?'#e5c766':partyMode()?'#fff4db':'#33694e',stroke:'#fff4db','stroke-width':chosen?2.4:1.5});
    add('circle',{cx:s.x,cy:s.y,r:12,fill:'transparent',stroke:'none','pointer-events':'all','class':'atlas-carto-hit','data-carto-hit':'history','data-carto-index':i,cursor:partyMode()&&canMoveParty()?'grab':'pointer'});
   });
   if(partyMode()&&canMoveParty()&&pts.length>1)pts.forEach((p,i)=>{
    const sp=screenPoint(p),x=sp.x+16,y=sp.y-16;
    const control=add('g',{'data-party-cross':i,role:'button',tabindex:0,'aria-label':i===0?'Zkrátit historii na výchozí bod':`Odstranit bod ${i+1} a všechny následující`,cursor:'pointer','pointer-events':'all'});
    const addChild=(tag,attrs,text)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text)el.textContent=text;control.append(el);};
    addChild('title',{},i===0?'Zkrátit historii na výchozí bod':`Odstranit bod ${i+1} a všechny následující`);
    addChild('circle',{cx:x,cy:y,r:9,fill:'#fff5e4',stroke:'#a03b24','stroke-width':1.3});
    addChild('text',{x,y:y+4.2,'text-anchor':'middle',fill:'#a03b24','font-size':14,'font-weight':'bold','pointer-events':'none'},'×');
    // Handle pointerdown before the viewport captures the gesture. The SVG is
    // redrawn immediately, so a later click on the removed node is not reliable.
    control.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();removePartyPoint(i);});
    control.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();removePartyPoint(i);}});
   });

  }
  target=svg;
  if(draft.length&&mode!=='edit-points')draw({type:mode==='fog-reveal'||mode==='fog-cover'?'draw':mode,points:draft,color:color.value,title:'',radiusKm:draftRadiusKm,opacity:Number(opacity.value)},true);
 };
 // An opaque fog texture is rendered once per viewport size. A single binary
 // coverage mask controls exposure; repainting a covered area cannot stack fog.
 const fogTexture=document.createElement('canvas'),fogMask=document.createElement('canvas');
 let fogTextureWidth=0,fogTextureHeight=0;
 const paintFog=()=>{
  const ctx=fogCanvas.getContext('2d');if(!ctx)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),w=viewport.clientWidth,h=viewport.clientHeight;
  if(!w||!h)return;
  const bw=Math.round(w*dpr),bh=Math.round(h*dpr);
  if(fogCanvas.width!==bw||fogCanvas.height!==bh){fogCanvas.width=bw;fogCanvas.height=bh;}
  fogCanvas.style.width=`${w}px`;fogCanvas.style.height=`${h}px`;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,bw,bh);
  // Players always see the discovery mask, independent of the GM display toggle.
  const gm=isGM(),visible=!gm||local.fog.enabled;
  if(!gm)fogCanvas.style.opacity='1';
  viewport.classList.toggle('atlas-fog-visible',visible);
  if(!visible){refreshBrushCursor(null,null);return;}
  if(fogTextureWidth!==bw||fogTextureHeight!==bh){
   fogTextureWidth=bw;fogTextureHeight=bh;fogTexture.width=bw;fogTexture.height=bh;
   const t=fogTexture.getContext('2d');t.setTransform(dpr,0,0,dpr,0,0);
   const base=t.createLinearGradient(0,0,w,h);base.addColorStop(0,'#626a72');base.addColorStop(.45,'#424d58');base.addColorStop(1,'#313d49');
   t.fillStyle=base;t.fillRect(0,0,w,h); // Fully opaque: no details are visible underneath.
   // Subtle cloudy, non-repeating highlights and shadow eddies.
   for(let i=0;i<65;i++){
    const xx=(Math.sin(i*127.1+17.7)*43758.5453%1+1)%1*w;
    const yy=(Math.sin(i*91.7+72.3)*12745.239%1+1)%1*h;
    const r=Math.max(24,Math.min(w,h)*(.13+(i%7)*.045));
    const g=t.createRadialGradient(xx,yy,0,xx,yy,r);
    g.addColorStop(0,i%3===0?'rgba(225,233,232,.18)':'rgba(20,29,36,.12)');g.addColorStop(1,'rgba(160,170,177,0)');
    t.fillStyle=g;t.fillRect(xx-r,yy-r,2*r,2*r);
   }
  }
  if(fogMask.width!==bw||fogMask.height!==bh){fogMask.width=bw;fogMask.height=bh;}
  const m=fogMask.getContext('2d');m.setTransform(dpr,0,0,dpr,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,w,h);
  // Fog belongs ONLY to the cartographic image, not to the brown viewport,
  // row/column coordinate strips, or empty space exposed by zooming out.
  // Clip the actual coverage mask, including all cover/reveal brush strokes,
  // to the map image's projected rectangle in viewport coordinates.
  const camera=getCamera(),mapOrigin=screenPoint({x:0,y:0});
  m.save();m.beginPath();m.rect(mapOrigin.x,mapOrigin.y,map.width*camera.zoom,map.height*camera.zoom);m.clip();
  m.fillStyle='#000';
  if(gm&&local.fog.baseDetailSectors){for(const id of local.fog.baseDetailSectors){const start=screenPoint(sectorRect(id));m.fillRect(start.x,start.y,sectorWidth*camera.zoom,sectorHeight*camera.zoom);}}
  else m.fillRect(0,0,w,h);
  const applyStroke=(stroke,sourceId=map.id)=>{
   const source=GEO[sourceId],t=mapTransform(sourceId,map.id),origin=screenPoint(t);
   const r=stroke.radiusKm*source.pixelsPerKm;
   m.save();m.translate(origin.x,origin.y);m.scale(t.sx*camera.zoom,t.sy*camera.zoom);
   m.beginPath();m.rect(0,0,source.width,source.height);m.clip();
   m.globalCompositeOperation=stroke.action==='reveal'?'destination-out':'source-over';
   m.strokeStyle='#000';m.fillStyle='#000';m.lineWidth=2*r;m.lineJoin='round';m.lineCap='round';
   if(stroke.wholeMap){m.fillRect(0,0,source.width,source.height);m.restore();return;}
   if(!stroke.points.length){m.restore();return;}
   const path=stroke.points;
   m.beginPath();m.moveTo(path[0].x,path[0].y);
   for(let i=1;i<path.length;i++)m.lineTo(path[i].x,path[i].y);
   if(path.length>1)m.stroke();
   // Single-click stroke must erase/fill one complete circular brush footprint.
   for(const pt of [path[0],...(path.length>1?[path[path.length-1]]:[])]){m.beginPath();m.arc(pt.x,pt.y,r,0,Math.PI*2);m.fill();}
   m.restore();
  };
  // Legacy per-map masks stay intact; ordered new strokes override them in both views.
  for(const stroke of local.fog.strokes)if(stroke.syncOrder===undefined)applyStroke(stroke);
  for(const {id,stroke} of linkedFogStrokes(snapshot))if(id===map.id||id==='overview'||map.id==='overview')applyStroke(stroke,id);
  if(gm&&painting&&currentBrush)applyStroke(currentBrush);
  m.restore(); // End map-only clip before composing the texture with the mask.
  ctx.drawImage(fogTexture,0,0);
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(fogMask,0,0);ctx.globalCompositeOperation='source-over';
 };
 const list=(selector,items)=>{$(selector).replaceChildren();items.forEach(el=>$(selector).appendChild(el));};
 const button=(label,action,id)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.cartoAction=action;b.dataset.cartoId=id;return b;};
 const entry=(heading,actions,description='')=>{const row=document.createElement('div');row.className='atlas-carto-row';const label=document.createElement('div');label.textContent=heading;label.className='atlas-carto-row-title';row.append(label);if(description){const sub=document.createElement('small');sub.textContent=description;row.append(sub);}const controls=document.createElement('div');controls.className='atlas-carto-row-actions';for(const a of actions)controls.appendChild(button(a[0],a[1],a[2]));row.appendChild(controls);return row;};
 const centerAt=p=>zoomTo(p,1.07);
 const objectPoint=f=>f.points[Math.floor(f.points.length/2)];
 // Navigation never writes campaign data or changes the saved layer flags.
 const prepareFeatureHistory=()=>{
  if(partyMode()){if(!finishParty())return false;}
  else if(mode){
   const editing=local.features.find(f=>f.id===editingFeatureId);
   const pending=editing?(title.value!==editing.title||note.value!==editing.note||color.value!==editing.color||Number(opacity.value)!==(editing.opacity??.18)):!!(draft.length||currentBrush?.points.length||FEATURE_TYPES.includes(mode)&&(title.value||note.value));
   if(pending&&!window.confirm('Ukončit rozpracovaný objekt bez uložení dosud neuložených změn?'))return false;
   clearMode();
  }
  return true;
 };
 const locateFeature=id=>{
  if(!prepareFeatureHistory())return;
  const f=local.features.find(item=>item.id===id);if(!f||!f.points.length)return;
  onModeStart?.();hideHover();suppressHover=false;highlightId=f.id;
  const points=singleAnchor(f.type)?f.points.slice(0,1):f.points;
  const radius=f.type==='radius'?f.radiusKm*map.pixelsPerKm:0;
  const minX=Math.min(...points.map(p=>p.x))-radius,maxX=Math.max(...points.map(p=>p.x))+radius;
  const minY=Math.min(...points.map(p=>p.y))-radius,maxY=Math.max(...points.map(p=>p.y))+radius;
  const center={x:(minX+maxX)/2,y:(minY+maxY)/2};
  const fit=Math.min(Math.max(1,viewport.clientWidth-96)/Math.max(1,maxX-minX),Math.max(1,viewport.clientHeight-96)/Math.max(1,maxY-minY));
  zoomTo(center,Math.min(Math.max(getCamera().zoom,1.07),fit));
  const sp=screenPoint(objectPoint({...f,points})),rect=viewport.getBoundingClientRect();
  selectedHit={kind:'feature',id:f.id,index:-1};showHover('feature',f.id,-1,rect.left+sp.x,rect.top+sp.y);
  showStatus(`Mapový objekt: ${f.title||names[f.type]}.${local.layers[f.type]?'':' Skrytá vrstva: objekt je zobrazen dočasně.'}`);redrawList();paintSvg();
 };
 const deleteFeatureFromHistory=id=>{
  const f=local.features.find(item=>item.id===id);if(!f)return;
  if(!window.confirm(`Opravdu odstranit celý objekt „${f.title||names[f.type]}“ včetně všech jeho bodů?`))return;
  if(!prepareFeatureHistory())return;
  hideHover();if(commit(()=>{local.features=local.features.filter(item=>item.id!==id);},'Odstranění mapového objektu')){if(highlightId===id)highlightId=null;redrawList();paintSvg();}
 };
 const redrawFeatureHistory=()=>{
  const container=$('[data-carto-feature-list]');container.replaceChildren();
  $('[data-carto-feature-count]').textContent=String(local.features.length);
  if(!local.features.length){const empty=document.createElement('p');empty.className='atlas-carto-hint';empty.textContent='Na této mapě zatím nejsou žádné uložené objekty.';container.append(empty);return;}
  const counts={};
  local.features.forEach(f=>{
   const row=document.createElement('div');row.className='atlas-feature-history-row';row.dataset.cartoFeatureId=f.id;row.classList.toggle('is-selected',highlightId===f.id);
   const typeLabel=f.type==='radius'?'Kružnice dosahu':names[f.type];
   const objectTitle=f.title.trim();
   // Number only unnamed objects, independently for each type.
   const label=objectTitle?`${typeLabel} - ${objectTitle}`:`${typeLabel} ${counts[f.type]=(counts[f.type]||0)+1}`;
   const locate=button(label,'locate-feature',f.id);locate.title='Zobrazit celý objekt na mapě';locate.addEventListener('click',()=>locateFeature(f.id));
   const erase=button('Smazat','delete-feature',f.id);erase.title='Smazat celý objekt včetně všech bodů';erase.setAttribute('aria-label',`Smazat ${label}`);erase.addEventListener('click',()=>deleteFeatureFromHistory(f.id));
   row.append(locate,erase);container.append(row);
  });
 };
 const redrawList=()=>{
  redrawFeatureHistory();
  undoBtn.disabled=partyMode()?partyUndo.length===0:!snapshotAllowed(undo.at(-1));redoBtn.disabled=partyMode()?partyRedo.length===0:!snapshotAllowed(redo.at(-1),true);
  const hasParty=!!partyMarker(),activeParty=partyMode(),pts=activeParty?partyDraft:local.partyHistory;
  const partyList=$('[data-carto-party-list]');partyList.replaceChildren();
  pts.forEach((p,i)=>{
   const noteOpen=activeParty&&partyNoteId===p.id;
   if(!p.note.trim()&&!noteOpen)return;
   const row=document.createElement('div');row.className='atlas-party-point-row';row.dataset.partyPointId=p.id;row.classList.toggle('is-selected',activeParty&&partySelected===i);
   const pointButton=document.createElement('button');pointButton.type='button';pointButton.textContent=`Bod ${i+1}${i===pts.length-1?' · družina':''}`;pointButton.title=activeParty?'Zobrazit bod na mapě':'Zobrazit a upravit bod na mapě';
   pointButton.addEventListener('click',()=>{
    centerAt(p);
    if(activeParty){openPartyNote(i);}
    else{const sp=screenPoint(p),r=viewport.getBoundingClientRect();selectedHit={kind:'history',id:undefined,index:i};hovered=null;suppressHover=false;showHover('history',undefined,i,r.left+sp.x,r.top+sp.y);paintSvg();}
   });
   const controls=document.createElement('div');controls.className='atlas-party-point-actions';controls.append(pointButton);
   const erase=document.createElement('button');erase.type='button';erase.textContent='Smazat text';erase.dataset.partyNoteDelete=p.id;erase.title='Smazat pouze poznámku, nikoli bod trasy';erase.setAttribute('aria-label',`Smazat text bodu ${i+1}`);
   erase.addEventListener('click',()=>removePartyNote(p.id));controls.append(erase);row.append(controls);
   if(noteOpen){
    const input=document.createElement('textarea');input.rows=2;input.maxLength=500;input.placeholder='Poznámka k bodu';input.value=p.note;input.setAttribute('aria-label',`Poznámka k bodu ${i+1}`);let recorded=false;
    input.addEventListener('focus',()=>{recorded=false;partySelected=i;paintSvg();});
    input.addEventListener('input',()=>{if(!recorded){partyUndo.push(structuredClone(partyDraft));partyRedo=[];recorded=true;}partyDraft[i].note=safeText(input.value,500);undoBtn.disabled=false;redoBtn.disabled=true;previewParty();});
    row.append(input);
   }else if(p.note.trim()){const text=document.createElement('small');text.textContent=p.note;row.append(text);}
   partyList.append(row);
  });
  $('[data-carto-party-hint]').textContent=!canMoveParty()?(activeParty?'Upravte poznámku bodu vpravo. Esc uloží změny. Poloha družiny a trasa jsou beze změny.':'Kliknutím na bod a tužku otevřete jeho poznámku.'):activeParty?`Přetahujte starší body, křížkem zkrátíte trasu včetně všech následujících bodů.${partyAppendDrag?' Přetažením družiny přidáte další bod.':' Tužka umožňuje přesun existujících bodů.'}${partyExtend?' Kliknutím do mapy přidáte další bod.':''} Kliknutím na tečku otevřete její poznámku vpravo. Esc uloží změny.`:hasParty?'Zobrazují se pouze body s poznámkou. Body upravíte tužkou na mapě; přetažením ikonky družiny přidáte nový bod.':'Nejdříve vytvořte značku Pozice družiny.';
  const editing=editingFeatureId?local.features.find(f=>f.id===editingFeatureId):null;
  const kind=editing?.type||mode;
  const fields=$('[data-carto-fields]');fields.hidden=!FEATURE_TYPES.includes(kind);
  fields.querySelectorAll('[data-carto-for]').forEach(el=>{el.hidden=!el.dataset.cartoFor.split(' ').includes(kind);});
  const saveMeta=$('[data-carto-save-meta]');saveMeta.hidden=!editing;saveMeta.disabled=!editing;
  const deleteRoute=$('[data-carto-delete-route]');deleteRoute.hidden=!(editing?.type==='route');deleteRoute.disabled=!(editing?.type==='route');
  const finish=$('[data-carto-finish]');finish.hidden=!(['route','area'].includes(mode));finish.disabled=!(draft.length>=(mode==='area'?3:2));
  const pointUndo=$('[data-carto-point-undo]');pointUndo.hidden=!(['route','area'].includes(mode));pointUndo.disabled=!draft.length;
  const hint=$('[data-carto-hint]');
  hint.textContent=editing?(editing.type==='text'?'Text má jediný kotevní bod. Přetáhněte jej pro změnu polohy; kliknutím do mapy další body nevznikají. Změnu textu uložte tlačítkem. Esc ukončí úpravy.':editing.type==='radius'?'Kružnice má jediný střed. Přetáhněte střed nebo modrý úchyt poloměru. Klikáním nevznikají další body. Změnu popisu uložte tlačítkem. Esc ukončí úpravy.':editing.type==='route'?(routeExtendEndpoint!==null?`Prodlužování trasy: dalším kliknutím do mapy přidáte nový bod ${routeExtendEndpoint==='start'?'na začátek':'na konec'}. Body lze i přetahovat; Esc zachová uložené změny.`:'Body trasy lze pouze přemisťovat tažením. Nový úsek připojíte tužkou na prvním nebo posledním bodu. Kliknutí do prázdné mapy zde nový bod nevytvoří.'):'Vybraný objekt: tažením změňte polohu jeho bodů, kliknutím na mapu můžete přidat další bod. Změnu popisu uložte tlačítkem. Esc ukončí úpravy.'):mode==='radius'?'Stiskněte na mapě střed kružnice, táhněte k okraji a pusťte. Velikost i vzdálenost kruhu jsou vidět během tažení.':mode==='route'||mode==='area'?'Klikáním označte body. Nakonec stiskněte „Dokončit objekt“.':mode==='draw'||mode==='arrow'?'Držte tlačítko myši, nakreslete objekt a pusťte.':'Vyberte typ objektu. Jeho poznámku můžete kdykoliv upravit tužkou přímo na mapě.';
  $('[data-carto-fog-toggle]').textContent=local.fog.enabled?'Vypnout mlhu (GM)':'Zapnout mlhu (GM)';
  area.querySelectorAll('[data-carto-fog-brush]').forEach(btn=>btn.setAttribute('aria-pressed',String(mode===btn.dataset.cartoFogBrush)));
  if(layerArea){layerArea.replaceChildren();for(const key of VISIBLE_LAYER_TOGGLES){
   const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=local.layers[key];input.dataset.cartoLayer=key;
   label.append(input,document.createTextNode(' '+({route:'Trasy',area:'Oblasti',radius:'Kružnice dosahu',draw:'Volné kreslení',arrow:'Šipky',text:'Texty',markers:'Vlastní značky',partyHistory:'Historie družiny',fog:'Mlha války'}[key])));layerArea.appendChild(label);
  }}
 };
 const previewParty=()=>onPartyPreview?.(partyMode()&&canMoveParty()?partyDraft.at(-1):null);
 const redraw=()=>{paintSvg();previewParty();paintFog();redrawList();onLayersChange?.();};
 const clearMode=()=>{partyDraft=[];partyBefore=[];partyUndo=[];partyRedo=[];partySelected=-1;partyGesture=null;partyExtend=false;partyAppendDrag=false;partyNoteId=null;partyNotesOnly=false;mode='';routeExtendEndpoint=null;draft=[];draftRadiusKm=0;painting=false;currentBrush=null;editingFeatureId=null;highlightId=null;editVertex=null;editOriginal=null;editStartClient=null;modeField.value='';viewport.classList.remove('is-cartographing');hideHover();refreshBrushCursor(null,null);redraw();};
 const enableLinkedTarget=stroke=>{
  if(map.id==='overview'){
   for(const id of ATLAS_DETAIL_IDS)if(intersectsSector(stroke,id))snapshot.maps[id].fog.enabled=true;
   return;
  }
  const other=snapshot.maps.overview.fog;
  if(other.baseDetailSectors){if(!other.baseDetailSectors.includes(map.id))other.baseDetailSectors.push(map.id);}
  else if(!other.enabled&&!other.strokes.length)other.baseDetailSectors=[map.id];
  other.enabled=true;
 };
 const appendLinkedFog=stroke=>{
  const linked={...stroke,syncOrder:nextFogOrder(snapshot)};
  enableLinkedTarget(linked);local.fog.enabled=true;local.fog.strokes.push(linked);
 };
 const setMode=value=>{if(partyMode()&&!finishParty()){modeField.value='';return;}if(value)onModeStart?.();if(FEATURE_TYPES.includes(value)){title.value='';note.value='';}mode=value;routeExtendEndpoint=null;draft=[];draftRadiusKm=0;painting=false;currentBrush=null;hideHover();editingFeatureId=null;highlightId=null;modeField.value=mode.startsWith('fog-')?'':value;viewport.classList.toggle('is-cartographing',!!mode);if(mode.startsWith('fog-')&&!local.fog.enabled){commit(()=>{local.fog.enabled=true;},'Zakrytí mapy');}refreshBrushCursor(null,null);redraw();};
 const partyChange=next=>{
  if(JSON.stringify(next)===JSON.stringify(partyDraft))return;
  partyUndo.push(structuredClone(partyDraft));partyRedo=[];partyDraft=next;partySelected=partyDraft.findIndex(p=>p.id===partyNoteId);if(partySelected<0)partyNoteId=null;hideHover();redraw();
 };
 const partyStep=(from,to)=>{if(!from.length)return;to.push(structuredClone(partyDraft));partyDraft=from.pop();partySelected=-1;if(!partyDraft.some(p=>p.id===partyNoteId))partyNoteId=null;hideHover();redraw();};
 // Notes are independent of the path geometry. A saved note can be erased
 // directly; in an existing history edit it participates in its undo/Esc flow.
 const removePartyNote=id=>{
  if(partyMode()){
   const index=partyDraft.findIndex(p=>p.id===id);if(index<0)return;
   if(partyNoteId===id){partyNoteId=null;partySelected=-1;}
   if(!partyDraft[index].note){hideHover();redraw();return;}
   partyChange(partyDraft.map(p=>p.id===id?{...p,note:''}:p));return;
  }
  const point=local.partyHistory.find(p=>p.id===id);if(!point?.note)return;
  hideHover();commit(()=>{point.note='';},'Poznámka družiny');
 };
 const removePartyPoint=i=>{if(!canMoveParty())return;if(partyDraft.length<=1){showStatus('Výchozí bod družiny musí zůstat zachován.');return;}if(!Number.isInteger(i)||i<0||i>=partyDraft.length)return;partyExtend=true;partyAppendDrag=true;partyChange(partyDraft.slice(0,Math.max(1,i)));};
 const finishParty=()=>{if(!partyMode())return true;
  if(partyNotesOnly||!isGM()){
   const notes=new Map(partyDraft.map(p=>[p.id,p.note]));const next=local.partyHistory.map(p=>({...p,note:notes.get(p.id)??p.note}));
   if(JSON.stringify(next)!==JSON.stringify(local.partyHistory)&&!commit(()=>{local.partyHistory=next;},'Poznámka družiny')){showStatus('Atlas: zápis poznámky se nezdařil. Esc zkusí uložení znovu.');return false;}
   clearMode();return true;
  }
  if((JSON.stringify(partyDraft)!==JSON.stringify(partyBefore)||partyDraft.at(-1)?.x!==partyMarker()?.x||partyDraft.at(-1)?.y!==partyMarker()?.y)&&!savePartyPoints(partyDraft,'Historie družiny')){showStatus('Atlas: zápis historie se nezdařil. Úpravy zůstávají rozpracované; Esc zkusí uložení znovu.');return false;}clearMode();return true;};
 const openPartyNote=i=>{
  if(!partyMode()&&!startParty(false,null,i))return;
  const p=partyDraft[i];if(!p)return;
  partyNoteId=p.id;partySelected=i;$('[data-carto-party-section]').open=true;redraw();
  const field=[...$('[data-carto-party-list]').querySelectorAll('[data-party-point-id]')].find(row=>row.dataset.partyPointId===p.id)?.querySelector('textarea');
  field?.focus({preventScroll:true});field?.scrollIntoView({block:'nearest',inline:'nearest'});
 };
 const appendParty=pt=>{
  if(!canMoveParty())return;
  if(partyDraft.length>=1000){showStatus('Atlas: dosažen limit 1000 bodů historie družiny.');return;}
  const p=partyPoint(pt),last=partyDraft.at(-1);if(last&&last.x===p.x&&last.y===p.y)return;
  partyChange([...partyDraft,newPartyPoint(p)]);
 };
 const startParty=(extend=true,point=null,index=-1)=>{
  const pin=partyMarker();if(!pin||point&&!isGM())return false;
  if(!isGM()){extend=false;point=null;if(!local.partyHistory.length)return false;}
  if(partyMode()){partyExtend=extend;partyAppendDrag=!!point;if(point)appendParty(point);else redraw();return true;}
  clearMode();onModeStart?.();mode='party-edit';partyNotesOnly=!isGM();partyExtend=extend;partyAppendDrag=!!point;
  partyDraft=structuredClone(local.partyHistory);
  // Existing history is authoritative while editing. Never append a hidden
  // legacy marker position: deleting the endpoint must expose the preceding point.
  if(!partyDraft.length)partyDraft.push(newPartyPoint(pin));
  partyBefore=structuredClone(partyDraft);partySelected=index;
  $('[data-carto-party-section]').open=true;viewport.classList.add('is-cartographing');
  if(point)appendParty(point);else redraw();
  showStatus(canMoveParty()?'Historie družiny: body lze přetahovat, křížkem odstranit; Esc uloží změny.':'Historie družiny: upravte poznámku; Esc uloží změny.');return true;
 };
 modeField.addEventListener('change',()=>setMode(modeField.value));
 const featureFromDraft=()=>({id:makeId(),type:mode,title:safeText(title.value,120),note:safeText(note.value,1500),date:'',color:color.value,opacity:Number(opacity.value),points:structuredClone(singleAnchor(mode)?draft.slice(0,1):draft),...(mode==='radius'?{radiusKm:draftRadiusKm}:{})});
 const finishFeature=()=>{
  if(!draft.length)return;
  if(['route','area','draw','arrow'].includes(mode)&&draft.length<(mode==='area'?3:2))return;
  if(mode==='radius'&&draftRadiusKm<.01)return;
  if(local.features.length>=MAX_ITEMS){showStatus('Atlas: dosažen limit mapových objektů.');return;}
  const obj=featureFromDraft();
  if(commit(()=>{local.features.push(obj);},'Mapový objekt')){
   // Keep the newly placed label's metadata editor visible, but never keep
   // the placement tool armed. Choosing Text again starts a fresh object.
   if(obj.type==='text')openFeatureEditor(obj);else clearMode();
  }
 };
 const addPoint=pt=>{
  if(!mode||!pt)return false;
  if(partyMode()){if(canMoveParty()&&partyExtend)appendParty(pt);return true;}
  if(mode==='edit-points'){
   const f=local.features.find(x=>x.id===editingFeatureId);if(!f||singleAnchor(f.type)||f.points.length>=MAX_POINTS)return true;
   const pts=structuredClone(f.points);
   let insert=pts.length;
   // A saved route is extendable ONLY from one of its two endpoints.
   // Editing a middle vertex (or the line itself) must never add a branch
   // or insert an extra node by clicking on an empty part of the map.
   if(f.type==='route'){
    if(routeExtendEndpoint===null)return true;
    insert=routeExtendEndpoint==='start'?0:pts.length;
   }else{
    // Non-route polygons retain their existing closest-segment insertion.
    let best=Infinity;
    for(let i=0;i<pts.length-(f.type==='area'?0:1);i++){
     const a=pts[i],b=pts[(i+1)%pts.length],dx=b.x-a.x,dy=b.y-a.y;
     const t=Math.max(0,Math.min(1,((pt.x-a.x)*dx+(pt.y-a.y)*dy)/(dx*dx+dy*dy||1)));
     const d=Math.hypot(pt.x-a.x-dx*t,pt.y-a.y-dy*t);if(d<best){best=d;insert=i+1;}
    }
   }
   pts.splice(insert,0,pt);
   const id=f.id;
   const ok=commit(()=>{f.points=pts;},f.type==='route'?'Prodloužení trasy':'Nový vrchol');
   // Always restore the draft from the authoritative snapshot, including on
   // failed cloud writes, which may replace the feature object on rollback.
   draft=structuredClone(local.features.find(item=>item.id===id)?.points||[]);
   if(ok)hideHover();redraw();return true;
  }
  if(['fog-reveal','fog-cover'].includes(mode)){
   if(!currentBrush){if(local.fog.strokes.length>=MAX_FOG){showStatus('Atlas: limit štětcových tahů.');return true;}currentBrush={action:mode==='fog-reveal'?'reveal':'cover',radiusKm:getFogRadius(),points:[]};}
   const prev=currentBrush.points.at(-1),step=currentBrush.radiusKm*map.pixelsPerKm*.45;
   if(prev&&Math.hypot(pt.x-prev.x,pt.y-prev.y)<step)return true;
   if(prev){const count=Math.min(30,Math.floor(Math.hypot(pt.x-prev.x,pt.y-prev.y)/Math.max(2,step)));for(let i=1;i<count;i++)currentBrush.points.push({x:prev.x+(pt.x-prev.x)*i/count,y:prev.y+(pt.y-prev.y)*i/count});}
   currentBrush.points.push(pt);if(currentBrush.points.length>MAX_POINTS)currentBrush.points.splice(0,currentBrush.points.length-MAX_POINTS);paintFog();return true;
  }
  if(mode==='radius'){if(!draft.length){draft=[pt];draftRadiusKm=0;}else{draftRadiusKm=distance(draft[0],pt,map);finishFeature();}paintSvg();return true;}
  if(mode==='text'){draft=[pt];finishFeature();return true;}
  if(draft.length<MAX_POINTS){draft.push(pt);paintSvg();redrawList();}return true;
 };
 const pointerStart=(e)=>{
  if(!mode||e.button!==0)return false;
  const pt=inMap(e.clientX,e.clientY);if(!pt)return false;
  if(partyMode()){
   const rect=viewport.getBoundingClientRect();let nearest=-1,d=Infinity;
   partyDraft.forEach((p,i)=>{const v=screenPoint(p),dd=Math.hypot(v.x-e.clientX+rect.left,v.y-e.clientY+rect.top);if(dd<=d){d=dd;nearest=i;}});
   const hit=e.target.closest?.('[data-carto-hit="history"]');
   if(hit){nearest=Number(hit.dataset.cartoIndex);d=0;}
   if(d>19)return false; // Empty space belongs to the viewer's pan gesture.
   // A drag at the current endpoint in movement mode appends ONE point per gesture.
   // A pencil edit, or dragging an earlier vertex, still relocates an existing point.
   partyGesture={index:nearest,append:partyAppendDrag&&nearest===partyDraft.length-1,pointId:makeId(),before:structuredClone(partyDraft),x:e.clientX,y:e.clientY,moved:false};painting=true;hideHover();
   return true;
  }
  if(mode==='edit-points'){
   const f=local.features.find(x=>x.id===editingFeatureId);if(!f)return true;
   const points=singleAnchor(f.type)?(draft.length?draft:f.points).slice(0,1):draft.length?draft:f.points;
   let nearest=-1,dist=Infinity;
   points.forEach((p,i)=>{const v=screenPoint(p),d=Math.hypot(v.x-(e.clientX-viewport.getBoundingClientRect().left),v.y-(e.clientY-viewport.getBoundingClientRect().top));if(d<dist){dist=d;nearest=i;}});
   if(f.type==='radius'){
    const center=screenPoint(points[0]),handleX=center.x+draftRadiusKm*map.pixelsPerKm*getCamera().zoom;
    const pointerX=e.clientX-viewport.getBoundingClientRect().left,pointerY=e.clientY-viewport.getBoundingClientRect().top;
    if(Math.hypot(handleX-pointerX,center.y-pointerY)<=22){editVertex='radius';editOriginal=f.radiusKm;painting=true;return true;}
   }
   if(dist<=19){
    hideHover();editVertex=nearest;editOriginal=structuredClone(f.points);draft=structuredClone(singleAnchor(f.type)?f.points.slice(0,1):f.points);
    editStartClient={x:e.clientX,y:e.clientY};painting=true;
   }
   return true;
  }
  if(mode==='radius'){if(!draft.length)draft=[pt];painting=true;draftRadiusKm=Math.max(0,distance(draft[0],pt,map));paintSvg();return true;}
  if(!['draw','arrow','fog-reveal','fog-cover'].includes(mode))return true;
  painting=true;
  if(['draw','arrow'].includes(mode))draft=[pt];else{currentBrush=null;addPoint(pt);}
  return true;
 };
 const pointerMove=e=>{
  if(!painting)return false;
  const pt=inMap(e.clientX,e.clientY);if(!pt)return true;
  if(partyMode()&&partyGesture){
   const g=partyGesture;if(!g.moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<4)return true;
   if(!canMoveParty()){g.blocked=true;return true;}
   if(g.append&&g.before.length>=1000){g.blocked=true;showStatus('Atlas: dosažen limit 1000 bodů historie družiny.');return true;}
   g.moved=true;partyDraft=structuredClone(g.before);
   if(g.append){
    const p=partyPoint(pt),last=g.before.at(-1);
    if(p.x!==last.x||p.y!==last.y)partyDraft.push({id:g.pointId,...p,date:'',note:''});
   }else Object.assign(partyDraft[g.index],partyPoint(pt));
   paintSvg();previewParty();return true;
  }
  if(mode==='edit-points'&&editVertex!==null){
   if(editStartClient&&Math.hypot(e.clientX-editStartClient.x,e.clientY-editStartClient.y)<4)return true;
   editStartClient=null;
   if(editVertex==='radius')draftRadiusKm=Math.max(.01,distance(draft[0],pt,map));else draft[editVertex]=pt;
   paintSvg();return true;
  }
  if(mode==='radius'){draftRadiusKm=distance(draft[0],pt,map);paintSvg();return true;}
  if(['draw','arrow'].includes(mode)){
   if(draft.length<MAX_POINTS&&(draft.length===0||Math.hypot(draft.at(-1).x-pt.x,draft.at(-1).y-pt.y)>2/getCamera().zoom)){draft.push(pt);paintSvg();}
  }else if(mode.startsWith('fog-'))addPoint(pt);
  return true;
 };
 const pointerEnd=()=>{
  if(!painting)return false;painting=false;
  if(partyMode()&&partyGesture){
   const g=partyGesture;partyGesture=null;
   if(g.moved){const next=partyDraft;partyDraft=g.before;partyChange(next);}
   else if(!g.blocked){openPartyNote(g.index);}
   return true;
  }
  if(mode==='edit-points'&&editVertex!==null){
   const f=local.features.find(x=>x.id===editingFeatureId),vertex=editVertex,start=editStartClient;
   editVertex=null;editStartClient=null;
   if(f&&start&&f.type==='route'&&Number.isInteger(vertex)){
    // No movement: select one vertex and offer a small, anchored delete control.
    selectedHit={kind:'vertex',id:f.id,index:vertex};
    const pt=screenPoint(f.points[vertex]),rect=viewport.getBoundingClientRect();
    showHover('vertex',f.id,vertex,rect.left+pt.x,rect.top+pt.y);
    paintSvg();return true;
   }
   if(f&&vertex==='radius'&&Math.abs(f.radiusKm-draftRadiusKm)>.00001){const next=draftRadiusKm,id=f.id;commit(()=>{f.radiusKm=next;f.points=f.points.slice(0,1);},'Změna poloměru kružnice');const savedFeature=local.features.find(item=>item.id===id);if(savedFeature){draftRadiusKm=savedFeature.radiusKm;draft=structuredClone(savedFeature.points.slice(0,1));paintSvg();}}
   else if(f&&vertex!=='radius'&&!(singleAnchor(f.type)&&start)&&JSON.stringify(f.points)!==JSON.stringify(draft)){const next=structuredClone(draft);commit(()=>{f.points=next;},'Přemístění vrcholu');}
   return true;
  }
  if(mode==='radius'){if(draftRadiusKm>=.01)finishFeature();else{draft=[];draftRadiusKm=0;paintSvg();}return true;}
  if(mode.startsWith('fog-')){
   const brush=currentBrush;currentBrush=null;
   if(brush?.points.length)commit(()=>appendLinkedFog(brush),'Tah mlhy');
  }else if(['draw','arrow'].includes(mode))finishFeature();
  return true;
 };
 $('[data-carto-finish]').addEventListener('click',finishFeature);
 $('[data-carto-point-undo]').addEventListener('click',()=>{
  if(mode==='edit-points'){
   const f=local.features.find(x=>x.id===editingFeatureId),min=f?.type==='area'?3:2;
   if(f&&f.points.length>min){commit(()=>{f.points.pop();},'Odebrání vrcholu');draft=structuredClone(f.points);}else return;
  }else draft.pop();redraw();
 });
 $('[data-carto-save-meta]').addEventListener('click',()=>{
  const f=local.features.find(x=>x.id===editingFeatureId);if(!f)return;
  const newTitle=title.value.slice(0,120),newNote=note.value.slice(0,1500),newColor=COLORS.includes(color.value)?color.value:COLORS[0];
  const newOpacity=Number(opacity.value);
  if(commit(()=>{f.title=newTitle;f.note=newNote;f.color=newColor;f.opacity=newOpacity;if(singleAnchor(f.type))f.points=f.points.slice(0,1);},'Popis mapového objektu'))clearMode();
 });
 $('[data-carto-delete-route]').addEventListener('click',()=>{
  const f=local.features.find(x=>x.id===editingFeatureId);
  if(!f||f.type!=='route')return;
  if(!window.confirm(`Opravdu odebrat celou trasu „${f.title||'Trasa'}“?`))return;
  if(commit(()=>{local.features.splice(local.features.indexOf(f),1);},'Odstranění celé trasy'))clearMode();
 });
 undoBtn.addEventListener('click',()=>partyMode()?partyStep(partyUndo,partyRedo):applySnapshot(undo,redo));
 redoBtn.addEventListener('click',()=>partyMode()?partyStep(partyRedo,partyUndo):applySnapshot(redo,undo,true));
 layerArea?.addEventListener('change',e=>{const key=e.target.dataset.cartoLayer;if(LAYERS.includes(key)){commit(()=>{local.layers[key]=e.target.checked;},'Viditelnost vrstvy');paintSvg();paintFog();onLayersChange?.();}});
 const savePartyMarkerChange=(before,after)=>{
  if(!isGM())return false;
  const old=before[map.id]?.find(p=>p.type==='party'),pin=after[map.id]?.find(p=>p.type==='party');
  const next=structuredClone(snapshot),pts=next.maps[map.id].partyHistory;
  if(!pin)next.maps[map.id].partyHistory=[];
  else{
   if(old&&!pts.length)pts.push(newPartyPoint(old));
   if(pts.length>=1000){showStatus('Atlas: historie družiny je plná.');return false;}
   pts.push(newPartyPoint(pin));
  }
  return commitBundle(after,next,'Pozice družiny',before);
 };
 $('[data-carto-fog-toggle]').addEventListener('click',()=>{if(mode.startsWith('fog-'))clearMode();commit(()=>{local.fog.enabled=!local.fog.enabled;},'Viditelnost mlhy');});
 area.querySelectorAll('[data-carto-fog-brush]').forEach(btn=>btn.addEventListener('click',()=>{const next=mode===btn.dataset.cartoFogBrush?'':btn.dataset.cartoFogBrush;setMode(next);}));
 fogRadius.addEventListener('input',()=>refreshBrushCursor(null,null));
 const wholeFog=action=>{
  if(mode.startsWith('fog-'))clearMode();
  commit(()=>{
   if(map.id==='overview'){
    // The overview contains the entire detail; a confirmed whole-map reset
    // supersedes every previous stroke on both maps.
    for(const id of MAP_IDS){const f=snapshot.maps[id].fog;f.strokes=[];f.enabled=action==='cover';delete f.baseK5Only;delete f.baseDetailSectors;}
    // Unlike the display toggle, a confirmed full reveal is an actual discovery.
    // Record it explicitly so player masks can distinguish it from untouched maps.
    if(action==='reveal')local.fog.strokes.push({action,radiusKm:1,points:[],wholeMap:true,syncOrder:1});
   }else{
    // Old detail strokes cannot affect the overview outside their sector. Compact them
    // into a single later rectangle; retain all overview strokes.
    const order=nextFogOrder(snapshot);local.fog.strokes=[];
    const stroke={action,radiusKm:1,points:[],wholeMap:true,syncOrder:order};
    enableLinkedTarget(stroke);local.fog.strokes.push(stroke);local.fog.enabled=action==='cover';
   }
  },'Zakrytí mapy');
 };
 $('[data-carto-fog-reset]').addEventListener('click',()=>{if(window.confirm(map.id==='overview'?'Znovu zakrýt celou hlavní mapu včetně všech detailů a odstranit předchozí odhalení?':`Znovu zakrýt celý sektor ${map.id} na obou mapách?`))wholeFog('cover');});
 $('[data-carto-fog-clear]').addEventListener('click',()=>{if(window.confirm(map.id==='overview'?'Odstranit mlhu z hlavní mapy i všech detailů?':`Odstranit mlhu v sektoru ${map.id} na obou mapách?`))wholeFog('reveal');});
 const openFeatureEditor=(f,argumentsVertex=null)=>{
  if(!f)return;
  if(partyMode()&&!finishParty())return;
  clearMode();editingFeatureId=f.id;highlightId=f.id;mode='edit-points';draft=structuredClone(singleAnchor(f.type)?f.points.slice(0,1):f.points);draftRadiusKm=f.type==='radius'?f.radiusKm:0;
  // Only the first and last route vertices may extend the route.
  // A middle vertex opens movement-only edit mode (no click-to-insert).
  routeExtendEndpoint=f.type==='route'&&Number.isInteger(argumentsVertex)
   ?(argumentsVertex===0?'start':argumentsVertex===f.points.length-1?'end':null):null;
  title.value=f.title;note.value=f.note;color.value=f.color;opacity.value=String(f.opacity??.18);
  modeField.closest('details').open=true;viewport.classList.add('is-cartographing');
  showStatus('Vybraný objekt: body upravíte přímo na mapě a poznámku vpravo. Esc ukončí úpravu.');
  redraw();
 };
 const deleteHovered=()=>{
  if(!hovered)return;
  const h=hovered;
  if(h.kind==='vertex'){
   const f=local.features.find(item=>item.id===h.id);
   // A route can be shortened by selecting one of its visible nodes directly,
   // whether or not its detailed editor is currently open.
   if(!f||f.type!=='route'||(mode&&!(mode==='edit-points'&&editingFeatureId===f.id)))return;
   const index=h.index;
   if(!Number.isInteger(index)||index<0||index>=f.points.length)return;
   // Keep the chosen vertex and all preceding segments. At the last vertex,
   // remove that terminal vertex/segment instead; never persist an invalid 1-point route.
   const keep=index===f.points.length-1?index:index+1;
   if(keep<2){showStatus('Trasa musí mít alespoň dva body. Pro odstranění celé trasy použijte tlačítko vpravo.');hideHover();paintSvg();return;}
   if(keep>=f.points.length){hideHover();return;}
   if(!window.confirm(`Opravdu zkrátit trasu „${f.title||'Trasa'}“ k vybranému bodu?`))return;
   hideHover();const remaining=f.points.slice(0,keep);
   commit(()=>{f.points=remaining;},'Zkrácení trasy');
   const latest=local.features.find(item=>item.id===f.id);if(latest)draft=structuredClone(latest.points);
   paintSvg();return;
  }
  if(h.kind==='feature'){
   const f=local.features.find(f=>f.id===h.id);
   if(!f||!window.confirm(`Opravdu odstranit ${names[f.type].toLowerCase()} „${f.title||names[f.type]}“ z mapy?`))return;
   hideHover();
   if(f)commit(()=>{local.features.splice(local.features.indexOf(f),1);if(highlightId===f.id)highlightId=null;if(editingFeatureId===f.id){editingFeatureId=null;clearMode();}},'Odstranění objektu');
  }else if(h.kind==='history'){
   if(!isGM())return;
   const pts=local.partyHistory;
   if(!Number.isInteger(h.index)||h.index<0||h.index>=pts.length||!partyMarker())return;
   if(pts.length<=1){showStatus('Výchozí bod družiny musí zůstat zachován.');return;}
   hideHover();if(startParty(false,null,h.index))removePartyPoint(h.index);
  }
 };
 hoverDelete?.querySelector('[data-carto-hover-remove]')?.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();deleteHovered();});
 hoverDelete?.querySelector('[data-carto-hover-edit]')?.addEventListener('click',e=>{
  e.stopPropagation();e.preventDefault();
  const selected=hovered?{...hovered}:null;
  if(selected?.kind==='history'){hideHover();if(startParty(selected.index===local.partyHistory.length-1,null,selected.index))openPartyNote(selected.index);return;}
  const f=local.features.find(item=>item.id===selected?.id);
  if(f){hideHover();openFeatureEditor(f,selected?.kind==='vertex'?selected.index:null);
   // Do not open the mobile soft keyboard when the user wants to extend a route.
   if(selected?.kind!=='vertex')note.focus({preventScroll:true});}
 });
 hoverDelete?.addEventListener('pointerenter',()=>clearTimeout(hoverTimer));
 hoverDelete?.addEventListener('pointerleave',()=>{hoverTimer=setTimeout(hideHover,600);});
 hoverDelete?.addEventListener('pointerdown',e=>e.stopPropagation());
 for(const overlay of [svg,partySvg]){
 overlay.addEventListener('pointerover',e=>{
  const hit=e.target.closest?.('[data-carto-hit]');if(!hit||(mode&&mode!=='edit-points'))return;
  showHover(hit.dataset.cartoHit,hit.dataset.cartoId,Number(hit.dataset.cartoIndex??-1),e.clientX,e.clientY);
 });
 overlay.addEventListener('pointermove',e=>{
  suppressHover=false; // A real new pointer movement can show a note again after Esc.
  const hit=e.target.closest?.('[data-carto-hit]');if(!hit||(mode&&mode!=='edit-points'))return;
  showHover(hit.dataset.cartoHit,hit.dataset.cartoId,Number(hit.dataset.cartoIndex??-1),e.clientX,e.clientY);
 });
 overlay.addEventListener('pointerout',e=>{
  if(selectedHit||!e.target.closest?.('[data-carto-hit]'))return;
  clearTimeout(hoverTimer);hoverTimer=setTimeout(hideHover,350);
 });
 overlay.addEventListener('pointerdown',e=>{
  const hit=e.target.closest?.('[data-carto-hit]');if(!hit||(mode&&mode!=='edit-points'))return;
  if(mode==='edit-points'&&hit.dataset.cartoHit==='vertex')return; // keep draggable vertices
  e.preventDefault();e.stopPropagation();
  const kind=hit.dataset.cartoHit,id=hit.dataset.cartoId,index=Number(hit.dataset.cartoIndex??-1);
  suppressHover=false;
  if(hitMatches(selectedHit,kind,id,index)){hideHover();}
  else{selectedHit={kind,id,index};hovered=null;showHover(kind,id,index,e.clientX,e.clientY);}
  paintSvg(); // The clicked party-history dot grows slightly until dismissed.
 });
 }
 viewport.addEventListener('pointerdown',e=>{
  if(selectedHit&&!e.target.closest?.('[data-carto-hit],[data-atlas-marker],.atlas-carto-hover-delete')){hideHover();paintSvg();}
 },true);
 const trackBrush=e=>{if(!mode.startsWith('fog-')||e.pointerType==='touch')return;refreshBrushCursor(e.clientX,e.clientY);};
 viewport.addEventListener('pointermove',trackBrush);
 viewport.addEventListener('pointerleave',()=>refreshBrushCursor(null,null));
 redraw();
 return {
  get active(){return !!mode;},
  get mode(){return mode;},
  pointerStart,pointerMove,pointerEnd,
  cancelGesture(){if(partyGesture){partyDraft=partyGesture.before;partyGesture=null;}painting=false;currentBrush=null;if(['draw','arrow','radius'].includes(mode)){draft=[];draftRadiusKm=0;}redraw();},
  handleClick(clientX,clientY){return !!mode&&addPoint(inMap(clientX,clientY));},
  repaint(){paintSvg();paintFog();refreshBrushCursor(null,null);},
  stop(){if(partyMode())return finishParty();clearMode();return true;},
  escape(){
   let handled=false;
   if(partyMode()){painting=false;partyGesture=null;finishParty();handled=true;}
   else if(mode||painting||editingFeatureId){
    painting=false;currentBrush=null;editVertex=null;clearMode();handled=true;
   }
   if(hovered||!hoverDelete.hidden||highlightId){suppressHover=true;highlightId=null;hideHover();clearTimeout(hoverTimer);paintSvg();redrawList();handled=true;}
   if(fogSection.open){fogSection.open=false;resetFogTransparency();handled=true;}
   return handled;
  },
  // Atlas markers are stored separately; layers hide them without touching the record.
  markersVisible(){return local.layers.markers;},
  startPartyMove(point){return startParty(true,point);},
  selectPartyEndpoint(){
   if(mode||!local.layers.partyHistory||!local.partyHistory.length)return false;
   const index=local.partyHistory.length-1,p=partyMarker()||local.partyHistory[index],sp=screenPoint(p),r=viewport.getBoundingClientRect();
   suppressHover=false;
   if(hitMatches(selectedHit,'history',undefined,index)){hideHover();}
   else{selectedHit={kind:'history',id:undefined,index};hovered=null;showHover('history',undefined,index,r.left+sp.x,r.top+sp.y);}
   paintSvg();return true;
  },
  partyPreview(){return partyMode()&&canMoveParty()?partyDraft.at(-1):null;},
  partyLastNote(){return (partyMode()?partyDraft:local.partyHistory).at(-1)?.note||'';},
  savePartyMarkerChange,
  refreshParty(){redrawList();},
  recordMarkerChange(before,after){undo.push({kind:'markers',before:structuredClone(before),after:structuredClone(after)});if(undo.length>30)undo.shift();redo.length=0;redrawList();},
  onLayerChange:()=>{onLayersChange?.();}
 };
}
