"""Check both web inventories in mm. python Source/verify.py from R3.8 or any directory."""
from pathlib import Path
import numpy as np, trimesh as tm, manifold3d as md
import json,re,base64
from math import sin,cos,hypot,atan2,degrees,radians
root=Path(__file__).resolve().parents[1]
old=root.parent/'R3.7'
inventory=json.loads(re.search(r'id=inventory>(.*?)</script>',(old/'SnapPanel-R37-Cockpit.html').read_text(),re.S)[1])
inventory.extend(json.loads((root/'Source/lift.json').read_text()))
lines=[]
def say(line):
    print(line,flush=True)
    lines.append(line)
def box(p):
    return np.r_[p.min(0),p.max(0)]
def candidate(a,b):
    return np.all(np.minimum(a[3:],b[3:])-np.maximum(a[:3],b[:3])>.04)
host={k:[] for k in ['SimFab','Standard','Big']}
side={k:[] for k in 'LR'}
portal=[]
for m,vertices,faces in inventory:
    def unpack(v,t):return np.frombuffer(base64.b64decode(v),dtype=t).reshape(-1,3)
    pts=unpack(vertices,'<i2')/m.get('scale',32)
    tri=unpack(faces,'<u2')
    role,n,s,t=m['role'],m['name'],m['side'],m['tag']
    sign=-1 if s=='L' else 1
    def obstacle(key,p,lo=0,hi=0):
        q=box(p);q[1]+=lo;q[4]+=hi
        host[key].append((n,q))
    if role=='mts' and n.startswith('MTS_') or role=='equipment':
        k=m.get('option','')
        for h in ['Standard','Big']:
            if k==('small' if h=='Big' else 'large'):continue
            obstacle(h,pts,*((-70,120) if k.startswith('hot') else (0,160) if k in ['slider','small','large'] else (0,0)))
    elif role=='host':
        if s=='C':
            for key in host:obstacle(key,pts)
        else:
            for a in [1,-1]:obstacle('SimFab',(pts+[344,0,0])*[a,1,1])
    elif role=='mock':
        for h in ['Standard','Big']:obstacle(h,pts+[sign*368,0,0],-70,120)
        obstacle('SimFab',pts+[sign*344,66 if s=='L' else 108,86.5])
    elif role=='sf':obstacle('SimFab',pts)
    elif role=='display':
        i=int(t[1])-1
        if t[0]=='X':v=([-433,-433,0,433,433][i]-(i-2)*203,-167 if i==2 else -28,[136,-76,-85,-76,136][i])
        else:v=([-201,-201,201,201][i]+279-186*i,-145,[130,20,20,130][i])
        portal.append((t+n,box(pts+v)))
    elif m.get('r38'):
        if s=='C':
            if role!='base':portal.append((n,box(pts)))
        else:side[s].append((role,n,pts,tri))
    elif role in ['wire','panel'] and t and t[1] in 'IO' and n not in ['Drop','Home_run']:
        outer=t[1]=='O'
        side[s].append((role,n,pts+[-sign*(550 if outer else 344),.75 if outer else 191.25,0],tri))
say('R3.8 | Nominal web meshes in mm | original 16-panel load and nine glass-layout front bays')
say('MTS March 2025 + HOTAS left and right at 160–350, desk slide 0–160, monitor and sample screen. SimFab #13 proxy plus R3.7 reference tubes. Includes seat and sample controls.')
say('Intervals enclose all translated positions. Pivot rotation about X leaves lateral bounds unchanged.')
for h,items in host.items():
    for n,q in portal:
        for other,b in items:
            assert not candidate(q,b),(h,n,other,q,b)
    axis=665 if h=='Big' else 580
    maxw=max(max(abs(b[0]),abs(b[3])) for _,b in items)
    # Include the retracted index bolt. Pin removal goes outboard.
    minw=min(axis+np.min(p[:,0]*(1 if s=='R' else -1))-(16 if role=='index' else 0) for s in side for role,n,p,f in side[s])
    assert minw>maxw and minw<axis
    say('%s | X = ±%d | host half-width %.2f | innermost lift hardware %.2f | lateral separation ≥ %.2f | fixed bridge vs host boxes clear'%(h,axis,maxw,minw,minw-maxw))
def solid(p,f):
    g=tm.Trimesh(p,f)
    m=md.Manifold(md.Mesh(np.asarray(g.vertices,np.float32),np.asarray(g.faces,np.uint32)))
    assert m.status()==md.Error.NoError
    return m
def check(a,b,desc):
    vol=(a^b).volume()
    assert vol<=.05,(desc,vol)
def ram(a,t):
    dy=60*cos(t)-20*sin(t)-150;dz=60*sin(t)+20*cos(t)+270
    def bar(r,z1,z2):
        return md.Manifold.cylinder(z2-z1,r,quality=32).translate((0,0,z1)).rotate((-degrees(atan2(dy,dz)),0,0)).translate([a*102,150,-270])
    return bar(11.4,18,249)+bar(5,249,hypot(dy,dz)-12)
for k,parts in side.items():
    a=1 if k=='R' else -1
    moving=[];fixed=[];pins={}
    for role,n,p,f in parts:
        if role in ['rod','barrel']:continue
        b=box(p)
        if role in ['frame','wire','panel']:
            moving.append((n,b,solid(p,f) if b[2]<55 or b[1]<21 and b[0]*a>=88 else None,p))
        elif role in ['index','safe','park'] or n=='Pivot':pins[n]=solid(p,f)
        else:fixed.append((n,solid(p,f)))
    supports=md.Manifold.batch_boolean([x for _,x in fixed]+[pins['Pivot']],md.OpType.Add)
    bolt=pins['Index_bolt']
    combined=supports+bolt.translate([-16*a,0,0])
    reaches=[];zmax=[];miny=[];front=[]
    for deg in np.arange(181)/2:
        t=radians(deg);c,s=cos(t),sin(t)
        cyl=ram(a,t)
        check(cyl,combined,(k,'support and damper',deg))
        for n,b,m,p in moving:
            x,y,z,u,v,w=b
            zlow=y*s+z*c;zhigh=v*s+w*c
            ylow=y*c-w*s;yhigh=v*c-z*s
            reaches.append(yhigh-162);zmax.append(zhigh-180);miny.append(ylow-162)
            if zhigh-180>=172:front.append(yhigh-162)
            if zlow<21 and ylow<848 and yhigh>-113:
                obj=(m if m is not None else solid(p,next(ff for _,_,pp,ff in parts if pp is p))).rotate((deg,0,0))
                check(obj,combined,(k,n,'fixed interface',deg))
                if deg in (0,90):
                    check(obj,bolt,(k,n,'index',deg))
                    check(obj,pins['Park_safety' if deg else 'Nose_safety'],(k,n,'safety pin',deg))
            if min(x*a,u*a)<114 and max(x*a,u*a)>90 and n!='Eye_bracket' and ylow<164 and yhigh>-35 and zlow<78:
                check(m.rotate((deg,0,0)),cyl,(k,n,'damper',deg))
    # Certified only as a bound on these envelopes. Fixed posts and shoe begin at Y=725.
    # Nearer wing instruments and back strips start at Z=172; central modules stay inside ±292.
    assert max(reaches)<725 and max(front)<677 and min(miny)>-360
    for n,b in portal:
        assert b[1]>=725 or (b[1]>=677 and b[2]>=172) or max(abs(b[0]),abs(b[3]))<292,(n,b)
    say('%s | %d moving groups | 181 poses at 0.5°. World bounds Y %.1f to %.1f, Z max %.1f. At wing height Y ≤ %.1f vs Y ≥ 677. No sampled interference with supports, working cylinder, front bridge or indexed ends.'%(k,len(moving),min(miny),max(reaches),max(zmax),max(front)))
    for name,deg in [('Pivot',0),('Park_safety',90),('Nose_safety',0)]:
        pin=pins[name]
        targets=[x for _,x in fixed]+[bolt,ram(a,radians(deg))]
        if name!='Pivot':targets.append(pins['Pivot'])
        for n,b,m,p in moving:
            low=b[1 if deg else 2]
            if low>11:continue
            if m is None:m=solid(p,next(ff for _,_,pp,ff in parts if pp is p))
            targets.append(m.rotate([deg,0,0]))
        group=md.Manifold.batch_boolean(targets,md.OpType.Add)
        for j in range(0,121,2):check(pin.translate([a*j,0,0]),group,(k,name,deg,j))
    say(k+' | Release-pin extraction sampled every 2 mm through 120 mm outboard, one pin at a time with the carrier supported.')
say('Eye-center range %.2f to %.2f. No force, speed or dynamic model. Body radius 11.4 and exposed rod radius 5, joint eyes excluded.'%(hypot(90,290),hypot(170,330)))
say('Thresholds 0.04 mm for box overlap, 0.05 mm³ for mesh intersection. Excludes host-to-host contacts, internal part pairs, accessory motion or removal, cables, guards, anchor design, deformation, hands, reach and human entry. This is a geometry study only.')
(root/'Checks/Motion.txt').write_text('\n'.join(lines)+'\n')
