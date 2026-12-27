"""Run from site with the built panel files present. Standard library only."""
import json,sys,zipfile,hashlib,shutil
from pathlib import Path
from pins import export
from board import build

src=Path(__file__).resolve().parent
root=Path(sys.argv[1])
out=root/'pcb'
out.mkdir(exist_ok=True)
assert build()==(src/'SP24-A.kicad_pcb').read_text()
records=export(root,out)
for name in ['SP24-A.kicad_pcb','SP24-A.step','SP24-A-fit.stl','SP24-A.png','SP24-A.pdf','README.md','drc.rpt']:
    shutil.copyfile(src/name,out/name)
# Prevent closing the data tag with a label from a catalog.
data=(out/'allocations.json').read_text().replace('<','\\u003c')
holds=(src.parents[2]/'quality/holds.json').read_text()
page=Path('pcb.html').read_text().replace('@@HOLDS@@',holds.replace('<',r'\u003c'))
assert set(json.loads(holds)) <= {r['key'] for r in records}
assert page.count('@@DATA@@')==1
(out/'index.html').write_text(page.replace('@@DATA@@',data))
files={p.name:p.read_bytes() for p in out.iterdir() if p.suffix in {'.csv','.step','.stl','.png','.pdf','.md','.rpt','.kicad_pcb','.json'}}
files['LICENSE']=(src.parents[2]/'LICENSE').read_bytes()
for file in ['board.py','gauge.py','pins.py','sheet.py','release.py','verify.py']:
    files[file]=(src/file).read_bytes()
files['pcb.html']=page.encode()
files['Checksums.txt']=''.join(hashlib.sha256(v).hexdigest()+'  '+k+'\n' for k,v in sorted(files.items())).encode()
with zipfile.ZipFile(out/'SP24-A.zip','w') as z:
    for k,v in sorted(files.items()):
        entry=zipfile.ZipInfo('SP24-A/'+k,(2026,12,25,0,0,0))
        entry.external_attr=0o100644<<16
        z.writestr(entry,v,compress_type=zipfile.ZIP_DEFLATED,compresslevel=8)
