"""PH-03 • R3.7 E2 tandem alignment study. Global mm, pilot at origin. No structural rating."""
import cadquery as cq, json,csv
from pathlib import Path
out=Path(__file__).resolve().parent
def box(x,y,z,w,l,h):return cq.Solid.makeBox(w,l,h,(x-w/2,y-l/2,z-h/2))
def cylinder(x,y,z,r,h):return cq.Solid.makeCylinder(r,h,(x,y,z))
def rhs(x,y,z,length):
 return box(x,y,z,40,length,40).cut(box(x,y,z,34,length+2,34))
parts={}
def piece(name,body,role,end):
 assert body.isValid() and len(body.Solids())==1 and body.Volume()>0,name
 assembly.add(body,name=name)
 a,b=body.tessellate(.2,.22)
 items.append(dict(name=name,role=role,end=end,v=[round(v,3) for p in a for v in p.toTuple()],t=[i for face in b for i in face]))
def fastener(x,y,z,depth,tag,end):
 piece(tag,cylinder(x,y,z-depth,3.9,depth).fuse(cylinder(x,y,z,7,6)),'pin',end)
for rig,pitch,offset in [('mts',1850,100),('sf',1400,240)]:
 assembly=cq.Assembly(name='PH03-'+rig)
 items=[]
 parts[rig]=dict(pitch=pitch,items=items)
 for side,x in [('L',-offset),('R',offset)]:
  if rig=='mts':
   # Replace the two facing trim caps. Trial bolt stubs end at the contact plane.
   for end,y,d in [('pilot',-80,-1),('wso',1320-pitch,1)]:
    z=-524.5
    plate=box(x,y+4*d,z,78,8,78)
    for j,dx in enumerate([-20,20]):
     for k,dz in enumerate([-20,20]):
      def pin(r,L,start):return cq.Solid.makeCylinder(r,L,(x+dx,y+start*d,z+dz),(0,d,0))
      plate=plate.cut(pin(4.5,10,-1))
      piece(f'{end}-{side}-{j}-{k}',pin(3.9,8,0).fuse(pin(7,6,8)),'pin',end)
    piece(end+'-tab-'+side,plate,'tab',end)
   link=box(x,-305,z,25,434,25).cut(box(x,-305,z,19,436,19))
   piece(side+'-link',link,'link','both')
  else:
   for end,y in [('pilot',-50),('wso',650-pitch)]:
    z=-546.5
    # Nominal 50 mm seat cross tube. Keep a 1 mm split between clamp halves.
    bore=cq.Solid.makeCylinder(25,70,(x-35,y,z),(1,0,0))
    for sign in [1,-1]:
     jaw=box(x,y,z+(17.75 if sign==1 else -15.75),60,104,34.5 if sign==1 else 30.5).cut(bore)
     for dy in [-40,40]:
      jaw=jaw.cut(cylinder(x,y+dy,z-40,4.5,80))
     piece(end+('-cap-' if sign==1 else '-shoe-')+side,jaw,'tab' if sign==1 else 'shoe',end)
    for j,dy in enumerate([-40,40]):
     piece(f'{end}-{side}-{j}',cylinder(x,y+dy,z-31,3.9,75).fuse(cylinder(x,y+dy,z-37,7,6)),'pin',end)
     piece(f'{end}-{side}-nut-{j}',cylinder(x,y+dy,z+35,7,7).cut(cylinder(x,y+dy,z+34,4.1,10)),'nut',end)
   # Outboard webs connect to jaw end faces, clear of the through-fasteners.
   piece(side+'-link',rhs(x,-400,-525.5,596),'link','both')

 filename=out/(rig+'-dock.step')
 assembly.export(str(filename))
 solid=cq.importers.importStep(str(filename)).val()
 assert solid.isValid() and len(solid.Solids())==len(items)
 print(rig,len(items),'solids')
(out/'dock.json').write_text(json.dumps(parts,separators=(',',':')))
