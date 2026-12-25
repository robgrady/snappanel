"""Zip only user-facing files. Build from the saved results and read every archive back."""
from pathlib import Path
import json,zipfile,os,sys,hashlib,shutil
here=Path(__file__).resolve().parent
names={'PH':'F-4E','BU':'F-14B-U','HU':'F-100D','HG':'A-10C-II'}
def content(f):return f if isinstance(f,bytes) else f.read_bytes()
def release(out,dest):
 for key,name in names.items():
  folder=out/key
  files={}
  for sub in ['Print','Front','Plates','Images','STEP','Templates','Inserts']:
   for f in (folder/sub).iterdir():
    if f.suffix in ['.pdf','.svg','.step','.stl','.3mf']:files[sub+'/'+f.name]=f
  for f in folder.iterdir():
   if f.suffix in ['.json','.csv','.pdf']:files[f.name]=f
  with zipfile.ZipFile(here.parent/'Hardware'/'SnapPanel-Hardware-B.zip') as z:
   files.update({'Hardware/'+n:z.read(n) for n in z.namelist() if n.startswith(('SP12-Tray.','SP-Stud-Check.','Fit-guide.','BOM.csv','06_WAGO_tray.'))})
  assert 'Hardware/Fit-guide.pdf' in files
  files['LICENSE']=here.parents[2]/'LICENSE';files['README.md']=here/'README.md'
  assert all(t+'.pdf' in files for t in ['Workshop','Templates','Inserts'])
  members=json.loads(files['catalog.json'].read_text())
  for c in members:
   code=c['code'];stem=('Print/' if 'rows' in c else 'Front/')+code
   assert all(i in files for i in [c['file'],stem+'.stl',stem+'.3mf','STEP/'+code+'.step','Templates/'+code+'.svg','Images/'+code+'.svg'])
  fn=here/('SnapPanel-'+name+'-Pilot.zip')
  stage=fn.with_suffix('.partial')
  with zipfile.ZipFile(stage,'w') as z:
   for n,f in sorted(files.items()):
    info=zipfile.ZipInfo(n);info.external_attr=0o100644<<16
    z.writestr(info,content(f),compress_type=zipfile.ZIP_DEFLATED,compresslevel=7)
  with zipfile.ZipFile(stage) as z:
   assert z.testzip() is None and all(z.read(n)==content(f) for n,f in files.items())
  stage.replace(fn)
  dest.mkdir(exist_ok=True,parents=True);shutil.copyfile(fn,dest/fn.name)
  for n in ['Workshop.pdf','Templates.pdf','Inserts.pdf','Shopping.csv','Manifest.csv']:
   shutil.copyfile(files[n],dest/(name+'-'+n))
  print(key,fn.name,len(files),fn.stat().st_size)
def publish(dest):
 info={}
 for k,n in names.items():
  f=here/('SnapPanel-'+n+'-Pilot.zip')
  dest.mkdir(exist_ok=True,parents=True)
  shutil.copyfile(f,dest/f.name)
  with zipfile.ZipFile(f) as z:
   for entry in z.namelist():
    assert (dest/k/entry).resolve().is_relative_to((dest/k).resolve())
   z.extractall(dest/k)
   info[k]={**json.loads(z.read('summary.json')),'zip':f.name,'data':json.loads(z.read('catalog.json'))}
 (dest/'library.json').write_text(json.dumps(info,ensure_ascii=False))
if __name__=='__main__':
 if sys.argv[1]=='site':publish(Path(sys.argv[2]))
 else:release(Path(sys.argv[1]),Path(sys.argv[2]))
