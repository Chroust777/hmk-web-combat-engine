"""Rebuild only the Atlas K4/K5/K6 adjustments inside the supplied v94.335 production bundle.
Run from the updated source tree with the unchanged v94.335 bundle as argument.
The rest of the bundle is preserved, except the two Atlas source-module blocks and APP_VERSION.
"""
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
bundle=Path(sys.argv[1])
body=bundle.read_text()
# Replace the inlined Atlas detail IDs and detail-map metadata only.
body=body.replace('// Atlas v94.335: isolated source modules','// Atlas v94.336: isolated source modules')
body=body.replace("const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4']);","const ATLAS_DETAIL_IDS=Object.freeze(['K5','K4','K6']);")
old="""const detailMap=(id)=>Object.freeze({
 id, width:4172,height:4031,margin:0,
 pdf:`./assets/atlas/${id.toLowerCase()}-detail-map.pdf`,
 key:`./assets/atlas/${id.toLowerCase()}-detail-legend.webp`,
 title:`Atlas Hârnica · ${id}`,
 subtitle:`Detailní mapa sektoru ${id} · originální kresba a všechny místní názvy`,
 legendTitle:`Legenda sektoru ${id}`,legendNote:'',
 legendWidth:id==='K4'?880:814,legendHeight:id==='K4'?3001:2981,
 legendAlt:`Legenda mapy ${id}: vegetace, sněhové oblasti, reliéf, brody, cesty, sídla, oblasti a grafické měřítko v ligách`,
 scaleNote:'0–5 lig na původní mapě ≈ 0–20 km',
 // The five-league bar measured from PDF vector text positions spans 141.28 pt.
 // The K5 stage reproduces the same source PDF crop at 400/72 screen px per pt.
 pixelsPerKm:141.28*(400/72)/20,
 // Rect in the original PDF's ROTATED, landscape page coordinates (points).
 pdfCrop:Object.freeze({x:340.3,y:31.1,w:750.8,h:725.4})
});"""
new="""const DETAIL_LEGEND_SIZE=Object.freeze({K4:{width:880,height:3001},K5:{width:814,height:2981},K6:{width:670,height:1590}});
const detailMap=(id)=>Object.freeze({
 id, width:4172,height:4031,margin:0,
 pdf:`./assets/atlas/${id.toLowerCase()}-detail-map.pdf`,
 key:`./assets/atlas/${id.toLowerCase()}-detail-legend.webp`,
 title:`Atlas Hârnica · ${id}`,
 subtitle:`Detailní mapa sektoru ${id} · originální kresba a všechny místní názvy`,
 legendTitle:`Legenda sektoru ${id}`,legendNote:'',
 legendWidth:DETAIL_LEGEND_SIZE[id]?.width||814,legendHeight:DETAIL_LEGEND_SIZE[id]?.height||2981,
 legendAlt:`Legenda mapy ${id}: vegetace, sněhové oblasti, reliéf, brody, cesty, sídla, oblasti a grafické měřítko v ligách`,
 scaleNote:'0–5 lig na původní mapě ≈ 0–20 km',
 // The five-league bar measured from PDF vector text positions spans 141.28 pt.
 // The K5 stage reproduces the same source PDF crop at 400/72 screen px per pt.
 pixelsPerKm:141.28*(400/72)/20,
 // Rect in the original PDF's ROTATED, landscape page coordinates (points).
 pdfCrop:Object.freeze({x:340.3,y:31.1,w:750.8,h:725.4})
});"""
assert old in body
body=body.replace(old,new)
assert 'var APP_VERSION = "94.335";' in body
body=body.replace('var APP_VERSION = "94.335";','var APP_VERSION = "94.336";')
(root/'hmk-app.bundle.js').write_text(body)
