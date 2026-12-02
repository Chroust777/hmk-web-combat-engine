import {isHandheldItem,validateHandInventory} from './hmk-hand-equipment.js';
import {coldCatalogRule} from './hmk-cold-gear-93740.js';
import {equipmentUnusable} from './hmk-equipment-serviceability.js';
import {isBandageInventoryItem} from './hmk-bandage-stock-93778.js';
/** A direct, owner-bound, atomic inventory item edit. No navigation changes,
 * no RNG and no alternate storage path. UI calls within existing mutate/CAS. */
const SLOTS=['none','main_hand','off_hand','worn','carried','chest'];
function fail(reason){throw Error(reason)}
export function applyInventoryItemEdit(doc,{ownerId,itemId,slot,quantity,currentWQ,condition,gearStowage='normal',coldWorn=false,gmEquipmentState='keep',layerOrder=null,layerSlot=null,bulkExceptionZones=[]}={}){
 if(!doc||!Array.isArray(doc.inventory)||typeof ownerId!=='string'||!ownerId||typeof itemId!=='string'||!itemId)fail('Neplatný vlastník nebo předmět');
 const item=doc.inventory.find(x=>x.id===itemId&&x.characterId===ownerId);
 if(!item||!doc.characters?.some(x=>x.id===ownerId))fail('Předmět nepatří otevřené postavě');
 if(item.slot==='moored')fail('Plavidlo spravujte v seznamu kotviště.');
 if((item.slot==='chest')!== (slot==='chest'))fail('Předměty se do Truhlice přesouvají pouze auditovanou akcí Truhlice');
 if(item.slot==='chest'&&quantity!==item.quantity)fail('Počet věcí v Truhlici lze změnit pouze vyzvednutím a novým doloženým uložením');
 if(!SLOTS.includes(slot)||(['main_hand','off_hand'].includes(slot)&&!isHandheldItem(item))||(slot==='worn'&&item.snapshot?.category!=='armor'))fail('Nepřípustný slot pro tento předmět');
 if(['main_hand','off_hand','worn'].includes(slot)&&equipmentUnusable(item))fail('Poškozený nebo neopravitelný předmět nelze vybavit ani obléknout.');
 if(coldWorn!==false&&coldWorn!==true)fail('Neplatný stav pláště');
 if(coldWorn&&!(item.snapshot?.category==='other'&&coldCatalogRule(item.snapshot)?.kind==='cloak'&&slot==='carried'&&quantity===1&&!equipmentUnusable(item)))fail('Cold Hazard: lze označit jen skutečně nošený dostupný plášť.');
 if(!Number.isSafeInteger(quantity)||quantity<1||quantity>999999||(['main_hand','off_hand','worn'].includes(slot)&&quantity!==1))fail('Neplatný počet kusů pro vybavený předmět');
 if(currentWQ!==null&&(!Number.isSafeInteger(currentWQ)||currentWQ<0||currentWQ>999))fail('Neplatná WQ');
 if(typeof condition!=='string')fail('Neplatný stav předmětu');
 if(['main_hand','off_hand'].includes(slot)&&doc.inventory.some(x=>x.characterId===ownerId&&x.id!==itemId&&x.slot===slot))fail('Ruka je již obsazena');
 if(!['normal','awkward','backpack'].includes(gearStowage)||gearStowage==='backpack'&&(slot!=='carried'||/\bbackpack\b/i.test(item.snapshot.name)))fail('Neplatné umístění v batohu');
 if(layerOrder!==null&&(!Number.isSafeInteger(layerOrder)||layerOrder<0||layerOrder>99||item.snapshot.category!=='armor'))fail('Neplatné pořadí vrstvy');
 if(layerSlot!==null&&(!['underFar','underNear','base','overNear','overFar'].includes(layerSlot)||item.snapshot.category!=='armor'))fail('Neplatný sloupec vrstvy');
 if(!Array.isArray(bulkExceptionZones)||new Set(bulkExceptionZones).size!==bulkExceptionZones.length||bulkExceptionZones.some(x=>!['head','arms','torso','legs'].includes(x)))fail('Neplatné Bulk zóny');
 if(!['keep','usable'].includes(gmEquipmentState))fail('Neplatná volba opravy výstroje');
 if(isBandageInventoryItem(item)&&quantity>999999)fail('Neplatný počet obvazů');
 const next=structuredClone(doc);const target=next.inventory.find(x=>x.id===itemId&&x.characterId===ownerId);
 target.slot=slot;target.quantity=quantity;target.currentWQ=currentWQ;target.coldWorn=coldWorn;target.condition=condition;target.gearStowage=gearStowage;
 if(gmEquipmentState==='keep'&&['damaged','irreparable'].includes(item.hmkEquipmentRepair?.status)&&item.hmkEquipmentRepair.originalWQ!==undefined&&currentWQ!==0)fail('Rozbitá výstroj s WQ musí zachovat WQ 0 do výslovného potvrzení opravy GM.');
 if(gmEquipmentState==='usable'){
  // The GM verifies completion at the table. Old v93.844 timed markers do
  // not lock any new interval; historical receipts stay in the journal.
  if(target.hmkEquipmentRepair?.status==='irreparable')fail('Equipment CF: předmět je podle skutečného hodu neopravitelný; lze jej pouze vyřadit.');
  if(target.hmkEquipmentRepair?.originalWQ!==undefined&&currentWQ===0)
   fail('GM: při potvrzení opraveného předmětu s WQ 0 stanovte jeho skutečnou WQ.');
  if(target.hmkEquipmentRepair&&['damaged','irreparable'].includes(target.hmkEquipmentRepair.status)){
   const previous=target.hmkEquipmentRepair;
   // Preserve the original die and WQ for audit; do not generate minutes.
   target.hmkEquipmentRepair={...previous,status:'repaired',gmRestored:true};
  }
  target.condition=target.condition.replace(/HMK Equipment Hazard:\s*(?:neopravena závada|neopravitelný|čeká na opravu|rozbitý)[^·;]*/gi,'GM: použitelný').trim();
 }
 if(target.snapshot.category==='armor'){target.layerOrder=layerOrder;target.layerSlot=layerSlot;target.bulkExceptionZones=bulkExceptionZones;}
 validateHandInventory(next.inventory,ownerId);
 return next;
}

/** Non-combat hand-off: retain one inventory instance/ID and its catalogue
 * provenance. The recipient receives the item as carried, not pre-equipped.
 * UI invokes this only outside an active Initiative and persists via CAS.
 */
export function transferInventoryItem(doc,{ownerId,itemId,recipientId}={}){
 if(!doc||!Array.isArray(doc.inventory)||!Array.isArray(doc.characters)||typeof ownerId!=='string'||typeof itemId!=='string'||typeof recipientId!=='string'||!ownerId||!itemId||!recipientId||ownerId===recipientId)
  fail('Neplatné předání: vlastník, předmět nebo příjemce');
 if(!doc.characters.some(c=>c.id===ownerId)||!doc.characters.some(c=>c.id===recipientId))fail('Předání vyžaduje dvě existující postavy');
 const owned=doc.inventory.find(x=>x.id===itemId&&x.characterId===ownerId);
 if(!owned||!owned.snapshot)fail('Předmět nepatří předávající postavě');
 if(owned.slot==='moored')fail('Předání plavidla vyžaduje potvrzenou inventární operaci.');
 if(owned.slot==='chest')fail('Předmět je v Truhlici: nejprve jej s potvrzeným přístupem vyzvedněte');
 const next=structuredClone(doc);
 const target=next.inventory.find(x=>x.id===itemId&&x.characterId===ownerId);
 target.characterId=recipientId;target.slot='carried';target.gearStowage='normal';target.coldWorn=false;
 if(target.snapshot.category==='armor'){target.layerOrder=null;target.layerSlot=null;target.bulkExceptionZones=[];}
 return next;
}
