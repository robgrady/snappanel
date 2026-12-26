"""Review a built SnapPanel site with the Python standard library. No writes to source."""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import struct
import sys
import zipfile
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
Q = ROOT / 'quality'
GROUPS = {'pilot-HG-X1':'LMFD','pilot-HG-X5':'RMFD','pilot-HG-A3':'UFC','pilot-HG-A4':'CDU'}
REF = json.loads((Q/'a10cii-controls.json').read_text())['controls']
BASE = 'https://github.com/robgrady/snappanel/releases/download/'
GAPS = {
    'LMFD': {'ADJ','CON','DSP','BRT','SYM','PWR'},
    'RMFD': {'ADJ','CON','DSP','BRT','SYM','PWR'},
    'CDU': {'BRT','DATA','SCROLL','NA1','NA2','PG'},
    'UFC': {'COM1','COM_SEC','IFF','COM2','ECCM','IDM'},
}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def compare(group, controls):
    """Compare old compact labels against an independently captured inventory."""
    expected = {n.split('_', 1)[1]:t for n,t in REF.items() if n.startswith(group+'_')}
    actual = {}
    for ref, name, kind, *_ in controls:
        if group == 'CDU':
            name = re.sub(r'^([LR])([3579])$', r'LSK_\2\1', name)
            name = {'DOT':'POINT', 'SL':'SLASH'}.get(name, name)
        if group == 'UFC':
            name = {'0':'10','ALT':'ALT_ALRT','CAUTION':'MASTER_CAUTION'}.get(name,name)
        require(name not in actual, 'duplicate function '+name)
        actual[name] = (ref, {'Key':'PushButton','3-position':'RockerSwitch'}.get(kind,kind))
    require(not (actual.keys()-expected.keys()), 'unknown controls '+str(actual.keys()-expected.keys()))
    return [(group+'_'+n,t,actual.get(n,('',))[0],
             'Missing' if n not in actual else 'Wrong actuator' if t != actual[n][1]
             else 'Listed' if t=='PushButton' else 'Check travel and action')
            for n,t in expected.items()]


def check_nets(sheet):
    """Check the interface declared in each format, without inferring absent controls."""
    w = sheet.get('Wiring',[])
    controls = {r[0]:r[2] for r in sheet.get('Controls',[])[1:]}
    require(len(controls)==len(sheet.get('Controls',[None]))-1, 'repeated actuator ID')
    used, seen, terminals, destinations = set(),set(),{},set()
    for row in w[1:]:
        require(len(row)==len(w[0]), 'jagged route')
        if len(row)==11:
            _,ref,_,term,_,pcb,p,q,pin,host,_ = row
            if not p.startswith('J1.'):continue
        elif len(row)==9:
            pcb,ref,term,_,p,q,pin,host,_ = row
        elif len(row)==8:
            pcb,ref,term,p,q,pin,host,_ = row
        elif len(row)==7:
            ref,term,p,q,pin,host,_ = row
            pcb='D1'
            if term=='Outer ring' and p=='No assignment' and q=='Open' and host=='No host' and row[-1]=='D1 static only':continue
            if term=='OPEN / —' or (p==q=='None' and term in ('Optics only','Display gauge')):continue
        else:raise ValueError('unknown wiring format')
        if term.upper()=='OPEN':continue
        require(re.fullmatch(r'J1\.[XYZ][1-8]',p) and q=='J2.'+p[3:], f'pad pair {p} / {q}')
        require((pcb,p) not in used, f'duplicate PCB {pcb} {p}')
        used.add((pcb,p))
        require(pin not in seen and re.search(r'\d$',pin), 'bad or repeated plug pin '+pin)
        seen.add(pin)
        require(host.strip() not in ('','—','OPEN','Open'), 'missing destination '+str(ref))
        if controls:
            require(ref in controls, 'unknown actuator '+ref)
            terminals.setdefault(ref,[]).append(term)
            if term.lower() in ('press','up','down','no','push no','a','b','wiper','first throw','last throw'):
                require(host not in destinations,'repeated input '+host)
                destinations.add(host)
    for ref,kind in controls.items():
        if kind in ('Lamp','Inert'):continue
        z=terminals.get(ref,[])
        require(len(z)>={'Dual':6,'Encoder':3,'Pot':3,'3-position':3,'Selector':3}.get(kind,2), 'missing terminals '+ref)
        require(any(t.lower().endswith(('com','common','return','c','ccw end')) for t in z), 'no return '+ref)
        if kind=='3-position':require({'up','down'}<=set(z), 'missing throw '+ref)
        if kind=='Pot':require('wiper' in [t.lower() for t in z], 'missing wiper '+ref)
    return len(used)


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls=[]
    def handle_starttag(self, tag, attrs):
        for k,v in attrs:
            if k in ('href','src','poster') and v and not v.startswith(('data:','blob:','#')):
                self.urls.append(v)


def supplied_by_pool(d, f):
    """Some per-ID browser deltas are intentionally empty. Resolve every part first."""
    if f.parent==d/'front/print/bank':
        source=json.loads((ROOT/'site/phantom/r4/catalog.json').read_text())
        required={a[2]+'.stl' for a in source['modules'][f.stem]['parts']}
        pool=f.parent/'common.zip'
    elif f.parent==d/'bench/stl':
        m=json.loads((d/'bench'/(f.stem+'.json')).read_text())
        prefix='fleet' if m.get('b2') else 'phantom' if m['rev']=='R4' else 'tomcat'
        routes=json.loads((f.parent/(prefix+'.json')).read_text())[f.stem]
        names={r[1]+'.stl' for r in m['sheets']['Print'][1:]}
        names.update(r[2]+'.stl' for r in m['sheets'].get('Options',[])[1:])
        required={routes[n] for n in names}
        pool=f.parent/(prefix+'.zip')
    else:return False
    with zipfile.ZipFile(pool) as z:
        return bool(required) and all(hashlib.sha256(z.read(n)).hexdigest()==n.removesuffix('.stl') for n in required)


def inspect_site(d, errors):
    counts=Counter()
    files={p.relative_to(d).as_posix() for p in d.rglob('*') if p.is_file()}
    require({'index.html','aircraft/index.html','bench/index.html','bench/list.json'} <=files,'incomplete build')
    for path in sorted(files):
        f=d/path
        try:
            ext=f.suffix.lower()
            counts[ext]+=1
            if ext in ('.zip','.3mf','.xlsx'):
                with zipfile.ZipFile(f) as z:
                    names=z.namelist()
                    require(not z.testzip(),'archive CRC')
                    if not names:
                        require(supplied_by_pool(d,f),'empty archive with missing parts')
                        counts['shared-only archives']+=1
                    require(len(names)==len(set(names)),'duplicate archive entry')
                    if ext=='.xlsx':require('xl/workbook.xml' in names,'missing workbook')
                    if ext=='.3mf':require(any(n.lower().endswith('.model') for n in names),'missing model')
            elif ext=='.pdf':
                b=f.read_bytes()
                require(b.startswith(b'%PDF-') and b'%%EOF'in b[-1024:],'PDF boundary')
            elif ext=='.json':json.loads(f.read_text())
            elif ext=='.stl':
                b=f.read_bytes()
                require((len(b)>84 and 84+50*struct.unpack_from('<I',b,80)[0]==len(b)) or
                        (b.startswith(b'solid') and b'endsolid' in b[-128:]),'STL length')
            elif ext=='.html':
                links=Links()
                html=f.read_text()
                require(not re.search(r'@@[A-Z0-9_]+@@',html),'template literal')
                links.feed(html)
                for url in links.urls:
                    u=urlsplit(url)
                    if u.netloc or u.scheme or not u.path:continue
                    target=unquote(u.path).removeprefix('/snappanel/')
                    base=d if u.path.startswith('/') else f.parent
                    key=(base/target).resolve().relative_to(d.resolve()).as_posix()
                    counts['local links']+=1
                    if key!='.' and key not in files and key+'/index.html' not in files:
                        errors.append(path+' → '+url)
        except Exception as e:errors.append(path+' '+str(e))
    counts['files']=len(files)
    return counts


def github(tag):
    url='https://api.github.com/repos/robgrady/snappanel/releases/tags/'+tag
    headers={'Accept':'application/vnd.github+json','User-Agent':'SnapPanel-QA'}
    if os.getenv('GITHUB_TOKEN'):headers['Authorization']='Bearer '+os.environ['GITHUB_TOKEN']
    with urlopen(Request(url,headers=headers),timeout=45) as r:
        data=json.load(r)
    require(not data['draft'] and data['tag_name']==tag,'unpublished release '+tag)
    return {a['browser_download_url']:a['digest'] for a in data['assets'] if a['state']=='uploaded' and a['size']}


def indices(d, remote):
    checks={}
    for rev in ('B1','B2'):
        tag='build-'+rev.lower()
        assets=github(tag) if remote else {}
        with (d/(rev+'-index.csv')).open(encoding='utf-8-sig',newline='') as f:
            for r in csv.DictReader(f):
                k=r.get('ID') or r['Id']
                url=r.get('Download') or r['ZIP']
                sha=r['SHA-256']
                require(url==BASE+tag+'/'+rev+'-'+k+'.zip' and url not in checks and re.fullmatch('[0-9a-f]{64}',sha),'invalid index '+url)
                if remote:require(assets.get(url)=='sha256:'+sha,'release SHA mismatch '+url)
                checks[url]=(k,int(r['Pieces']),int(r['Plates']),sha)
    return checks


def check_module(m, item, checks):
    k=m['id']
    s=m['sheets']
    for key in ('id','air','name','seat','kit','rev','count','plates'):
        require(item[key]==m[key],'index mismatch '+key)
    require(checks[m['kit']][:3]==(k,m['count'],m['plates']),'kit identity')
    for name in ('Print','Buy','Cut','Assemble','Plates'):
        require(len(s[name])>1 and all(len(r)==len(s[name][0]) for r in s[name]),'schedule '+name)
    require(all(isinstance(r[0],int) and r[0]>0 for r in s['Print'][1:]), 'print count')
    require(sum(r[0]for r in s['Print'][1:])==m['count']==sum(r[1]for r in s['Plates'][1:]),'quantity mismatch')
    require(len(s['Plates'])-1==m['plates'],'plate count')
    nets=check_nets(s)
    return nets


def inspect_kit(path, m, bench, sha):
    """Compare staged or cached release bytes to the files a builder sees on Pages."""
    k=m['id']
    require(hashlib.sha256(path.read_bytes()).hexdigest()==sha, 'kit digest '+path.name)
    folder=path.stem+'/'
    with zipfile.ZipFile(path) as z:
        require(not z.testzip() and len(z.namelist())==len(set(z.namelist())), 'kit CRC or repeated paths')
        def rows(name):
            return list(csv.reader(io.StringIO(z.read(folder+name+'.csv').decode('utf-8-sig'))))
        for name,data in m['sheets'].items():
            require(rows(name)==[['' if v is None else str(v) for v in r] for r in data],name+' differs in kit')
        for sub,ext,old in [('bom','.xlsx','BOM'),('guides','.pdf','Guide')]:
            wanted=folder+(k if m.get('b2') else old)+ext
            require(z.read(wanted)==(bench/sub/(k+ext)).read_bytes(),sub+' differs in kit')
        placed=rows('Placements')[1:]
        parts={r[1]:r[0] for r in m['sheets']['Print'][1:]}
        require(Counter(row[1]for row in placed)==parts,'placement quantities')
        require(Counter(row[0]for row in placed)=={r[0]:r[1] for r in m['sheets']['Plates'][1:]},'bed counts')
        for part in parts:
            name=folder+('Print/' if m.get('b2') else 'Print/STL/')+part+'.stl'
            require(z.getinfo(name).file_size>84,'missing geometry '+part)
        slices=rows('Slicing')
        digest_col=slices[0].index('SHA-256')
        require({r[0] for r in slices[1:]}=={r[0] for r in placed},'slice coverage')
        for r in slices[1:]:
            content=z.read(folder+'Print/Plates/'+r[0]+'.3mf')
            require(hashlib.sha256(content).hexdigest()==r[digest_col], 'plate digest '+r[0])


def audit(d, remote=False, reports=None, kits=None):
    errors=[]
    counts=Counter()
    holds=json.loads((Q/'holds.json').read_text())
    require(set(holds)==set(GROUPS) and all(holds.values()),'on-hold notices disagree with reference scope')
    bench=d/'bench'
    index=indices(bench,remote)
    items=json.loads((bench/'list.json').read_text())
    ids=[i['id'] for i in items]
    require(len(set(ids))==len(ids) and set(ids)=={v[0] for v in index.values()},'catalog drift')
    require(len(items)>=364 and set(GROUPS)<=set(ids),'current sets missing')
    records=[]; controls=[]
    for i in items:
        k=i['id']
        try:
            m=json.loads((bench/(k+'.json')).read_text())
            nets=check_module(m,i,index)
            if kits:
                name=m['kit'].split('/')[-1]
                path=next((p/name for p in kits if (p/name).is_file()),None)
                require(path is not None, 'missing kit '+name)
                inspect_kit(path,m,bench,index[m['kit']][-1])
                counts['kit contents']+=1
            status='Reference review pending'
            if k in GROUPS:
                group=GROUPS[k]
                checks=compare(group,m['sheets']['Controls'][1:])
                gaps={n.split('_',1)[1] for n,_,_,state in checks if state in ('Missing','Wrong actuator')}
                require(gaps==GAPS[group], 'reference change needs a new review and disclosure')
                controls.extend([[k,*r]for r in checks])
                status='Hold • known control gaps'
            records.append([k,m['air'],m['seat'],m['name'],m['rev'],m['count'],m['plates'],nets,status,'Unverified','Unverified','Unverified',m['kit'],index[m['kit']][-1]])
        except Exception as e:errors.append(k+' '+str(e))
    counts.update({'sets':len(records),'index digests':len(index),'reference positions':len(controls)})
    if reports and not errors:
        reports.mkdir(exist_ok=True,parents=True)
        for name,header,rows in [('Catalog',['ID','Aircraft','Station','Module','Source','Pieces','Plates','Routed pads','Reference','Physical fit','Electrical','Simulator','Kit','SHA-256'],records),
                                 ('Reference',['Module','Source ID','Expected type','B2 ref','B2 result'],controls)]:
            with (reports/(name+'.csv')).open('w',encoding='utf-8-sig',newline='')as f:
                csv.writer(f).writerows([header,*rows])
    counts.update(inspect_site(d,errors))
    print(dict(counts))
    for msg,n in Counter(errors).items():print(n,msg[:210],file=sys.stderr)
    require(not errors, str(len(errors))+' review failures')
    return counts


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--site',type=Path,default=ROOT/'site/dist')
    parser.add_argument('--remote',action='store_true',help='Require matching GitHub asset digests')
    parser.add_argument('--reports',type=Path)
    parser.add_argument('--kits',nargs='+',type=Path,help='Folders holding the current release ZIPs')
    args=parser.parse_args()
    audit(args.site,args.remote,args.reports,args.kits)
