"""FP-04 optional marked globe for R4. Use the released FP-04-R4.zip and the SnapPanel R4 Python primitives."""
import os,sys,zipfile,math,io,hashlib,json
from pathlib import Path
site=Path(os.environ['SITE']);sys.path.insert(0,str(site/'phantom/r4'))
from solids import *
source=zipfile.ZipFile(os.environ['FP04'])
result=[]
# Re-express the SnapPanel ADI polar design in degrees. The print Y axis is up.
for sign,id in [(1,'06-Globe-N'),(-1,'07-Globe-S')]:
 raw=source.read('FP-04-R4/STL/Motion/'+id+'.stl')
 orig=trimesh.load_mesh(io.BytesIO(raw),file_type='stl');orig.apply_translation((0,0,-orig.bounds[0,2]))
 ball=M(md.Mesh(orig.vertices.astype(np.float32),orig.faces.astype(np.uint32)))
 assert ball.status()==md.Error.NoError
 ink=[ring(4.9,3.6)]
 for i in range(12):
  cardinal=i%3==0
  symbol='NESW'[i//3] if cardinal else str(i*3)
  g=[]
  def label(s,x,y,w,h):
   g.append(word(s,w,h).rotate(sign*90).translate((x,y)))
  if cardinal:
   g.append(rect(3.8,2.1,6.5,0))
   label(symbol,14,0,6.4,6)
  else:label(symbol,44,-5.2,8.9,4.7)
  lo=19 if cardinal else 30
  hi=77 if sign>0 else 88.5
  g.append(rect(hi-lo,1.1,(lo+hi)/2,0))
  for j in range(2 if cardinal else 3,9):
   if j==8 and sign>0:continue
   g.append(rect(1.25 if j%3==0 else 1,9.6 if j%3==0 else 4,j*10,0))
  if sign>0:label(symbol,82,0,9.8,5.4)
  g.append(rect(2.6,8.8,87.3,0))
  for j in [1,2]:
   g.append(rect(3.2,1.25,87,0).rotate(j*10))
   if sign>0:g.append(word(str(i*3+j),7.7,4.2).rotate(90).translate((81.8,0)).rotate(j*10))
  ink.append(combine(g).rotate(i*30))
 glyphs=combine(ink).simplify(.028)
 # Through the viewer's polar map, cut into the original mesh without adding radius.
 blade=up(glyphs,1.15).refine_to_length(3)
 def polar(v):
  x,y,z=v.T
  radius=42.02+z
  r=np.sqrt(x*x+y*y);gain=radius*np.sin(np.deg2rad(r))/np.maximum(r,1e-8)
  return np.column_stack((gain*x,gain*y,radius*np.cos(np.deg2rad(r))))
 blade=blade.warp_batch(polar)
 body=ball-blade
 assert body.status()==md.Error.NoError
 assert 0.1 < ball.volume()-body.volume() < 1800
 b=binary(body)
 t=trimesh.load_mesh(io.BytesIO(b),file_type='stl')
 assert abs(t.volume-body.volume())<.08 and np.allclose(t.bounds,orig.bounds,atol=.002)
 file='FP-04-'+id+'-marked'
 Path('mesh',file+'.stl').write_bytes(b)
 result.append([id,file,hashlib.sha256(b).hexdigest(),len(t.faces),round(ball.volume()-body.volume(),1)])
 print(result[-1])
Path('adi.json').write_text(json.dumps(result))
