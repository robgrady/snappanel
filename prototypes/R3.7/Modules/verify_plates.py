"""Verify all kit 3MFs and the corresponding as-placed OrcaSlicer jobs."""
import csv, hashlib, io, trimesh, numpy as np
from plates import plate
from verify_slice import root,slicer,tracks,probe,PANELS,re
with (root/'Plates.csv').open('w',encoding='utf-8-sig',newline='') as f:
 write=csv.writer(f,lineterminator='\n').writerow
 write(['Panel','File','Parts','Grams','Estimated time','Mark samples','Misses','SHA256'])
 for panel in PANELS:
  code=panel['code']
  part=code+'-Kit'
  data=plate(code)
  m=trimesh.load_mesh(io.BytesIO(data),file_type='3mf')
  assert m.body_count==3 and m.is_volume and m.is_watertight
  assert np.allclose(m.extents,[181,113.7,3.4],atol=.001)
  a,b,c=sorted(m.split(),key=lambda o:o.bounds[0,0])
  assert a.euler_number==c.euler_number==-6
  assert b.euler_number==2-2*(4+len(panel['controls']))
  assert abs(a.bounds[1,0]+7-b.bounds[0,0])<.001
  assert abs(b.bounds[1,0]+7-c.bounds[0,0])<.001
  s=(slicer/(part+'-3mf')/'plate_1.gcode').read_text()
  assert '; total layer number: 17\n' in s
  # The slicer gives one of the instanced wings an empty name.
  bottom=s.split('; Z_HEIGHT: 0.2\n')[1].split('; Z_HEIGHT: 0.4\n')[0]
  bottom=bottom.replace('; stop printing object, unique','; previous item, unique')
  dims=[]
  for obj in bottom.split('; printing object ')[1:]:
   t=tracks('; Z_HEIGHT: 0.2\n; printing object '+obj,'0.2')
   dims.append(np.ptp(t,axis=0))
  assert np.allclose(sorted(dims,key=lambda d:d[0]),[[22.5,113.7],[22.5,113.7],[122,113.7]],atol=1),(part,dims)
  target='; printing object '+code+' '
  bottom=bottom[bottom.index(target):]
  raw='; Z_HEIGHT: 0.2\n'+bottom+'; Z_HEIGHT: 3.4\n'+s.split('; Z_HEIGHT: 3.4\n')[1]
  count,missing,gap=probe(raw,panel)
  assert missing==0 and gap<=.58
  grams=float(re.search(r'; filament used \[g\] = ([\d.]+)',s)[1])
  estimated=re.search(r'total estimated time: (.+)',s)[1]
  write([code,part+'.3mf',3,grams,estimated,count,missing,hashlib.sha256(data).hexdigest()])
  print(part,count,'regions',grams,'g',estimated)
