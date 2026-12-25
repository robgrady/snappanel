"""SnapPanel R3.7 removable hardware revision B. Flight simulator prototypes, mm.
Run in Hardware with the Modules CAD dependencies. Default output is build/.
"""
from pathlib import Path
import json,sys,math,hashlib,io,zipfile
import numpy as np
import trimesh as tm
import manifold3d as md
import shapely as sh
here=Path(__file__).resolve().parent
sys.path[:0]=[str(here.parent/'Source'),str(here.parent/'Modules')]
from geometry import cq,box,cyl,shift,relief,print_wing,PITCH,HALF
from strokes import text
import fabricate as fab
import wago
from functools import lru_cache
from itertools import product
SITES=[('D8-A',-44,-18,8,1),('D8-B',44,-18,8,1),('A6',0,18,6,-1)]
RIBS=[-68,-19.5,19.5,68]
GAUGE=[(-45,6.5),(-27,6.7),(-9,6.9),(9,7.1)]
def slots():
 for s in [-1,1]:
  for dy in [-7,7]:
   for x,y in [(s*68.5,16),(s*12,-16)]:yield ('bar',x,y+dy,4.2,2.6)
  for key,x,y,n,d in SITES:
   yield (key+' band',x+s*(24.2 if n==8 else 19.4),-d*7,2.6,4.2)
   yield (key+' rig',x+s*(20 if n==8 else 15),-d*48,2.6,4.2)
   yield (key+' panel',x+s*(17 if n==8 else 13),d*36,2.6,4.2)
@lru_cache(None)
def tray():
 base=box(0,0,1.5,146,110,3,5)
 cuts=[box(x,y,1.5,w,h,5,.65) for role,x,y,w,h in slots()]
 ribs=[box(x,0,4.5,2,6,3,.7) for x in RIBS]
 return base.cut(*cuts).fuse(*ribs).clean()
def gauge():
 a=box(0,0,1.5,108,28,3,2)
 for x,b in GAUGE:a=a.cut(cyl(x,-3,-1,b/2,5)).cut(relief(x,-3,0,b))
 for x,b in [(27,2.5),(45,3.5)]:a=a.cut(cyl(x,-3,-1,b/2,5))
 return a.clean()
def engrave(solid,labels):
 verts,tris=solid.tessellate(.02,.10)
 m=tm.Trimesh([v.toTuple() for v in verts],tris)
 shape=md.Manifold(md.Mesh(m.vertices.astype('float32'),m.faces.astype('uint32')))
 if labels:
  shapes=[]
  for x,y,txt in labels:
   if '.' in txt:
    a,b=txt.split('.')
    shapes.extend([text(a,x-3.5,y,4.4,6,.78),sh.Point(x,y-2).buffer(.6,quad_segs=8),text(b,x+3.5,y,4.4,6,.78)])
   else:shapes.append(text(txt,x,y,4.3,23,.78))
  shape=shape-fab.solid(sh.union_all(shapes),1,2.4)
 return shape
def emit(outdir):
 target=Path(outdir)
 target.mkdir(parents=True,exist_ok=True)
 fab.out=target
 checks=[]
 def export(name,solid,count,labels=None):
  assert solid.isValid() and len(solid.Solids())==1
  path=target/(name+'.step')
  cq.exporters.export(solid,str(path))
  reload=cq.importers.importStep(str(path)).val()
  assert reload.isValid() and abs(reload.Volume()-solid.Volume())<.001
  a=fab.export(name,engrave(solid,labels),count)
  m=tm.load_mesh(target/(name+'.stl'))
  assert abs(m.volume-solid.Volume())<solid.Volume()*.015
  checks.append(a)
 export('SP12-Tray',tray(),26,[(-44,27,'D8-A'),(44,27,'D8-B'),(0,-29,'A6')])
 export('SP-Stud-Check',gauge(),6,[(x,7,str(b)) for x,b in GAUGE]+[(27,7,'TAP'),(45,7,'M3')])
 for n,b in product([8,10,12],[6.7,6.9,7.1]):
  name=f'SP{n}-Wing'+('' if b==6.9 else f'-{b:g}mm')
  export(name,shift(print_wing(n,b),-63.25,0,-65),4)
 (target/'geometry.json').write_text(json.dumps(dict(revision='B',sites=SITES,ribs=RIBS,slots=list(slots()),gauge=GAUGE,parts=checks),indent=1)+'\n')
if __name__=='__main__':emit(sys.argv[1] if len(sys.argv)>1 else here/'build')
