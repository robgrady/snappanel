"""Run after faces.py and art.mjs with W and STAGE set to separate scratch directories."""
from pathlib import Path
import os,json,sys,shutil
here=Path(__file__).resolve().parent
root=here.parents[1]
work=Path(os.environ['W'])
sys.path.insert(0,str(root/'Pilot/Replica/Workshop'))
import generate as g
g.panels=json.loads((work/'data.json').read_text())
g.families['FP']='F-4E Pilot'
g.counters.clear()
for p in g.panels:
 k=p['key'];v=p['shop']
 g.spec[k]=('|'.join(t+':'+c['n'] for t,c in zip(v['types'],p['controls'],strict=True)),p['note'],v['check'])
 g.lights[k]={int(i):x for i,x in v['lamps'].items()}
 g.motion[k]={int(i):x for i,x in v['drives'].items()}
 if v['extra']:g.extras[k]=v['extra']
 g.notes[k]=p['note']
class Art:
 def read(self,key):return (work/key).read_bytes()
g.patterns=Art()
def split(m):
 # Separate displays per aperture leave room for neighboring switches.
 m['zones']=[]
 for d in m['dev']:
  if d['type']!='V':continue
  v=g.bbox(d['part']);ref=m['number']+'A'+str(len(m['zones'])+1)
  assert not any(g.intersect(v,g.bbox(q['part'])) for q in m['dev'] if q is not d and q['part'])
  m['zones'].append(dict(id=ref,refs=d['id'],rect=v,origin=f'{g.fmt(v[0])} / {g.fmt(v[1])} mm',size=g.dim([v[2]-v[0],v[3]-v[1]])))
  for o in m['out']:
   if o['path']=='Screen' and o['ref']==d['id']:o['channel']=ref
ms=[]
for i,p in enumerate(g.panels,1):
 m={k:p[k] for k in 'key w h rows region name air source mounts shape'.split()}
 m.update(number=f'F{i:02}',family='F-4E Pilot',location=g.positions[p['region']],page=i)
 m['dev'],m['special'],m['verify']=g.devices(p)
 # Reserve bank Z for axes even on a vertical face.
 m['rows']=p['rows'] or 1
 g.assign(m);m['rows']=p['rows']
 g.outputs(m);split(m);g.bom(m)
 for row in m['bom']:
  if 'planner/#' in row['link']:row['link']=m['source']
 ms.append(m)
print('Nets and outputs',g.validate(ms))
g.csvs(ms)
summary=[]
for m in ms:
 k=m['key'];pages=g.pages(m)
 s=''.join(pages).replace('Pilot pilot','Pilot').replace('seated pilot','seated operator').replace('Pilot view','Pilot view').replace('pilot view','Pilot view').replace('W2 &nbsp;','03 &nbsp;').replace('Trial W2','Pilot trial 03')
 s=s.replace(g.link(g.site+'planner/SnapPanel-Templates.pdf#page='+str(m['page']),'Print the pattern')+' at 100%. Measure the 100 mm bar.', 'Print the template in Face at 100%. Check the scale bar.')
 g.write('web/'+k+'.html',s)
 summary.append(dict(key=k,title=m['name'],number=m['number'],family=m['family'],location=m['location'],zones=len(m['zones']),pages=len(pages)))
 for suffix in ['.svg','-view.svg']:g.write('modules/'+k+'/Face/'+k+suffix,(work/'Artwork'/(k+suffix)).read_bytes())
g.write('shared/Workshop.json',json.dumps(summary,indent=2))
for name in ('SP24-A.kicad_pcb','SP24-A.step','SP24-A.pdf','SP24-A-fit.stl','drc.rpt'):
 g.write('shared/'+name,(g.PCB/name).read_bytes())
index=g.out/'register/Index.csv'
index.write_text('\n'.join(r.rsplit(',',1)[0]+',../modules/'+m['key']+'/Guide.pdf' if i else r for i,(r,m) in enumerate(zip(index.read_text().splitlines(),[{}]+ms,strict=True)))+'\n')
print(len(ms),'modules',sum(len(p['controls']) for p in g.panels),'features',sum(m['boards'] for m in ms),'boards',sum(m['pages'] for m in summary),'pages')
