"""Closed-position review of different component groups and 340 mm sliding desk."""
from pathlib import Path
import manifold3d as md
import json,numpy as np,trimesh as tm
src=Path(__file__).resolve().parent
d=src.parent/'mesh'
cat=json.loads((d/'catalog.json').read_text())
def mesh(k):
 t=tm.load_mesh(d/(k+'.stl'))
 v=md.Manifold(md.Mesh(np.asarray(t.vertices,dtype=np.float32),np.asarray(t.faces,dtype=np.uint32)))
 assert v.status()==md.Error.NoError
 return v
def possible(v,w):
 a=v.bounding_box();b=w.bounding_box()
 return all(min(a[j+3],b[j+3])-max(a[j],b[j])>.002 for j in range(3))
notes=['R3.7 | Targeted checks on nominal triangle meshes at level. No tolerance allowance.']
for side in ['R','L','C']:
 m={k:mesh(k) for k,x in cat.items() if x['side']==side and x['role'] not in ['desktop','mts','sfref','park','rod','barrel'] and x['lane']!='solo'}
 count=0
 for k1,v in m.items():
    for k2,w in m.items():
        if k2<=k1:continue
        t,u=cat[k1],cat[k2]
        if t['tag']==u['tag'] and t['tag'] and t['role']==u['role']:continue
        if 'Outer_signal_trunk' in k1 and ('Drop_' in k2 or 'Outer_link' in k2):continue
        if possible(v,w):
            assert (v^w).volume()<.02,(k1,k2)
            count+=1
 notes.append(f'{side} | {count} close group pairs screened across categories. No overlap above 0.02 cubic mm detected.')
 if side=='C':
    for z in range(0,341,5):
        for k,v in m.items():
            if cat[k]['role']!='desk':continue
            t=v.translate([0,-z,0])
            for j,w in m.items():
                if cat[j]['role']!='desk' and possible(t,w):assert (t^w).volume()<.02,(k,j,z)
    notes.append('Keyboard, shelf, mouse and pad envelopes against fixed front assembly at 5 mm increments of travel, 0 to 340 mm. Pass.')
notes.append('Excludes parts within each group, parts in the same role and station, different sides, intentionally joined wire routes, the auxiliary one-row handle, cylinders, the park pin, host hardware and human fit. See Motion.txt for the separate lift sample.')
(src.parent/'Checks'/'Accessory.txt').write_text('\n'.join(notes)+'\n')
print(*notes,sep='\n')
