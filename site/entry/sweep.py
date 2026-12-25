"""Sample component boxes for E1 with NumPy. See README for assumptions."""
import base64
import numpy as np
from geometry import items,geometry,hinge,yaw

def envelopes(d):
    b=d['b']
    if isinstance(b,int):
        m,v,t=items[b]
        a=np.frombuffer(base64.b64decode(v),dtype='<i2').reshape(-1,3)/m.get('scale',32)+d['d']
        if 'inset' in d: a[:,0]-=np.sign(a[:,0])*d['inset']
        if 'reverseY' in d:a[:,1]=d['reverseY']-a[:,1]
        if d['n'].startswith('SF_') and d['s']=='L': a[:,0]*=-1
        # Keep the front and aft tees and all six frame caps separate.
        group_id=np.zeros(len(a),dtype=int)
        if d['n']=='SF_tee': group_id=(a[:,1]>200).astype(int)
        if d['n']=='MTS_cap':
            group_id=(a[:,0]>0).astype(int)+2*(a[:,1]>0)+4*(a[:,2]>0)
        if d['n']=='MTS_base':group_id=(a[:,0]>0).astype(int)
        if d['n'] in ('MTS_pad','MTS_leveler'):group_id=(a[:,0]>0).astype(int)+2*np.digitize(a[:,1],[200,900])
        for block in np.unique(group_id):
            p=a[group_id==block]
            yield (p.min(0)+p.max(0))/2,(p.max(0)-p.min(0))/2
    else:
        size=b[4:] if b[0]=='box' else [b[5] if k==b[0] else b[4]*2 for k in 'xyz']
        yield np.array(b[1:4]),np.array(size)/2

boxes=[(d,c,h) for d in geometry for c,h in envelopes(d)]
def group(rig,g):
    return [(d,c,h) for d,c,h in boxes if d['r'] in rig and d['g'] in g]
def unpack(parts):
    return [np.array(v) for v in zip(*parts)]
def rotation(beam,angle):
    cs,sn=np.cos(np.deg2rad(angle)),np.sin(np.deg2rad(angle))
    if beam:return np.array([[1,0,0],[0,cs,-sn],[0,sn,cs]])
    return np.array([[cs,-sn,0],[sn,cs,0],[0,0,1]])

def move(parts,beam,a):
    data,c,h=unpack(parts)
    p=np.array(hinge if beam else yaw)
    p[0]*=1 if data[0]['s']=='R' else -1
    r=rotation(beam,a if beam or data[0]['s']=='L' else -a)
    return data,(c-p)@r.T+p,h@np.abs(r.T),h,r

def parked(parts,beam):
    d,c,h,*_=move(parts,beam,90)
    return list(zip(d,c,h))

def interference(moving,static,beam,side):
    # SAT with one common axis. Test moving vs stationary, never adjoining rigid parts of one group.
    f,fc,fh=unpack(static)
    hits={}
    far=0
    for a in range(91):
        d,c,h,local_h,r=move(moving,beam,a)
        far=max(far,np.max(np.abs(c[:,0])+h[:,0]))
        for i,j in zip(*np.nonzero(np.all(np.abs(c[:,None]-fc)<(h[:,None]+fh-1e-6),axis=2))):
            if np.any(np.abs((fc[j]-c[i])@r)>=local_h[i]+fh[j]@np.abs(r)-1e-6):continue
            if f[j]['n']=='Pivot_axle' and d[i]['n'] in ['Pivot_hub','Main_beam']:continue
            hits.setdefault((d[i]['n'],f[j]['n']),[]).append(a)
    for k,v in hits.items():print(side,k,min(v),max(v))
    return len(hits),far

def window(parts,sign,level):
    # Rectangular slice from outboard edge of seat to outer side of user hardware.
    obstacles=[]
    for d,c,h in parts:
        x,y,z=c*np.array([sign,1,1])
        if x+h[0]<=240 or x-h[0]>=680 or z+h[2]<=level or z-h[2]>=350:continue
        obstacles.append((y-h[1],y+h[1],d['n']))
    aft=max((b,n) for a,b,n in obstacles if a<250)
    front=min((a,n) for a,b,n in obstacles if b>250)
    return round(float(front[0]-aft[0]),1),aft[1],front[1]

if __name__=='__main__':
    total=0
    for host in ('small','large','sf'):
        rig=['all',host,'mts' if host!='sf' else 'sf']
        fixed=group(rig,['fixed','seat','desk','front'])
        for side in ['L','R']:
            lift=[part for part in group(rig,['lift']) if part[0]['s']==side]
            hot=[part for part in group(rig,['hot']) if part[0]['s']==side]
            upright=parked(lift,True)
            swung=parked(hot,False)
            a,_=interference(lift,fixed+hot,True,side)
            b,far=interference(hot,fixed+upright,False,side)
            total+=a+b
            print(host,side,a+b,'pairs, max |X|',round(far,1),'mm, projected Y spans (mm)',
                  *[window(fixed+upright+swung,1 if side=='R' else -1,level) for level in (-240,-300)])
    if total: raise SystemExit('Review overlaps')

    # Negative control. With the console down, trying to swing first must hit its side rail.
    for side in ('L','R'):
        tray=[p for p in boxes if p[0]['s']==side and p[0]['n']=='Tray_stiffener']
        rail=[p for p in boxes if p[0]['s']==side and p[0]['n']=='Side_rail']
        print('Expected overlap with deck down',side)
        if not interference(tray,rail,False,side)[0]:raise SystemExit('Negative control failed')
