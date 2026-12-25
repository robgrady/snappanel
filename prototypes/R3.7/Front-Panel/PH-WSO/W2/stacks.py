"""W2 printed fit stacks. Z=0 mm on front. No assumed donor solids."""
from pathlib import Path
import os,json,csv,cadquery as cq
from functools import lru_cache
from itertools import combinations
w=Path(os.environ['W']);out=Path(os.environ['STAGE'])
@lru_cache(None)
def part(k):return cq.importers.importStep(str(w/'kit'/(k+'.step'))).val()
def write(path,rows):
 path.parent.mkdir(exist_ok=True,parents=True)
 with path.open('w',newline='') as f:csv.writer(f).writerows(rows)
allrows=[['Key','Control','Part','Qty','Use','X mm from left','Y mm from top','Rear Z mm']]
for p in json.loads((w/'data.json').read_text()):
 k=p['key'];u,v=p['w'],p['h'];d=out/'modules'/k
 assy=cq.Assembly(name=k+'-stack');items=[];rows=[allrows[0]]
 def add(name,purpose,n=1):rows.append([k,code,name,n,purpose,'','',''])
 def locate(name,x,y,z,purpose='Dry fit',solid=None):
  b=solid if solid is not None else part(name)
  r=b.BoundingBox()
  b=b.translate((x-u/2-(r.xmin+r.xmax)/2,v/2-y-(r.ymin+r.ymax)/2,z-r.zmin))
  items.append((name,b))
  assy.add(b,name=str(len(items))+'-'+name)
  rows.append([k,code,name,1,purpose,x,y,z])
 code='Face';locate(k,u/2,v/2,-3,'Already in core BOM')
 depth=48 if k=='WS-07A' else 32 if any(c['t']=='dial' for c in p['controls']) else 26
 locate('Fit-Shell-'+k[3:],u/2,v/2,-3-depth,'Loose carrier, notch up')
 if p['mounts']:add('rail-pad','From core mounting set',len(p['mounts']))
 for i,c in enumerate(p['controls']):
  code=f'C{i+1:02}';x,y=c['x'],c['y'];a=c['hole'];t=c['t'];b=a[0]
  if t=='dial':
   locate('Fit-bezel-'+str(b+7),x,y,0)
   locate('Fit-Cell-'+str(b),x,y,-20)
   locate('Lens-'+str(b+2),x,y,-4.2,'Cut clear sheet, diameter '+str(b+2)+' mm, 1 mm thick',cq.Solid.makeCylinder((b+2)/2,1))
   if c['s'] not in ('ATT','RWR','ILS','TURN'):
    locate('Fit-Back-'+str(b),x,y,-23,'Optional shaft trial')
    add('Fit-Needle-'+str(int(.4*b)),'Single pointer sample only')
  elif t in ('lamp','counter','screen'):
   locate('Fit-Baffle-%gx%g'%tuple(a),x,y,-21 if t=='screen' else -12)
   if t=='screen':
    locate('Fit-hood',x,y-16,0,'Broad end toward eye')
    for s in (-1,1):
     locate('Fit-Scope-side',x+s*80,y,-25,'Backing jig, measure donor')
     locate('Fit-Scope-rail',x,y+s*54,-29,'Backing jig, no display installed')
    add('M3 through-bolt set','Select after measuring carrier and donor',4)
  elif t=='brake':
   locate('Fit-Pull-guide',x,y,-18);locate('Fit-Pull-stem',x,y,-16);locate('Fit-handle',x,y,8)
  elif k=='WS-07D':locate('Fit-Crank',x+14,y,5)
  elif t=='dark':
   if k=='WS-keyer':locate('Fit-keycap',x,y,4,solid=part('Fit-keycap').rotate((0,0,0),(1,0,0),180))
   else:locate('Fit-Button',x,y,4,solid=part('Fit-Button').rotate((0,0,0),(1,0,0),180))
  elif t=='dual':locate('Fit-Outer',x,y,3);locate('Fit-Inner',x,y,12)
  elif t in ('knob','selector'):
   locate('Fit-encoder-spacer',x,y,0)
   locate('Fit-knob',x,y,3,solid=part('Fit-knob').rotate((0,0,0),(1,0,0),180))
  elif t=='bat':add('Fit-switch-shield','Optional clearance coupon, test adjacent controls first')
 for (a,b),(c,e) in combinations(items,2):
  l=b.BoundingBox();r=e.BoundingBox()
  if all(min(getattr(l,i+'max'),getattr(r,i+'max'))-max(getattr(l,i+'min'),getattr(r,i+'min'))>.001 for i in 'xyz'):
   vol=b.intersect(e).Volume()
   assert vol<=.001,('CLASH',k,a,c,vol)
 write(d/'Fit-parts.csv',rows);allrows.extend(rows[1:])
 assy.export(str(d/'Fit.step'))
 check=cq.importers.importStep(str(d/'Fit.step')).val()
 assert check.isValid() and len(check.Solids())==len(items),k
 print(k,len(items),flush=True)
write(out/'register/Hardware.csv',allrows)
