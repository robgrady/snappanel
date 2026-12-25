"""Bundle the checked carrier assets and offline 3D viewer."""
from pathlib import Path
import sys,zipfile,hashlib,json,shutil,csv
src=Path(__file__).resolve().parent
out=Path(sys.argv[1])
parts=src/'parts'
pcb=src.parent
root=src.parents[3]
assert len(list(csv.DictReader((parts/'Screen.csv').open())))==118
assert len(list(csv.DictReader((parts/'Slices.csv').open())))==4
report=json.loads((parts/'mesh.json').read_text())
for ext,field in [('stl','stl_sha256'),('3mf','mf_sha256')]:
    assert hashlib.sha256((parts/('SP24-C1.'+ext)).read_bytes()).hexdigest()==report[field]
files={'index.html':(out/'index.html').read_bytes()}
for p in [parts/f for f in ('SP24-C1.3mf','SP24-C1.stl','SP24-C1.step','SP24-C1.pdf','BOM.csv','Screen.csv','Slices.csv','VP-04-Fit.step','HG-02-Fit.step')]+[pcb/'SP24-A-fit.stl',pcb/'SP24-A.pdf',src/'README.md',root/'LICENSE',pcb.parents[0]/'Source/Three-license.txt']:
    key=p.name
    if key=='README.md':
        body=p.read_text().replace('](parts/','](').replace('](../README.md)','](https://github.com/robgrady/snappanel/tree/main/prototypes/R3.7/PCB)')
        files[key]=body.encode()
    else:files[key]=p.read_bytes()
    (out/key).write_bytes(files[key])
files['Checksums.txt']=''.join(hashlib.sha256(v).hexdigest()+'  '+k+'\n' for k,v in sorted(files.items())).encode()
with zipfile.ZipFile(out/'SP24-C1.zip','w') as z:
    for key,body in sorted(files.items()):
        info=zipfile.ZipInfo('SP24-C1/'+key,(2026,12,25,0,0,0))
        info.external_attr=0o100644<<16
        z.writestr(info,body,compress_type=zipfile.ZIP_DEFLATED,compresslevel=8)
