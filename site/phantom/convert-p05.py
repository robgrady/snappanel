import os,json,io,zipfile,base64,numpy as np,trimesh
from pathlib import Path
parts={}
for z in ['print','ink']:
 f=zipfile.ZipFile(z+'.zip')
 for name in f.namelist():
  if name.endswith('.stl') and not 'Trial' in name: parts[(z,Path(name).stem)]=(f,name)
meshes={};layout=[];bounds=[]
def load(z,n):
 k=z+n
 if k in meshes:return k
 f,p=parts[z,n];m=trimesh.load(io.BytesIO(f.read(p)),file_type='stl')
 def encode(a):return base64.b64encode(a.tobytes()).decode()
 assert len(m.vertices)<65536
 meshes[k]=[encode(m.vertices.astype('<f4')),encode(m.faces.astype('<u2'))]
 return k
for n,pos,rot,cat,hue in json.load(open('p05.json')):
 if cat=='U1':continue
 k=load('print',n)
 v=np.frombuffer(base64.b64decode(meshes[k][0]),'<f4').reshape(-1,3)
 from scipy.spatial.transform import Rotation
 v=Rotation.from_euler('xyz',rot,degrees=True).apply(v)
 bounds.append([pos,v.ptp(axis=0)+pos] if hasattr(v,'ptp') else [pos,np.ptp(v,axis=0)+pos])
 layout.append([n,k,load('ink',n) if ('ink',n) in parts else None,pos,rot,cat,hue])
print(len(layout),len(meshes),np.min(bounds,axis=(0,1)),np.max(bounds,axis=(0,1)))
Path(__file__).with_name('p05.json').write_text(json.dumps([meshes,layout],separators=(',',':')))
