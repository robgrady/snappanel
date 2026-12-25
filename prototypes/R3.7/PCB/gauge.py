"""Use KiCad board-only STEP to model the nominal finished envelope. Requires CadQuery."""
from pathlib import Path
import sys
import cadquery as cq
src=cq.importers.importStep(sys.argv[1]).faces('<Z').val()
assert len(src.innerWires())==62
body=cq.Solid.extrudeLinear(src.outerWire(),src.innerWires(),cq.Vector(0,0,1.6))
assert body.isValid() and body.Volume()>0
b=body.BoundingBox()
assert all(abs(a-t)<1e-5 for a,t in zip([b.xlen,b.ylen,b.zlen,b.zmin],[88,22,1.6,0]))
base=Path(__file__).with_name('SP24-A')
cq.exporters.export(body,str(base)+'.step')
body.exportStl(str(base)+'-fit.stl',tolerance=.01,angularTolerance=.18,relative=False)
