"""Apply isolated L6 metadata changes to the v94.339 production bundle."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
s=Path(sys.argv[1]).read_text()
pairs=[('// Atlas v94.339: isolated source modules', '// Atlas v94.340: isolated source modules'), ("['K5','K4','K6','L4','L5','J4']", "['K5','K4','K6','L4','L5','J4','L6']"), ('J4:{width:1001,height:3013}});', 'J4:{width:1001,height:3013},L6:{width:959,height:3018}});'), ("x:id==='L5'?349.3:340.3,y:31.1,w:750.8,h:725.4", "x:id==='L5'?349.3:340.3,y:id==='L6'?28.4:31.1,w:750.8,h:725.4"), ('detail-legend.webp?v=94.339', 'detail-legend.webp?v=94.340'), ('var APP_VERSION = "94.339";', 'var APP_VERSION = "94.340";')]
for old,new in pairs:
 assert s.count(old)==1,old
 s=s.replace(old,new)
(root/'hmk-app.bundle.js').write_text(s)
