from build import *
from functools import lru_cache
import sys
@lru_cache(None)
def loadraw(name):
 a=trimesh.load_mesh('mesh/'+name+'.stl')
 return M(md.Mesh(a.vertices.astype(np.float32),a.faces.astype(np.uint32)))
@lru_cache(None)
def profile(sig):
 p=bank[sig]
 return up(C.even_odd([np.array(q)for q in p['paths']]),p['d'])
def check(k,bodies):
 b=[t.bounding_box()for n,t,c in bodies]
 collisions=[]
 for i,j in itertools.combinations(range(len(bodies)),2):
  if not(bodies[i][2]or bodies[j][2]):continue
  l,r=b[i],b[j]
  if any(min(l[t+3],r[t+3])-max(l[t],r[t])<.001 for t in range(3)):continue
  vol=(bodies[i][1]^bodies[j][1]).volume()
  if vol>.002:collisions.append([k,bodies[i][0],bodies[j][0],round(vol,3)])
 return collisions
def tom(k,a,plan):
 bodies=[]
 for i in a['pieces']:
  if i['code']in plan['omit']:continue
  bodies.append([i['code'],profile(i['shape']).mirror((0,1,0)).rotate((0,0,-i['angle'])).translate((i['x'],-i['y'],i['z'])),False])
 for i in plan['add']:
  if not i['pos']:continue
  x,y,z,rz,rx=(i['pos']+[0])[:5]
  bodies.append([i['ref']+'-'+i['file'],loadraw(i['file']).rotate((rx,0,-rz)).translate((x,-y,z)),True])
 return check(k,bodies)
if __name__=='__main__':
 clashes=[]
 for k,m in read('t-record.json').items():
  if k not in ['vdi','hsd']:clashes+=tom(k,cards[k],m)
 print('Tomcat clashes',len(clashes),clashes[:9],flush=True)
 Path('hits.json').write_text(json.dumps(clashes))
