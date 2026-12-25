"""Package the checked patterns. Run after make.py, the artwork export and a site build."""
from pathlib import Path
import csv,zipfile,json
root=Path(__file__).resolve().parent
public=root.parents[3]/'site/dist/planner'
kit=root/'kit'
parts=[p['key'] for p in json.loads((root/'data.json').read_text())]
keys=set(parts+['rail-pad'])
checks=list(csv.DictReader((kit/'Verification.csv').open()))
assert len(checks)==len(keys) and {r['Part'] for r in checks}==keys
assert all(r[s]=='PASS' for r in checks for s in ['STEP','STL','3MF'])
jobs=list(csv.DictReader((root/'slice-report.csv').open()))
assert len(jobs)==4*len(keys)
for k in keys:
 for f in ['3mf','stl']:
  assert len(set(r['Program'] for r in jobs if r['Part']==k and r['Format']==f))==2
with zipfile.ZipFile(root/'SnapPanel-Patterns.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for name in ['README.md','SnapPanel-Templates.pdf','slice-report.csv','panels.py','make.py','data.json']:
  z.write(root/name,name)
 for n in ['Inventory','Openings','Verification']:
  z.write(kit/(n+'.csv'),n+'.csv')
 z.write(public/'Review.csv','Review.csv')
 for k in sorted(keys):
  for ext in ['step','3mf','stl']:
   name=k+'.'+ext
   z.write(kit/name,ext.upper()+'/'+name)
  if k!='rail-pad':
   for s in ['.svg','-view.svg']:
    z.write(kit/'Artwork'/(k+s),'Artwork/'+k+s)
print('Packed',len(keys),'parts and',len(parts),'artwork pairs')
