"""Nominal geometric screening for R3.7. Python 3.12, same environment as deck.py."""
from pathlib import Path
import numpy as np, manifold3d as md,trimesh as tm,math,json
from math import sin,cos,hypot,radians
from collections import Counter
src=Path(__file__).resolve().parent
d=src.parent/'mesh'
cat=json.loads((d/'catalog.json').read_text())
def mesh(f):
 t=tm.load_mesh(f)
 v=md.Manifold(md.Mesh(np.asarray(t.vertices,dtype=np.float32),np.asarray(t.faces,dtype=np.uint32)))
 if v.status()!=md.Error.NoError:raise ValueError(f)
 return v
def plus(a):
 assert a
 v=md.Manifold.batch_boolean(a,md.OpType.Add)
 assert v.volume()>0
 return v
def overlap(a,b):return (a^b).volume()>.02
def tube(x,y,z,v,w,r,l,h):
 q=md.Manifold.cylinder(h-l,r,quality=24).translate((0,0,l))
 return q.rotate((-math.degrees(math.atan2(v-y,w-z)),0,0)).translate([x,y,z])
def hydraulic(s,t):
 y=60*cos(t)-20*sin(t);z=60*sin(t)+20*cos(t);length=hypot(y-150,z+270)
 return plus([tube(s*446,150,-270,y,z,11.4,18,249),tube(s*446,150,-270,y,z,5,249,length-12)])
def load(m,tag):
 return {k:mesh(d/(k+'.stl')) for k in cat if m(cat[k]) and cat[k]['lane']!='solo'}
def rough(bodies,x,y,z):
 return {k:v for k,v in bodies.items() if v.bounding_box()[0]<x[1] and v.bounding_box()[3]>x[0] and v.bounding_box()[1]<y[1] and v.bounding_box()[4]>y[0] and v.bounding_box()[2]<z[1] and v.bounding_box()[5]>z[0]}
notes=[];bad=Counter()
def report(t):print(t,flush=True);notes.append(t)
report('R3.7 | Rigid mesh overlap checks in mm | clearances, tolerances and performance still require a physical review.')
def verify(mesh_a,mesh_b,description):
 if overlap(mesh_a,mesh_b):bad[description]+=1
for side,s in [('R',1),('L',-1)]:
 m=load(lambda x:x['side']==side and x['role'] in ['frame','tray','control','lamp','wire','panel'],'moving')
 f=load(lambda x:x['side']==side and x['role']=='fixed','fixed')
 for fn in (src/'Context').glob('R_T_*.stl'):
    obj=mesh(fn)
    if s<0:obj=obj.mirror([1,0,0])
    f[fn.stem]=obj.translate([s*344,0,0])
 f.update(load(lambda x:x['role']=='mts','MTS'))
 # Fixed front and seat separation via the extrema of every moving part
 lim=[min(v.bounding_box()[0]*s if s==1 else -v.bounding_box()[3] for v in m.values()),max(v.bounding_box()[3]*s if s==1 else -v.bounding_box()[0] for v in m.values())]
 seat=max(max(abs(q.bounding_box()[0]),abs(q.bounding_box()[3])) for q in [mesh(fn) for fn in (src/'Context').glob('C_S_*.stl')])
 assert lim[0]>seat
 fixed=plus(list(f.values()))
 idx=next(iter(load(lambda x:x['side']==side and x['role']=='index','index').values()))
 bolt=idx.translate([-16*s,0,0])
 allmoving=list(m.items())
 # Low rear objects and nose block for comparisons with the supports.
 lo={k:v for k,v in m.items() if v.bounding_box()[2]<55}
 rear={k:v for k,v in lo.items() if v.bounding_box()[1]<200}
 near=[k for k in m if cat[k]['name'] in ['Index_sector','Eye_bracket','Hinge_head','Nose_head','Raise_block','USB_shelf']]
 # Pin-in-socket and sector checks use the same faceted convention.
 sector=next(v for k,v in m.items() if cat[k]['name']=='Index_sector')
 for deg in [0,90]:
    verify(sector.rotate([deg,0,0]),idx,side+' index hole '+str(deg))
 support=plus([fixed,bolt])
 report(side+' | loaded '+str(len(m))+' moving groups. Seat envelope lateral gap %.2f mm.'%(lim[0]-seat))
 # The projection of all moving solids is bounded by the profile. Quick broad phase against the stationary group.
 checklist={k:v for k,v in m.items() if v.bounding_box()[1]<21 or v.bounding_box()[2]<55}
 mn,maxe,maxy=0,0,0
 for a in np.linspace(0,90,181):
    r=[float(a),0,0];t=radians(a)
    cs,sn=cos(t),sin(t)
    h=hydraulic(s,t)
    for key,v in checklist.items():
        q=v.rotate(r);b=q.bounding_box()
        if b[2]<21 and b[1]<626 and b[4]>-95:
            verify(q,support,side+' moving to support '+key)
        if b[0]<s*446+12 and b[3]>s*446-12 and b[1]<164 and b[4]>-35 and b[2]<78 and cat[key]['name']!='Eye_bracket':
            verify(q,h,side+' moving to cylinder '+key)
    for k,v in allmoving:
        x,y,z,u,vv,w=v.bounding_box()
        maxe=max(maxe,vv*sn+w*cs);mn=min(mn,y*cs-w*sn);maxy=max(maxy,vv*cs-z*sn)
        if k not in checklist and y*sn+z*cs<21:raise ValueError(k)
        if k not in checklist and x<s*446+12 and u>s*446-12 and y*sn+z*cs<78:
            verify(v.rotate(r),h,side+' top to cylinder '+k)
 assert maxy<667
 report(side+' | 181 positions at 0.5 degrees. Conservative moving limits from pivot, rear %.1f, top %.1f, forward %.1f.'%(mn,maxe,maxy))
 for role,deg in [('safe',0),('fixed',0),('park',90)]:
    group=load(lambda x:x['side']==side and (x['role']==role if role!='fixed' else x['name']=='Pivot'),'pin')
    key,pin=next(iter(group.items()))
    fixed_candidates={k:v for k,v in f.items() if k!=key}
    h=hydraulic(s,radians(deg))
    objects={**fixed_candidates,**{k:v.rotate([deg,0,0]) for k,v in m.items()},'damper':h,'index':idx}
    y=pin.bounding_box()[1];u=pin.bounding_box()[4];x=pin.bounding_box()[0];xx=pin.bounding_box()[3]
    candidates=rough(objects,[x+min(0,s*120),xx+max(0,s*120)],[y,u],[-11,11])
    for step in range(0,121,2):
        q=pin.translate([s*step,0,0])
        for k,v in candidates.items():verify(q,v,side+' '+role+' withdrawal '+k)
 report(side+' | Nose safety, rear pivot and upright parking pin sampled at 2 mm increments over 120 mm outward.')
report('Cylinder center distances calculated from (150,-270) and rotating (60,20). %.2f to %.2f mm.'%(math.hypot(90,290),math.hypot(170,330)))
report('0.02 cubic mm threshold. Includes rigid console and SimFab context and MTS supporting geometry in the same obstacle set. Damper approximated by body and exposed rod, excluding eyes and clevis joints. Pin checks exclude hands, tools, cables and flexible parts. Accessory envelopes and ergonomic reach need a physical test. No calculated strength, fatigue, automatic locking, speed or human clearance.')
report('Issues in sampled pairs = '+str(dict(bad)))
if bad:raise ValueError('Review findings')
(src.parent/'Checks'/'Motion.txt').write_text('\n'.join(notes)+'\n')
