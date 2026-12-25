"""Generate printable mm-scale face, fit tooling and unlettered STEP blanks.
Run with python fabricate.py from any directory. The outputs stay next to the source.
"""
from pathlib import Path
import base64, hashlib, math, json, sys, struct, zipfile
import numpy as np
from itertools import product
import trimesh as tm
import manifold3d as md
from shapely import orient_polygons,box,Point,Polygon,union_all,get_parts
from design import PANELS,PARTS
from strokes import text,mark,legends
root=Path(__file__).resolve().parent
out=root/'Print';out.mkdir(exist_ok=True)
step=root/'STEP';step.mkdir(exist_ok=True)
HALF=9.525*4.5
SCREWS=list(product([-57,57],[-HALF,HALF]))
def roundbox(w,h,r,cx=0,cy=0):
 return box(cx-w/2+r,cy-h/2+r,cx+w/2-r,cy+h/2-r).buffer(r,quad_segs=10)
def disk(x,y,r,n=24):return Point(x,y).buffer(r,quad_segs=n)
def cross(p):
 assert p.is_valid
 return md.CrossSection([np.asarray(r.coords[:-1]) for poly in get_parts(orient_polygons(p)) for r in [poly.exterior,*poly.interiors]])
def solid(p,thick=3,z=0):
 a=cross(p).extrude(thick).translate([0,0,z])
 assert a.status()==md.Error.NoError and a.volume()>0
 return a
def mesh(body):
 assert body.status()==md.Error.NoError
 g=body.to_mesh()
 return tm.Trimesh(np.asarray(g.vert_properties)[:,:3],np.asarray(g.tri_verts),process=False)
def mf(m,label):
 # Plain 3MF core model with a single connected, flat-on-bed object.
 r=m.bounds.mean(0)
 loc=f'1 0 0 0 1 0 0 0 1 {110-r[0]:.5f} {110-r[1]:.5f} 0'
 vertices=''.join(f'<vertex x="{x:.6f}" y="{y:.6f}" z="{z:.6f}"/>' for x,y,z in m.vertices)
 faces=''.join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a,b,c in m.faces)
 model=f'<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">{label}</metadata><resources><object id="1" name="{label}" type="model"><mesh><vertices>{vertices}</vertices><triangles>{faces}</triangles></mesh></object></resources><build><item objectid="1" transform="{loc}"/></build></model>'
 with zipfile.ZipFile(out/(label+'.3mf'),'w',zipfile.ZIP_DEFLATED) as z:
  z.writestr('[Content_Types].xml','<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
  z.writestr('_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
  z.writestr('3D/3dmodel.model',model)
def verify(m,name,holes):
 assert m.is_volume and m.is_watertight and m.is_winding_consistent,(name,'invalid volume')
 assert m.body_count==1,(name,m.body_count)
 assert abs(m.bounds[0,2])<.001
 assert m.euler_number==2-2*holes,(name,m.euler_number,holes)
def export(name,body,n):
 m=mesh(body);verify(m,name,n);m.export(out/(name+'.stl'));mf(m,name)
 result=[]
 for suffix in ['stl','3mf']:
  f=out/(name+'.'+suffix)
  check=tm.load_mesh(f,process=True)
  verify(check,name,n)
  assert np.allclose(check.extents,m.extents,atol=.001)
  result.append(hashlib.sha256(f.read_bytes()).hexdigest())
 print(name,n,'through holes',len(m.faces),'triangles',flush=True)
 return dict(name=name,through_holes=n,triangles=len(m.faces),volume_mm3=round(m.volume),size_mm=m.extents.round(2).tolist(),stl_sha256=result[0],mf_sha256=result[1])
def face(p):
 holes=[disk(x,y,1.75) for x,y in SCREWS]
 holes += [disk(c['x'],c['y'],c['bore']/2) for c in p['controls']]
 a=roundbox(122,113.7,2).difference(union_all(holes))
 b=legends(p)
 assert a.contains(b),p['id']
 assert b.distance(a.boundary)>.5
 groups=[]
 for c in p['controls']:
  x,y=c['x'],c['y']
  assert b.distance(Point(x,y))>=c['diameter']/2+.5,(p['id'],c['label'],b.distance(Point(x,y)))
  keep=disk(x,y,c['keep']/2)
  assert keep.bounds[0]>=-51 and keep.bounds[2]<=51
  assert all(keep.distance(t)>1 for t in groups)
  assert c['rear']<34.7
  # R3.7 central loop and top of the D8 connector below the panel.
  assert disk(0,38,2.5).distance(keep)>=2
  groups.append(keep)
 base=solid(a)
 ink=solid(b,.4,3)
 return a,b,base+ink
def knob():
 outer=disk(0,0,9.5,48).difference(union_all([disk(9.95*math.cos(i*math.pi/10),9.95*math.sin(i*math.pi/10),1,9) for i in range(20)]))
 bore=disk(0,0,3.15).intersection(box(-6,-6,6,1.65))
 return solid(outer,14)-solid(bore,12.6,2)-solid(roundbox(1.2,6.2,.5,0,5),1.1,-.5)
def coupon():
 block=roundbox(98,34,2)
 marks=[]
 cuts=[]
 for x,name,d in [(-38,'M3',3.5),(-19,'TOG',6.6),(0,'ROT',7.4),(19,'PUSH',12.4),(38,'D6',6.3)]:
  cut=disk(x,0,d/2)
  if name=='D6':cut=cut.intersection(box(25,-9,48,1.65))
  cuts.append(cut)
  marks.append(text(name,x,11.3,3.25,16))
  value={3.5:'3-5',6.6:'6-6',7.4:'7-4',12.4:'12-4',6.3:'FLAT'}[d]
  if name=='D6':marks.append(text('FLAT',x,-11.3,3,16))
  else:
   a,b=value.split('-')
   marks.extend([text(a,x-2.7,-11.3,3,9),text(b,x+2.4,-11.3,3,6),disk(x+.1,-12.55,.48,6)])
 return solid(block.difference(union_all(cuts)))+solid(union_all(marks),.4,3)
def cad():
 import cadquery as cq
 sys.path.insert(0,str(root.parent/'Source'))
 from geometry import print_wing as wing,fascia,cyl
 w=wing(12).translate((-63.25,0,-65))
 assert w.isValid()
 cq.exporters.export(w,str(step/'SP12-Wing.step'))
 vs,fs=w.tessellate(.02,.10)
 t=tm.Trimesh([v.toTuple() for v in vs],fs)
 wbody=md.Manifold(md.Mesh(t.vertices.astype('float32'),t.faces.astype('uint32')))
 result=export('SP12-Wing',wbody,4)
 base=fascia(12).translate((0,0,-68))
 for p in PANELS:
  f=base.cut(*[cyl(c['x'],c['y'],-1,c['bore']/2,5) for c in p['controls']])
  assert f.isValid()
  path=step/(p['code']+'-Blank.step')
  cq.exporters.export(f,str(path))
  check=cq.importers.importStep(str(path)).val()
  assert check.isValid() and len(check.Solids())==1 and abs(check.Volume()-f.Volume())<.001
 return result
if __name__=='__main__':
 audit=[]
 for p in PANELS:
  a,b,f=face(p)
  audit.append(export(p['code'],f,4+len(p['controls'])))
 audit.append(export('SP-Fit',coupon(),5))
 audit.append(export('SP-D6',knob(),0))
 audit.append(cad())
 (root/'checks.json').write_text(json.dumps(audit,indent=2)+'\n')
 (root/'panels.json').write_text(json.dumps(PANELS,indent=2)+'\n')
