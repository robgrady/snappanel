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
# Rings are flat stock, with 2 mm seating land. Retention and backing cases need hardware selection.
layout=[
 [('01A',1,12),('01B',213,12)],
 [('02',2,4)],
 [('03B',10,4),('03A',10,88),('03C',181,19)],
 [('04A',4,6),('04B',170,6),('04C',31,184)],
 [('05A',5,2.5),('05B',147,2.5)],
 [('06A',8,6),('06B',195,6),('06C',8,95),('06D',128,95),('06E',312,95)],
 [('07B',10,3),('07A',8,72),('07C',10,223)],
 [('08A',12,6),('08B',200,6),('08C',15,98),('08D',200,98)],
 [('09',1.5,2.5)]]
register=[]
assy=cq.Assembly(name='WSO')
for idx,((label,left,top,w,h,proj,_),items) in enumerate(zip(json.loads((base.parent/'rear.json').read_text()),layout,strict=True),1):
 b=block(w,h,6);rects=[]
 for key,x,y in items:
  p=faces[key];u,v=p['w'],p['h']
  assert x>0 and y>0 and x+u<w and y+v<h and p['web']>=2,(key,p['web'])
  assert all(x>=r or y>=d or x+u<=l or y+v<=t for l,t,r,d in rects)
  rects.append((x,y,x+u,y+v))
  b=b.cut(block(u-4,v-4,8,x+2,h-y-v+2,-1))
  register.append([idx,label,'WS-'+key,x,y,u,v,x+2,y+2,u-4,v-4,proj])
  if key=='03C':
   assert all(p[k]==faces['03D'][k] for k in ('w','h'))
   register.append([idx,label,'WS-03D',x,y,u,v,x+2,y+2,u-4,v-4,proj])
  obj=cq.importers.importStep(str(kit/('WS-'+key+'.step'))).val()
  assy.add(obj.translate((left+x,top-y,proj+6)),name='WS-'+key)
 name='Frame-%02d'%idx
 valid(out/(name+'.step'),b)
 assy.add(b.translate((left,top-h,proj)),name=name)
 cq.exporters.export(cq.Workplane('XY').add(b).faces('>Z').wires(),str(out/(name+'.dxf')))
assy.export(str(out/'Rear-deck-early.step'))
with (out/'Layout.csv').open('w') as f:
 q=csv.writer(f);q.writerow(['Frame','Name','Insert','Left mm','Top mm','Width mm','Height mm','Cut left mm','Cut top mm','Cut width mm','Cut height mm','Projection mm']);q.writerows(register)
# Desk mockups only. Open flared hood for high eye point.
def section(z,w,h,shift):
 return cq.Workplane('XY',origin=(0,shift,z)).rect(w,h).val()
hood=cq.Solid.makeLoft([section(0,158,133,0),section(39,165,141,28)]).cut(cq.Solid.makeLoft([section(-1,150,125,-.7),section(40,157,133,28.7)]))
printpart('Fit-hood',hood,1)
printpart('Fit-lamp-well',rim(27,15,12,2),1)
printpart('Fit-switch-shield',block(21,25,3).cut(cyl(7,5,10.5,12,-1)).fuse(block(2,25,15),block(2,25,15,19)),1)
printpart('Fit-knob',cyl(17,15).cut(cyl(6.3,12,0,0,4)),0)
printpart('Fit-encoder-spacer',cyl(14,2).cut(cyl(7.5,4,0,0,-1)),1)
printpart('Fit-keycap',block(13,13,8).cut(block(6.4,6.4,6,3.3,3.3,3)),0)
printpart('Fit-handle',block(42,13,13).cut(cyl(5.3,15,21,6.5,-1)),1)
printpart('Fit-mirror-frame',rim(82,152,8,5),1)
printpart('Fit-grab',block(133,17,14).cut(cyl(5.5,16,11,8.5,-1),cyl(5.5,16,122,8.5,-1)),2)
printpart('Fit-grab-foot',cyl(17,39).cut(cyl(5.5,41,0,0,-1)),1)
printpart('Fit-board-strip',block(96,23,3).cut(cyl(3.5,5,8,11.5,-1),cyl(3.5,5,88,11.5,-1)),2)
printpart('Fit-cable-stay',block(55,20,4).cut(block(4,13,6,13,3.5,-1),block(4,13,6,38,3.5,-1),cyl(3.5,6,5,10,-1),cyl(3.5,6,50,10,-1)),4)
for d in [62,63,70,73,78,91,95,96,98,118,149]:
 printpart('Fit-bezel-'+str(d),cyl(d,5).cut(cyl(d-7,7,0,0,-1)),1)
