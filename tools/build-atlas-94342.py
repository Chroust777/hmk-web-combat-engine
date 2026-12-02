"""Apply isolated J6 changes to v94.341 bundle."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
s=Path(sys.argv[1]).read_text()
pairs=[("['K5','K4','K6','L4','L5','J4','L6','J5']", "['K5','K4','K6','L4','L5','J4','L6','J5','J6']"), ('J5:{width:911,height:3026}});', 'J5:{width:911,height:3026},J6:{width:935,height:3038}});'), ('detail-legend.webp?v=94.341', 'detail-legend.webp?v=94.342'), ('ATLAS_DETAIL_IDS.map(id=>[id,detailGeometry])', "ATLAS_DETAIL_IDS.map(id=>[id,id==='J6'?Object.freeze({...detailGeometry,pixelsPerKm:141.663*4172/763.5/20}):detailGeometry])"), ('pixelsPerKm:141.28*(400/72)/20,', "pixelsPerKm:id==='J6'?141.663*4172/763.5/20:141.28*(400/72)/20,"), ("pdfCrop:Object.freeze({x:id==='L5'?349.3:340.3,y:id==='L6'?28.4:31.1,w:750.8,h:725.4})", "pdfCrop:Object.freeze(id==='J6'?{x:341.6,y:27.5,w:763.5,h:763.5*4031/4172}:{x:id==='L5'?349.3:340.3,y:id==='L6'?28.4:31.1,w:750.8,h:725.4})"), ('// Atlas v94.341: isolated source modules', '// Atlas v94.342: isolated source modules'), ('var APP_VERSION = "94.341";', 'var APP_VERSION = "94.342";')]
for a,b in pairs:
 assert s.count(a)==1,a
 s=s.replace(a,b)
(root/"hmk-app.bundle.js").write_text(s)
