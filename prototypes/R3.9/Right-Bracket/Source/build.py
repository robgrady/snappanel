"""SnapPanel R3.9 / MTS RH rear adapter, first article fit kit.
Python 3.12, see requirements.txt. Never apply loads to this geometry.
Local axes are X outboard, Y forward, Z up. Origin on the rail at shoe center.
"""
from pathlib import Path
import itertools, json, zipfile
import numpy as np, cadquery as cq, trimesh as tm
from mf import three_mf
root=Path(__file__).resolve().parents[1]
for d in ['Print','STL','Reference','Checks']:
    (root/d).mkdir(exist_ok=True)
def block(dx,dy,dz,x=0,y=0,z=0,r=0):
    w=cq.Workplane('XY').box(dx,dy,dz,centered=(True,True,False))
    if r:w=w.edges('|Z').fillet(r)
    return w.val().translate((x,y,z))
def bore(x,y,r,h=20,z=-1):
    return cq.Solid.makeCylinder(r,h,(x,y,z))
def engrave(shape,x,y,z,label,size):
    cut=cq.Workplane('XY').text(label,size,1,font='Arial',kind='bold',combine=False).val()
    return shape.cut(cut.translate((x,y,z-.6)))
def turn(s,axis,a):
    return s.rotate((0,0,0),axis,a)
def face(s):
    return turn(s,(1,1,1),120)
# Two nominal 40-series slots. Thickness refers to the full pads at the bolt holes.
offset=22
sink=1.6
plate=block(156,76,10,r=5).cut(block(60.6,60.6,sink+1,z=10-sink))
for i,j in itertools.product([-1,1],repeat=2):
    plate=plate.cut(bore(i*56,j*20,4.5))
plate=engrave(plate,-54,0,10,'REAR',7)
plate=engrave(plate,54,0,10,'FWD',7)
plate=engrave(plate,0,0,10-sink,'FIT ONLY',7)
plate=engrave(plate,0,34,10,'RH',5)
for sgn in (-1,1):
    for edge in (-1,1):
        plate=plate.cut(block(7,1,1,sgn*75,edge*20,9.4))
plate=plate.cut(block(1,7,1,0,-35,9.4))
gauge=engrave(block(offset,50,5),0,5,5,'22',9)
gauge=engrave(gauge,0,-5,5,'mm',6)
# Plug the reach 1.6 mm into the guide pocket. Keep the external R3.9 reach.
def stem(length):
    return block(60,60,length+sink,r=.5).cut(block(56,56,length+sink+2,z=-1,r=1))
# Bed is the continuous mating plane. Pockets lighten the two outer faces.
arm=block(166.5,60,30,-53.25)
back=block(60,122,30,0,-91)
knee=(cq.Workplane('XY').polyline([(-30,-40),(-30,-126),(-126,-30),(-40,-30)])
      .close().extrude(22.5).val().cut(bore(-60,-60,16,26)))
el=arm.fuse(back,knee).clean()
for p in [block(77,55.2,30,-95.6,0,2.4,3), block(79,55.2,30,-11.9,0,2.4,3),
          block(55.2,56,30,0,-60.4,2.4,3),block(55.2,56,30,0,-121.6,2.4,3)]:
    el=el.cut(p)
top=engrave(el,-96,0,2.4,'D1  TOP',9)
under=engrave(el.mirror('XZ'),-96,0,2.4,'D2  BASE',9)
# Print riser on its outside face, long axis horizontal on bed.
riser=block(193.5,60,60,r=3)
for i in range(3):
    riser=riser.cut(block(59.4,55.2,60,62.6*(i-1),0,2.4,2))
riser=engrave(riser,62.6,0,2.4,'TOP',9)
riser=engrave(riser,0,0,2.4,'E',9)
flange=block(120,144,8,r=6)
for i,j in itertools.product([-1,1],repeat=2):
    flange=flange.cut(bore(i*44,j*50,5.5))
flange=engrave(flange,0,54,8,'TOP',8)
flange=engrave(flange,0,0,8,'FIT ONLY',11)
flange=engrave(flange,0,-55,8,'F',8)
for i in [-1,1]:
    flange=flange.cut(block(1,9,1,i*30,68,7.4))
parts={'A-Rail-plate':plate,'B-Setback':gauge,'C-Wide':stem(125),'C-Standard':stem(40),
       'D1-Top':top,'D2-Base':under,'E-Upright':riser,'F-Flange':flange}
origin=(317.5,20,-524.5)
report=[]
def show(t):
    print(t,flush=True)
    report.append(t)
def mesh(s):
    v,f=s.tessellate(.025,.08)
    m=tm.Trimesh(vertices=[tuple(vv) for vv in v],faces=f)
    m.update_faces(m.nondegenerate_faces())
    m.remove_unreferenced_vertices()
    assert m.is_volume and m.body_count==1 and m.is_watertight
    return m
meshes={}
for k,s in parts.items():
    assert s.isValid() and len(s.Solids())==1,k
    m=mesh(s)
    m.apply_translation(np.r_[-m.bounds.mean(0)[:2],-m.bounds[0,2]])
    meshes[k]=m
    stl=root/'STL'/(k+'.stl')
    m.export(stl)
    assert tm.load(stl).is_volume
    show(f"{k}   "+' x '.join(f'{t:g} mm' for t in np.round(m.extents,1))+'   one closed solid')
    if k.startswith('B'):continue
    items=[(k,128,128,0)]
    if k[0]=='A':
        meshes['B-Setback']=mesh(gauge)
        items=[(k,112,128,0),('B-Setback',209,128,0)]
    path=root/'Print'/('AB-First-fit.3mf' if k[0]=='A' else k+'.3mf')
    three_mf(path,items,meshes)
    read=tm.load_scene(path)
    assert len(read.geometry)==len(items) and all(i.is_volume for i in read.geometry.values())
    assert np.all(read.bounds[0]>=-1e-5) and np.all(read.bounds[1]<256)
    assert abs(read.bounds[0,2])<1e-5
for size,reach in [('Wide',271.5),('Standard',186.5)]:
    placed=dict(A=face(plate),C=face(parts['C-'+size]).translate((10-sink,0,0)),
        D1=top.translate((reach,0,0)),D2=turn(under,(1,0,0),180).translate((reach,0,0)),
        E=turn(riser,(0,1,0),-90).translate((reach+30,-182,66.75)),
        F=face(flange).translate((reach+30,-182,91.5)))
    for (a,sa),(b,sb) in itertools.combinations(placed.items(),2):
        assert sa.intersect(sb).Volume()<1e-5,(a,b)
        if (a,b) in [('A','C'),('C','D1'),('C','D2'),('D1','D2'),('D1','E'),('D2','E'),('E','F')]:
            assert sa.distance(sb)<.0001,(a,b)
    model=cq.Assembly(name='RH-'+size)
    for k,s in placed.items():
        model.add(s.translate(origin),name=k)
    file=root/'Reference'/('RH-'+size+'.step')
    model.export(str(file))
    solids=cq.importers.importStep(str(file)).val().Solids()
    assert len(solids)==6 and all(s.isValid() for s in solids)
    show(f'{size}   six solids in STEP, seven contact checks passed, no overlapping interiors. Outside face {reach+38:g} mm from rail.')
(root/'Checks'/'Geometry.txt').write_text('\n'.join(report)+'\nModel checks only. No physical fit or load test.\n')
