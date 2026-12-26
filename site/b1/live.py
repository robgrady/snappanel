"""Pack only the parts needed synchronously by the installed and exploded Phantom models."""
from records import *
import base64
sub={}
for k,p in plans.items():
 if not k.startswith(('FP-','WS-','PH-')):continue
 for name in [a['file']for a in p['add']if a['pos']]+list(p['swap'].values()):
  if name not in sub:
   import zlib
   sub[name]=base64.b64encode(zlib.compress(Path('mesh',name+'.stl').read_bytes(),9)).decode()
(out.parent/'live.json').write_text(json.dumps(sub,separators=(',',':')))
