from controls import controls
from instruments import dial,window,drum
from dock import *
import traceback,sys
def build(p,old):
    k=p['key'];rows=[];failed=[];placements={}
    w,h=p['w'],p['h']
    def new(ref,n,solid,mode,note,count=1):
        try:
            data=binary(solid)
            a=[ref,n,store(data),count,mode,note]
            rows.append(a)
            return a
        except Exception as e:
            print(k,n,'failed',repr(e)[:200],flush=True)
            failed.append(n)
    meta=anchor(p,old,new)
    rows=old+rows
    for index,r in enumerate(p['refs']):
        ref=r[0]
        if ref.startswith('C'):
            q=p['controls'][index]
            x,y=q['x']-w/2,h/2-q['y']
        else:
            service=r[6]=='Rear'
            q0=p['controls'][int(k=='WS-01A' or (k in ['WS-09','PH-vor']and ref=='B01'))]
            kind='dark' if r[3]=='Push NO' else 'bat' if r[3]in ('2 positions','Spring center') else 'selector'
            if k=='PH-vor':kind='cam'
            radius=q0['hole'][0]/2
            side=1 if ((ref=='B02')!=(q0['s']in ['ATT','STBY'])) else -1
            if k=='WS-09':side=-1
            x,y=q0['x']-w/2+side*.75*radius,h/2-q0['y']-.81*radius
            if service:x,y=-w/2-12,0
            if kind=='cam':x,y=q0['x']-w/2,h/2-q0['y']
            q=dict(t=kind,w=11,h=11,hole=[7.3],n=r[2],s='')
        def put(label,solid,z,note,mode='Detail',u=0,v=0,rx=0,num=1):
            name=ref+'-'+label
            if label in ('Light-well','Rear-mask') and not meta['rail']:z-=3
            if label in ('Lamp-frame','Light-well'):
                for hx,hy in meta['holes']:
                    if abs(x-hx)<q['hole'][0]/2+6 and abs(y-hy)<q['hole'][1]/2+6:
                        solid-=up(disc(3.25,hx-x,hy-y),16,-1)
            part=new(ref,name,solid,mode,note,num)
            if part:
                placements[name]=[round(x+u,3),round(y+v,3),round(z,3),rx]
        if k=='FP-04' and ref=='B01':continue
        if k=='FP-30' and ref.startswith('B') or k=='WS-09' and ref in ('B02','B03'):continue
        if r[6]=='Rear':
            bracket=rect(15,32,0,-3,1.7)-disc(3.8)-disc(1.78,0,-14)
            put('Service-bracket',up(bracket,2.5),-17,'Remote test button holder. Mount at an accessible M3 point away from the case.','Service')
        elif ref.startswith('B') and q['t']!='cam':
            discsize=3.83 if q['t']!='bat' else 3.4
            plate=rect(14,25,0,-4,1.85)-disc(discsize)-disc(1.78,0,-12)
            put('Bezel-bracket',up(plate,2.5),-14,'Remote control mount with one M3 hole. Verify the bezel position before deciding between local and remote installation.','Service')
        if q['t']=='dial':dial(k,q,ref,put)
        elif q['t'] in ['window','counter','screen']:window(k,q,ref,put)
        else:controls(k,p,r,q,put)
    meta['poses']=placements
    meta['parts']=rows
    assert not failed,failed
    assert len(set(r[1] for r in rows))==len(rows),k
    for r in p['refs']:
        assert any(r[0]in a[0].split()for a in rows),(k,r[0])
    return meta
if __name__=='__main__':
    out=Path('panels');out.mkdir(exist_ok=True)
    legacy=json.load(open('base.json'))
    errors=0
    for p in db:
        key=p['key'];f=out/(key+'.json')
        if sys.argv[1:] and key not in sys.argv[1:] and ('missing' not in sys.argv or f.exists()):continue
        try:
            meta=build(p,legacy[key])
            f.write_text(json.dumps(meta,indent=1))
            print(key,len(meta['parts']),flush=True)
        except Exception:
            errors+=1
            print('ERROR',key,flush=True);traceback.print_exc()

    if errors:raise SystemExit(1)
