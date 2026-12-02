"""Rebuild only the two Atlas modules inside the supplied v94.334 production bundle.
Run from updated source tree with the unchanged v94.334 bundle as argument.
The rest of the bundle is preserved, except three Atlas validation call sites and APP_VERSION.
"""
from pathlib import Path
import re,sys
root=Path(__file__).resolve().parents[1]
base=Path(sys.argv[1]).read_text()
start='  // qa-94334-audit/src/ui/atlas-cartography.js?v=94.098\n'
end='  // qa-94334-audit/src/integration/hmk-construction.js?v=94.000\n'
assert base.count(start)==base.count(end)==1
left,rest=base.split(start);_,right=rest.split(end)
carto=(root/'src/ui/atlas-cartography.js').read_text()
viewer=(root/'src/ui/atlas-viewer.js').read_text()
def module(src,imports=''):
    exports=re.findall(r'^export (?:const|function) (\w+)',src,re.M)
    code=re.sub(r'^import .*\n','',src,flags=re.M).replace('export const ','const ').replace('export function ','function ')
    return '  const {'+','.join(exports)+'} = (()=>{\n'+imports+code+'\nreturn {'+','.join(exports)+'};\n})();\n'
body=left+'  // Atlas v94.335: isolated source modules\n'+module(carto)+module(viewer)+end+right
old=', { overview: { width: 2449, height: 2363 }, K5: { width: 4172, height: 4031 } }'
assert body.count(old)==3
body=body.replace(old,'')
assert body.count('var APP_VERSION = "94.334";')==1
body=body.replace('var APP_VERSION = "94.334";','var APP_VERSION = "94.335";')
(root/'hmk-app.bundle.js').write_text(body)
