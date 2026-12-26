"""Run after check.py. Store shared geometry only once for the Pages viewer."""
from base import *
verified=json.loads(Path('verified.json').read_text())
data={}
buckets=collections.defaultdict(set)
for p in db:
    k=p['key']
    panel=json.loads(Path('panels',k+'.json').read_text())
    panel.update({key:p.get(key) for key in ['name','variant','refs','pads','outputs','lighting','source']})
    data[k]=panel
    for row in panel['parts']:
        buckets[row[2]].add(k)
assert set(buckets)==set(verified) and len(data)==135
if __name__=='__main__':
    out=src/'bank'
    out.mkdir(exist_ok=True)
    for name in ['common']+list(data):
        with zipfile.ZipFile(out/(name+'.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
            for h,keys in sorted(buckets.items()):
                if (len(keys)>1 and name=='common') or keys=={name}:
                    info=zipfile.ZipInfo(h+'.stl')
                    z.writestr(info,(mesh/(h+'.stl')).read_bytes(),zipfile.ZIP_DEFLATED,7)
    (src/'catalog.json').write_text(json.dumps({'modules':data,'sizes':verified},ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(data),sum(len(m['parts'])for m in data.values()),len(verified),sum(f.stat().st_size for f in out.iterdir()))
