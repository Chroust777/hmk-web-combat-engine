"""Rebuild only the Atlas L4 adjustments inside the supplied v94.336 production bundle.
Run from the updated source tree with the unchanged v94.336 bundle as argument.
The rest of the bundle is preserved, except the Atlas inline metadata and APP_VERSION.
"""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
bundle=Path(sys.argv[1])
body=bundle.read_text()
body=body.replace('// Atlas v94.336: isolated source modules','// Atlas v94.337: isolated source modules')
body=body.replace("const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6']);","const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6','L4']);")
body=body.replace("const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:880,height:3001},K5:{width:814,height:2981},K6:{width:670,height:1590}});","const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:880,height:3001},K5:{width:814,height:2981},K6:{width:670,height:1590},L4:{width:670,height:1590}});")
body=body.replace('var APP_VERSION = "94.336";','var APP_VERSION = "94.337";')
(root/'hmk-app.bundle.js').write_text(body)
