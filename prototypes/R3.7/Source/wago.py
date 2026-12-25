"""RI1 231 trial. Catalog outer dimensions only. Lever travel and 9 mm overlap are assumptions."""
from geometry import *
from functools import lru_cache
from itertools import product
root=Path(__file__).resolve().parent.parent
@lru_cache(None)
def tray():
    a=box(0,0,1.5,66,78,3,4)
    # Window pairs for removable ties at each end. Two more pairs attach to transverse bars.
    for s in (-1,1):
        for t in (-1,1):
            a=a.cut(box(s*13,t*32,1.5,3,6,6,1))
            for y in (9,23):a=a.cut(box(s*26,t*y,1.5,6,3,6,1))
            a=a.fuse(box(s*31.5,t*24,5,3,10,4,1))
    return a.clean()
@lru_cache(None)
def connector(poles=8):
    assert poles in (6,8)
    trim=(8-poles)*5
    # Panel nose receives the projecting socket comb. Simplified latch shapes, no tooling features.
    male=box(0,14.75,7.15,43.2-trim,18.5,14.3,1)
    male=male.fuse(box(0,1,4.2,43.2-trim,9,8.4)).cut(box(0,.5,4.2,41-trim,10,6.6))
    female=box(0,-14.8,7.15,41.6-trim,18.6,14.3,1)
    female=female.fuse(box(0,0,4.2,40.2-trim,11,6))
    pins=[];wires=[];contacts=[];ears=[]
    for s in (-1,1):
        ears.extend([box(s*(24.55-trim/2),-12.7,6,7.5,16.5,12,1),box(s*(24.1-trim/2),.45,6,3,9.9,9,.8)])
    for j in range(poles):
        x=-17.5+trim/2+5*j
        male=male.cut(box(x,16,13,3,5,4,.45),cyl(x,20,6,1.76,6,'Y'))
        female=female.cut(box(x,-13,13,3,5,4,.45),cyl(x,-25,6,1.76,5,'Y'),cyl(x,-4.5,4.2,1.23,11,'Y'))
        pins.append(cyl(x,-3,4.2,.67,8.3,'Y'))
        for i,h in [(1,16),(-1,-13)]:contacts.append(box(x,h,11.15,2.8,4.8,.25))
    return {(f'Panel_231_{600+poles}'):(male,'silver'),'Panel_pins':(pins,'gold'),(f'Loom_231_{100+poles}'):(female,'alloy'),'Loom_levers':(ears,'orange'),'Panel_tools':(contacts[::2],'black'),'Loom_tools':(contacts[1::2],'black')}
def fit(part,cx,y,outer,j,rod):
    def local(name,b,color,z=69):
        part(name,[shift(q,cx,y,z) for q in b] if isinstance(b,list) else shift(b,cx,y,z),color,'wire')
    local('Carrier',tray(),'sea',66)
    local('Supports',[box(0,i,1.5,150,10,3,1) for i in (-16,16)],'marine',63)
    for name,(a,tone) in connector().items():local(name,a,tone)
    for s,title in [(1,'Panel'),(-1,'Loom')]:
        for n,c in enumerate(['gold','ivory']):
            local(title+'_'+('signals' if not n else 'returns'),[rod((5*k-17.5,22*s,6),((5*k-17.5)*.48,35*s,6),.86) for k in range(n,8,2)],c)
    local('Panel_loop',rod((0,35,6),(0,38,28),2.5),'gold')
    if outer:part('Drop',rod((cx,y-35,75),(165,y-35,85),2.6),'gold','wire')
    else:
        u=-46 if j==0 else 46
        part('Home_run',[rod((0,y-35,75),(u,y-35,81),2.5),rod((u,y-35,81),(u,575,81),2.5),rod((u,575,81),(u,575,23),2.5),rod((u,575,23),(u,584,23),2.5)],'gold','wire')
if __name__=='__main__':
    from mf import three_mf
    p='06_WAGO_tray';a=tray()
    st=root/'STEP'/(p+'.step')
    printpath=root/'Print'
    cq.exporters.export(a,str(st))
    a.exportStl(str(printpath/(p+'.stl')),tolerance=.008,angularTolerance=.07,relative=False)
    m=tm.load_mesh(str(printpath/(p+'.stl')))
    assert m.is_volume and m.body_count==1 and m.euler_number==2-24
    assert np.allclose(m.extents,(66,78,7))
    b=cq.importers.importStep(str(st)).val()
    assert b.isValid() and abs(b.Volume()-a.Volume())<.001
    three_mf(printpath/(p+'.3mf'),[(p,128,128,0)],{p:m})
    t=tm.load_mesh(str(printpath/(p+'.3mf')))
    assert t.is_volume and np.allclose(m.extents,t.extents)
    pieces=connector()
    for name,(v,c) in pieces.items():
        for item in v if isinstance(v,list) else [v]:
            assert item.isValid() and item.intersect(shift(a,z=-3)).Volume()<.001
    assert pieces['Panel_231_608'][0].intersect(pieces['Loom_231_108'][0]).Volume()<.001
    print(f'{p} | STEP round trip, STL and 3MF closed single shell | {len(m.faces)} triangles | 66 x 78 x 7 mm | 12 through slots')
    print('Static proxy shapes clear tray. Model seat 60 mm across, plug width 56.6 mm. Unverified lever access, wire paths and engagement. Test by hand with power removed.')
