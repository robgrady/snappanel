"""Generate the tray fit model, interference checks and compact viewer assets."""
from hardware import *
import base64,csv
from geometry import stud,fascia
from itertools import combinations
def group(v):return cq.Compound.makeCompound(v)
def move(q,x,y,z=0,d=1):
 if d<0:q=q.rotate((0,0,0),(0,0,1),180)
 return shift(q,x,y,z)
def tube(a,b,r):
 v=cq.Vector(*a);w=cq.Vector(*b)-v
 return cq.Solid.makeCylinder(r,w.Length,v,w.normalized())
def mesh(v):
 if isinstance(v,tm.Trimesh):m=v
 else:
  verts,faces=v.tessellate(.08,.22)
  m=tm.Trimesh([x.toTuple() for x in verts],faces)
 a=(m.vertices*100).round()
 assert np.abs(a).max()<32767 and len(m.vertices)<65536
 return [base64.b64encode(t.tobytes()).decode() for t in (a.astype('<i2'),m.faces.astype('<u2'))]
def build(dest,dirs):
 dest=Path(dest)
 model=[];assy=cq.Assembly(name='SP12_Host_Fit')
 def part(key,name,color,shape):
  if not isinstance(shape,tm.Trimesh):
   assert shape.isValid()
   assy.add(shape,name=(key+'_'+name).replace('-','_'),color=cq.Color(*[int(color[i:i+2],16)/255 for i in (0,2,4)]))
  model.append([key,name,color,*mesh(shape)])
 pc=here.parent/'Modules'
 traybody=shift(tray(),z=66)
 shell=tm.load_mesh(dest/'SP12-Tray.stl');shell.apply_translation([0,0,66])
 part('bed','Carrier','156866',shell)
 assy.add(traybody,name='SP12_Tray',color=cq.Color(.1,.42,.41))
 bars=group([box(0,y,64.5,150,10,3,1) for y in (-16,16)])
 part('bars','Supports','556a75',bars)
 plugs=[];ribbons=[];keepers=[]
 for key,x,y,n,d in SITES:
  elements=[]
  for name,(items,col) in wago.connector(n).items():
   sh0=move(group(items) if type(items)==list else items,x,y,69,d)
   elements.append(sh0)
   part(key,name,dict(silver='d3d6d1',alloy='9ba5a8',orange='fb822f',black='232e36',gold='c69742')[col],sh0)
  block=group(elements)
  assert block.intersect(traybody).Volume()<1e-4
  assert block.BoundingBox().zmax<83.31
  plugs.append(block)
  for label,side,end in [('panel',1,55),('rig',-1,55)]:
   for j in [0,1]:
    wire=[]
    for pin in range(j,n,2):
     u=(pin-(n-1)/2)*5
     a=(x+d*u,y+side*d*23,75)
     b=(x+d*u*(.6 if side==1 else .94),side*d*end,75)
     wire.append(tube(a,b,.88))
    leads=group(wire)
    ribbons.append((key,leads))
    part(key,label+str(j),('f5ebdb' if j else {'D8-A':'db9340','D8-B':'699de6','A6':'6fc594'}[key]),leads)
  # A 2.5 mm removable band crosses the closed housing. Place its head at the side.
  dx=24.2 if n==8 else 19.4
  band=group([box(x,-7*d,83.9,2*dx+1,2.5,1),box(x,-7*d,65.5,2*dx+1,2.5,1)]+[box(x+t*dx,-7*d,74.5,1,2.5,18) for t in [-1,1]])
  assert band.intersect(traybody).Volume()<.001
  keepers.append(band)
  part(key,'Band','35434b',band)
  for r,bw,tag in [(36*d,17 if n==8 else 13,'PanelTie'),(-48*d,20 if n==8 else 15,'LoomTie')]:
   tie=group([box(x,r,76.5,bw*2+1,2.5,1),box(x,r,65.5,bw*2+1,2.5,1)]+[box(x+t*bw,r,71.1,1,2.5,11.6) for t in [-1,1]])
   assert tie.intersect(traybody).Volume()<.001
   keepers.append(tie)
   part(key,tag,'39454a',tie)
 for x,y in [(s*x,y) for s in [-1,1] for x,y in [(68.5,16),(12,-16)]]:
  band=group([box(x,y,69.5,2.5,15,1),box(x,y,62.5,2.5,15,1)]+[box(x,y+t*7,66,2.5,1,7) for t in [-1,1]])
  assert band.intersect(traybody).Volume()<.001 and band.intersect(bars).Volume()<.001
  keepers.append(band)
  part('bed','Mount'+str(len(keepers)),'8399a6',band)
 bodies=group(plugs);bands=group(keepers)
 assert bands.intersect(bodies).Volume()<.001 and bands.intersect(bars).Volume()<.001
 gap=min(a.distance(b) for a,b in combinations(plugs,2))
 assert gap>5
 for k,w in ribbons:
  assert all(w.distance(v)>.5 for (key,*_),v in zip(SITES,plugs) if k!=key)
  assert not w.intersect(traybody).Volume()>.001
 trunk=box(-68,0,89,9,114.3,7,2,'Y')
 part('route','Trunk','bd8335',trunk)
 assert trunk.distance(bodies)>2 and trunk.distance(bands)>1
 assert abs(2*PITCH*6-110-4.3)<.001
 print('Closed gaps',round(gap,2),'mm, side loom to connector',round(trunk.distance(bodies),2),'mm',flush=True)
 for side in [-1,1]:
  wing=shift(print_wing(12),z=50)
  if side<0:wing=wing.rotate((0,0,0),(0,0,1),180)
  part('wing','Wing'+str(side),'657881',wing)
  for sign in [-1,1]:
   pin=shift(stud(side*HALF,sign*4.5*PITCH),z=50)
   assert wing.intersect(pin).Volume()<1e-4
   part('stud','Head'+str(side)+'s'+str(sign),'c6bba6',pin)
 face=tm.load_mesh(pc/'Print/PH-01.stl')
 face.apply_translation([0,0,118])
 part('face','Radio','263034',face)
 assy.add(shift(cq.importers.importStep(str(pc/'STEP/PH-01-Blank.step')).val(),z=118),name='PH01',color=cq.Color(.15,.2,.21))
 example=json.loads((pc/'panels.json').read_text())[0]
 for c in example['controls']:
  x,y=c['x'],c['y']
  part('face',c['ref'],'51616c',cyl(x,y,118-c['rear'],c['keep']/2,c['rear']))
  part('face','cap'+c['ref'],'111b21',cyl(x,y,121,c['diameter']/2,13 if c['type'] in 'PE' else 5))
 for name in ['SP-Stud-Check']+sorted(f.stem for f in dest.glob('SP*-Wing*.stl')):
  model.append(['samples',name,'176560',*mesh(tm.load_mesh(dest/(name+'.stl')))])
 export=dest/'SP12-Fit.step'
 assy.export(str(export))
 assert cq.importers.importStep(str(export)).val().isValid()
 (dest/'model.json').write_text(json.dumps(model,separators=(',',':')))
 # Bound the full mated parts and the keeper bands with a plane. The service
 # corridor runs on the inboard edge of either bank. No cable bend claim.
 high=max(bodies.BoundingBox().zmax,bands.BoundingBox().zmax)
 rows=[]
 for base in [pc/'panels.json']+[Path(d)/'side.json' for d in dirs]:
  for p in json.loads(base.read_text()):
   if p['rows']!=12:
    assert p['ports']==['D8-A']
    continue
   assert set(p['ports'])<=set(k for k,*_ in SITES)
   clear=min(118-c['rear']-high for c in p['controls'])
   sidegap=min(63.5-abs(c['x'])-c['keep']/2 for c in p['controls'])
   assert min(clear,sidegap)>1,p['code']
   rows.append([base.parent.name,p['code'],' + '.join(p['ports']),round(clear,1),round(sidegap,1)])
 with (dest/'Clearance.csv').open('w',newline='') as f:
  w=csv.writer(f);w.writerow(['Kit','Module','Ports','Above keeper mm','To side route mm']);w.writerows(rows)
 print(len(rows),'module entries. Minimum overhead',min(i[-2] for i in rows),'mm')
if __name__=='__main__':build(sys.argv[1],sys.argv[2:])
