"""Pages rebuild guard and individual download packaging. Standard library only."""
from pathlib import Path
import os,sys,json,hashlib,zipfile,io,shutil
here=Path(__file__).resolve().parent
def digest():
 return {s:hashlib.sha256((here/s).read_bytes()).hexdigest() for s in ['../data.json','../SnapPanel-Patterns.zip','../../../PCB/SP24-A.kicad_pcb','../../../PCB/SP24-A.step','../../../PCB/SP24-A-fit.stl','../../../PCB/SP24-A.pdf','../slice-report.csv','spec.py','generate.py','workshop.html','sheets.css','print.cjs','README.md','package.py']}
def zipdata(path,items):
 with zipfile.ZipFile(path,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for n,b in items:
   i=zipfile.ZipInfo(n,(2026,12,25,0,0,0))
   i.compress_type=zipfile.ZIP_DEFLATED
   z.writestr(i,b)
def publish(target):
 target.mkdir(parents=True,exist_ok=True)
 archive=here/'SnapPanel-Workshop.zip'
 for file,hash_ in json.loads((here/'Manuals.json').read_text()).items():
  assert file in ('SnapPanel-Workshop.pdf','SnapPanel-F-4E.pdf','SnapPanel-Workshop.zip','Scale-sheets.zip')
  assert hashlib.sha256((here/file).read_bytes()).hexdigest()==hash_
  if file!='Scale-sheets.zip':shutil.copyfile(here/file,target/file)
 with zipfile.ZipFile(archive) as z, zipfile.ZipFile(here/'Scale-sheets.zip') as scales:
  if z.testzip() or json.loads(z.read('register/Sources.json'))!=digest():
   raise ValueError('Workshop source change or broken archive. Regenerate and review all guide files.')
  index=json.loads(z.read('shared/Workshop.json'))
  assert [p['key'] for p in index]==[p['key'] for p in json.loads((here.parent/'data.json').read_text())]
  assert len(index)==len({p['key'] for p in index})==81
  for name,dst in [('Workshop.html','index.html'),('register/Index.csv','Index.csv')]:
   (target/dst).write_bytes(z.read(name))
  zipdata(target/'SnapPanel-F-4E.zip',[(n,z.read(n)) for n in z.namelist() if n.startswith(('modules/PH-','shared/','Phantom/'))]+[('SnapPanel-F-4E.pdf',(here/'SnapPanel-F-4E.pdf').read_bytes())])
  for e in index:
   k=e['key']
   root='modules/'+k+'/'
   assert '/' not in k and k!='..'
   for f in ['Guide.pdf','BOM.csv','Pads.csv','Lighting.csv','Outputs.csv','Controls.csv','Cut-list.csv','Tests.csv','Face/'+k+'.3mf','Face/'+k+'.step','Face/'+k+'.stl','Face/'+k+'.svg']+(['BOM-Screen.csv','BOM-Physical.csv','Wiring-Screen.csv','Wiring-Physical.csv'] if e['zones'] else []):
    assert z.getinfo(root+f).file_size>0
   (target/(k+'.pdf')).write_bytes(z.read(root+'Guide.pdf'))
   zipdata(target/(k+'.zip'),((n[len(root):] if n.startswith(root) else n,scales.read(k+'.pdf') if n=='shared/SnapPanel-Templates.pdf' else z.read(n)) for n in z.namelist() if n.startswith((root,'shared/'))))
 shutil.copyfile(archive,target/archive.name)
 print(f'Workshop verified and published · {len(index)} modules')
if __name__=='__main__':publish(Path(sys.argv[1]))
