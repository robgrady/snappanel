"""ARU-11/A comparison article. Simulator mock-up in mm, front Z=0."""
from pathlib import Path
import os,sys,json,csv,math
import cadquery as cq, trimesh as tm,numpy as np
from itertools import combinations
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[2]/'Modules'))
import fabricate as fab
work=Path(os.environ['W']);out=work/'kit';out.mkdir(exist_ok=True)
fab.out=out
meshes=[];parts=[];rows=[]
def disc(r,h,x=0,y=3,z=0):return cq.Solid.makeCylinder(r,h,(x,y,z))
def rect(a,b,t,r=0,x=0,y=0,z=0):
 w=cq.Workplane('XY').rect(a,b).extrude(t)
 if r:w=w.edges('|Z').fillet(r)
 return w.val().translate((x,y,z))
def roundedge(body,d):
 return cq.Workplane(obj=body).faces('>Z').edges().fillet(d).val()
def add(name,body,kind,layer,route='common',printable=True,flip=False):
 assert body.isValid() and len(body.Solids())==1,name
 parts.append((name,body,route))
 v,t=body.tessellate(.035,.095)
 m=tm.Trimesh([a.toTuple() for a in v],t)
 assert m.is_volume and m.is_watertight,name
 meshes.append(dict(name=name,kind=kind,layer=layer,route=route,v=np.round(m.vertices,4).flatten().tolist(),f=m.faces.flatten().tolist()))
 if printable:
  if flip:body=body.rotate((0,0,0),(1,0,0),180);m.apply_transform(tm.transformations.rotation_matrix(math.pi,(1,0,0)))
  delta=(0,0,-body.BoundingBox().zmin);body=body.translate(delta);m.apply_translation(delta)
  path=out/(name+'.step')
  cq.exporters.export(body,str(path));r=cq.importers.importStep(str(path)).val()
  assert r.isValid() and abs(r.Volume()-body.Volume())<.02
  assert m.is_volume
  m.export(out/(name+'.stl'));fab.mf(m,name)
  for ext in ('.3mf','.stl'):
   p=tm.load_mesh(out/(name+ext),process=True)
   assert p.is_volume and p.is_watertight and p.body_count==1 and p.euler_number==m.euler_number,(name,ext)
 b=body.BoundingBox()
 rows.append([name,route,'Print' if printable else 'Envelope',*[round(i,1) for i in [b.xlen,b.ylen,b.zlen]]])
 print(name,flush=True)
xy=[(x,y) for x in (-56,56) for y in (-56,56)]
face=roundedge(rect(127,127,6,6,z=-6),.7)
mouth=disc(54.5,10,z=-8).intersect(rect(105,113,12,1,y=3,z=-9))
face=face.cut(mouth,disc(3.75,10,45,-44,-8))
for x,y in xy:face=face.cut(disc(2.6,10,x,y,-8),disc(4.9,4,x,y,-3.2))
add('01-Flange',face,'flange',2)
add('02-Glass',disc(55.5,1,z=-7.1),'glass',1,printable=False)
# Two-step tunnel and lower turn/slip gate
shroud=disc(56,8.6,z=-16).cut(disc(46,12,z=-17),cq.Solid.makeCone(46,52,6,(0,3,-13.3)))
gate=rect(30,6,12,1.2,y=-46.5,z=-17)
shroud=shroud.cut(gate)
add('03-Tunnel',shroud,'tunnel',0)
add('04-SlipPocket',rect(33,7,6,1.5,y=-47,z=-22).cut(rect(30,5.4,7,1,y=-47,z=-20.5)),'shade',-1)
mask=disc(45.8,10,z=-30).cut(disc(35.5,12,z=-31),cq.Solid.makeCone(35.5,38,2,(0,3,-22)))
add('05-BankMask',mask,'shade',-2,'mechanical')
for i,sg in enumerate([1,-1]):
 ball=cq.Solid.makeSphere(42.5,(0,3,-59),(0,sg,0),0,90,360).cut(cq.Solid.makeCylinder(1.65,100,(0,-47,-59),(0,1,0)))
 # Stand on equator for print. Reorient in the assembly.
 name=str(6+i).zfill(2)+'-Globe-'+('N' if i==0 else 'S')
 add(name,ball.translate((0,-3,59)).rotate((0,0,0),(1,0,0),sg*90),'ball',-3,'mechanical')
 parts[-1]=(name,ball,'mechanical')
 meshes.pop()
# Upper and lower trim plate screws at 45 degrees to the adjacent frame hole
base=rect(19,19,2,5,45,-44,0).cut(disc(3.8,4,45,-44,-1))
for x,y in [(38,-51),(52,-37)]:base=base.cut(disc(1.15,4,x,y,-1))
# Flat on inner corner clears window
base=base.cut(disc(55,4,z=-1),disc(5.2,4,56,-56,-1))
add('08-TrimPlate',base,'tunnel',3)
knob=disc(10.4,13,45,-44,3)
for i in range(8):
 a=i*math.pi/4+.18
 knob=knob.cut(disc(3.4,17,45+12.6*math.cos(a),-44+12.6*math.sin(a),2))
knob=roundedge(knob,.85).cut(disc(3.15,11,45,-44,2),rect(2.3,16,3,.4,45,-44,15))
add('09-TrimWheel',knob,'ivory',4)
add('10-TrimStripe',rect(1.9,15.6,.85,.25,45,-44,15.1),'rubber',4)
# 146 mm adapter with openings for trim body, rear optics and former FP-04 mounting points
carrier=rect(146,146,5,4,z=-12.5).cut(disc(56.6,9,z=-14),rect(17,17,9,2,45,-44,-14))
for x,y in xy:carrier=carrier.cut(disc(2.6,9,x,y,-14),disc(1.75,9,x*68/56,y*68/56,-14))
add('11-BayAdapter',carrier,'adapter',-1,'mount')
for i,(x,y) in enumerate(xy):add('12-Post-'+str(i+1),disc(4.8,1.5,x,y,-7.5).cut(disc(2.6,4,x,y,-8)),'steel',0,'mount',i==0)
# Relief rings for the display centering check
add('13-VideoSeat',disc(45.9,2,z=-18).cut(disc(44.2,4,z=-19)),'shade',-2,'screen')
add('14-ActiveArea',disc(45.8,1,z=-19.2),'video',-3,'screen',False)
add('15-TrimShaft',disc(3,18,45,-44,-6),'steel',2,'common',False)
add('16-TrimBody',rect(13,13,9,1,45,-44,-15),'steel',-1,'common',False)
# Clear bore check on two bearing saddles for the free globe.
for j,sg in enumerate([1,-1]):
 saddle=rect(15,5,16,1,0,3+sg*47,-67).cut(cq.Solid.makeCylinder(1.65,12,(0,3+sg*47-6,-59),(0,1,0)))
 add('17-Saddle-'+str(j+1),saddle,'steel',-3,'mechanical',j==0)
add('18-Spindle',cq.Solid.makeCylinder(1.5,102,(0,-48,-59),(0,1,0)),'steel',-3,'mechanical',False)
for route in ['screen','mechanical']:
 a=cq.Assembly(name='FP04-'+route)
 subset=[(k,b) for k,b,r in parts if r in ('common','mount',route)]
 for k,b in subset:a.add(b,name=k)
 for (k,b),(n,c) in combinations(subset,2):
  q,t=b.BoundingBox(),c.BoundingBox()
  if all(min(getattr(q,i+'max'),getattr(t,i+'max'))-max(getattr(q,i+'min'),getattr(t,i+'min'))>.001 for i in 'xyz'):
   vol=b.intersect(c).Volume()
   assert vol<.001,(k,n,vol)
 a.export(str(work/(route+'.step')))
 check=cq.importers.importStep(str(work/(route+'.step'))).val()
 assert check.isValid() and len(check.Solids())==len(subset)
with (work/'Parts.csv').open('w') as f:csv.writer(f).writerows([['ID','Route','Type','X mm','Y mm','Z mm'],*rows])
(here/'parts.json').write_text(json.dumps(meshes,separators=(',',':')))
