"""SP8-A unpowered trials. Run from a scratch folder with Python 3.12 and CadQuery 2.7."""
from pathlib import Path
import sys, hashlib, itertools, json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src.parent/'Source'))
from wago import box,connector,shift,cq,tm,np
from mf import three_mf
root=Path('kit')
for k in ['Print','CAD','Source']:(root/k).mkdir(exist_ok=True,parents=True)
def tray():
    base=box(0,0,1.5,86,72,3,4)
    for i,j in itertools.product([-1,1],repeat=2):
        base=base.cut(box(i*13,j*30,1.5,3,6,6,.75))
        for d in [8,24]:base=base.cut(box(i*36,j*d,1.5,6,3,6,.75))
        base=base.fuse(box(i*31.5,j*24,5,3,10,4,1))
    return base.clean()
def sample():
    a=box(0,0,1.5,40,28,3,2)
    for s in [-1,1]:
        a=a.cut(box(0,8*s,1.5,6,3,6,.75))
        a=a.cut(box(13*s,0,1.5,3,6,6,.75))
    return a.clean()
def export(name,obj,ext,holes):
    assert obj.isValid() and len(obj.Solids())==1
    path=root/'CAD'/(name+'.step')
    cq.exporters.export(obj,str(path))
    back=cq.importers.importStep(str(path)).val()
    assert back.isValid() and abs(back.Volume()-obj.Volume())<.01
    f=root/'Print'/name
    obj.exportStl(str(f)+'.stl',tolerance=.008,angularTolerance=.07,relative=False)
    a=tm.load_mesh(str(f)+'.stl')
    three_mf(str(f)+'.3mf',[(name,128,128,0)],{name:a})
    for m in (a,tm.load_mesh(str(f)+'.3mf')):
        assert m.is_volume and m.body_count==1 and m.euler_number==2-2*holes and np.allclose(m.extents,ext)
        assert abs(m.volume/obj.Volume()-1)<.001
    print(name,ext,len(a.faces),'triangles',holes,'openings')
    return a
if __name__=='__main__':
    p=tray()
    a=export('SP8-A',p,[86,72,7],12)
    export('SP8-Q',sample(),[40,28,3],4)
    export('Bar-witness',box(0,0,1.5,150,10,3,1),[150,10,3],0)
    # Two 8-row bays. Bar ties and cable ties require different paths.
    ass=cq.Assembly(name='SP8_A')
    checks=[]
    for j,y in enumerate([38.1,-38.1],1):
        def put(name,s,c):
            assert s.isValid()
            ass.add(shift(s,0,y,0),name='LI'+str(j)+'_'+name,color=cq.Color(c))
            for v in s.Vertices():assert abs(v.Y)<=36.001
        put('Tray',p,'teal')
        bars=[box(0,s*16,-1.5,150,10,3,1) for s in [-1,1]]
        for i,b in enumerate(bars):put('Bar'+str(i),b,'slategray')
        for name,(shapes,col) in connector().items():
            for i,q in enumerate(shapes if isinstance(shapes,list) else [shapes]):
                w=shift(q,z=3)
                assert w.intersect(p).Volume()<.001
                put(name+str(i),w,'orange' if 'lever' in name else 'lightgray')
        for i,t in itertools.product([-1,1],repeat=2):
            for x,h,w,l,label in [(36,8,6,3,'bar'),(36,24,6,3,'bar'),(13,30,3,6,'lead')]:
                # Full empty tie passage through base plus under-bar approach.
                hole=box(x*i,t*h,1,w,l,10,.75)
                assert all(hole.intersect(b).Volume()<.001 for b in bars+[p])
                g=min(hole.distance(b) for b in bars)
                assert g>=1.499
                checks.append([j,label,i*x,t*h,w,l,round(g,1)])
    assert len(checks)==24 and abs(p.distance(shift(p,0,76.2,0))-4.2)<.001
    ass.save(str(root/'CAD'/'LI1-LI2.step'))
    import csv
    with (root/'Openings.csv').open('w',newline='') as f:
        csv.writer(f).writerows([['LI bay','Use','X mm','Y mm','Width mm','Length mm','Nearest bar gap mm']]+checks)
    print('Two trays, 24 unobstructed passages, 4.2 mm between trays. Fastening and cable motion untested.')
