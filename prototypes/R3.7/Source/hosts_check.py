"""Intersections of each host envelope and deck. Also check each removable plug seat."""
from pathlib import Path
import json,numpy as np,manifold3d as md,trimesh as tm
from docks import use
root=Path(__file__).resolve().parent.parent
d=root/'mesh'
data=json.loads((d/'catalog.json').read_text())
def read(k):
 t=tm.load_mesh(d/(k+'.stl'))
 a=md.Manifold(md.Mesh(np.asarray(t.vertices,dtype=np.float32),np.asarray(t.faces,dtype=np.uint32)))
 assert a.status()==md.Error.NoError,k
 return a
def possible(a,b):
 v=a.bounding_box();w=b.bounding_box()
 return all(min(v[j+3],w[j+3])-max(v[j],w[j])>.002 for j in range(3))
def check(a,b,title):
 n=0
 for k,v in a.items():
    for j,w in b.items():
        if k==j or not possible(v,w):continue
        if j in a and j<k:continue
        n+=1
        vol=(v^w).volume()
        if vol>.02:issues.append([k,j,round(vol,4)])
 notes.append(f'{title} | {n} candidate pairs checked.')
issues=[]
notes=['Nominal closed pose | host-specific groups against the installed parts and one another.']
for rig in ('SimFab','MTS','Desk'):
 shapes={k:read(k) for k,v in data.items() if use(v,rig)}
 host={k:v for k,v in shapes.items() if data[k]['role'] in ('sfref','simfab','mts','desktop')}
 check(host,shapes,rig)
 connectors=[k for k in shapes if data[k]['name']=='Panel_231_608']
 assert len(connectors)==(2 if rig=='Desk' else 8)
 for k in connectors:
    parts={data[j]['name']:v for j,v in shapes.items() if data[j]['tag']==data[k]['tag']}
    check({n:parts[n] for n in ('Carrier','Supports')},parts,rig+' '+data[k]['tag'])
notes+=['No solid overlap above 0.02 mm³ in tested pairs. Same-group internals, flexible leads, lever motion, hardware tolerances and seat fit excluded.']
print(issues)
assert not issues
(root/'Checks'/'Hosts.txt').write_text('\n'.join(notes)+'\n')
