"""Check actual top-layer toolpaths after slicing. Run with one scratch directory
containing <part>-stl/plate_1.gcode and <part>-3mf/plate_1.gcode per part."""
import json,sys,math,re
from pathlib import Path
import numpy as np
import shapely as sh
from design import PANELS
from strokes import legends
from scipy.spatial import cKDTree
root=Path(__file__).resolve().parent
slicer=Path(sys.argv[1]).resolve()
def tracks(raw,z):
 sec=raw.split('; Z_HEIGHT: '+z+'\n')[-1].split('; printing object ',1)[1].split('; stop printing object')[0]
 xx=yy=None;pts=[]
 for l in sec.splitlines():
    if not l.startswith(('G1 ','G2 ','G3 ')):continue
    a={k:float(v) for k,v in re.findall(r'([XYIJE])(-?[.\d]+)',l)}
    x=a.get('X',xx);y=a.get('Y',yy)
    if xx!=None and yy!=None and a.get('E',0)>0 and (x!=xx or y!=yy):
       if 'I' in a or 'J' in a:
         cx=xx+a.get('I',0);cy=yy+a.get('J',0);r=math.hypot(xx-cx,yy-cy)
         o=math.atan2(yy-cy,xx-cx)
         d=(math.atan2(y-cy,x-cx)-o)%(2*math.pi)
         if l.startswith('G2'):d-=2*math.pi
         n=max(2,min(300,int(r*abs(d)*8)+2))
         pts.extend((cx+r*math.cos(o+d*i/n),cy+r*math.sin(o+d*i/n)) for i in range(n))
       else:
         n=max(1,int(math.hypot(x-xx,y-yy)*7)+1)
         pts.extend((xx+(x-xx)*i/n,yy+(y-yy)*i/n) for i in range(n))
       pts.append((x,y))
    xx=x;yy=y
 return np.asarray(pts)
def probe(raw,p):
 first=tracks(raw,'0.2');center=(first.min(0)+first.max(0))/2
 top=tracks(raw,'3.4')-center
 samples=np.array([(q.x,q.y) for q in (g.representative_point() for g in sh.get_parts(legends(p)))])
 tree=cKDTree(top)
 best=min((tree.query(samples@np.linalg.matrix_power([[0,1],[-1,0]],turn))[0] for turn in range(4)),key=lambda v:v.mean())
 fail=samples[best>.58]
 if len(fail):print('check',p['code'],center,len(fail),list(zip(np.round(fail[:4],1),np.round(best[best>.58][:4],2))))
 return len(samples),int(len(fail)),round(float(max(best)),2)
if __name__=='__main__':
 results=[]
 for part in json.loads((root/'checks.json').read_text()):
  name=part['name']
  for suffix in ['stl','3mf']:
   f=slicer/(name+'-'+suffix)/'plate_1.gcode'
   s=f.read_text()
   def get(k):return re.search('^; '+k+r'[: =]+([^;\n]+)',s,re.M)[1]
   count=int(get('total layer number'))
   assert abs(float(get('max_z_height'))-part['size_mm'][2])<.002,(name,count)
   r=dict(name=name,format=suffix,layers=count,grams=float(get(r'filament used \[g\]')),model_time=get('model printing time'),total_time=re.search('total estimated time: (.+)',s)[1])
   if name[:2] in ('TC','VP','PH'):
    p=next(q for q in PANELS if q['code']==name)
    assert count==17
    r['legend_regions'],r['missing'],r['max_distance_mm']=probe(s,p)
   results.append(r)
 print(len(results),'slices',sum(x.get('missing',0) for x in results),'missing regions')
 assert not any(x.get('missing',0) for x in results)
 (root/'slices.json').write_text(json.dumps(results,indent=2)+'\n')
