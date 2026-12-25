import os,json,zipfile,io,csv,collections
from pathlib import Path
env=lambda s:Path(os.environ[s])
side=[p for p in json.loads((env('B').parent/'data.json').read_text()) if p['air']=='PH' and p['rows']]
front=json.loads((env('Q')/'catalog.json').read_text())
rear=json.loads((env('TR').parent/'W2/catalog.json').read_text())['panels']
allp=front+side+rear
zips={k:zipfile.ZipFile(env(f)) for k,f in [('FP','AF'),('WS','AR'),('PH','AS')]}
adi=zipfile.ZipFile(env('ADI'))
def archive(k):return zips[k[:2]]
def root(k):return 'WSO-W2/' if k.startswith('WS-') else ''
def at(k):return root(k)+'modules/'+k+'/'
from revision import revise
def read(k,n):return revise(k,n,archive(k).read(at(k)+n))
def table(b):return list(csv.reader(io.StringIO(b.decode('utf-8-sig'))))
if __name__=='__main__':
 print(len(front),len(side),len(rear))
 Path('raw').mkdir(exist_ok=True)
 Path('cad').mkdir(exist_ok=True)
 for name,path in [('PAD','shared/rail-pad.step'),('PCB','shared/SP24-A.step')]:
  Path('raw',name+'.step').write_bytes(zips['PH'].read(path))
 keys=['PAD','PCB']
 for p in allp:
  k=p['key']
  if k=='FP-04':continue
  step=read(k,'Face/'+k+'.step' if k.startswith('PH-') else 'Fit.step')
  Path('raw',k+'.step').write_bytes(step);keys.append(k)
 Path('keys.json').write_text(json.dumps(keys))
