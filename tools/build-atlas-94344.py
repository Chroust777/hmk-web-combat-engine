"""Update the Atlas viewer in the supplied, unmodified v94.343 production bundle."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
base = Path(sys.argv[1]).read_text()
viewer = (root / 'src/ui/atlas-viewer.js').read_text()
exports = re.findall(r'^export (?:const|function) (\w+)', viewer, re.M)
names = ','.join(exports)
start = '  const {' + names + '} = (()=>{\n'
end = '\nreturn {' + names + '};\n})();\n'
assert base.count(start) == base.count(end) == 1
left, rest = base.split(start)
_, right = rest.split(end)
viewer = re.sub(r'^import .*\n', '', viewer, flags=re.M)
viewer = re.sub(r'^export (?=const |function )', '', viewer, flags=re.M)
updated = left + start + viewer + end + right
for old, new in [('Atlas v94.343:', 'Atlas v94.344:'), ('var APP_VERSION = "94.343";', 'var APP_VERSION = "94.344";')]:
    assert updated.count(old) == 1
    updated = updated.replace(old, new)
(root / 'hmk-app.bundle.js').write_text(updated)
