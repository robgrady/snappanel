"""Gauge stacks and control mechanism fit studies, dimensions in mm."""
import cadquery as cq, json,os,sys,csv
import trimesh as tm
from pathlib import Path
base=Path(__file__).resolve().parent
root=Path(os.environ['W'])
kit=root/'kit'
sys.path.insert(0,str(base.parents[1]/'Modules'))
import fabricate as fab
fab.out=kit
faces={x['key'][3:]:x for x in json.loads((root/'data.json').read_text())}
out=Path(os.environ['STAGE'])/'Frames'
out.mkdir(exist_ok=True)
def block(w,h,t,x=0,y=0,z=0):return cq.Solid.makeBox(w,h,t,(x,y,z))
def cyl(d,t,x=0,y=0,z=0):return cq.Solid.makeCylinder(d/2,t,(x,y,z))
def valid(path,b):
 assert b.isValid() and len(b.Solids())==1,path
 cq.exporters.export(b,str(path))
 r=cq.importers.importStep(str(path)).val()
 assert r.isValid() and abs(r.Volume()-b.Volume())<.01
def printpart(name,b,n):
 valid(kit/(name+'.step'),b)
 v,t=b.tessellate(.02,.12)
 m=tm.Trimesh([p.toTuple() for p in v],t)
 fab.verify(m,name,n);m.export(kit/(name+'.stl'));fab.mf(m,name)
 for suffix in ('.stl','.3mf'):fab.verify(tm.load_mesh(kit/(name+suffix)),name,n)
 print(name,n,flush=True)
def plate(name,w,h,t,holes):
 outline=cq.Wire.makePolygon([(0,0,0),(w,0,0),(w,h,0),(0,h,0)],close=True)
 cuts=[cq.Wire.makeCircle(d/2,(x,y,0),(0,0,1)) for x,y,d in holes]
 b=cq.Solid.extrudeLinear(outline,cuts,(0,0,t))
 printpart('Fit-'+name,b,len(cuts))
def annulus(name,d,b,t):
 printpart('Fit-'+name,cyl(d,t).cut(cyl(b,t+2,z=-1)),1)
for w in sorted({p['w'] for p in faces.values() if p.get('dial')}):
 corner=[(x,y,3.5) for x in (5,w-5) for y in (5,w-5)]
 annulus('Lip-'+str(w),w-3,w-12,4)
 plate('Barrel-'+str(w),w,w,18,corner+[(w/2,w/2,w-8)])
 plate('Drive-'+str(w),w,w,3,corner+[(w/2,w/2,7),(w/2-10,w/2,3),(w/2+10,w/2,3)])
# Printed alignment tooling. Hardware compatibility remains a bench question.
annulus('Encoder',17,6.3,14)
annulus('Outer',26,12,9)
annulus('Inner',14,6.3,12)
annulus('Push',12,4.3,9)
annulus('Collar',16,7.8,3)
annulus('Standoff',8,3.5,12)
annulus('GearWheel',42,5.3,13)
plate('HookGrip',39,17,13,[(19.5,8.5,5.3)])
plate('Lever',80,12,6,[(4,6,3.4),(12,6,5.3),(73,6,5.3)])
plate('PivotCheek',42,36,5,[(6,6,3.5),(36,6,3.5),(21,21,5.3)])
plate('Crank',53,13,7,[(7,6.5,6.3),(46,6.5,4.3)])
plate('LoomStay',36,12,4,[(5,6,3.5),(31,6,3.5),(13,6,4),(23,6,4)])
plate('PCBrail',92,12,4,[(6,6,3.5),(86,6,3.5),(17,6,3.5),(75,6,3.5)])
for w,h in sorted({(int(d['b'][0]),int(d['b'][1])) for p in faces.values() for d in p['controls'] if d['t']=='lamp'}):
 body=block(w+2,h+2,9).cut(block(w-1,h-1,11,1.5,1.5,-1))
 printpart('Fit-Well-'+str(w)+'x'+str(h),body,1)

# Open service frames. Corner lands clear the control cutouts in projection.
from shapely.geometry import Point,box
from shapely.ops import unary_union
for p in faces.values():
 if p.get('dial') or p['key']=='FP-62':continue
 w,h=p['w'],p['h']
 pads=[Point(x,y).buffer(4.3,quad_segs=8) for x,y in p['bolts']]
 inner=box(2,2,w-2,h-2).difference(unary_union(pads))
 assert inner.geom_type=='Polygon' and not inner.interiors
 for c in p['controls']:
  x,y=c['x'],c['y'];b=c['hole']
  aperture=Point(x,y).buffer(b[0]/2) if len(b)==1 else box(x-b[0]/2,y-b[1]/2,x+b[0]/2,y+b[1]/2)
  assert inner.contains(aperture),(p['key'],c['n'])
 def loop(poly):return cq.Wire.makePolygon([(x,h-y,0) for x,y in list(poly.exterior.coords)[:-1]],close=True)
 holes=[cq.Wire.makeCircle(1.75,(x,h-y,0),(0,0,1)) for x,y in p['bolts']]
 hgt=36 if p['key'] in ['FP-31','FP-38'] else 24
 rim=cq.Solid.extrudeLinear(loop(box(0,0,w,h)),[loop(inner)]+holes,(0,0,hgt))
 printpart('Fit-Case-'+p['key'],rim,len(holes)+1)
# Independent bench pivot. Cheeks stand 7 mm apart, pivot 18 mm behind the face.
yoke=block(23,36,4)
for x in [3,15]:yoke=yoke.fuse(block(5,36,28,x,0,4))
yoke=yoke.cut(cq.Solid.makeCylinder(2.65,25,(-1,18,18),(1,0,0)))
for y in [5,31]:yoke=yoke.cut(cyl(3.5,6,11.5,y,-1))
printpart('Fit-Yoke',yoke.clean(),4)

# Bolt the yoke to a dedicated plate. Long edge is up in the installed view.
for n,xx,yy in [('31',45,61),('38',21,62)]:
 p=faces[n]
 plate('Pivot-'+n,p['w'],p['h'],4,[(x,p['h']-y,3.5) for x,y in p['bolts']]+[(xx,p['h']-yy+i*13,3.5) for i in [-1,1]])
# Thin pointer trials and template for setting shaft spacing. Confirm bushings first.
for length in sorted({int((p['w']-12)*.4) for p in faces.values() if p.get('dial') and p['dial'] not in ('ADI','STBY','FUEL','COMPASS','RWR','DSCG')}):
 arm=cyl(7,1.2).fuse(block(length,2.2,1.2,0,-1.1,0)).cut(cyl(1.6,4,z=-1)).clean()
 printpart('Fit-Hand-'+str(length),arm,1)
