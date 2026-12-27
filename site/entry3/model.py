"""E3 uses the E2 chassis and R3.7 meshes. Millimetres, +Y forward, +Z up."""
import base64
from copy import deepcopy
import json
from pathlib import Path
from struct import iter_unpack, pack, unpack_from
import sys
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "entry"))
from floor import parts, floor, shoe, hinge, yaw
from geometry import items, source

def bounds(index):
    meta, v, _ = items[index]
    xyz = list(zip(*iter_unpack('<3h',base64.b64decode(v))))
    return [(min(a)/meta.get('scale',32), max(a)/meta.get('scale',32)) for a in xyz]

def tray8():
    # Read the released STL directly, using the same 0.01 mm mesh encoding as Hardware B.
    with zipfile.ZipFile(source.parent/'Hardware/SP8-A.zip') as kit:
        raw = kit.read('Print/SP8-A.stl')
    count, = unpack_from('<I',raw,80)
    assert len(raw)==84+count*50 and count*3<65536
    v = bytearray()
    for face in range(count):
        for a in unpack_from('<9f',raw,96+face*50):
            v += pack('<h',round(100*a))
    return base64.b64encode(v).decode(),base64.b64encode(pack('<%dH'%(3*count),*range(count*3))).decode()

def meshes():
    def mesh(name,color,v,f,scale=100):
        items.append([dict(name=name,scale=scale,color=color),v,f])
        return len(items)-1
    with zipfile.ZipFile(source.parent/'Hardware/SnapPanel-Hardware-B.zip') as kit:
        large=[mesh(n,c,v,f) for group,n,c,v,f in json.loads(kit.read('model.json'))
               if group in ['bed','bars','D8-A','D8-B','A6']]
    short=[mesh('Carrier','137d73',*tray8())]
    # Preserve connector handedness. Reuse RI1's bar and plug geometry, remove legacy carrier.
    ri=[(m,v,f) for m,v,f in items if m.get('role')=='wire' and m['tag']=='RI1']
    x,y,_=[sum(axis)/2 for axis in bounds(next(i for i,p in enumerate(items)
           if p[0].get('name')=='Carrier' and p[0].get('tag')=='RI1'))]
    for m,v,f in ri:
        if m['name'] in ['Panel_loop','Home_run','Carrier']: continue
        k=m.get('scale',32)
        local=b''.join(pack('<3h',round(a-k*x),round(b-k*y),c)
                        for a,b,c in iter_unpack('<3h',base64.b64decode(v)))
        short.append(mesh(m['name'],m['color'],base64.b64encode(local).decode(),f,k))
    return large,short

def construct():
    large,short=meshes()
    updated=[]
    # The original sweep reads this list by reference.
    hinge[2]=6
    linked=set("""Main_beam Pivot_hub Beam_head Beam_groove Pivot_cheek Pivot_ear Pivot_axle
        Rotary_assist Arrest_cap Position_mark Landing_saddle Seat_pad Latch_housing Latch_state
        Hinge_shelf Landing_spacer Saddle_return Gusset""".split())
    for p in deepcopy(parts):
        n,b=p['n'],p['b']
        if p.get('ed')=='E1' or n in ('Box_spine','Side_rail'):continue
        if n in linked: b[3]-=38
        if n in ('Hinge_stand','Forward_stand'):
            b[3]-=19
            b[6]-=38
        if n=='Cross_tie':
            b[3:5]=[45,166]
            b[2]={-118:-131,510:486}.get(b[2],b[2])
        if n in ['Aft_bridge','Inner_bridge']:
            # Terminate at the beam's inner face. No overlap with the cross ties.
            b[1]=399 if b[1]>0 else -399
            b[4]=228
        if n=='Wing_land':
            # Leave 14 mm open around each inner stud station for a future receiver.
            # These lands support the wing only. Retention is unresolved.
            lo,hi=b[2]-b[5]/2,b[2]+b[5]/2
            cuts=[402.8,450.4,479,526.6] if p['s']=='L' else [364.7,431.4,459.9,526.6]
            for start,end in zip([lo]+[y+7 for y in cuts],[y-7 for y in cuts]+[hi]):
                updated.append(dict(p,layer='surface',b=['box',b[1],(start+end)/2,112,16,end-start,6]))
            continue
        if n=='Inner_rail':
            b[1]+=1 if b[1]>368 or -368<b[1]<0 else -1
            b[4]=6
        if n=='Seam_join':
            b[1]=459.5 if b[1]>0 else -459.5
            b[4]=15
        if n=='Filler_under': b[2]-=4
        if p['g']=='lift' and (isinstance(b,int) or n in ['Filler','Armrest_pad','Armrest_shell','Wing_land','Deck_seam']):
            p['layer']='surface'
        updated.append(p)
    def add(n,side,b,col,tag='',layer='support',delta=(0,0,0)):
        updated.append(dict(n=n,s=side,b=b,c=col,g='lift',t=tag,layer=layer,r='all',d=delta))
    for sign,side in ((-1,'L'),(1,'R')):
        for u in (470,630):
            add('Rail_wall',side,['box',sign*u,198,84,6,696,60],'166864')
        for u in (475,625):
            add('Strip_lip',side,['box',sign*u,198,94,4,685,4],'166864')
        for y in (-112,174,508):
            add('Trunk_tab',side,['box',sign*476.75,y,90.2,7.5,12,4],'a35327')
        add('Trunk',side,['box',sign*485,198,90.2,9,684,7],'c97029',layer='pack')
    for wing in list(updated):
        if wing['n']!='Wing' or wing['g']!='lift':continue
        x,y,_=[sum(axis)/2+d for axis,d in zip(bounds(wing['b']),wing['d'])]
        side,tag=wing['s'],wing['t']
        outer=tag[1]=='O'
        for idx in large if outer else short:
            m=items[idx][0]
            add(m['name'],side,idx,m['color'],tag,'pack',(x,y,66 if not outer and m['name']=='Carrier' else 0))
        # Each 150 mm bar bears on end seats clear of the ±68.5 mm tie bands.
        for dx in (-74.5,74.5):
            for dy in (-16,16):
                add('Bar_seat',side,['box',x+dx,y+dy,61,5,10,4],'51a79e',tag)
        if not outer:
            for dx in (-36,36):
                for dy in (-16,16):
                    for z in (62.5,69.5):
                        add('Short_band',side,['box',x+dx,y+dy,z,2.5,17,1],'668593',tag,'pack')
                    for offset in (-8,8):
                        add('Short_band',side,['box',x+dx,y+dy+offset,66,2.5,1,6],'668593',tag,'pack')
    return updated

model=construct()
if __name__=='__main__':
    mesh={p['b']:[items[p['b']][0].get('scale',32),*items[p['b']][1:]]
          for p in model if isinstance(p['b'],int)}
    print(json.dumps(dict(items=model,mesh=mesh,hinge=hinge,yaw=yaw,floor=floor,shoe=shoe),separators=(',',':')))
