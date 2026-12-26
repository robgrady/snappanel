"""HSD H1 • home simulator dry-fit geometry. Run in a clean folder with CadQuery 2.7 and trimesh 5. Coordinates in mm, top left datum, Y down, Z forward."""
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

# H1 cheek shape, controls and annular hardware follow the Heatblur HSD illustrations.
# The 189 by 167 mm study envelope is inherited from W2. All holes are new.
outline=[(16,0),(173,0),(173,22),(189,22),(189,70),(174,167),(15,167),(0,70),(0,22),(16,22)]
host=corners(22,167,6,160)
scope=corners(32,157,9,152)
controls=[(12,33),(13,77),(177,33)]
test=(175,77)
bit=(174,95)
labels=[(13,55),(176,55)]
bolts=[(12,45),(14,65),(177,45),(175,65)]
face=cq.Workplane('XY',origin=(0,0,-4)).polyline([(x,-y) for x,y in outline]).close().extrude(4).edges('|Z').fillet(2).edges('>Z').chamfer(.55)
face=slots(face,[(94.5,80.5)],121,135,17)
face=bore(bore(bore(bore(bore(bore(face,host,3.5),scope,2.9),controls,7.5),[test],7.5),[bit],9.5),bolts,2.4)
save('01-Face',face,'plate','frame',0,role='Tapered 4 mm H1 face. Transfer the four 3.5 mm mounting holes.')
outer=loft([(94.5,80.5,137,157,0,6),(94.5,80.5,137,157,4,6),(94.5,80.5,135,155,9,6)])
inner=loft([(94.5,80.5,118,132,-1,17),(94.5,80.5,119,133,4,17),(94.5,80.5,124,138,10,18)])
hood=bore(outer.cut(inner),scope,2.9)
save('02-Throat',hood,'hood','optics',24,role='Flared viewing recess with four M2.5 points.')
lip=rect(94.5,80.5,120,134,0,2,17).cut(rect(94.5,80.5,116,130,-1,4,16))
save('03-Mask',lip,'black','optics',10,(0,0,-4),role='Inner mask rests against the display gauge behind the face.')
# The mask sits on the gauge, inside the face aperture.
plate=rect(0,0,15,24,0,2,1.2).edges('>Z').chamfer(.35)
for id,sg,pt in [('04-Heading-brightness',1,labels[0]),('05-Course-test',-1,labels[1])]:
    save(id,bore(plate,[(-sg,-10),(sg,10)],2.4),'graphite','legend',20,(*pt,0),role='Apply the paired legend between the two M2 fixings.')
def tooth(rad,count,h,r):
    return rod(0,0,rad,0,h).edges('>Z').chamfer(.6).cut(cq.Workplane('XY',origin=(0,0,-1)).polarArray(rad,0,360,count).circle(r).extrude(h+2))
for i,(id,h,r,n) in enumerate([('06-HDG',14,6.1,26),('07-BRT',11,5.6,24),('08-CRS',14,6.1,26)]):
    knob=tooth(r,n,h,.43).cut(rod(0,0,3.2,-1,h-1.5)).cut(rod(0,0,r-1.35,h-.6,1))
    save(id,knob,'brass' if i else 'steel','knobs',44,(*controls[i],2.8),role='Fluted cap with a 6.4 mm blind shaft pocket.')
boss=rod(0,0,7,0,2.2).edges('>Z').chamfer(.45).cut(rod(0,0,3.6,-1,4))
save('09-Collar',boss,'steel','knobs',15,(*controls[0],0),3,'Trim washer. Seat behind each adjustable cap.')
for x,y in controls[1:]:repeat('09-Collar',x,y)
shaft=rod(0,0,5.1,0,2).union(rod(0,0,3,1,15))
save('10-Spindle',shaft,'silver','knobs',-15,(*controls[0],-6),3,'Dry fit only. Replace with the measured encoders for a powered build.')
for x,y in controls[1:]:repeat('10-Spindle',x,y,-6)
ring=rod(0,0,6.4,0,4).edges('>Z').chamfer(.6).cut(rod(0,0,4.6,-1,6))
save('11-Test-rim',ring,'steel','test',14,(*test,0),role='Separate collar for the TEST plunger.')
button=rod(0,0,3.3,0,7).union(rod(0,0,4.2,5,6).edges('>Z').fillet(1.1))
save('12-Test-plunger',button,'cream','test',32,(*test,-4),role='Solid TEST button. No return spring.',flip=True)
rim=rod(0,0,5.5,0,4).edges('>Z').chamfer(.4).cut(rod(0,0,4.35,-1,6))
save('13-BIT-collar',rim,'ring','test',12,(*bit,0),role='Collar for a mechanical flag witness.')
disc=rod(0,0,4.05,0,8.4).edges('>Z').chamfer(.35)
for t in (0,120,240):
    a=cq.Workplane('XY',origin=(0,0,7.8)).polyline([(0,.45),(-1.4,3),(1.4,3)]).close().extrude(2).rotate((0,0,0),(0,0,1),t)
    disc=disc.cut(a)
save('14-BIT-wheel',disc,'black','test',28,(*bit,-4),role='Three recessed witness triangles. Paint white for the fault sample.')
tray=rect(94.5,80.5,137,157,-14,10,5).cut(rect(94.5,80.5,125,139,-16,14,14))
tray=bore(tray,scope,2.9).cut(rect(94.5,156,44,20,-16,14,1))
save('15-Display-bay',tray,'tray','case',-36,role='10 mm deep bay with cable opening below the display.')
lid=bore(rect(94.5,80.5,137,157,-17,3,5),scope,2.9).cut(rect(94.5,152,44,21,-18,6,2))
boardpts=[(54.5,80.5),(134.5,80.5)]
lid=bore(lid,boardpts,3.4)
for dy in (22,32,42,52,109,119,129):
    lid=slots(lid,[(64,dy),(125,dy)],49,4,1.9)
save('16-Vented-cover',lid,'plate','case',-56,role='Rear cover with two controller support points on 80 mm centers.')
spacer=rod(0,0,3.5,0,9).cut(rod(0,0,1.7,-1,12))
save('17-Post',spacer,'cream','board',-72,(*boardpts[0],-26),2,'9 mm insulating support gauge. Check the heads against the display.')
repeat('17-Post',*boardpts[1],-26)
board=bore(rect(94.5,80.5,88,22,-27.6,1.6,1),boardpts,3.2)
for x in (7,29.75,33,55,58.25,81):
    board=slots(board,[(50.5+x,72.5),(50.5+x,88.5)],2,3.2,.95)
board=bore(board,[(50.5+start+2.5*i,y) for start in (10,35.25,60.5) for i in range(8) for y in (77,84)],1.1)
gauge=rect(94.5,80.5,124,138,-12,8,15)
for n,f,color,group,travel in [('SP24-A',board,'green','board',-94),('Display gauge',gauge,'black','optics',-12)]:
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
data=dict(parts=places,fix=[host,scope,bolts],meshes=meshes)
Path('mesh.json').write_text(json.dumps(base64.b64encode(zlib.compress(json.dumps(data,separators=(',',':')).encode(),9)).decode()))
