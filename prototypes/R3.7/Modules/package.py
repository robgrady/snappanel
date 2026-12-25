"""Check deliverables, aggregate each five-face BOM and make reproducible kits."""
import csv, io, json, hashlib, zipfile, sys
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parent
sets={
 'F-4E': ['PH-01','PH-02','PH-06','PH-04','PH-05'],
 'F-4 with F-4N ACLS': [f'PH-{i:02}' for i in range(1,6)],
 'F-14B': [f'TC-{i:02}' for i in range(1,6)],
 'F-16C': [f'VP-{i:02}' for i in range(1,6)]
}
def read(file):
 return list(csv.reader(io.StringIO((root/file).read_text(encoding='utf-8-sig'))))
def data(rows):
 f=io.StringIO()
 csv.writer(f,lineterminator='\n').writerows(rows)
 return f.getvalue().encode('utf-8-sig')
def pick_list():
 rows=[['Set','Source','Item','Quantity','Details']]
 parts=read('Parts.csv')[1:]
 for name,codes in sets.items():
  q=Counter()
  for code,_,_,source,item,count,note in parts:
   if code in codes:q[source,item,note]+=int(count)
  assert sum(v for (s,i,n),v in q.items() if i=='SP12-Wing')==10
  assert sum(v for (s,i,n),v in q.items() if i=='M3 face screw')==20
  for (s,i,n),v in q.items():rows.append([name,s,i,v,n])
 (root/'Sets.csv').write_bytes(data(rows))
def pack(dest,group=''):
 dest=Path(dest)
 dest.parent.mkdir(exist_ok=True,parents=True)
 def take(n):return not group or n.startswith((group,'SP'))
 def records(file):
  return [r for r in json.loads((root/file).read_text()) if take(r.get('name',r.get('code')))]
 files={'LICENSE':(root.parents[2]/'LICENSE').read_bytes()}
 for name in ['Workshop.pdf','README.md']:files[name]=(root/name).read_bytes()
 if group:
  with zipfile.ZipFile(root/'SnapPanel-Modules.zip') as z:
   files.update({n:z.read(n) for n in z.namelist() if n.startswith('Hardware/')})
 else:
  with zipfile.ZipFile(root.parent/'Hardware'/'SnapPanel-Hardware-B.zip') as z:
   files.update({'Hardware/'+n:z.read(n) for n in z.namelist() if n.startswith(('SP12-Tray.','SP-Stud-Check.','Fit-guide.','BOM.csv','06_WAGO_tray.'))})
 assert 'Hardware/Fit-guide.pdf' in files
 for name in ['Parts.csv','Wiring.csv','Slices.csv','Plates.csv','Sets.csv']:
  h,*rows=read(name)
  if group:
   prefix={'PH':'F-4','TC':'F-14','VP':'F-16'}[group]
   rows=[r for r in rows if (r[0].startswith(prefix) if name=='Sets.csv' else take(r[0]))]
  files[name]=data([h]+rows)
 for fn in ['checks.json','slices.json','panels.json']:
  files[fn]=(json.dumps(records(fn),indent=2)+'\n').encode() if group else (root/fn).read_bytes()
 for f in records('checks.json'):
  for ext,field in [('stl','stl_sha256'),('3mf','mf_sha256')]:
   path='Print/'+f['name']+'.'+ext
   blob=(root/path).read_bytes()
   assert hashlib.sha256(blob).hexdigest()==f[field]
   files[path]=blob
  if f['name'] in ('SP-D6','SP-Fit'):continue
  suffix='.step' if f['name']=='SP12-Wing' else '-Blank.step'
  key='STEP/'+f['name']+suffix
  files[key]=(root/key).read_bytes()
 for code,name,_,_,_,_,_,digest in read('Plates.csv')[1:]:
  if not take(code):continue
  key='Plates/'+code+'-Kit.3mf'
  assert name==Path(key).name
  if group:
   with zipfile.ZipFile(root/'SnapPanel-Modules.zip') as src:blob=src.read(key)
  else:
   from plates import plate
   blob=plate(code)
  assert hashlib.sha256(blob).hexdigest()==digest
  files[key]=blob
  if '--site' in sys.argv:
   path=dest.parent/key
   path.parent.mkdir(exist_ok=True)
   path.write_bytes(blob)
 for p in records('panels.json'):
  assert 'Plates/'+p['code']+'-Kit.3mf' in files
  key='Images/'+p['code']+'.svg'
  files[key]=(root/key).read_bytes()
 assert len(records('panels.json'))=={'':16,'PH':6,'VP':5,'TC':5}[group]
 assert len(records('slices.json'))==2*len(records('checks.json'))
 assert all(s.get('missing',0)==0 for s in records('slices.json'))
 with zipfile.ZipFile(dest,'w') as z:
  for key,blob in sorted(files.items()):
   info=zipfile.ZipInfo(key)
   info.external_attr=0o100644<<16
   z.writestr(info,blob,compress_type=zipfile.ZIP_DEFLATED,compresslevel=7)
 with zipfile.ZipFile(dest) as z:assert z.testzip() is None
 print(dest.name,len(files),'entries')
if __name__=='__main__':
 if '--site' not in sys.argv:
  pick_list()
  pack(root/'SnapPanel-Modules.zip')
 if len(sys.argv)>1:
  for k,n in [('PH','F-4'),('TC','F-14B'),('VP','F-16C')]:
   pack(Path(sys.argv[1])/('SnapPanel-'+n+'.zip'),k)
