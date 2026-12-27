"""Run with Python 3 and NumPy. All checks read the exact E3 scene."""
import contextlib
import io
import numpy as np
from model import model,parts,hinge,shoe,floor
from sweep import envelopes,parked,interference,window

def boxes(parts):
    return [(d,c,h) for d in parts for c,h in envelopes(d)]

def gap(a,b):
    # Largest separating coordinate. Negative only if all three axis projections overlap.
    return float(np.max(abs(a[1]-b[1])-a[2]-b[2]))

def spans(obj): return obj[1]-obj[2],obj[1]+obj[2]

scene=boxes(model)
packs=[a for a in scene if a[0].get('layer')=='pack']
supports=[a for a in scene if a[0]['g']=='lift' and a[0].get('layer')!='pack']
carriers=[a for a in packs if a[0]['n']=='Carrier']
tags={s+l+str(i+1) for s in 'LR' for l,count in [('I',2),('O',6)] for i in range(count)}
assert len(carriers)==16 and {p['t'] for p,c,h in carriers}==tags
def selected(rows,n):return [a for a in rows if a[0]['n']==n]
assert len(selected(packs,'Supports'))==16 and len(selected(packs,'Panel_231_608'))==28
assert len(selected(packs,'Panel_231_606'))==12
assert len(selected(supports,'Bar_seat'))==64
# Compare each rigid payload with the complete lifting frame, and all adjacent loads.
minimum={}
for a in packs:
    p,c,h=a
    for b in supports+packs:
        name=b[0]['n']
        if b[0].get('layer')=='pack' and p['t']==b[0]['t']:continue
        g=gap(a,b)
        assert g>=-1e-5,(p['t'],p['n'],name,g)
        if p['n']=='Supports' and name=='Bar_seat' and p['t']==b[0]['t']: continue
        if p['n']=='Trunk' and name=='Trunk_tab': continue
        minimum[name]=min(minimum.get(name,1e5),g)

# Rigid interfaces must touch at the intended planes. Vent and face trim are graphics.
for side in ('L','R'):
    frame=[a for a in supports if a[0]['s']==side]
    beam,=selected(frame,'Main_beam')
    ties=selected(frame,'Cross_tie')
    for b in ties+selected(frame,'Aft_bridge')+selected(frame,'Inner_bridge'):
        assert abs(gap(b,beam))<1e-5
    for b in selected(frame,'Aft_bridge')+selected(frame,'Inner_bridge'):
        assert min(gap(b,q) for q in ties)>0
    trunk,=[a for a in selected(packs,'Trunk') if a[0]['s']==side]
    for b in selected(frame,'Trunk_tab'):
        assert abs(gap(trunk,b))<1e-5
        assert min(abs(gap(b,q)) for q in selected(frame,'Rail_wall'))<1e-5
    for b in selected(frame,'Wing_land'):
        assert min(abs(gap(b,q)) for q in selected(frame,'Inner_rail'))<1e-5
        for q in selected(frame,'Stud'):
            if q[0]['t'][1]!='I':continue
            # Split the compound mesh at each panel center to test the two slots independently.
            from model import items,base64
            m,v,_=items[q[0]['b']]
            xyz=np.frombuffer(base64.b64decode(v),dtype='<i2').reshape(-1,3)/m.get('scale',32)+q[0]['d']
            for mask in (xyz[:,1]<q[1][1],xyz[:,1]>q[1][1]):
                lo,hi=xyz[mask].min(0),xyz[mask].max(0)
                assert gap(b,(q[0],(lo+hi)/2,(hi-lo)/2))>2
assert min(minimum.values())>=1.99
for tag in sorted(tags):
    one=[a for a in packs if a[0]['t']==tag]
    carrier,=selected(one,'Carrier')
    bars,=selected(one,'Supports')
    target=[146,110,6] if tag[1]=='O' else [86,72,7]
    assert np.allclose(2*carrier[2],target,atol=.02)
    assert np.allclose(2*bars[2],[150,42,3],atol=.02)
    assert abs(gap(bars,carrier))<.001
    for seat in [a for a in supports if a[0]['n']=='Bar_seat' and a[0]['t']==tag]:
        assert abs(gap(bars,seat))<1e-5
        assert abs(abs(bars[1][1]-seat[1][1])-16)<.001
        assert abs(abs(bars[1][0]-seat[1][0])-74.5)<.001
        assert min(abs(gap(seat,wall)) for wall in supports if wall[0]['n'] in ('Inner_rail','Rail_wall'))<1e-5
    # Project the fastener head's 5 mm depth below the lowest wrap, as a conservative
    # vertical allowance over the whole width between shelves. No claim about latch access.
    bottom=bars[1][2]-bars[2][2]-1-5
    assert bottom==57
    for name in ('Cross_tie','Inner_bridge','Aft_bridge'):
        assert min(bottom-spans(b)[1][2] for b in selected(supports,name))>=3
print('Minimum separating axis gaps against the lifting assembly, mm (exclude intended contacts)')
for key,val in sorted(minimum.items()):
    if val<30: print(f'{key:25s} {val:6.1f}')

# Negative controls use original E1/E2 members in the same coordinate frame.
baseline=boxes(parts)
for tag,obstacle in [('LO1','Main_beam'),('RO1','Side_rail'),('LI2','Filler_under'),('RO2','Cross_tie')]:
    carrier,=[a for a in carriers if a[0]['t']==tag]
    probe=carrier if obstacle!='Cross_tie' else next(a for a in packs if a[0]['t']==tag and a[0]['n']=='LoomTie')
    g=min(gap(probe,a) for a in selected(baseline,obstacle))
    assert g<0,(tag,obstacle,g)
    print(f'E2 control · {tag} vs {obstacle} · projected overlap {abs(g):.1f} mm')

for desk in ('small','large','sf'):
    rig='sf' if desk=='sf' else 'mts'
    active=[a for a in scene if a[0]['r'] in ('all',desk,rig)]
    fixed=[a for a in active if a[0]['g'] not in ('lift','hot')]
    for side,sign in [('L',-1),('R',1)]:
        lift=[a for a in active if a[0]['s']==side and a[0]['g']=='lift']
        hot=[a for a in active if a[0]['s']==side and a[0]['g']=='hot']
        up=parked(lift,True)
        ready=fixed+up+parked(hot,False)
        assert interference(lift,fixed+hot,True,side)[0]==0
        count,far=interference(hot,fixed+up,False,side)
        assert count==0
        with contextlib.redirect_stdout(io.StringIO()):
            assert interference(selected(hot,'Tray_stiffener'),selected(lift,'Rail_wall'),False,side)[0]>0
        low=floor[rig]['E2']
        def lane(y,z):
            lo=np.array([240,y[0],low])
            hi=np.array([890,y[1],low+z])
            return [p['n'] for p,c,h in ready if np.all(c*[sign,1,1]+h>lo+1e-6) and np.all(c*[sign,1,1]-h<hi-1e-6)]
        assert not lane([150,450],110)
        assert not lane(shoe['lane'],1600)
        width,back,front=window(ready,sign,-240)
        assert width==378
        print(f'{desk} {side} · lift + yaw 0–90° · 0 pair hits · wrong order blocked · parked {width:g} mm · max HOTAS |X| {far:.1f} mm')
