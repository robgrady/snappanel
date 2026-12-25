"""Collect the printable hardware and verify the release."""
from pathlib import Path
import csv,zipfile,sys,hashlib,json,shutil
here=Path(__file__).resolve().parent
src=Path(sys.argv[1])
items=[
 ['Use','Item','Quantity','Notes'],
 ['Trial','SP-Stud-Check',1,'Test once per printer, filament and profile. Gauge only.'],
 ['Per face','SP8-Wing / SP10-Wing / SP12-Wing',2,'Match row count. Included in grouped plates. Choose one bore only.'],
 ['Per face','M3 face screw',4,'Trial length 6 mm. Tap a sample and check engagement.'],
 ['Per face','Stud and receptacle locations',4,'Verify metal hardware and grip on your rig. Do not swage into plastic.'],
 ['D8-A alone','06_WAGO_tray',1,'Reuse the original tray and ties. Includes 8-row and 10-row bays.'],
 ['Multi-pair 12-row bay','SP12-Tray',1,'Replaces 06_WAGO_tray. Print flat with guides up.'],
 ['Multi-pair 12-row bay','Transverse bar',2,'Reuse 150 mm × 10 mm × 3 mm. Centers 32 mm apart.'],
 ['Multi-pair 12-row bay','Bar ties',4,'Trial 150 mm long × 2.5 mm wide, up to 1 mm thick. Check heads.'],
 ['Per pair on SP12-Tray','Housing and lead ties',3,'Same as bar ties. Total including bar ties is 10 for two pairs or 13 for three.'],
 ['Per D8-A or D8-B','WAGO 231-608',1,'Panel male. Use separate keying for each port.'],
 ['Per D8-A or D8-B','WAGO 231-108/037-000',1,'Rig female. D8-B only where specified.'],
 ['Per A6','WAGO 231-606',1,'Panel male. Analog signals only.'],
 ['Per A6','WAGO 231-106/037-000',1,'Rig female. Reverse orientation on tray.'],
 ['Per pair','Label and compatible coding set',1,'Mark both halves with bay, port and pin 1. Verify pinout against Wiring.csv.']]
with (src/'BOM.csv').open('w',encoding='utf-8-sig',newline='') as f:
 csv.writer(f,lineterminator='\n').writerows(items)
parts=json.loads((src/'geometry.json').read_text())['parts']
assert len(parts)==11
files={n:src/n for n in ['Fit-guide.pdf','model.json','geometry.json','BOM.csv','Slices.csv','Clearance.csv','SP12-Fit.step']}
files.update({'LICENSE':here.parents[2]/'LICENSE','README.md':here/'README.md'})
for p in parts:
 for ext in ['3mf','stl','step']:
  name=p['name']+'.'+ext
  files[name]=src/name
  if ext!='step':assert hashlib.sha256(files[name].read_bytes()).hexdigest()==p['mf_sha256' if ext=='3mf' else 'stl_sha256']
for ext in ['3mf','stl','step']:
 name='06_WAGO_tray.'+ext
 files[name]=here.parent/('STEP' if ext=='step' else 'Print')/name
assert len(list(csv.DictReader((src/'Slices.csv').open())))==44
assert len(list(csv.DictReader((src/'Clearance.csv').open())))==102
dest=here/'SnapPanel-Hardware-B.zip'
with zipfile.ZipFile(dest,'w') as z:
 for n,f in sorted(files.items()):
  info=zipfile.ZipInfo(n)
  info.external_attr=0o100644<<16
  z.writestr(info,f.read_bytes(),compress_type=zipfile.ZIP_DEFLATED,compresslevel=7)
with zipfile.ZipFile(dest) as z:
 assert z.testzip() is None and all(z.read(n)==f.read_bytes() for n,f in files.items())
 if len(sys.argv)>2:
  out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
  z.extractall(out);shutil.copyfile(dest,out/dest.name)
print(dest.name,len(files),dest.stat().st_size)
