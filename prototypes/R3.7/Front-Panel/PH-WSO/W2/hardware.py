"""PH-02 removable cassette rings and printed fit accessories. Run after faces.py."""
import cadquery as cq, json,os,sys,csv
import trimesh as tm
from pathlib import Path
base=Path(__file__).resolve().parent
root=Path(os.environ['W'])
kit=root/'kit'
sys.path.insert(0,str(base.parents[2]/'Modules'))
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
def rim(w,h,t,edge):
 return block(w,h,t).cut(block(w-2*edge,h-2*edge,t+2,edge,edge,-1))
# The W1 openings stay unchanged. Keep frames clear and keep 24 mm free on each DZUS edge.
seen=set()
def emit(k,b,n):
 if k in seen:return
 seen.add(k)
 printpart('Fit-'+k,b,n)
for k,p in faces.items():
 inset=24 if p['mounts'] else 2.5
 w,h=p['w']-2*inset,p['h']-5
 depth=48 if k=='07A' else 32 if any(c['t']=='dial' for c in p['controls']) else 26
 case=rim(w,h,depth,2).cut(block(min(18,w-6),4,12,max(3,w/2-9),h-3,depth-11))
 emit('Shell-'+k,case,1)
 for c in p['controls']:
  t=c['t'];a=c['hole'];d=a[0]
  if t=='dial':
   # Open rear. Broad end on bed. Pocket facing the panel.
   emit('Cell-'+str(d),cyl(d+5,17).cut(cyl(d,20,z=-1),cyl(d+2.6,3,z=15.6)),1)
   if c['s'] not in ('ATT','RWR','ILS','TURN'):
    emit('Back-'+str(d),cyl(d+5,3).cut(cyl(7,5,z=-1),cyl(3,5,10,0,-1),cyl(3,5,-10,0,-1)),3)
    length=int(d*.4)
    emit('Needle-'+str(length),cyl(7,1.2).fuse(block(length,2,1.2,0,-1)).cut(cyl(1.6,4,z=-1)).clean(),1)
  elif t in ('lamp','counter','screen'):
   name='Baffle-%gx%g'%tuple(a)
   emit(name,rim(a[0]+2,a[1]+2,18 if t=='screen' else 9,1.3),1)
emit('Outer',cyl(23,9).cut(cyl(12,11,z=-1)),1)
emit('Inner',cyl(14,12).cut(cyl(6.3,14,z=-1)),1)
emit('Pull-guide',block(29,13,15).cut(cyl(5.6,17,14.5,6.5,-1)),1)
emit('Pull-stem',cyl(5,37),0)
emit('Crank',block(40,12,6).cut(cyl(6.4,8,6,6,-1),cyl(4.4,8,34,6,-1)),2)
emit('Button',cyl(10,8).cut(cyl(4.3,6,z=3)),0)
emit('Scope-side',block(16,128,4).cut(*[cyl(3.5,6,8,y,-1) for y in (10,118)]),2)
emit('Scope-rail',block(174,12,4).cut(*[cyl(3.5,6,x,6,-1) for x in (7,167)]),2)

emit('bezel-61',cyl(61,5).cut(cyl(54,7,0,0,-1)),1)
