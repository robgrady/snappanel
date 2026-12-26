"""Pool byte-identical STL files by aircraft. Retain original STL filenames on download."""
from records import *
def compact():
 for family in ['phantom','tomcat']:
  records={}
  for m in data:
   if (m['rev']=='R4')!=(family=='phantom'):continue
   k=m['id']
   records[k]=json.loads((D/k/'record.json').read_text())['parts']
  count=Counter(h for parts in records.values() for h in set(t['hash']for t in parts.values()))
  shared={};routes={}
  for k,parts in records.items():
   _,files=choose(next(m for m in data if m['id']==k))
   routes[k]={}
   with zipfile.ZipFile(out/'stl'/(k+'.zip'),'w',zipfile.ZIP_DEFLATED)as z:
    for n,b in files.items():
     h=hashlib.sha256(b).hexdigest()
     assert h==parts[n]['hash']
     if count[h]>1:
      shared[h]=b;routes[k][n+'.stl']=h
     else:z.writestr(n+'.stl',b)
  with zipfile.ZipFile(out/'stl'/(family+'.zip'),'w',zipfile.ZIP_DEFLATED)as z:
   for h,b in sorted(shared.items()):z.writestr(h,b)
  (out/'stl'/(family+'.json')).write_text(json.dumps(routes,separators=(',',':')))
if __name__=='__main__':compact()
