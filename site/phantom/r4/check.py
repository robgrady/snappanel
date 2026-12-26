"""Read exported STL triangles, including the R1, R2 and R3 source files. Verify the mounted interface."""
from solids import *
import csv
from collections import Counter
from itertools import combinations
records={f.stem:json.loads(f.read_text()) for f in sorted(Path('panels').glob('*.json'))}
assert len(records)==135
info={}
@lru_cache(maxsize=200)
def solid(d):
    raw=(mesh/(d+'.stl')).read_bytes()
    assert hashlib.sha256(raw).hexdigest()==d
    t=trimesh.load(io.BytesIO(raw),file_type='stl')
    assert t.is_volume and t.is_watertight and t.is_winding_consistent and t.body_count==1 and t.area_faces.min()>0 and np.isfinite(t.vertices).all(),d
    m=M(md.Mesh(np.array(t.vertices,dtype=np.float32),np.array(t.faces,dtype=np.uint32)))
    assert m.status()==md.Error.NoError,d
    size=t.extents
    assert max(size)<256
    info[d]={'size':np.round(size,2).tolist(),'tri':len(t.faces),'volume':round(t.volume,1)}
    return m
def check(k,m):
    parts=m['parts']
    byname={a[1]:a[2]for a in parts}
    def part(name):return solid(byname[name])
    def clear(sh,holes,rad,title):
        for x,y in holes:
            test=disc(rad,x,y)^sh
            assert test.area()<.0001,(k,title,x,y,test.area())
    # 3 mm bolt shanks and individual spacer annuli pass through the actual exports.
    face=part('11-BayAdapter'if k=='FP-04'else 'R4-face').slice(1)
    deck=part('Rear-bridge').slice(1)
    holes=m['holes']
    clear(face,holes,1.63,'face');clear(deck,holes,1.68,'rear bridge')
    for x,y in holes:
        assert (ring(3.05,1.94,x,y)-deck).area()<.001,(k,x,y,'rear bearing')
    if m['rail']:
        for (x,y),(x2,y2)in zip(holes,m['studs']):
            wing=part('R4-wing').slice(1).rotate(180 if x>0 else 0).translate((x,y))
            clear(wing,[(x,y)],1.66,'wing')
            clear(wing,[(x2,y2)],3.35,'stud')
            clear(face,[(x2,y2)],4.95,'face clearance')
            gauge=part('Rail-witness').slice(1).translate((x2,0))
            clear(gauge,[(x2,y2)],3.35,'stud receiver')
    else:
        panel=part('Panel-receiver').slice(1)
        clear(panel,holes,1.76,'panel')
        assert (panel-face).area()<.003,(k,'receiver')
    if k in ('FP-30','WS-09'):
        center=[0,0] if k=='FP-30' else [-38,1]
        shell=part('A3-sleeve').slice(2).translate(center)
        for cover in [face,panel,part('A1-adapter').slice(.6).translate(center)]:
            assert (shell^cover).area()<.001
            clear(cover,[(center[0]+u,center[1]-u)for u in [-24.1,24.1]],1.64,'clock')
        clear(part('A2-face').slice(1),[(-24.1,24.1),(24.1,-24.1)],1.64,'flange')
    board=part('SP24-A-fit').slice(.8)
    clear(board,[(-40,0),(40,0)],1.51,'board')
    deck=deck.rotate(-m['rotate'])
    if m['edge']:
        clear(deck,[(0,7),(0,-7)],1.68,'bracket')
        clear(part('Edge-board-sled').slice(1),[(8,7),(8,-7),(22,0),(102,0)],1.65,'sled')
        for z in [5,19]:
            hole=up(disc(1.61),4,-.5)
            a=part('Edge-angle')
            assert (hole.rotate((0,90,0)).translate((0,8,z))^a).volume()<.001
            assert (hole.rotate((-90,0,0)).translate((8,0,z))^a).volume()<.001
    else:
        for j in range(m['boards']):
            cy=((m['boards']-1)/2-j)*26
            clear(deck,[(-40,cy),(40,cy)],1.68,'board holes')
            footprint=rect(88,22,0,cy).rotate(m['rotate'])
            for x,y in holes:assert (disc(3.1,x,y)^footprint).area()<.001,(k,'board fouls bolt')
    p=next(t for t in db if t['key']==k)
    assert len(set(r[6] for r in p['pads']))==len(p['pads'])
    assert len(set((r[0],r[4])for r in p['pads']))==len(p['pads'])
    for row in p['pads']:
        name,pin=row[6].split(' · ')
        assert name in m['ports'] and 1<=int(pin)<=int(name[1])
        assert row[4][3:]==row[5][3:] and int(row[0])<=m['boards']
    for ref in p['refs']:assert any(ref[0]in r[0].split() for r in parts),(k,ref)
    return [k,4,'Wing + stud pair per edge' if m['rail']else 'Host panel',m['boards'],'Edge'if m['edge']else 'Flat',len(m['ports']),len(p['refs']),len(p['pads']),len(parts)]
if __name__=='__main__':
    report=[]
    errors=0
    for k,m in records.items():
        try:report.append(check(k,m))
        except Exception as e:
            print('CHECK',k,repr(e),flush=True);errors+=1
    for h in sorted({a[2]for m in records.values()for a in m['parts']}):
        if h not in info:
            try:solid(h)
            except Exception as e:print('BAD',h,repr(e),flush=True);errors+=1
        for engine in ['OrcaSlicer','BambuStudio']:
            f=Path('slices',h+'-'+engine+'.json')
            if not f.exists():print('MISSING',h,engine);errors+=1;continue
            v=json.loads(f.read_text())
            if not v['ok']or v['warnings']:print('SLICE',h,engine,v);errors+=1;continue
            info[h][engine]=[v['grams'],v['time']]
    print('PASS',len(report),'records',len(info),'STLs',errors,'errors',flush=True)
    assert errors==0
    Path('verified.json').write_text(json.dumps(info))
    with open('Mount-checks.csv','w') as f:
        writer=csv.writer(f);writer.writerow(['ID','M3 axes','Panel side','Board copies','Board mount','WAGO pairs','Features','Input leads','STL files']);writer.writerows(report)
