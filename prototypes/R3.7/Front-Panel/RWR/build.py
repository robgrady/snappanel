"""SnapPanel C03 / RW-01. Mechanical simulator test, dimensions in mm.
Python 3.12, CadQuery 2.7, trimesh 4.11+ or 5, NumPy, manifold3d.
Run beside the Front-Panel library. No remote CAD or firmware is used.
"""
from pathlib import Path
import cadquery as cq
import trimesh as tm
import numpy as np
import io, zipfile, json, csv, hashlib, math
root=Path(__file__).parent
out=root/'parts'
out.mkdir(exist_ok=True)
pilot=root.parents[1]/'Pilot'/'SnapPanel-F-4E-Pilot.zip'
locations=[(30*math.cos(math.radians(a)),30*math.sin(math.radians(a))) for a in (45,135,225,315)]
def cyl(r,z,h,x=0,y=0):
    return cq.Solid.makeCylinder(r,h,(x,y,z))
def circle_cut(part):
    return part.cut(*(cyl(1.5,-1,12,x,y) for x,y in locations))
def collar():
    # Pilot face prints flat. The raised outer land bridges the PH-X4 ink band.
    lip=cyl(36,0,3).fuse(cyl(33,3,3.4),cyl(36,3,.8).cut(cyl(35.1,2.9,1.2)))
    return circle_cut(lip.cut(cyl(26,-1,10))).clean()
def rear():
    # 55 mm printed target lies in the shallow pilot-facing pocket.
    return circle_cut(cyl(36,0,3.2).cut(cyl(27.8,2.8,1))).clean()
def flat(w,h,r):
    return cq.Workplane('XY').box(w,h,3,centered=(True,True,False)).edges('|Z').fillet(r).val()
def generic():
    plate=flat(181,102,5)
    return plate.cut(cyl(33.5,-1,6,0,-9),*(cyl(3.3,-1,6,i*68.135,j*33.3375) for i in (-1,1) for j in (-1,1)))
def coupon():
    # Reproduce the upper warning-strip border and PH-X4 raised ring.
    plate=flat(87,85,4).cut(cyl(33.5,-1,6))
    edge=cq.Solid.makeBox(70,.75,.4,(-35,-37.35,3))
    ring=cyl(34.78,3,.4).cut(cyl(34.15,2.9,1))
    return plate.fuse(edge,ring).clean()
def save(name,part,extent,genus):
    assert part.isValid() and len(part.Solids())==1
    part.exportStep(str(out/(name+'.step')))
    assert abs(cq.importers.importStep(str(out/(name+'.step'))).val().Volume()-part.Volume())<.1
    part.exportStl(str(out/(name+'.stl')),tolerance=.02,angularTolerance=.075,relative=False)
    m=tm.load_mesh(out/(name+'.stl'))
    assert m.is_volume and m.body_count==1 and m.euler_number==2-2*genus,(name,m.euler_number)
    assert np.allclose(m.extents,extent,atol=.06)
    assert abs(m.volume/part.Volume()-1)<.002
    m.units='mm'
    m.export(out/(name+'.3mf'))
    back=tm.load_mesh(out/(name+'.3mf'))
    assert back.is_volume and back.body_count==1 and np.allclose(back.bounds,m.bounds,atol=.005)
    print(name,'mm',m.extents.round(1),'volume',round(m.volume))
    return m
def move(mesh,at,flip=False):
    m=mesh.copy()
    if flip:m.apply_transform(np.diag([1.,1.,-1.,1.]))
    return m.apply_translation(at)
def overlap(a,b):
    return max(0.,float(tm.boolean.intersection([a,b],engine='manifold').volume))
def assemble():
    a,b,c,d=collar(),rear(),generic(),coupon()
    bezel=save('RW-01-Bezel',a,[72,72,6.4],5)
    back=save('RW-01-Back',b,[72,72,3.2],4)
    f3=save('C03-F3',c,[181,102,3],5)
    test=save('RW-01-Coupon',d,[87,85,3.4],1)
    with zipfile.ZipFile(pilot) as z:
        ph=z.read('Front/PH-X4.stl')
    report=dict(reference='Pilot / PH-X4',plate_sha256=hashlib.sha256(ph).hexdigest(),
        opening_mm=67,register_mm=66,sight_mm=52,screw_pitch_circle_mm=60,trial=[])
    for plate,part,x,y in [('PH-X4',tm.load_mesh(io.BytesIO(ph),file_type='stl'),-42,-47),
                         ('C03-F3',f3,0,-9),('Coupon',test,0,0)]:
        # Pilot faces +Z. Original carrier flat plane is Z 0, rear is -3.
        p=move(part,[-x,-y,-3])
        face=move(bezel,[0,0,3.8],True)
        keeper=move(back,[0,0,-6.2])
        screws=[]
        for i,j in locations:
            for r,h,z in [(1.25,14,-3.2),(2.5,1.8,4.7),(3,2,-7.2)]:
                screws.append(tm.creation.cylinder(r,h,sections=48).apply_translation([i,j,z]))
        hardware=tm.util.concatenate(screws)
        values=[overlap(v,w) for v,w in [(face,p),(keeper,p),(keeper,face),(hardware,face),(hardware,p),(hardware,keeper)]]
        assert max(values)<.005,(plate,values)
        # Translate toward the neighboring caution window. A larger rim must fail this check.
        if plate=='PH-X4':
            clash=overlap(tm.creation.annulus(35.1,37.5,.8,sections=180).apply_translation([0,0,.4]),p)
            assert clash>.08,clash
            report['oversize_rim_control_mm3']=round(clash,2)
        report['trial'].append(dict(plate=plate,pairs=len(values),max_intersection_mm3=round(max(values),4)))
        print(plate,values)
    # One STEP assembly for reviewing the generic carrier. Hardware and card omitted.
    assy=cq.Assembly(name='C03-RW01')
    assy.add(c.translate((0,9,-3)),name='F3')
    assy.add(a.mirror('XY').translate((0,0,3.8)),name='Bezel')
    assy.add(b.translate((0,0,-6.2)),name='Back')
    assy.export(str(out/'C03-F3-Stack.step'))
    assert len(cq.importers.importStep(str(out/'C03-F3-Stack.step')).val().Solids())==3
    (out/'fit.json').write_text(json.dumps(report,indent=2)+'\n')
if __name__=='__main__':assemble()
