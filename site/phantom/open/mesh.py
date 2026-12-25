from pathlib import Path
import numpy as np,base64,json,zlib,sys
kind=sys.argv[1]
rows=[]
def piece(name,v,f,c):
 v=np.array(v);f=np.array(f)
 if not v.size or not f.size:return
 pts,idx=np.unique((v*100).round().astype('<i4'),axis=0,return_inverse=True)
 faces=idx.flatten()[f].astype('<u4')
 rows.append([name,c,len(pts),base64.b64encode(zlib.compress(pts.tobytes()+faces.tobytes(),7)).decode()])
 print(len(rows),name,len(faces),v.min(0).round(1),v.max(0).round(1),flush=True)
if kind in ('ALT','VVI'):
 import trimesh
 for fn in sorted(Path('op/Shared').glob(('Alt*' if kind=='ALT' else 'Vert*')+'/*.stl')):
  m=trimesh.load(fn,process=False);v=m.vertices.copy();name=fn.stem
  if kind=='VVI':v[:,0]+=120
  piece(name,v,m.faces,None)
else:
 import cadquery as cq
 fn=next(Path('op/Pilot').glob(kind+'*/*.step'))
 add=cq.Assembly.add
 def uniquify(self,arg,**kw):
  if isinstance(arg,cq.Assembly):
   name=kw.get('name') or arg.name
   if name in self.objects:kw['name']=name+' copy '+str(len(self.objects))
  return add(self,arg,**kw)
 cq.Assembly.add=uniquify
 asm=cq.Assembly.importStep(str(fn))
 for shape,name,loc,color in asm:
  for i,solid in enumerate(shape.Solids()):
   vectors,triangles=solid.moved(loc).tessellate(.075,.22)
   piece(name.split('/')[-1]+(' #'+str(i+1) if i else ''),[v.toTuple() for v in vectors],triangles,color.toTuple()[:3] if color else None)
Path(kind+'.json').write_text(json.dumps(rows,separators=(',',':')))
