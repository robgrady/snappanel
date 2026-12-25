"""Run with Python 3 and NumPy. E1 is the blocked-path control for E2."""
from floor import floor, parts, shoe
from sweep import envelopes, parked, interference, window
import numpy as np

boxes=[(d,c,h) for d in parts for c,h in envelopes(d)]

def obstacles(shapes,sign,x,y,z):
    # Strict overlap. Floor contact and tangent faces are allowed.
    lo=np.array([x[0],y[0],z[0]])
    hi=np.array([x[1],y[1],z[1]])
    for d,c,h in shapes:
        a=c*[sign,1,1]
        if np.all(a+h>lo+1e-6) and np.all(a-h<hi-1e-6):
            yield a[0]+h[0],d['n']

def verify(rig,desk,ed,side):
    sign=1 if side=='R' else -1
    active=[p for p in boxes if p[0].get('ed',ed)==ed and p[0]['r'] in ('all',rig,desk)]
    fixed=[p for p in active if p[0]['g'] not in ('hot','lift')]
    deck=[p for p in active if p[0]['g']=='lift' and p[0]['s']==side]
    tray=[p for p in active if p[0]['g']=='hot' and p[0]['s']==side]
    raised=parked(deck,True)
    ready=fixed+raised+parked(tray,False)
    for line in (interference(deck,fixed+tray,True,side),interference(tray,fixed+raised,False,side)):
        assert line[0]==0,(rig,ed,side,'motion')
    z=floor[rig][ed]
    assert abs(min(c[2]-h[2] for d,c,h in ready)-z)<.05, (rig,ed,'ground')
    w,l,t=shoe['size']
    x=(shoe['finish']-w/2,shoe['start']+w/2)
    y=shoe['y']
    # Exact union of all positions of the translating shoe box.
    hits=sorted(obstacles(ready,sign,x,(y-l/2,y+l/2),(z,z+t)),reverse=True)
    # Check the full lane, including overhead hardware, with 1,600 mm height.
    lane=sorted(obstacles(ready,sign,x,shoe['lane'],(z,z+1600)),reverse=True)
    if ed=='E2':
        assert not hits and not lane,(rig,side,hits,lane)
        assert window(ready,sign,z)[0]==378
        # Find fore/aft limits of the low hardware only.
        edge=[]
        for d,c,h in ready:
            if c[0]*sign+h[0]<=x[0] or c[0]*sign-h[0]>=x[1] or c[2]-h[2]>=z+t:continue
            edge.append((c[1]-h[1],c[1]+h[1],d['n']))
        a=max((b,n) for k,b,n in edge if b<=y)
        b=min((k,n) for k,u,n in edge if k>=y)
        result='clear, at shoe height %g to %g mm (%s to %s)'%(a[0],b[0],a[1],b[1])
    else:
        assert hits and lane and abs(hits[0][0]+w/2-shoe['stop'][rig])<.05,(rig,hits)
        result='blocked at %g mm by %s'%(hits[0][0]+w/2,hits[0][1])
    print(ed,rig,desk,side,result)

for config in [('mts','small'),('mts','large'),('sf','sf')]:
    for s in ('L','R'):
        for edition in ('E1','E2'):
            verify(*config,edition,s)
