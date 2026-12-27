"""F27-A. Build into an empty work directory with CadQuery 2.7, ezdxf and trimesh."""
import sys,json,csv,math,itertools,hashlib
from pathlib import Path
import cadquery as cq, trimesh, ezdxf
from cadquery import exporters
S=json.loads(Path(__file__).with_name('spec.json').read_text())
root=Path(sys.argv[1]).resolve()
for x in ['Print','STEP','Cut','Lists']: (root/x).mkdir(exist_ok=True,parents=True)
def product(*xy):return list(itertools.product(*xy))
def centered(x,y,z):return cq.Workplane('XY').box(x,y,z,centered=(True,True,False))
def sheet(w,h,t,holes,r=0,slot=None):
 a=centered(w,h,t)
 if r:a=a.edges('|Z').fillet(r)
 if slot:a=a.cut(centered(*slot,t+2).edges('|Z').fillet(4).translate((0,0,-1)))
 for d,ps in holes:a=a.faces('>Z').workplane(centerOption='ProjectedOrigin').pushPoints(ps).hole(d)
 return a
def sym(x,y):return product([-x/2,x/2],[-y/2,y/2])
def step(name,s):
 assert s.val().isValid(),name
 exporters.export(s,str(root/'STEP'/(name+'.step')))
def dxf(name,s):
 f=root/'Cut'/(name+'.dxf')
 exporters.exportDXF(s.faces('<Z').wires(),str(f))
 d=ezdxf.readfile(str(f));d.units=4;d.saveas(str(f))
def write(fn,rows):
 with (root/'Lists'/(fn+'.csv')).open('w',newline='') as f:csv.writer(f).writerows(rows)
solids={}
rows=[['Code','File','Full proof qty','Width mm','Height mm','Thick mm','Mesh triangles','SHA256','Purpose']]
def printable(k,s,n,title,metal=False):
 assert len(s.solids().vals())==1 and s.val().isValid(),k
 solids[k]=s;step(k,s)
 if metal:dxf(k,s)
 f=root/'Print'/(k+'.stl');exporters.export(s,str(f),tolerance=.045,angularTolerance=.09)
 mesh=trimesh.load_mesh(f)
 assert mesh.is_watertight and mesh.is_volume and len(mesh.split())==1 and abs(mesh.volume/s.val().Volume()-1)<.003
 assert abs(mesh.bounds[0][2])<.001
 rows.append([k,f.name,n,*[round(a,1) for a in mesh.extents],len(mesh.faces),hashlib.sha256(f.read_bytes()).hexdigest(),title])
for k,(w,h,t,a,b,c,d,e,f) in S['plates'].items():
 test=k in ['P3','P4']
 holes=[(4.5 if test else 5.6,sym(a,b))]
 if c:holes.append((4.5,sym(c,d)))
 printable(k,sheet(w,h,t,holes,6,(e,f) if e else None),5 if k in ['P1','P3'] else 2,{'P1':'Large removable carrier','P2':'Short removable carrier','P3':'Large dummy face','P4':'Short dummy face'}[k],True)
printable('P5',cq.Workplane('XY').circle(6).circle(2.3).extrude(12),28,'12 mm dummy face standoff')
printable('P6',sheet(76,22,4,[(4.5,[(-25,0)]),(5.6,[(0,0)]),(8.8,[(25,0)])],3),1,'M4 / M5 / M8 hole coupon in ascending order')
# Pattern-only templates. No vendor contour or inferred enclosure-origin registration.
for k,dy in [('W1',55),('W2',42)]:
 ps=product([-68,68],[dy,dy-105])
 gauge=sheet(158,138,3,[(5.6,ps)],3,(108,56))
 gauge=gauge.cut(centered(6,8,6).translate((0,69,-1)))
 printable(k,gauge,0,'Optional pitch gauge only. Notch up. Confirm reference on '+('MFD1' if k=='W1' else 'D1'))
# Metal equal leg angle. Local X runs toward the center, Y up and Z toward pilot.
def ear(d):
 a=cq.Workplane('XZ').polyline([(0,0),(50,0),(50,-5),(5,-5),(5,-50),(0,-50)]).close().extrude(100).translate((0,20,0))
 for y in [-30,-66]:
  a=a.cut(cq.Workplane('YZ').center(y,-20).circle(4.5).extrude(8).translate((-1,0,0)))
 return a.cut(cq.Workplane('XY').center(25,0).circle(d/2).extrude(9).translate((0,0,-7)))
for n,d in [('A8',9),('A5',5.6)]:
 a=ear(d);step(n,a)
 # Flat witness patterns for checking separate legs of the angle.
 for side,holes in [('rail',[(d,[(0,30)])]),('post',[(9,[(-5,0),(-5,-36)])])]:
  q=sheet(50,100,2,holes)
  dxf(n+'-'+side,q)
  if n=='A8' or side=='rail':printable(n+'-'+side,q,0,'Optional flat location gauge. Mark outside corner edge before use')
# SimFab saddle top center sits 20 mm outboard of the tube.
clamp=sym(48,60)
top=sheet(140,100,8,[(6.6,[(x-20,y) for x,y in clamp]),(9,[(40,-28),(40,28)])],4)
bottom=sheet(80,100,8,[(6.6,clamp)],4)
for k,v in [('S1',top),('S2',bottom)]:
 step(k,v);dxf(k,v)
 printable(k+'-check',sheet(140 if k=='S1' else 80,100,2,[(6.6,[(x-20,y) for x,y in clamp]),(9,[(40,-28),(40,28)])] if k=='S1' else [(6.6,clamp)],4),0,'SimFab paper or polymer witness only. Fabricate metal saddle separately')
write('Print',rows)
cuts=[['Series','Section mm','Member','Qty','Each mm','Net mm','Basis']]
for name,p in S['profiles'].items():
 for title,n,L in [('H1 full horizontal',2,S['beam']),('H2 extension cap',1,S['cap']),('V1 side posts',4,428-p),('V2 cap posts',2,210-p)]:
  cuts.append([name,p,title,n,round(L,1),round(L*n,1),'Square both ends. No kerf or end allowance included'])
for label,n,L in [('Desk upright',2,640),('SimFab upright',2,900),('SimFab return',2,840)]:cuts.append(['4040',40,label,n,L,n*L,'Host only. Separate from ring section'])
write('Cut-list',cuts)
# CAD coordinates X right, Y up, Z toward the user. Stock represented by bounding solids only.
ass=cq.Assembly(name='F27')
objects=[]
def add(n,s,c):
 ass.add(s,name=n,color=cq.Color(c));objects.append((n,s))
def profile(n,x,y,w,h):add(n,centered(w,h,40).translate((x,y,-93)),'slategray')
for sign in [-1,1]:
 profile('H1_'+str(sign),0,sign*214,1160,40)
 for x in (340,550):profile('V1_'+str(sign*x),sign*x,0,40,388)
 profile('V2_'+str(sign),sign*340,319,40,170)
profile('H2',0,424,760,40)
for k,x,y,t in S['bays']:
 small=k.endswith('2') and k[0]!='T'
 for code,z in [('P2' if small else 'P1',-53),('P4' if small else 'P3',-37)]:
  add(k+code,solids[code].translate((x,y,z)),'teal' if z==-53 else 'darkslategray')
 for i,(u,v) in enumerate(sym(140,64 if small else 100)):
  add(k+'peg'+str(i),solids['P5'].translate((x+u,y+v,-49)),'orange')
add('Monitor_reference_only',centered(616,362,44).translate((0,0,-44)),'gray')
for sign in [-1,1]:
 for j in [-1,1]:
  a=ear(9)
  if sign==1:a=a.mirror('YZ')
  add('A8_'+str(sign)+'_'+str(j),a.translate((sign*277.5,j*214,-93)),'orange')
for (n,a),(m,b) in itertools.combinations(objects,2):
 u,v=a.val().BoundingBox(),b.val().BoundingBox()
 if all(min(getattr(u,c+'max'),getattr(v,c+'max'))-max(getattr(u,c+'min'),getattr(v,c+'min'))>.0001 for c in 'xyz'):
  assert a.val().intersect(b.val()).Volume()<.001,(n,m)
ass.save(str(root/'STEP/F27-4040-desk-or-MTS-envelopes.step'))
print('CAD check',len(objects),'bodies',len(rows)-1,'print designs')

# Host reference geometry in the same coordinate frame. No real slot profile or strength implied.
def envelope(solids,name):
 q=cq.Assembly(name=name)
 for (n,a,color) in solids:q.add(a,name=n,color=cq.Color(color))
 for (n,a,_),(m,b,_) in itertools.combinations(solids,2):
  u,v=a.val().BoundingBox(),b.val().BoundingBox()
  if all(min(getattr(u,c+'max'),getattr(v,c+'max'))-max(getattr(u,c+'min'),getattr(v,c+'min'))>.0001 for c in 'xyz'):
   assert a.val().intersect(b.val()).Volume()<.001,(n,m)
 q.save(str(root/'STEP'/(name+'.step')))
 print(name,len(solids),'envelopes')
for host,x in [('Desk',297.5),('MTS',297.5),('SimFab',500)]:
 stock=[(n,a,'teal' if 'P1' in n or 'P2' in n else 'orange' if 'peg' in n else 'slategray') for n,a in objects if not n.startswith('A8_')]
 def part(n,a,c='steelblue'):stock.append((n+side,a,c))
 def beam(n,u,v,w,a,b,d,c='steelblue'):part(n,cq.Workplane().box(a,b,d).translate((u,v,w)),c)
 for sign,side in [(1,'R'),(-1,'L')]:
  for i in [-1,1]:
   a=ear(9)
   if sign==1:a=a.mirror('YZ')
   part('Clip'+str(i),a.translate((sign*(x-20),214*i,-93)),'orange')
  if host=='Desk':
   beam('Post',sign*x,-52,-113,40,640,40)
   beam('ClampTop',sign*x,-376,-132,92,8,120,'orange')
   beam('ClampRear',sign*x,-411,-187,86,62,10)
   beam('ClampLower',sign*x,-447,-148,86,10,84,'orange')
   part('Spindle',cq.Workplane('XZ').circle(8).extrude(22).translate((sign*x,-420,-132)))
   part('Pad',cq.Workplane('XZ').circle(23).extrude(10).translate((sign*x,-410,-132)),'gray')
  if host=='MTS':
   beam('Tower',sign*x,-120,-133,40,650,80)
  if host=='SimFab':
   beam('Post',sign*x,-177,-113,40,900,40)
   beam('Return',sign*x,-647,227,40,40,840)
   beam('TrialTube',sign*440,-691,497,32,32,654,'darkslategray')
   for j in [180,350]:
    z=767-j
    # Local DXF Y runs forward. Top outside-hole row follows the return.
    for k,q,v,u in [('S1',top,-675,460),('S2',bottom,-715,440)]:
     a=q.rotate((0,0,0),(1,0,0),-90).translate((u,v,z))
     part(k+'_'+str(j),a if sign==1 else a.mirror('YZ'),'orange')
    for i,(u,f) in enumerate(clamp):
     a=cq.Workplane('XZ').circle(3).extrude(65).translate((sign*(440+u),-665,z+f))
     part('ClampStud'+str(j)+'_'+str(i),a,'gray')
 if host=='Desk':
  beam('ReferenceTop',0,-395,197,1450,30,750,'tan')
  for tag,*dims in S['deskStand']:beam('Independent'+tag,*dims,'slategray')
 if host=='MTS':
  for j in [-85,85]:beam('StockTie'+str(j),0,j,-133,555,40,40)
  beam('Plate',0,0,-47,150,150,6)
 envelope(stock,'F27-'+host+'-4040')
