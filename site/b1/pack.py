from records import *
from concurrent.futures import ThreadPoolExecutor
publish=Path('publish');publish.mkdir(exist_ok=True)

def archive(p):return zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED,compresslevel=6)
def digest(b):return hashlib.sha256(b).hexdigest()
def kit(m):
 k=m['id'];obj=json.loads((out/(k+'.json')).read_text());v=m['rev']
 z,pr=original(m);p=plans[k];ledger=json.loads((D/k/'record.json').read_text());parts=ledger['parts']
 _,files=choose(m)
 s=obj['sheets'];dest=publish/('B1-'+k+'.zip')
 with archive(dest)as a:
  def put(path,b):a.writestr('B1-'+k+'/'+path,b)
  put('START.txt',f"""SnapPanel   /   {m['air']}   /   {m['seat']}   /   B1   /   {k}   /   {m['name']}

Open Guide.pdf, then BOM.xlsx. Use one copy of each plate in Print/Plates OR the counts in Print.csv. Units are millimetres. The plates carry geometry, with no machine instructions. Slice and inspect for your printer. Use the detailed STL folder for replacements. Fit optional and alternative parts separately.

Use Positions for selected fitted origins and Placements for bed coordinates. Phantom uses the face center with Y up, Tomcat uses top left with Y down. Positive Z faces the operator. A left-right lid hinge flips 180 degrees about X.

This is a passive bench prototype for simulation. Do not assume support loads, electrical suitability, simulator operation or unverified donor fit. Buy lists include proposed powered routes. Keep the selected wiring and electronics separate from the static trial.

Reference holds the frozen {v} kit and design notices. Retain for original drawings, pin maps, electronics, source references and alternative routes. Use B1 counts, trial dimensions and placements wherever the kits differ. Extract the original ZIP separately. Phantom electronics and source drawings may be one level deeper in its R2 archive.

https://robgrady.github.io/snappanel/bench/#{k}
https://github.com/robgrady/snappanel/tree/main/site/b1
{credit if v=='R4'else 'SnapPanel • see Reference for design sources and licenses.'}
""")
  put('Guide.pdf',(out/'guides'/(k+'.pdf')).read_bytes())
  put('BOM.xlsx',(out/'bom'/(k+'.xlsx')).read_bytes())
  put('LICENSE.txt',(site.parent/'LICENSE').read_bytes())
  for key,rows in s.items():put(key+'.csv',table(rows))
  put('Placements.csv',table([['Plate','File','Ref','Bed X min (mm)','Bed Y min (mm)'],*ledger['placed']]))
  put('Reference/'+Path(z.filename).name,Path(z.filename).read_bytes())
  for f in z.namelist():
   if f.endswith(('.csv','.pdf','.txt')) and f.count('/')==pr.count('/') and ('LICENSE' in f or Path(f).stem in ['Port-map','Connections-R2','Wiring-Screen','Wiring-Physical','BOM-Screen','BOM-Physical','Calibration','Lighting','Controls','Template','Legends','Pad-map','Drill-centres','Tests','Connections','Mount']):
    put('Reference/'+Path(f).name,z.read(f))
  filelist=[['Route','Qty','Path','SHA-256']]
  for n,item in parts.items():
   b=files[n];assert digest(b)==item['hash']
   path=('Print/STL/'if item['use']=='Trial'else 'Options/'+item['use']+'/')+n+'.stl'
   put(path,b)
   filelist.append([item['use'],item['qty'],path,digest(b)])
  put('Inventory.csv',table(filelist))
  sliceinfo=[['Name','Copies','SHA-256','Engine','Layers (mm)','Max Z (mm)','PLA (g)','Estimated time','Warnings']]
  for n,count,_ in ledger['plates']:
   b=(D/k/(n+'.3mf')).read_bytes()
   sl=json.loads(Path('slices',n+'-OrcaSlicer.json').read_text())
   assert sl['ok']and not sl['warnings'] and sl['sha256']==digest(b)
   put('Print/Plates/'+n+'.3mf',b)
   sliceinfo.append([n,count,digest(b),sl['engine'],.2,sl['maxZ'],sl['grams'],sl['time'],0])
  put('Slicing.csv',table(sliceinfo))
 with zipfile.ZipFile(dest)as a:
  assert a.testzip()==None and len(set(a.namelist()))==len(a.namelist())
  assert sum(r[0]for r in s['Print'][1:])==len(ledger['placed'])==sum(x[1]for x in sliceinfo[1:])
  assert len(files)==len(parts)==len(s['Print'])-1+len(s.get('Options',[[]]))-1
  assert all(a.read('B1-'+k+'/Print/STL/'+t[1]+'.stl')==files[t[1]]for t in s['Print'][1:])
 return [k,m['name'],m['air'],m['seat'],len(ledger['placed']),len(ledger['plates']),obj['kit'],digest(dest.read_bytes())]
def web():
 overlay={};lookup={};names=set()
 for k,p in plans.items():
  m=overlay[k]={x:p[x]for x in ['omit','swap','placements']}
  m['add']=[{t:a[t]for t in ('file','pos','color','stage','ref','ink','qty','use','note')}for a in p['add']]
  names.update(p['swap'].values());names.update(a['file']for a in p['add'])
 with archive(out/'parts.zip')as z:
  for n in sorted(names):
   b=Path('mesh',n+'.stl').read_bytes();g=mesh(b)
   sl=json.loads(Path('slices',n+'-OrcaSlicer.json').read_text())
   assert sl['ok'] and sl['sha256']==digest(b)
   z.writestr(n+'.stl',b)
   lookup[n]=dict(size=g.extents.round(2).tolist(),tri=len(g.faces),volume=round(g.volume,2),OrcaSlicer=[sl['grams'],sl['time']])
 (out.parent/'overlay.json').write_text(json.dumps(dict(mods=overlay,info=lookup),separators=(',',':')))
 print(len(names),'B1 shapes')
 with zipfile.ZipFile(site/'b1/baseline.zip','w',zipfile.ZIP_DEFLATED)as z:
  z.writestr('kits.json',json.dumps([{k:v for k,v in m.items()if k not in ('issues','choices','windows')}for m in data],separators=(',',':')))
if __name__=='__main__':
 from pool import compact
 web()
 compact()
 with ThreadPoolExecutor(4)as pool:
  rows=list(pool.map(kit,data))
 f=table([['ID','Module','Aircraft','Crew','Pieces','Plates','Download','SHA-256'],*rows])
 for a in [out,publish]:(a/'B1-index.csv').write_bytes(f)
 for label,folder,suffix in [('BOMs','bom','xlsx'),('Guides','guides','pdf')]:
  with archive(publish/('B1-'+label+'.zip'))as z:
   for m in data:z.write(out/folder/(m['id']+'.'+suffix),m['air'].replace(' / ',' + ' )+'/'+m['seat']+'/'+m['id']+'.'+suffix)
   z.writestr('B1-index.csv',f)
 print('Verified',len(rows),'sets')
