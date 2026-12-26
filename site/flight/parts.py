"""Make T1 removable instrument cassettes and their exact display contours."""
from records import *
from shapely.geometry import LineString
from shapely import affinity
from itertools import combinations
from hashlib import sha256
from pathlib import Path
import shapely,os,sys,json,concurrent.futures
disk=lambda r,x=0,y=0:Point(x,y).buffer(r,quad_segs=20)
def rect(w,h,r=0):
    a=box(-w/2,-h/2,w/2,h/2)
    return a.buffer(-r).buffer(r,quad_segs=5) if r else a
def lines(a):
    def loop(e):return [[round(x,4),round(y,4)]for x,y in list(e.coords)[:-1]]
    return [loop(a.exterior)]+[loop(i) for i in a.interiors]
def faces(m):
    solids={};entries=[];checks=[]
    def add(ref,name,a,z,d,col,step,x=0,y=0,angle=0,role=''):
        assert not a.is_empty and a.geom_type=='Polygon' and a.is_valid and a.area>1,(m['key'],ref,name,a.geom_type,a.area)
        paths=lines(a)
        sig=sha256(json.dumps([paths,d]).encode()).hexdigest()[:18]
        solids[sig]=dict(paths=paths,d=d)
        entries.append(dict(code=ref+'-'+name,shape=sig,z=z,x=x,y=y,angle=angle,color=col,stage=step,role=role))
        actual=affinity.translate(affinity.rotate(a,angle,origin=(0,0)),x,y)
        checks.append((actual,z,z+d,ref+'-'+name))
    front=Polygon(m['perimeter'])
    holes=[disk(1.75,x,y) for x,y in m['fix']]
    face=front
    for a in holes:face=face.difference(a)
    rear=face
    for c in m['controls']:face=face.difference(cut(c))
    add('A01','Carrier',face,-3,3,'plate',0,role='Match all four M3 points. Keep the top edge marked.')
    # Rear plate sits behind the device samples on standoffs. Open slots carry
    # the loom to the solder board. The full outline is the mounting template.
    w,h=m['w'],m['h']
    seat=rear.buffer(-4)
    for a in holes:seat=seat.difference(a.buffer(4))
    size=min(42,w*.37)
    for x in [w*.29,w*.71]:
        for y in [h*.28,h*.72]:
            v=affinity.translate(rect(size,5,2),x,y)
            if seat.contains(v):rear=rear.difference(v)
    m['pcb']=None
    if w>=97 and h>=36:
        for y in [h*.5,h*.35,h*.65]:
            if not front.contains(affinity.translate(rect(89,23),w/2,y)):continue
            pts=[disk(1.7,w/2+x,y) for x in (-40,40)]
            if not all(rear.contains(a.buffer(1.4)) for a in pts):continue
            m['pcb']=[w/2,round(y,3)]
            for i,a in enumerate(pts):
                rear=rear.difference(a)
                add('M0'+str(i+1),'Board-post',disk(3.5)-disk(1.7),-43,9,'ivory',-3,a.centroid.x,a.centroid.y,role='9 mm insulating post for the 80 mm board pattern.')
            break
    add('A02','Bridge',rear,-34,3,'tray',-2,role='Rear bridge. Face-to-bridge gap is 28 mm for this passive test.')
    for i,(x,y) in enumerate(m['fix']):
        add('P0'+str(i+1),'Spacer',disk(3.4)-disk(1.8),-31,28,'graphite',-1,x,y,role='28 mm spacer. Use M3 hardware. Confirm actual grip before assembly.')
    for i,c in enumerate(m['controls']):
        ref='C%02d'%(i+1)
        t=c['t'];q=c['hole'];x,y=c['x'],c['y'];w,h=c['w'],c['h'];u=q[0];r=w/2
        def create(n,a,z,d,col,step,ang=0,note=''):
            add(ref,n,a,z,d,col,step,x,y,ang,note or c['n']+' / '+n.replace('-',' '))
        if t=='dial':
            # Separate annular barrel, face, retaining ring, insert and moving samples
            rr=u/2
            create('Barrel',disk(rr-.38)-disk(rr-2),-16,16,'tray',-1)
            create('Flange',disk(r-.3)-disk(rr-2),0,3,'hood',1)
            create('Retainer',disk(r-1.4)-disk(rr-.4),3,2,'black',2)
            electronic=c['s'] in ['TID','RWR','ATT','TOTAL']
            create('Scale',disk(rr-2.4)-(disk(1.35) if not electronic else Polygon()),-2,2,'black',1)
            if not electronic:
                for j,ang in enumerate(angles(c['s'])):
                    length=(rr-4.5)*(1 if j==0 else .69)
                    a=Polygon([(-1.28,3),(-1.16,-length+4),(0,-length),(1.16,-length+4),(1.28,3)]).union(disk(2.6)).difference(disk(1.3))
                    create('Pointer-'+str(j+1),a,.55+j*1.25,.9,['white','amber','red'][j],2+j,ang,'Pivot witness. Fit loose on a 2 mm test pin. Check sweep.')
            create('Rear-stop',disk(rr-.65)-disk(max(4,rr-5)),-18,2,'tray',-2)
        elif len(q)==2:
            a,b=q
            # The rear slip gauge works inside the aperture. Separate perimeter
            # and inlay pieces keep the line art out of the printable mesh.
            create('Backer',rect(a-.6,b-.6,.6),-5,4,'black',-1)
            outer=rect(min(w-.25,a+2.7),min(h-.25,b+2.7),1.05)
            inner=rect(a-.6,b-.6,min(1.5,min(a,b)*.2))
            if t=='screen':inner=rect(a-1,b-1,min(8,min(a,b)*.14))
            create('Lip',outer-inner,0,5 if t in ['screen','bank','scale','tape'] else 2.6,'hood',1)
            if t in ('gear','handle','brake','stripe','rocker','wheel','digit','trim'):
                create('Lever',rect(a-1.55,b-1.55,.8),-.75,10,'red' if t=='brake' else 'graphite',2)
                if t in ('gear','handle'):
                    create('Grip',rect(22,11,4),9.25,11,'ivory',3)
        else:
            rotary=t in ('dual','silver','knob','selector','star','trim')
            toggle=t in ('bare','guard','bat','paddle','taxi')
            outer=min(max(u/2+1.3,r-.3),7.6)
            if min(w,h)>=8 and outer-u/2>.82:
                create('Seat',disk(outer)-disk(u/2),0,2,'steel',1)
            stem=min(u/2-.4,2.6)
            create('Stem',disk(stem),-7,10,'silver',1,note='Static fit spindle. Substitute the measured device for a working assembly.')
            if rotary:
                r=min(r-.35,9.6)
                a=Polygon([((r-.65*(j%2))*math.cos(j*math.pi/24),(r-.65*(j%2))*math.sin(j*math.pi/24)) for j in range(48)])
                create('Skirt',a,3,8,'ring' if t!='silver' else 'steel',2)
                create('Grip',rect(5,r*1.72,1.2) if t=='selector' else disk(r*(.55 if t=='dual' else .81)),11,7 if t=='dual' else 3,'cream' if t=='silver' else 'graphite',3,c['a'])
            elif toggle:
                create('Shaft',disk(1.8),3,11,'silver',2)
                create('Tip',rect(7,4,.8) if t=='paddle' else disk(2.8),14,6,'ivory' if t!='bare' else 'steel',3)
                if t=='guard':
                    a=rect(w-.5,h-.5,1.2)-rect(w-3,h-3,.65)
                    create('Guard',a,2,19,'red',3)
                    create('Guard-lid',rect(w-.5,h-.5,1),21,2,'red',4)
            else:
                create('Head',rect(w-.6,h-.6,.8) if t=='key' else disk(r-.35),3,5,'red' if t=='redcap' else 'amber' if t=='light' else 'graphite',2)
    bad=[]
    for (a,b,c,n),(aa,bb,cc,nn) in combinations(checks,2):
        z=min(c,cc)-max(b,bb)
        if z>.0001 and a.intersects(aa) and a.intersection(aa).area*z>.002:bad.append((n,nn,round(a.intersection(aa).area*z,2)))
    if bad:print(m['key'],bad,flush=True)
    m['intersections']=bad
    m['pairs']=len(checks)*(len(checks)-1)//2
    m['pieces']=entries
    return solids
def angles(t):
    return {'CLOCK':[-30,54,200],'VVI':[-78],'KNOTS':[117],'ALT':[129,-42],'RAD ALT':[32],'HYD':[-54,47],'OIL':[-28,32],'NOZ':[-71,67],'BRAKE':[56,-51],'G':[22,-33,77],'BDHI':[48,209],'LOX':[-32],'CABIN':[21]}.get(t,[32])
def export(job):
    import numpy as np, trimesh as tm
    sig,d=job
    file=Path('mesh')/sig
    if file.with_suffix('.3mf').exists():return
    outer,*inner=d['paths']
    poly=Polygon(outer,inner)
    assert poly.is_valid,(sig,shapely.is_valid_reason(poly))
    t=tm.creation.extrude_polygon(shapely.affinity.scale(poly,1,-1,origin=(0,0)),d['d'],engine='manifold')
    t.apply_translation(-t.bounds[0]);t.export(file.with_suffix('.stl'))
    mesh=tm.load_mesh(file.with_suffix('.stl'))
    assert mesh.is_volume and mesh.body_count==1 and min(mesh.bounds[0])>-.001,(sig,mesh.is_volume,mesh.body_count)
    mesh.export(file.with_suffix('.3mf'))
    assert tm.load_mesh(file.with_suffix('.3mf')).is_volume
def stamp(job):
    import cadquery as cq
    sig,d=job
    file=Path('mesh')/(sig+'.step')
    if file.exists():return
    def wire(pts):return cq.Wire.makePolygon([cq.Vector(x,-y,0) for x,y in pts],close=True)
    a,*b=[wire(ps) for ps in d['paths']]
    body=cq.Solid.extrudeLinear(a,b,cq.Vector(0,0,d['d']))
    assert body.isValid(),sig
    body.exportStep(str(file))
if __name__=='__main__':
    catalog={}
    for key,m in allpanels.items():
        if key not in ['vdi','hsd']:catalog.update(faces(m))
    print(len(catalog),'unique parts',flush=True)
    Path('mesh').mkdir(exist_ok=True)
    for name,data in [('items',allpanels),('geometry',catalog)]:Path(name+'.json').write_text(json.dumps(data,separators=(',',':')))
    if 'fast' not in sys.argv:
        assert not any(m.get('intersections') for m in allpanels.values())
        with concurrent.futures.ProcessPoolExecutor(5) as pool:
            list(pool.map(export,catalog.items(),chunksize=4));print('STL and 3MF verified',flush=True)
            list(pool.map(stamp,catalog.items(),chunksize=4));print('STEP exported',flush=True)
