"""Apply I6 changes to v94.342 bundle, leaving other modules intact."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
s=Path(sys.argv[1]).read_text()
pairs=[("['K5','K4','K6','L4','L5','J4','L6','J5','J6']", "['K5','K4','K6','L4','L5','J4','L6','J5','J6','I6']"), ("id==='J6'?Object.freeze({...detailGeometry,pixelsPerKm:141.663*4172/763.5/20}):detailGeometry", "id==='I6'?Object.freeze({...detailGeometry,pixelsPerKm:141.211*4031/728.5/20}):id==='J6'?Object.freeze({...detailGeometry,pixelsPerKm:141.663*4172/763.5/20}):detailGeometry"), ('J6:{width:935,height:3038}});', 'J6:{width:935,height:3038},I6:{width:959,height:3009}});'), ('detail-legend.webp?v=94.342', 'detail-legend.webp?v=94.343'), ("pixelsPerKm:id==='J6'?141.663*4172/763.5/20:141.28*(400/72)/20,", "pixelsPerKm:id==='I6'?141.211*4031/728.5/20:id==='J6'?141.663*4172/763.5/20:141.28*(400/72)/20,"), ("pdfCrop:Object.freeze(id==='J6'?", "pdfCrop:Object.freeze(id==='I6'?{x:342.25+(755.5-728.5*4172/4031)/2,y:31.75,w:728.5*4172/4031,h:728.5}:id==='J6'?"), ('// Atlas v94.342: isolated source modules', '// Atlas v94.343: isolated source modules'), ('var APP_VERSION = "94.342";', 'var APP_VERSION = "94.343";')]
for a,b in pairs:
 assert s.count(a)==1,a
 s=s.replace(a,b)
(root/'hmk-app.bundle.js').write_text(s)
