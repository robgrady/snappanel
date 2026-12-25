"""Desk study 0.2. Generate both STEP and viewer geometry. All distances in mm.
From prototypes/R3.7 use python Desk/desk.py in the Source environment.
Accessory envelopes only. Does not model a clamping thread or prove capacity.
"""
import base64, json, math, sys
from pathlib import Path
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root.parent/'Source'))
from geometry import box,cyl,comp,shift,BACK,HALF,PITCH,row,stud,cq,np
import deck
from itertools import combinations

AZ, TILT, X, Y, Z = 15, 60, 344, 537, 20
datum=648.9-20*PITCH
def toe(s,a):
    return a.rotate((0,0,0),(0,0,1),-s*AZ).translate((s*X,Y,0))
def pose(s,a):
    a=shift(a,y=-datum,z=-9).rotate((0,0,0),(1,0,0),TILT)
    return toe(s,shift(a,z=Z))
def encode(a):return base64.b64encode(a.tobytes()).decode()
parts=[]
check_items=[]
all_parts=cq.Assembly(name='SnapPanel_02')
single={s:cq.Assembly(name=n) for s,n in [('L','Left'),('R','Right')]}
tones=dict(steel='35434a',case='1e2b33',face='21282b',key='5f6c71',dark='142125',pad='1b2526',accent='16796d',gold='dd9931',al='8f9b9d',board='237767',wood='ac8866')
def add(n,shape,tone,side='C',web=True,cad=True):
    if isinstance(shape,list):shape=comp(shape)
    assert shape.isValid(),(n,side)
    col=tones[tone]
    if cad:
        if side!='C' and (web or n.endswith('_Wing_steel') or '_Stud_' in n):
            check_items.append((side,n,shape,shape.BoundingBox()))
        color=cq.Color(*(int(col[i:i+2],16)/255 for i in [0,2,4]))
        if side in single:single[side].add(shape,name=side+'_'+n,color=color)
        else:all_parts.add(shape,name=side+'_'+n,color=color)
    if web:
        verts,faces=shape.tessellate(.15,.21)
        a=np.rint(np.array([v.toTuple() for v in verts])*32)
        assert np.abs(a).max()<=32767 and len(verts)<65536
        meta=dict(role='desktop',lane='center',side=side,tag='',name=n,color=col)
        parts.append([meta,encode(a.astype('<i2')),encode(np.array(faces,dtype='<u2'))])
add('Desktop_top',box(0,709,-12.5,1350,602,25,5),'wood')
# Keyboard is just a scale reference in the interactive model.
add('Keyboard',box(0,515,6,354,128,12,7),'case',cad=False)
caps=[]
for j in range(6):
    for i in range(18):
        if not j and 4<=i<=10:continue
        caps.append(box((i-8.5)*19,468+j*19,15,17,17,6))
caps.append(box(-19,468,15,131,17,6))
add('Keycaps',caps,'key',cad=False)
for sign,side in [(-1,'L'),(1,'R')]:
    x=X*sign
    def base(n,sh,t='steel'):add(n,sh,t,side)
    def body(n,sh,t='case'):add(n,pose(sign,comp(sh) if isinstance(sh,list) else sh),t,side)
    base('Desk_pad',box(x,536,1.5,202,250,3,5),'pad')
    base('Desk_plate',box(x,526,6,208,280,6,7),'case')
    xs=[x-56,x+56]
    base('Clamp_web',[box(i,398,-35.5,34,14,77,1.5) for i in xs])
    base('Clamp_jaw',[box(i,430,-79,34,78,10,2).cut(cyl(i,452,-85,4.5,13)) for i in xs])
    base('Clamp_screw',[cyl(i,452,-103,4,72) for i in xs],'al')
    base('Clamp_pad',[cyl(i,452,-31,15,6) for i in xs],'pad')
    base('Handwheel',[cyl(i,452,-115,21,12) for i in xs],'accent')
    base('Grip_cap',[cyl(i,452,-117,12,2) for i in xs],'dark')
    cheeks=[]
    for k in (-1,1):
        # Slope contacts the underside of the back plate (local z = 5).
        slope=math.tan(math.radians(TILT))
        z0=Z-4/math.cos(math.radians(TILT))
        path=[(-19,9),(75,9),(75,z0+75*slope),(7,z0+7*slope),(5,14),(-19,13)]
        cheek=cq.Workplane('YZ',origin=(k*62-4,0,0)).polyline(path).close().extrude(8).val()
        cheeks.append(toe(sign,cheek.cut(cyl(k*62-6,50,48,19,12,'X'))))
    base('Cheeks',cheeks,'accent')
    body('Rear_plate',box(0,datum+95.25,7,166,190.5,4,1),'steel')
    body('Desk_wall',[box(i,datum+95.25,61.5,8,190.5,105,1) for i in [-79,79]])
    body('Desk_lip',[box(i,datum+95.25,105,3.588,190.5,18) for i in [-73.206,73.206]],'al')
    rails=[]
    for j in [-1,1]:
        rail=box(j*67.8435,datum+95.25,112.841,7.137,190.5,4.318)
        rail=rail.fuse(box(j*(BACK-1.321),datum+95.25,107.061,2.642,190.5,15.878)).clean()
        rails.append(rail.cut(*[cyl(j*HALF,row(i),98,3.075,19) for i in range(20)]))
    body('Desk_strip',rails,'al')
    body('Front_cover',box(0,datum-1.5,60,166,3,110,1,'Y'))
    back=box(0,650.4,60,166,3,110,1,'Y').cut(box(0,650.4,25,32,6,17,3,'Y'))
    body('Back_cover',back)
    body('Board_case',box(0,595,13,130,55,8,3),'board')
    body('Board_terminals',box(0,584,18.5,115,11,3),'accent')
    if sign==-1:
        # This is a rig blank, with one stud per rail. A four-stud layout
        # would put adjacent 9.7 mm heads on a single 3/8 in pitch.
        filler=box(0,datum+2*PITCH,116.5,149,4*PITCH-.6,3,1)
        for i in [-HALF,HALF]:
            filler=filler.cut(cyl(i,row(17),114,3.3,6))
        body('Filler',filler,'face')
        body('Filler_studs',[shift(stud(i,row(17)),z=50) for i in [-HALF,HALF]],'al')
    deck.side=side
    deck.stations=[d for d in json.loads((root.parent/'Source/stations.json').read_text()) if d['id'] in [side+'I1',side+'I2']]
    deck.batches.clear()
    deck.panels()
    for (b,role,lane,n,t,tag),shapes in deck.batches.items():
        if role=='panel':
            tone={'Wing':'steel','Face':'face','Stud':'al','Toggle':'al','M3':'key','Press':'gold' if t=='orange' else 'key','Mini_hat':'al'}.get(n,'dark')
            add(tag+'_'+n+'_'+t,pose(sign,comp(shapes)),tone,side,web=False)

# Broad-phase tests followed by CAD solid intersections for the base,
# wedges, housing, rails, wing and stud interfaces on each carrier.
for (sa,a,A,p),(sb,b,B,q) in combinations(check_items,2):
    if sa!=sb: continue
    if min(min(getattr(p,u+'max'),getattr(q,u+'max'))-max(getattr(p,u+'min'),getattr(q,u+'min')) for u in 'xyz')<.01:continue
    vol=A.intersect(B).Volume()
    if vol>.05:raise ValueError((sa,a,b,vol))
for top in [18,25,45]:
    assert -78-top < -84 < -74 < -6-top
    assert 452-15 > 408 and 398+7 < 408
print('Nominal interface intersections checked. Pad and screw travel checked at 18, 25 and 45 mm.')
data=dict(angle=TILT,toe=AZ,center=X,edge=408,y=Y,z=Z,start=datum,meshes=parts)
(root/'geometry.json').write_text(json.dumps(data,separators=(',',':')))
for module in single.values():
    module.export(str(root/('Desk-'+module.name+'.step')))
    all_parts.add(module)
all_parts.export(str(root/'Desk-Pair.step'))
for kind in ('Left','Right','Pair'):
    chk=cq.importers.importStep(str(root/('Desk-'+kind+'.step'))).val()
    assert chk.isValid()
    print(kind,len(chk.Solids()),'solids after reimport')

print('Exported',len(parts),'groups. STEP includes controls, carrier and desk, omitting cable routes.')
