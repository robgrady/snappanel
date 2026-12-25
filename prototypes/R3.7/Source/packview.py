from pathlib import Path
import json,sys,os,base64
import numpy as np,trimesh as tm
src=Path(__file__).resolve().parent
d=src.parent/'mesh'
def enc(x):return base64.b64encode(x.tobytes()).decode()
buf=[]
def add(f,m):
    v=tm.load_mesh(f)
    assert len(v.vertices)<65536
    if np.abs(v.vertices).max()>=1023: m=dict(m,scale=16)
    a=np.rint(v.vertices*m.get("scale",32))
    assert np.abs(a).max()<32767
    buf.append([m,enc(a.astype('<i2')),enc(v.faces.astype('<u2'))])
cat=json.loads((d/'catalog.json').read_text())
if not (d/'equipment.json').exists():
    import mts_gear
    mts_gear.build()
cat.update(json.loads((d/'equipment.json').read_text()))
for key,m in cat.items():add(d/(key+'.stl'),m)
for f in sorted((src/'Context').glob('*.stl')):
    name=f.stem.split('_')[-1]
    col={'base':'313d44','seat':'303b41','cushion':'434e47','line':'9c9e8d','dark':'242f34','knob':'1f2b30','hardware':'73848b','upright':'354957','coupler':'425864','tee':'32424C','tube':'3B4D56'}[name]
    add(f,dict(name=name,role='host',side='C' if f.stem.startswith('C_') else 'H',color=col,lane='center',tag=''))
data=json.dumps(buf,separators=(',',':'))
s=(src/'viewer.html').read_text().replace('@@DATA@@',data).replace('@@STATIONS@@',(src/'stations.json').read_text()).replace('@@CODE@@',(src/'bundle.js').read_text()).replace('@@LICENSE@@',(src/'Three-license.txt').read_text())
(src.parent/'SnapPanel-R37-Cockpit.html').write_text(s)
