from ledger import *
from shutil import copyfile
from collections import defaultdict
dst=Path('publish');dst.mkdir(exist_ok=True)
stl=out/'stl';stl.mkdir(exist_ok=True)
def table(a):
 f=io.StringIO();csv.writer(f).writerows(a);return f.getvalue().encode('utf-8-sig')
def archive(f):return zipfile.ZipFile(f,'w',zipfile.ZIP_DEFLATED,compresslevel=6)
def mesh(h):return Path('mesh',h+'.stl').read_bytes()
def prep():
 # Bundle shared meshes only once per site. The individual kits are self contained.
 count=Counter(h for p in data for h in {t['hash'] for t in p['parts'].values()})
 routes={};common={}
 for m in data:
  k=m['id'];routes[k]={}
  with archive(stl/(k+'.zip'))as z:
   for n,v in m['parts'].items():
    h=v['hash'];name=n+'.stl'
    if count[h]>1:routes[k][name]=h;common[h]=True
    else:z.writestr(name,mesh(h))
 with archive(stl/'fleet.zip')as z:
  for h in sorted(common):z.writestr(h,mesh(h))
 save(stl/'fleet.json',routes)
def pack():
 index=[['Aircraft','Seat','Id','Panel','Pieces','Plates','PLA g','ZIP','SHA-256']]
 byAir=defaultdict(list)
 assert len(data)==142
 for m in data:
  k=m['id'];a=read(out/(k+'.json'));p=read(D/k/'record.json');file=dst/('B2-'+k+'.zip');root=file.stem+'/'
  assert file.name==a['kit'].split('/')[-1]
  with archive(file)as z:
   def put(name,b):z.writestr(root+name,b)
   def send(f,n='Reference/'):put(n+f.name,f.read_bytes())
   put('START.txt','SnapPanel B2 • '+k+' • passive fit trial\nRead the illustrated PDF first. Use one set of 3MF plates or the STL quantities in Print.csv. The B2 guide and workbook govern these quantities and fit. All drawings are provisional. Record real wiring and simulator tests separately.\n'+a['note']+'\n\nReview '+a['url']+'\nDesign reference '+str(m['source'])+'\n')
   send(site.parent/'LICENSE','')
   for ext,sub in [('.pdf','guides'),('.xlsx','bom')]:send(out/sub/(k+ext),'')
   for key,arr in a['sheets'].items():put(key+'.csv',table(arr))
   for n,t in p['parts'].items():
    raw=mesh(t['hash']);assert hashlib.sha256(raw).hexdigest()==t['hash']
    put('Print/'+n+'.stl',raw)
   put('Placements.csv',table([['Plate','Part','Ref','X mm','Y mm'],*p['placed']]))
   tests=[['Job','Engine','Slice','SHA-256','Warnings']]
   for job,num,span in p['plates']:
    f=D/k/(job+'.3mf');res=read('slices/'+job+'-OrcaSlicer.json')
    assert res['ok']and digest(f)==res['sha256']
    tests.append([job,res['engine'],'Pass',res['sha256'],' '.join(res['warnings'])])
    send(f,'Print/Plates/')
   put('Slicing.csv',table(tests))
   if m['boards']:
    for ext in ['.kicad_pcb','.step','.pdf']:send(d/'pcb'/('SP24-A'+ext),'PCB/')
   if m['kind']=='W2':send(d/'workshop'/(k+'.zip'))
   elif m['kind']=='Compact':
    for f in (d/'aircraft/files').glob(k+'-*.csv'):
     if 'Parts'not in f.name:send(f)
    for sub,ext in [('STEP','.step'),('Inserts','.svg'),('Templates','.pdf')]:
     f=d/m['base']/sub/(m['code']+ext)
     if f.exists():send(f)
   elif m['kind']=='PTID':put('Reference/Source.txt','Heatblur F-14B(U) manual • https://f14.manuals.heatblur.se/f14bu/cockpit/rio/center_console.html\nhttps://f14.manuals.heatblur.se/f14bu/systems/ptid/programmable_tactical_information_display.html\nSnapPanel simulator adaptation. Measurements and donor interfaces require fit testing.\n')
  with zipfile.ZipFile(file)as z:assert not z.testzip()and len(z.namelist())==len(set(z.namelist()))
  index.append([a['air'],a['seat'],k,a['name'],a['count'],a['plates'],a['grams'],a['kit'],digest(file)])
  byAir[a['air']].append(file)
 for group,ext,title in [('bom','.xlsx','BOMs'),('guides','.pdf','Guides')]:
  with archive(dst/('B2-'+title+'.zip'))as z:
   for m in data:
    n=m['id']+ext;z.write(out/group/n,n)
 for f in (d/'pilot').glob('SnapPanel-*-Pilot.zip'):copyfile(f,dst/f.name)
 (out/'B2-index.csv').write_bytes(table(index))
 for f in [dst,Path(os.environ['OUT'])]:copyfile(out/'B2-index.csv',f/'B2-index.csv')
 for air,files in byAir.items():
  name=air.replace('/','').replace(' ','-').replace('(U)','U')
  with archive(Path(os.environ['OUT'])/('B2-'+name+'.zip'))as z:
   z.writestr('Index.csv',table([index[0]]+[row for row in index[1:]if row[0]==air]))
   for f in files:z.write(f,f.name)
 print(len(index)-1, len(list(dst.iterdir())))
if __name__=='__main__':
 import sys
 if 'kits'not in sys.argv:prep()
 if 'pool'not in sys.argv:pack()
