from pathlib import Path
import re,json,os,io,csv,zipfile,itertools,hashlib,math,trimesh,numpy as np
from collections import defaultdict,Counter
from xml.sax.saxutils import escape
from functools import lru_cache
W=Path.cwd();D=W/'plates';D.mkdir(exist_ok=True)
data=json.load(open('kits.json')) if Path('kits.json').exists() else [];changes=json.load(open('changes.json')) if Path('changes.json').exists() else []
def table(rows):
 b=io.StringIO();csv.writer(b).writerows(rows);return b.getvalue().encode('utf-8-sig')
def pack(spec):
 out=[]
 for id,name,w,h,obj in sorted(spec,key=lambda v:-max(v[2],v[3])):
  assert max(w,h)<=254
  choice=None
  for i,(slots,items) in enumerate(out):
   for j,(x,y,b,d)in enumerate(slots):
    if w+4<=b and h+4<=d:
     c=(i,min(b-w,d-h),j)
     if choice==None or c<choice:choice=c
  if choice==None:
   out.append(([(1,1,258,258)],[]));choice=(len(out)-1,0,0)
  i,_,j=choice;slots,items=out[i]
  x,y,b,d=slots.pop(j);items.append((id,name,w,h,obj,x,y))
  if b-w>d-h:slots.extend([(x+w+4,y,b-w-4,d),(x,y+h+4,w+4,d-h-4)])
  else:slots.extend([(x+w+4,y,b-w-4,h+4),(x,y+h+4,b,d-h-4)])
 for slots,items in out:
  dx=(256-max(x+w for _,_,w,h,_,x,y in items)-1)/2
  dy=(256-max(y+h for _,_,w,h,_,x,y in items)-1)/2
  yield [(id,name,w,h,obj,x+dx,y+dy)for id,name,w,h,obj,x,y in items]
def save(dst,chunks):
 objs=[];items=[];ids={}
 for id,name,w,h,t,x,y in chunks:
  if name not in ids:
   n=len(ids)+1;ids[name]=n
   verts=''.join('<vertex x="%.6f" y="%.6f" z="%.6f"/>'%tuple(q)for q in t.vertices-t.bounds[0])
   tris=''.join('<triangle v1="%d" v2="%d" v3="%d"/>'%tuple(q) for q in t.faces)
   objs.append(f'<object id="{n}" type="model" name="{escape(name)}"><mesh><vertices>{verts}</vertices><triangles>{tris}</triangles></mesh></object>')
  items.append(f'<item objectid="{ids[name]}" transform="1 0 0 0 1 0 0 0 1 {x:.5f} {y:.5f} 0"/>')
 doc='<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">'+dst.stem+'</metadata><resources>'+''.join(objs)+'</resources><build>'+''.join(items)+'</build></model>'
 with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)as out:
  out.writestr('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
  out.writestr('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
  out.writestr('3D/3dmodel.model',doc)
 reloaded=trimesh.load_scene(dst)
 bb=[g.bounds.flatten() for g in reloaded.dump()]
 assert len(bb)==len(chunks),(dst,len(bb),len(chunks))
 for ref,name,w,h,t,x,y in chunks:
  assert any(np.allclose(q,[x,y,0,x+t.extents[0],y+t.extents[1],t.extents[2]],atol=.0002)for q in bb)
 for u,v in itertools.combinations(bb,2):
  assert max(u[0]-v[3],u[1]-v[4],v[0]-u[3],v[1]-u[4])>3.99
 assert min(reloaded.bounds[0][:2])>.999 and max(reloaded.bounds[1][:2])<255.001

site=Path(os.environ['SITE'])
plans={**json.load(open('t-record.json')),**json.load(open('p-record.json'))} if Path('t-record.json').exists() else {}
def original(m):
 name=m['download'].split('/')[-1]
 f=site/'vdi'/name if m['rev']=='D1' else Path('phantom'if m['rev']=='R4'else'tomcat',name)
 assert hashlib.sha256(f.read_bytes()).hexdigest()==m['digest'],name
 return zipfile.ZipFile(f),(''if m['rev']=='D1'else f.stem+'/')
def route(k,n,t,pl):
 if n in pl['placements'] or n in pl['swap']:return 'Trial'
 if t=='Carrier':return 'Trial' if k=='FP-04'or re.match('Fit-(GearWheel|Lever|Pivot|Yoke|HookGrip)',n)else 'Reference'
 if t=='Clock':return 'Reference' if n.startswith('A4-') else 'Trial'
 if t=='Motion':return 'Trial' if k=='FP-04'or n.endswith('Switch-cam') else 'Option'
 if t=='Gauge':return 'Trial'if n.endswith(('Hook-badge','Wheel-hub'))else'Gauge'
 if t=='Service':return 'Trial'
 if t in ['Alternate','Screen','Option']:return t
 return 'Trial'
def choose(m):
 k=m['id'];p=plans[k];v=m['rev']
 z,pr=original(m)
 files={};parts={}
 def add(name,ref,b,note,kind='Trial',contrast='',number=1):
  if name in files:assert b==files[name]
  files[name]=b
  item=parts.setdefault(name,dict(use=kind,refs=[],qty=0,note=note,layer=contrast,hash=hashlib.sha256(b).hexdigest()))
  item['refs'].append(ref);item['qty']+=number
 if v=='T1':
  for row in csv.DictReader(io.StringIO(z.read(pr+'Assembly.csv').decode('utf-8-sig'))):
   code=row['Piece'];n=row['File ID']
   if code not in p['omit']:add(n,code,z.read(pr+'STL/'+n+'.stl'),code.split('-',1)[1].replace('-',' ')+' · see placement list')
 else:
  for path,qty,ref,kind,note,_ in m['lines']:
   name=Path(path).stem
   if name in p['omit']:continue
   use=route(k,name,kind,p)if v=='R4'else'Trial'
   if name in p['swap']:
    b=Path('mesh',p['swap'][name]+'.stl').read_bytes()
    note='Engraved B1 hemisphere. Fill recessed marks after printing.'if k=='FP-04'else 'Shortened B1 tip. Check free sweep.'
   else:b=z.read(pr+path)
   add(name,ref,b,note,use,'',qty)
 for q in p['add']:
  n=q['file'];b=Path('mesh',n+'.stl').read_bytes()
  layer=''
  if q['ink']:
   t=trimesh.load_mesh(io.BytesIO(b),file_type='stl',process=False)
   layer=round(t.extents[2]-.4,1) if q['use']=='Trial' else ''
  add(n,q['ref'],b,q['note'],q['use'],layer,q['qty'])
 return parts,files
@lru_cache(144)
def mesh(raw):
 t=trimesh.load_mesh(io.BytesIO(raw),file_type='stl')
 assert t.is_volume and t.is_watertight and t.body_count==1
 return t
def make(m, supplied=None, revision='B1'):
 parts,files=supplied or choose(m);k=m['id']
 dest=D/k;dest.mkdir(exist_ok=True)
 jobs=defaultdict(list);plates=[];placed=[]
 for n,p in parts.items():
  t=mesh(files[n])
  p['size']=' × '.join(f'{v:.1f}'.removesuffix('.0') for v in t.extents)+' mm'
  if p['use']!='Trial':continue
  layer='Fit'if p['layer']==''else 'Top-'+str(p['layer']).replace('.','p')
  w,h=[math.ceil(x*1000)/1000 for x in t.extents[:2]]
  for j in range(p['qty']):
   jobs[layer].append((p['refs'][min(j,len(p['refs'])-1)],n,w,h,t))
 for g,spec in jobs.items():
  for i,chunks in enumerate(pack(spec),1):
   file=revision+'-'+k+'-'+g+'-'+str(i)
   save(dest/(file+'.3mf'),chunks)
   plates.append([file,len(chunks),round(max(max(q[2],q[3])for q in chunks),1)])
   for ref,n,w,h,t,x,y in chunks:placed.append([file,n,ref,round(x,1),round(y,1)])
 assert Counter(row[1]for row in placed)==Counter({n:p['qty']for n,p in parts.items()if p['use']=='Trial'})
 (dest/'record.json').write_text(json.dumps(dict(parts=parts,plates=plates,placed=placed)))
 return k,len(plates),len(placed)
if __name__=='__main__':
 import concurrent.futures
 assert not json.load(open('hits.json'))and not json.load(open('phantom-hits.json'))
 with concurrent.futures.ProcessPoolExecutor(4)as pool:
  for outcome in pool.map(make,sorted(data,key=lambda m:m['rev']=='R4')):print(*outcome,flush=True)
