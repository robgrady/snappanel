"""Export the studies from the R3.7 repository. All dimensions are millimetres."""
import json,sys,os,csv
from pathlib import Path
from panels import panels
from shapely import Polygon,box,Point,affinity
root=Path(__file__).resolve().parent
def disk(x,y,d):return Point(x,y).buffer(d/2,quad_segs=24)
def draw():
 bad=[]
 for p in panels:
  k=p['key'];area=Polygon(p['shape']).buffer(-1.6).buffer(1.6,quad_segs=8)
  hs=[];pads=[];p['mounts']=[]
  for i in p['mount']:
   y=round((i+.5)*9.525-.3,4)
   for x,s in [(16,1),(130,-1)]:
    u=73-68.135*s
    area=area.difference(disk(u,y,11.4))
    hs.append(('M3',disk(x,y,3.5)))
    pads.append(box(min(x,u)-5,y-6.5,max(x,u)+5,y+6.5))
    p['mounts'].append([x,y,u])
  w,h=p['w'],p['h']
  p['bolts']=[]
  for x,y in [(x,y) for x in (5,w-5) for y in (5,h-5)]:
   a=disk(x,y,3.5)
   if all(a.distance(disk(d['x'],d['y'],d['b']) if isinstance(d['b'],(int,float)) else box(d['x']-d['b'][0]/2,d['y']-d['b'][1]/2,d['x']+d['b'][0]/2,d['y']+d['b'][1]/2))>1.6 for d in p['controls']):
    p['bolts'].append([x,y]);hs.append(('M3',a))
  assert len(p['bolts'])>=2,(k,p['bolts'])
  for z in p['controls']:
   x,y,b=z['x'],z['y'],z['b']
   hole=disk(x,y,b) if isinstance(b,(float,int)) else box(x-b[0]/2,y-b[1]/2,x+b[0]/2,y+b[1]/2)
   hs.append((z['n'],hole))
   for a in pads:
    if a.distance(hole)<1:bad.append((k,z['n'],'pad',round(a.distance(hole),1)))
   z['hole']=list(b) if type(b)==list else [b]
  p['perimeter']=[[round(x,4),round(y,4)] for x,y in area.exterior.coords]
  gaps=[]
  for i,(n,h) in enumerate(hs):
   for tag,d in [('edge',area.exterior.distance(h) if area.contains(h) else -1)]+[(n2,h.distance(h2)) for n2,h2 in hs[:i]]:
    gaps.append(d)
    if d<1.49:bad.append((k,n,tag,round(d,1)))
   area=area.difference(h)
  p['web']=round(min(gaps),2)
  if area.geom_type!='Polygon' or len(area.interiors)!=len(hs):bad.append((k,'broken',len(hs)))
  yield k,area,len(hs)
 if bad:raise ValueError(bad)
def emit():
 parts=list(draw())
 (root/'data.json').write_text(json.dumps(panels,ensure_ascii=False,separators=(',',':'))+'\n')
 if '--test' in sys.argv:return
 sys.path.insert(0,str(root.parent.parent/'Modules'))
 import fabricate as fab
 import cadquery as cq
 import trimesh as tm
 out=root/'kit';out.mkdir(exist_ok=True)
 fab.out=out
 sys.path.insert(0,str(root.parent.parent/'Source'))
 from geometry import relief
 def record(label,solid,n):
  assert solid.isValid() and len(solid.Solids())==1
  file=out/(label+'.step')
  cq.exporters.export(solid,str(file))
  test=cq.importers.importStep(str(file)).val()
  assert test.isValid() and abs(test.Volume()-solid.Volume())<.01
  a,b=solid.tessellate(.015,.09)
  m=tm.Trimesh([v.toTuple() for v in a],b)
  fab.verify(m,label,n)
  m.export(out/(label+'.stl'));fab.mf(m,label)
  for ext in ['stl','3mf']:
   check=tm.load_mesh(out/(label+'.'+ext))
   fab.verify(check,label,n)
   assert abs(check.volume-solid.Volume())<.002*solid.Volume()
  print(label,n,'holes',flush=True)
  return [label,n,round(solid.Volume()),'PASS','PASS','PASS']
 def loop(r):return cq.Wire.makePolygon([cq.Vector(x,-y,0) for x,y in list(r.coords)[:-1]],close=True)
 checks=[]
 for (k,area,n),p in zip(parts,panels):
  holes=[cq.Wire.makeCircle(1.75,(x,-y,0),(0,0,1)) for x,y in p['bolts']]
  for c in p['controls']:
   x,y,b=c['x'],c['y'],c['hole']
   holes.append(cq.Wire.makeCircle(b[0]/2,(x,-y,0),(0,0,1)) if len(b)==1 else loop(box(x-b[0]/2,y-b[1]/2,x+b[0]/2,y+b[1]/2).exterior))
  solid=cq.Solid.extrudeLinear(loop(area.exterior),holes,(0,0,3))
  assert abs(solid.Volume()-area.area*3)<area.area*.005
  checks.append(record(k,solid,n))
 for file,headers,items in [('Verification',['Part','Openings','Volume mm3','STEP','STL','3MF'],checks),
  ('Openings',['Part','Control','Type','X mm from left','Y mm from top','Trial opening mm','Source'],[[p['key'],c['n'],c['t'],c['x'],c['y'],('D ' if len(c['hole'])==1 else '')+' x '.join(map(str,c['hole'])),p['source']] for p in panels for c in p['controls']]),
  ('Inventory',['Part','Description','Area','Rail rows','Width mm','Height mm','Nominal thickness mm','Pads','M3 screws','Studs','Min web mm','Reference','Size comparison','Limit'],[[p['key'],p['name'],p['region'],p['rows'],p['w'],round(p['h'],1),3,*([len(p['mounts'])]*3),round(p['web'],1),p['source'],p['scale'],p['note']] for p in panels])]:
  with (out/(file+'.csv')).open('w',newline='') as f:
   w=csv.writer(f);w.writerow(headers);w.writerows(items)
if __name__=='__main__':emit()
