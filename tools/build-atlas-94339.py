"""Apply isolated J4 metadata changes to the v94.338 production bundle."""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
s=Path(sys.argv[1]).read_text()
pairs=[('// Atlas v94.338: isolated source modules', '// Atlas v94.339: isolated source modules'), ("const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6','L4','L5']);", "const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6','L4','L5','J4']);"), ('const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:872,height:2999},K5:{width:814,height:2981},K6:{width:949,height:2999},L4:{width:949,height:2999},L5:{width:980,height:2999}});', 'const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:872,height:2999},K5:{width:814,height:2981},K6:{width:949,height:2999},L4:{width:949,height:2999},L5:{width:980,height:2999},J4:{width:1001,height:3013}});'), ('detail-legend.webp?v=94.338', 'detail-legend.webp?v=94.339'), ('var APP_VERSION = "94.338";', 'var APP_VERSION = "94.339";')]
for old,new in pairs:
 assert s.count(old)==1,old
 s=s.replace(old,new)
(root/'hmk-app.bundle.js').write_text(s)
