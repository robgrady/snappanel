"""Place a face and a pair of wings on one virtual bed. No tool or printer settings."""
from pathlib import Path
import io, zipfile, json, re
root=Path(__file__).resolve().parent
key='3D/3dmodel.model'
def plate(code,n=12):
 with zipfile.ZipFile(root/'Print'/(code+'.3mf')) as z:
  pkg={k:z.read(k) for k in z.namelist()}
 with zipfile.ZipFile(root/('Print/SP%d-Wing.3mf'%n)) as z:
  src=z.read(key).decode()
 wing=re.search(r'<object .*?</object>',src,re.S)[0].replace('id="1"','id="2"',1)
 s=pkg[key].decode().replace('</resources>',wing+'</resources>')
 # 7 mm gaps beside the 122 mm face. Rotate the left wing in the bed plane.
 assert '110.00000 110.00000 0' in s
 s=s.replace('</build>','<item objectid="2" transform="-1 0 0 0 -1 0 0 0 1 30.75 110 0"/><item objectid="2" transform="1 0 0 0 1 0 0 0 1 189.25 110 0"/></build>')
 pkg[key]=s.replace('</metadata>',' with wings</metadata>',1).encode()
 buf=io.BytesIO()
 with zipfile.ZipFile(buf,'w') as z:
  for k,v in pkg.items():
   z.writestr(zipfile.ZipInfo(k),v,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
 return buf.getvalue()
def plates(dest):
 dest=Path(dest)
 dest.mkdir(exist_ok=True,parents=True)
 for d in json.loads((root/'panels.json').read_text()):
  code=d['code']
  (dest/(code+'-Kit.3mf')).write_bytes(plate(code))
if __name__=='__main__':
 import sys
 plates(sys.argv[1])
