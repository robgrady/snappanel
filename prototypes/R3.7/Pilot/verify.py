"""Audit the STL, 3MF and grouped jobs against the legend geometry at Z 3.4 mm."""
from front import *
from verify_slice import tracks
from scipy.spatial import cKDTree
import hashlib,re
def check(k,jobs):
 root=folders(k)
 rows=[['Part','Format','Bed','PLA g','Duration','Layers','Sampled regions','Misses','SHA256']]
 groups={}
 for fn in ('side','front'):
  for p in json.loads((root/(fn+'.json')).read_text()):
   groups[p['code']]=markings(p) if fn=='side' else legend(p)
 checks=json.loads((root/'checks.json').read_text())
 parts=[(p,'Print') for p in checks]+[(p,'Front') for p in json.loads((root/'front-checks.json').read_text())]
 for p,folder in parts:
  for ext in (['3mf','stl','kit'] if folder=='Print' and p['name'] in groups else ['3mf','stl']):
   kind=ext=='kit';name=p['name'];g=name+'-Kit' if kind else name;e='3mf' if kind else ext
   row=root/('Plates' if kind else folder)/(g+'.'+e)
   sha=hashlib.sha256(row.read_bytes()).hexdigest()
   if not kind:assert sha==p['mf_sha256' if e=='3mf' else 'stl_sha256']
   raw=(jobs/(g+'-'+e)/'plate_1.gcode').read_text()
   def prop(n):return re.search('^; '+n+r'[: =]+([^;\n]+)',raw,re.M)[1]
   h=float(prop('max_z_height'))
   assert abs(h-p['size_mm'][2])<.01
   height=int(prop('total layer number'))
   mass=float(prop(r'filament used \[g\]'));duration=re.search('total estimated time: (.+)',raw)[1]
   count=missing=0
   if name in groups:
    bottom=raw.split('; Z_HEIGHT: 0.2\n')[1].split('; Z_HEIGHT: 0.4\n')[0].replace('; stop printing object, unique','; previous item, unique')
    items=[tracks('; Z_HEIGHT: 0.2\n; printing object '+obj,'0.2') for obj in bottom.split('; printing object ')[1:]]
    assert len(items)==(3 if kind else 1)
    first=max(items,key=lambda t:np.prod(np.ptp(t,axis=0)))
    assert np.allclose(sorted(np.ptp(first,axis=0)),sorted(p['size_mm'][:2]),atol=1),(g,np.ptp(first,axis=0))
    if kind:assert np.allclose(sorted(np.ptp(np.vstack(items),axis=0)),sorted([181,p['size_mm'][1]]),atol=1)
    center=(first.min(0)+first.max(0))/2
    top=tracks(raw,'3.4')-center
    samples=np.array([(q.x,q.y) for q in (v.representative_point() for v in sh.get_parts(groups[name]))])
    tree=cKDTree(top)
    best=min((tree.query(samples@np.linalg.matrix_power([[0,1],[-1,0]],turn))[0] for turn in range(4)),key=lambda v:v.mean())
    count=len(samples);missing=int((best>.58).sum())
    if missing:print(g,ext,missing,samples[best>.58][:4],best.max())
   rows.append([g,e,folder if not kind else 'Plates',mass,duration,height,count,missing,sha])
 records.write('Slices.csv',rows)
 print(k,len(rows)-1,'jobs',sum(r[6] for r in rows[1:]),'marks',sum(r[7] for r in rows[1:]),'missing')
if __name__=='__main__':
 here=Path(sys.argv[1]).resolve()
 for k in sys.argv[2:] or families:check(k,here/k/'slicer')
