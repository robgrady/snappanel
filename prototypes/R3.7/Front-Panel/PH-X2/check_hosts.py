"""PH-X2B in both E2 hosts. Run from this repo with numpy and trimesh.
R3.7 world origin, X right, Y forward, Z up. Continuous translation of fixed-orientation
envelopes. Separate seated checks for the four insert parts and mount. Units mm.
"""
from pathlib import Path
import sys,numpy as np,json
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[3]/'site'/'entry'))
from floor import data
from geometry import items
import base64
from sweep import envelopes,move
def part(n,lo,hi):return (n,np.array(lo,dtype=float),np.array(hi,dtype=float))
def intersect(a,b):
    return bool(np.all(np.minimum(a[2],b[2])-np.maximum(a[1],b[1])>.001))
def test():
    beam=part('Beam',[-607,772,289],[607,828,365])
    face=part('Face',[-300,716,248],[-106,722,464])
    alt=part('ALT',[-206.28,722,376.72],[-123.72,832.5,459.28])
    vvi=part('VVI',[-275.5,722,389.5],[-218.5,800.4,446.5])
    cards=part('Paper',[-282,722,256],[-124,722.3,354])
    bezel=part('Bezel and knobs',[-277.17,685.9,376.25],[-123.25,716,459.75])
    hardware=part('Gauge nuts',[-274,722,377],[-124,726.5,459])
    group=[face,alt,vvi,cards,bezel,hardware]
    clamps=[part('Clamp',[x-8,722,271],[x+8,842,383]) for x in [-291,-115]]
    # Separately verified jaw seats and fasteners touch the beam and are excluded from the beam test.
    static=group+clamps
    pulled=[part(k,lo-[0,165,0],hi) for k,lo,hi in group]
    for p in pulled:
        for o in clamps+[beam]:assert not intersect(o,p),(o[0],p[0])
    assert face[2][2]-452==12 and 716+116.5-165<716
    out={}
    for rig,size in [('mts','small'),('mts','large'),('sf','')]:
        n=0
        sweep=[]
        fixed=[]
        for d in data['items']:
            if d.get('ed','E2')!='E2' or d['r'] not in ['all',rig,size]:continue
            if d['g']=='front' and d.get('t')=='X2':continue
            for c,h in envelopes(d):
                p=part(d['n'],c-h,c+h)
                if p[0]=='Forebeam':
                    assert np.allclose(p[1],beam[1]) and np.allclose(p[2],beam[2])
                    continue
                if p[0]=='Front_post' or d['g']=='front' and (p[0].startswith('Pilot_fan') or p[0] in ['Lower_ear','Fan_tab']):
                    # The inventory merges mirrored bodies. Check the triangles before splitting.
                    m,v,t=items[d['b']]
                    a=np.frombuffer(base64.b64decode(v),dtype='<i2').reshape(-1,3)/m.get('scale',32)+d['d']
                    faces=np.frombuffer(base64.b64decode(t),dtype='<u2').reshape(-1,3)
                    assert np.all(np.ptp(np.sign(a[faces,0]),axis=1)==0)
                    for sign in [1,-1]:
                        side=a[a[:,0]*sign>0]
                        fixed.append(part(p[0],side.min(0),side.max(0)))
                    continue
                if d['g'] in ('lift','hot'):sweep.append((d,c,h))
                fixed.append(p)
        fixed.extend([part('X1',[-503,706,248],[-309,772,452]),part('X3',[-97,706,248],[97,772,452]),
          part('Control row',[-370,680,139],[370,750,241])])
        for p in fixed:
            for b in pulled+clamps:
                assert not intersect(p,b),(rig,p,b)
                n+=1
        scans=0
        for side in ('L','R'):
            for tag in ('lift','hot'):
                pieces=[p for p in sweep if p[0]['s']==side and p[0]['g']==tag]
                for a in range(91):
                    d,c,h,*_=move(pieces,tag=='lift',a)
                    for name,lo,hi in static:
                        overlap=(c+h>lo+.001)&(c-h<hi-.001)
                        assert not overlap.all(axis=1).any(),(rig,side,tag,name,a)
                    scans+=1
        out[rig+(' '+size if size else '')]={'static_and_translation_box_pairs':n,'side_motion_poses':scans,'overlaps':0}
    print(out)
    (here/'host-checks.json').write_text(json.dumps(out,indent=2)+'\n')
if __name__=='__main__':test()
