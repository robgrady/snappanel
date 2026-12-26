"""SnapPanel VDIG-R / VDI D1. Provisional home simulator fit study in mm.
Run with Python 3.12, CadQuery 2.7, trimesh 5 and numpy in a scratch directory.
Top left is x=0, y=0. Front points toward +Z. The CAD is Y up, drawing dimensions Y down.
"""
from pathlib import Path
import cadquery as cq, numpy as np, trimesh as tm, json, csv, base64, zlib, math
from itertools import combinations
out=Path('kit')
for folder in ('STL','STEP','3MF'): (out/folder).mkdir(parents=True, exist_ok=True)
def rect(x,y,w,h,z,d,r=0):
    f=cq.Workplane('XY').box(w,h,d,centered=(True,True,False)).translate((x,-y,z))
    return f.edges('|Z').fillet(r) if r else f
def rod(x,y,r,z,d):
    return cq.Workplane('XY',origin=(x,-y,z)).circle(r).extrude(d)
def bore(f,pts,d=2.4):
    if not pts:return f
    return f.cut(cq.Workplane('XY',origin=(0,0,-80)).pushPoints([(x,-y) for x,y in pts]).circle(d/2).extrude(150))
def corners(a,b,c,d):
    return [(x,y) for x in (a,b) for y in (c,d)]
def profile(x,y,w,h,z,r):
    q=rect(x,y,w,h,z,1,r).faces('<Z').val()
    return q.outerWire()
def loft(sections):
    return cq.Workplane('XY').newObject([cq.Solid.makeLoft([profile(*p) for p in sections],ruled=True)])
def slots(f,pts,w,h,r=0):
    for x,y in pts:f=f.cut(rect(x,y,w,h,-80,160,r))
    return f

shapes={}; places=[];meta=[]; meshes={}
def save(n,f,color,group,travel,xyz=(0,0,0),qty=1,role='',flip=False):
    solid=f.val()
    assert solid.isValid() and len(f.solids().vals())==1,n
    shapes[n]=f
    places.append([n,color,group,travel,*xyz])
    t=f.rotate((0,0,0),(1,0,0),180) if flip else f
    bb=t.val().BoundingBox()
    t=t.translate((-bb.xmin,-bb.ymin,-bb.zmin))
    # Keep STEP solids at the assembly datum. STL and 3MF lie on the bed.
    f.val().exportStep(str(out/'STEP'/(n+'.step')))
    dst=out/'STL'/(n+'.stl')
    t.val().exportStl(str(dst),tolerance=.035,angularTolerance=.15,relative=False)
    mesh=tm.load_mesh(dst)
    mesh.update_faces(mesh.nondegenerate_faces())
    mesh.remove_unreferenced_vertices()
    assert mesh.is_volume and mesh.body_count==1 and min(mesh.bounds[0])>-.01,n
    mesh.export(dst)
    mesh.export(out/'3MF'/(n+'.3mf'))
    assert tm.load_mesh(out/'3MF'/(n+'.3mf')).is_volume
    dims=['%.1f'%v for v in mesh.extents]
    meta.append([n,qty,*dims,len(mesh.faces),round(mesh.volume/1000,2),role])
    if flip:mesh.apply_transform(tm.transformations.rotation_matrix(math.pi,[1,0,0]))
    bb=solid.BoundingBox()
    v=mesh.vertices-mesh.bounds[0]+[bb.xmin,bb.ymin,bb.zmin]
    meshes[n]=[np.round(v,3).tolist(),mesh.faces.ravel().tolist()]
    print(n,*dims,flush=True)
def repeat(n,x,y,z=0):
    a=next(row for row in places if row[0]==n)
    places.append([*a[:4],x,y,z])

# Individual subplates have their own through fasteners into the face.
lm=corners(5.5,32.5,21,78)
rm=corners(173.5,200.5,15,44)
km=corners(7.5,32,93,151)
pm=corners(176,198,57,127)
host=corners(6,200,6,150)
scope=corners(41,165,4.5,139)
enc=[(15.5,106),(15.5,137)]
keys=[(187,y) for y in (70,92,114)]
# Keep the lower port mounting screw separate from the rotary cover.
host[1]=(3.5,145)
km=[(8,93),(32,93),(32,151),(9,152)]
face=rect(103,78.5,206,157,-4,4,3).edges('>Z').chamfer(.6)
face=slots(face,[(103,66)],120,122,7)
face=slots(face,[(19,49.5)],23,70,1)
face=slots(face,[(187,29.5)],23,32,1)
face=slots(face,keys,18,18,1.2)
face=bore(bore(bore(bore(face,enc,9.5),lm+rm+km+pm),host,3.5),scope,2.9)
face=bore(face,[(86,145),(120,145)])
save('01-Carrier',face,'plate','carrier',0,role='4 mm face. Four panel bolts. Replaces the W2 cutout.')
# Filleted throat behind a steep sun lip. The bottom rolls down into a deep filter shelf.
body=loft([(103,78.5,132,157,0,3),(103,78.5,132,157,5,3),(103,76.5,131,153,10,3),(103,73,130,145,13,3)])
inside=loft([(103,66,118,119,-1,8),(103,66,118,119,4,8),(103,66,120,121,10,8.5),(103,66,121.5,123,14,9)])
body=body.cut(inside)
# Keep bolt pads flat clear of external draft.
body=bore(body,scope,2.9)
for x,y in scope:body=body.cut(rod(x,y,2.8,9,9))
body=body.cut(rect(103,151,46,30,5,16,2))
body=bore(body,[(86,145),(120,145)],2.4)
save('02-Visor',body,'hood','visor',42,role='Recessed display opening. Four M2.5 screws through the stack.')
latch=rect(103,144.5,44,14,5,4,1.2)
latch=latch.union(rect(86,145,10,11,8,5,1)).union(rect(120,145,10,11,8,5,1))
latch=bore(latch,[(86,145),(120,145)])
save('03-Sill',latch,'matte','visor',67,role='Stationary filter catch with two M2 screws.')
for i,x,y,w,h,fix,rows,pitch in [(4,19,49.5,34,75,lm,11,6.25),(5,187,29.5,34,38,rm,5,6.3)]:
    f=rect(x,y,w,h,0,5,1.5).edges('>Z').chamfer(.6)
    f=bore(f,fix)
    windows=[(x,y+(k-(rows-1)/2)*pitch) for k in range(rows)]
    f=slots(f,windows,20.6,4.75,1.65)
    save('04-Approach' if i==4 else '05-Warnings',f,'bank','lights',28,role=str(rows)+' isolated annunciator apertures including blanks.')
f=rect(20.5,122.5,31,66,0,3,2).edges('>Z').chamfer(.45)
f=f.cut(rod(3.5,145,3.5,-1,6))
f=bore(bore(f,km),enc,9.5)
save('06-Dimmer-plate',f,'matte','rotaries',16,role='Two provisional 9.5 mm shaft clearances.')
# Toothed skirt and floating cap are separate concentric parts for each pair.
def knob(radius,n,depth,r):
    a=rod(0,0,radius,0,depth).edges('>Z').chamfer(.55)
    return a.cut(cq.Workplane('XY',origin=(0,0,-1)).polarArray(radius,0,360,n).circle(r).extrude(depth+2))
ring=knob(9.5,26,7,.68).cut(rod(0,0,4.2,-1,10))
cap=knob(6.5,14,10,.62).cut(rod(0,0,2.6,2.5,10)).cut(rect(0,3.35,1.2,7,-1,1.7,.15))
# Front of cap faces the plate during printing. Open end toward the shaft in assembly.
cap=cap.rotate((0,0,0),(1,0,0),180).translate((0,0,10))
for n,f,z,ink,travel,role in [('07-Outer-dial',ring,3.6,'ring',33,'8.4 mm bore, trial sleeve.'),('08-Inner-dial',cap,11.2,'ivory',53,'5.2 mm blind bore. Fill the witness groove.')]:
    save(n,f,ink,'rotaries',travel,(*enc[0],z),2,role,flip=n.startswith('08'))
    repeat(n,*enc[1],z)
f=rect(187,92,31.5,78,0,5,2).edges('>Z').chamfer(.7)
f=slots(bore(f,pm),keys,18.4,18.4,1.4)
save('09-Key-frame',f,'matte','keys',20,role='Three separate pushbutton stations.')
rim=rect(0,0,20.6,20.6,0,4.4,1.2).edges('>Z').chamfer(.55)
rim=rim.cut(rect(0,0,17.6,17.6,-1,7,.8))
save('10-Key-rim',rim,'graphite','keys',38,(*keys[0],5),3,'Bond to key frame only after fit check.')
key=rect(0,0,16.8,16.8,0,5,1).edges('>Z').chamfer(.4)
key=slots(key,[(0,-3.95),(0,3.95)],14.4,6.5,.65)
save('11-Twin-lens',key,'switch','keys',57,(*keys[0],5.7),3,'Dry-fit cap. Fit paired diffusers for an illuminated sample.')
for x,y in keys[1:]:
    repeat('10-Key-rim',x,y,5)
    repeat('11-Twin-lens',x,y,5.7)
# Box and plate for a flat 121 x 122 x 8 mm display gauge (not a selected monitor).
tray=rect(103,72.5,132,145,-14,10,2.6).cut(rect(103,66,122,123,-15,12,5))
tray=bore(tray,scope,2.9)
tray=tray.cut(rect(103,140,44,31,-15,12,1))
save('12-Display-spacer',tray,'tray','display',-27,role='10 mm spacer, cable exit at bottom. Display gauge only.')
lid=bore(rect(103,72.5,132,145,-17,3,2.6),scope,2.9)
lid=lid.cut(rect(103,140,44,31,-19,7,1))
lid=bore(lid,[(63,78),(143,78)],3.4)
for y in [21,30,39,48,105,114]:
    lid=slots(lid,[(73,y),(133,y)],50,4.5,2)
save('13-Back',lid,'plate','display',-55,role='Vented back. Two M3 holes for insulating supports.')
spacer=rod(0,0,3.5,0,9).cut(rod(0,0,1.7,-1,12))
save('14-Isolator',spacer,'ivory','board',-70,(63,78,-26),2,'9 mm unpowered board support gauge.')
repeat('14-Isolator',143,78,-26)

# Removable dummy hubs and stems for the unpowered desk mockup only.
hub=rod(0,0,6.5,0,2).union(rod(0,0,4,1,15.3)).union(rod(0,0,2.45,15,9.2))
save('15-Dummy-hub',hub,'nickel','rotaries',-20,(*enc[0],-6),2,'Static concentric core. Replace with measured dual rotary for live version.')
repeat('15-Dummy-hub',*enc[1],-6)
stem=rect(0,0,20,20,0,2,1.4).union(rect(0,0,16.5,16.5,1,10.7,1))
save('16-Dummy-key',stem,'black','keys',-17,(*keys[0],-6),3,'Static lens support. Remove for working switches.')
for x,y in keys[1:]:repeat('16-Dummy-key',x,y,-6)
# Display gauge and solder board have real clearances. They do not count as printed parts.
board=bore(rect(103,78,88,22,-27.6,1.6,1),[(63,78),(143,78)],3.2)
for x in (7,29.75,33,55,58.25,81):
    board=slots(board,[(59+x,70),(59+x,86)],2,3.2,.95)
board=bore(board,[(59+start+2.5*i,y) for start in (10,35.25,60.5) for i in range(8) for y in (74.5,81.5)],1.1)
gauge=rect(103,66,121,122,-12,8,6)
for n,f,color,group,travel in [('SP24-A',board,'green','board',-94),('Display gauge',gauge,'black','display',-12)]:
    shapes[n]=f
    vertices,indices=f.val().tessellate(.04,.14)
    meshes[n]=[np.round([v.toTuple() for v in vertices],3).tolist(),np.array(indices).ravel().tolist()]
    places.append([n,color,group,travel,0,0,0])
for n in shapes: assert any(p[0]==n for p in places)
assembly=[(n,shapes[n].val().translate((x,-y,z))) for n,c,g,t,x,y,z in places]
checked=0
for (i,a),(j,b) in combinations(assembly,2):
    u,v=a.BoundingBox(),b.BoundingBox()
    if all(min(getattr(u,d+'max'),getattr(v,d+'max'))-max(getattr(u,d+'min'),getattr(v,d+'min'))>.001 for d in 'xyz'):
        overlap=a.intersect(b).Volume()
        assert overlap<.005,(i,j,overlap)
    checked+=1
cq.Compound.makeCompound([s for _,s in assembly]).exportStep(str(out/'Assembly.step'))
print('Nominal pairs checked',checked)
with (out/'Parts.csv').open('w',newline='') as f:
    csv.writer(f).writerows([['ID','Print qty','X mm','Y mm','Z mm','Triangles','Volume cm3','Role'],*meta])
data=dict(parts=places,fix=[host,scope,lm,rm,km,pm],meshes=meshes)
Path('mesh.json').write_text(json.dumps(base64.b64encode(zlib.compress(json.dumps(data,separators=(',',':')).encode(),9)).decode()))
