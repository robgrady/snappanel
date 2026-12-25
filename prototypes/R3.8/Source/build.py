"""R3.8 common lift frame. From a repository checkout run python prototypes/R3.8/Source/build.py.
Lengths in mm. Fits are illustrative. Never use these files to rate or fabricate a human-access mechanism.
"""
from pathlib import Path
import sys, os, base64
root=Path(__file__).resolve().parents[1]
ref=root.parent/'R3.7'/'Source'
sys.path.insert(0,str(ref))
from geometry import *
import deck as d, mts, mts_gear
from bridge import bridge
os.chdir(root)
from math import radians,cos,sin,atan2,hypot
PIVOT=-162
Z=-180
NOSE=620
SPAN=NOSE-PIVOT
XW=665
XN=580
parts=[]
def add(n,b,tone='steel',role='fixed',side='C',tag='',reuse=False):
    b=comp(b) if isinstance(b,list) else b
    if not b.isValid():raise ValueError(n)
    parts.append((dict(name=n,role=role,side=side,tag=tag,color=d.colors.get(tone,tone),r38=True,lane='lift'),b,reuse))
def holeplate(x,y,z,w,l,t,p,r):
    return box(x,y,z,w,l,t,5).cut(*[cyl(x+i*p/2,y+j*p/2,z-t/2-1,r,t+2) for i,j in d.product((-1,1),repeat=2)])
def leg(x,y,top):
    z0=-600.5-(Z if side!='C' else 0)
    add('Foot',holeplate(x,y,z0+5,160,160,10,120,5.5),'sea','stand',side)
    h=top-z0-10
    a=box(x,y,top-h/2,60,60,h,3).cut(box(x,y,top-h/2,54,54,h+2,1))
    add('Post',a,'marine','stand',side)
def carrier(s):
    global side
    side=d.side='R' if s>0 else 'L'
    d.batches.clear()
    d.frame(s<0)
    d.panels()
    def local(name,b,c='steel',role='frame',tag='',reuse=False):
        if s<0:b=b.mirror('YZ')
        add(name,b,c,role,side,tag,reuse)
    for (_,k,l,n,c,tag),ls in d.batches.items():
        if k in ['panel','wire'] and n not in ['Drop','Home_run']:
            outer=l=='outer'
            local(n,shift(comp(ls),-206 if outer else 0,29.25-PIVOT-(190.5 if outer else 0)),c,k,tag,True)
        elif (k in ('fixed','index','safe','park','rod','barrel') and l!='outer') or (k=='frame' and n in ('Raise_block','Hinge_head','Nose_head','Index_sector','Eye_bracket')):
            for b in ls:
                local(n,shift(b,y=SPAN-540 if b.Center().y>300 else 0),c,k)
    # Two cross-straps and stand-offs under the central pair of cross tubes.
    for y in (0,260,522,SPAN):
        local('Cross_tube',d.tubeX(-83,83,y,44,28,20),'marine')
    for i in (-1,1):
        local('X_strap',d.beam(260,522,(-62*i,62*i),32 if i==1 else 27,14,4),'sea')
    for x,y in ((62,260),(-62,522)):
        local('Strap_pad',box(x,y,31.5,10,10,5),'brass')
    for h in (-1,1):
        local('Spine',d.tubeY(h*79,-42,846,84,8,60))
        local('Web',box(h*73.206,402,105,3.588,888,18))
        a=box(h*67.8435,402,112.841,7.137,888,4.318).fuse(box(h*(BACK-1.321),402,107.061,2.642,888,15.878)).clean()
        local('Rail_92',a.cut(*[cyl(h*HALF,840.15-(i+.5)*PITCH,98,3.075,19) for i in range(92)]),'silver')
    local('Light_shield',box(81,402,122,4,885,16,1),'dark')
    local('Flood_strip',box(78.35,402,127.5,1.3,872,4),'led')
    if s<0:
        local('Blank_4',box(0,840.15-18*PITCH,118,146,4*PITCH-1,6,1),'black')
    for y in (0,SPAN):
        leg(0,y,-76)
        local('Cap',holeplate(0,y,-73,166,130,6,100,2.6),'alloy','fixed')
    # Outboard arm retains the lower eye on the same post as the pivot.
    local('Damper_stub',d.tubeX(30,119,0,-320,40,40,3),'marine','fixed')
    local('Damper_arm',d.tubeY(99,20,173,-320,40,40,3),'marine','fixed')
def front():
    global side
    side='C'
    for s in (-1,1):
        leg(XW*s,805,200)
        add('Wing_spine',box(433*s,759.5,380,86,31,412,3),'sea','portal')
        add('Center_pad',box(201*s,615,265,98,20,206,3),'marine','portal')
    add('Center_pad',box(0,615,265,110,20,192,3),'marine','portal')
    for x in (-201,0,201):
        add('Return',d.tubeY(x,625,775,238,60,60,3),'sea','portal')
    add('Header',d.tubeX(-695,695,805,238,60,76,3),'marine','portal')
    def collect(n,b,col='marine',role='front',tag=''):
        if role!='display':return
        i=int(tag[1])-1
        if tag[0]=='X':v=([-433,-433,0,433,433][i]-(i-2)*203,-167 if i==2 else -28,[136,-76,-85,-76,136][i])
        else:v=([-201,-201,201,201][i]+279-186*i,-145,[130,20,20,130][i])
        add(n,shift(comp(b) if isinstance(b,list) else b,*v),col,role,'C',tag,True)
    bridge(collect)
    add('Platform',box(0,540,-620.5,1680,1800,40,22),'2D3F46','base')
def context():
    def base(n,b,c='steel',*a):
        if n.startswith('MTS_'):add(n,b,c,'mts','C','',True)
    mts.make(base)
    mts_gear.gear(lambda k,n,b,c:add(n,b,c,'equipment','C',k,True))
    for s in [-1,1]:
        def sf(n,b,c='marine'):add(n,b if s==1 else b.mirror('YZ'),c,'sf','R' if s>0 else 'L')
        sf('Side_rail',box(440,270,-316,32,654,32,2,'Y'))
        for y in (0,540):
            for b in (box(291,y,-188,37,37,224,2),box(344,y,-73,140,36,6),box(357.5,y,-316,133,32,32)):
                sf('Side_support',b)
            sf('Support_foot',box(291,y,-466.25,36,36,268.5,3))
            sf('Seat_link',box(217,y,-350,184,36,36,3,'X'))
        sf('Seat_rail',box(145,270,-316,38,630,32,3,'Y'))
        sf('Device_tray',box(344,270,-66,156,570,8,8),'alloy')
    for k,b in body().items():
        add('Throttle_'+k,shift(b.mirror('YZ'),y=-102,z=-165),dict(grips='dark',switch='alloy',red='red',caps='black',light='ivory',base='steel',case='panel')[k],'mock','L')
    add('Stick_base',cyl(0,162,-144,56,68),'alloy','mock','R')
    for k,b in grip(162).items():
        add('Stick_'+k,shift(b,z=-144),dict(grip='dark',neck='black',black='black',bright='silver',reds='red')[k],'mock','R')
    for s in (-1,1):
        add('Device_spacer',box(0,214 if s<0 else 162,-146.25,102,220 if s<0 else 110,4.5,4),'black','mock','L' if s<0 else 'R')
def pose(m,b,host,angles=(0,0)):
    k,s=m['role'],m['side']
    a=-1 if s=='L' else 1
    if k in ('equipment','mts') and (host=='SimFab' or m['tag']==('small' if host=='Big' else 'large')):return
    if k=='sf' and host!='SimFab':return
    if k=='mock':return shift(b,344*a,66 if s=='L' else 108,86.5) if host=='SimFab' else shift(b,368*a)
    if s=='C' or k=='sf':return b
    deg=angles[0 if s=='L' else 1]
    if k=='safe' and deg or k=='park' and deg!=90:return
    if k in ('panel','wire','frame'):b=turn(b,deg)
    if k=='index' and 0<deg<90:b=shift(b,x=-16*a)
    if k in ('rod','barrel'):
        t=radians(deg);y=60*cos(t)-20*sin(t)-150;z=60*sin(t)+20*cos(t)+270
        ang=math.degrees(atan2(z,y)-atan2(290,-90))
        length=hypot(y,z);q=1-hypot(90,290)/length if k=='rod' else 0
        b=shift(turn(shift(b,y=-150,z=270),ang),y=150+y*q,z=-270+z*q)
    return shift(b,a*(XW if host=='Big' else XN),PIVOT,Z)
def pack():
    enc=lambda x:base64.b64encode(x.tobytes()).decode()
    arr=[]
    for i,(m,b,reuse) in enumerate(parts):
        if reuse:continue
        # Use finer precision where nominal pin clearance is below the viewer grid.
        joint=m['name'] in {'Hinge_head','Nose_head','Seat_receiver','Pivot','Park_safety','Nose_safety'}
        pts,faces=b.copy(mesh=False).tessellate(.001,.055) if joint else b.tessellate(.10,.28)
        xyz=np.array([p.toTuple() for p in pts])
        sc=16 if abs(xyz).max()>=1023 else 32 if not joint or abs(xyz).max()>=250 else 128
        assert abs(xyz).max()*sc<32767 and len(pts)<65536
        arr.append([dict(m,scale=sc),enc(np.rint(xyz*sc).astype('<i2')),enc(np.asarray(faces,dtype='<u2'))])
    (root/'Source/lift.json').write_text(json.dumps(arr,separators=(',',':')))
def export(host,angles,label,subset=''):
    assembly=cq.Assembly(name=label)
    for i,(m,b,_) in enumerate(parts):
        if subset=='Right' and (m['side']!='R' or m['role'] in ('sf','mock')):continue
        if subset=='Front' and (m['side']!='C' or m['role'] not in ('stand','portal','display')):continue
        obj=pose(m,b,host,angles)
        if obj is None:continue
        color=cq.Color(*[int(m['color'][j:j+2],16)/255 for j in (0,2,4)])
        assembly.add(obj,name='_'.join((m['side'],m['role'],m['tag'],m['name'],str(i))),color=color)
    file=str(root/'STEP'/(label+'.step'))
    assembly.export(file)
    back=cq.importers.importStep(file).val()
    assert back.isValid()
    print(label,len(back.Solids()),'valid solids on STEP readback',flush=True)
def design():
    carrier(1);carrier(-1);front();context()
if __name__=='__main__':
    design()
    pack()
    print(len(parts),'CAD groups',flush=True)
    export('Big',(0,0),'Right_module','Right')
    export('Big',(0,0),'Front_bridge','Front')
    export('Big',(0,0),'MTS_Big_closed')
    export('SimFab',(0,90),'SimFab_right_up')
    export('Standard',(90,0),'MTS_Standard_left_up')
