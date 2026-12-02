"""Apply the isolated v94.338 Atlas metadata changes to the v94.337 bundle."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
s=Path(sys.argv[1]).read_text()
pairs=[("// Atlas v94.337: isolated source modules","// Atlas v94.338: isolated source modules"),("const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6','L4']);","const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6','L4','L5']);"),("const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:880,height:3001},K5:{width:814,height:2981},K6:{width:670,height:1590},L4:{width:670,height:1590}});","const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:872,height:2999},K5:{width:814,height:2981},K6:{width:949,height:2999},L4:{width:949,height:2999},L5:{width:980,height:2999}});"),("key:`./assets/atlas/${id.toLowerCase()}-detail-legend.webp`,","key:`./assets/atlas/${id.toLowerCase()}-detail-legend.webp?v=94.338`,"),("pdfCrop:Object.freeze({x:340.3,y:31.1,w:750.8,h:725.4})","pdfCrop:Object.freeze({x:id==='L5'?349.3:340.3,y:31.1,w:750.8,h:725.4})"),('var APP_VERSION = "94.337";','var APP_VERSION = "94.338";')]
for old,new in pairs:
 assert s.count(old)==1,old
 s=s.replace(old,new)
(root/'hmk-app.bundle.js').write_text(s)
