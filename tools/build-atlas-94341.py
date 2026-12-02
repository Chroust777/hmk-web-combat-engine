"""Apply isolated J5 metadata changes to the v94.340 production bundle."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
s=Path(sys.argv[1]).read_text()
pairs=[('// Atlas v94.340: isolated source modules', '// Atlas v94.341: isolated source modules'), ("['K5','K4','K6','L4','L5','J4','L6']", "['K5','K4','K6','L4','L5','J4','L6','J5']"), ('L6:{width:959,height:3018}});', 'L6:{width:959,height:3018},J5:{width:911,height:3026}});'), ('detail-legend.webp?v=94.340', 'detail-legend.webp?v=94.341'), ('var APP_VERSION = "94.340";', 'var APP_VERSION = "94.341";')]
for old,new in pairs:
 assert s.count(old)==1,old
 s=s.replace(old,new)
(root/'hmk-app.bundle.js').write_text(s)
