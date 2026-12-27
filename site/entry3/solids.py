"""Independent tray and support readback against released print files.
Optional Python dependencies: trimesh, manifold3d and NumPy.
"""
import io
import zipfile
import numpy as np
import trimesh as tm
from model import model,parts,source
from sweep import envelopes

def read(kit,part):
    with zipfile.ZipFile(source.parent/'Hardware'/kit) as f:
        a=tm.load_mesh(io.BytesIO(f.read(part)),file_type='stl')
        assert a.is_volume and len(a.split())==1
        return a

def pick(rows,names,side=None):
    for d in rows:
        if d['n'] in names and (not side or d['s']==side):
            for c,h in envelopes(d):
                yield d,tm.creation.box(extents=2*h).apply_translation(c)

def common(a,b):
    if np.any(np.minimum(a.bounds[1],b.bounds[1])-np.maximum(a.bounds[0],b.bounds[0])<.001):
        return 0
    return tm.boolean.intersection([a,b],engine='manifold').volume

outer=read('SnapPanel-Hardware-B.zip','SP12-Tray.stl')
inner=read('SP8-A.zip','Print/SP8-A.stl')
bar=read('SP8-A.zip','Print/Bar-witness.stl')
assert np.allclose(bar.extents,[150,10,3])
members={'Cross_tie','Inner_bridge','Aft_bridge','Main_beam','Seam_join','Inner_rail',
         'Rail_wall','Filler_under','Strip_lip','Bar_seat','Trunk','Trunk_tab','Side_rail'}
regressions={}
count=0
for d,proxy in pick(model,{'Carrier'}):
    tag=d['t']
    short=tag[1]=='I'
    x,y,z=proxy.bounds.mean(0)
    tray=(inner if short else outer).copy().apply_translation([x,y,66])
    assert np.allclose(proxy.bounds,tray.bounds,atol=.02)
    bars=[bar.copy().apply_translation([x,y+offset,63]) for offset in (-16,16)]
    ties=[p for q,p in pick(model,{'Short_band'}) if q['t']==tag]
    if short:assert len(ties)==16
    for a in bars+ties:assert common(tray,a)<.001
    for a in bars:
        for b in ties:assert common(a,b)<.001
    for q,b in pick(model,members,d['s']):
        for a in [tray]+bars+ties:
            assert common(a,b)<.001,(tag,q['n'])
    for q,b in pick(parts,members,d['s']):
        volume=common(tray,b)
        if volume>.001:regressions[tag,q['n']]=volume
    count+=1
assert count==16
assert len([k for k in regressions if k[1]=='Main_beam'])==12
assert len([k for k in regressions if k[1]=='Side_rail'])==12
assert ('LI2','Filler_under') in regressions
for k in [('RO1','Main_beam'),('LO1','Side_rail'),('LI2','Filler_under')]:
    print('E2 negative control',*k,round(regressions[k]),'mm³')
print('E3 · 16 tray solids, 32 bar witnesses and 16 complete SP8-A wraps checked against selected supports.')
