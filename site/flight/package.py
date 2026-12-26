"""Run from the same working directory after kit.py. See README.md."""
import io,zipfile,os,sys,base64,hashlib,zlib,json,csv,shutil
from pathlib import Path as P
from concurrent.futures import ThreadPoolExecutor
here=P(__file__).parent
out=P("publish")
out.mkdir(exist_ok=True)
data=P("schedules")
web=here/'data'
web.mkdir(exist_ok=True)
def save(name,o):
    (web/(name+'.bin')).write_bytes(zlib.compress(json.dumps(o,ensure_ascii=False,separators=(',',':')).encode(),9))
def sheet(p):
    return list(csv.reader(io.StringIO(p.read_text(encoding='utf-8-sig'))))
def digest(f):return hashlib.sha256(f.read_bytes()).hexdigest()
cards=json.load(open('cards.json'))
fleet=json.load(open('phantom.json'))
digests={r['name']:r['digest'] for r in json.load(open('r4-digests.json'))}
docs={}
roster=[['Aircraft','Seat','Region','ID','Component','Review in 3D','Download kit','Workbook','SHA256 of kit']]
summary=[]
root='https://robgrady.github.io/snappanel/'
release='https://github.com/robgrady/snappanel/releases/download/'
for p in fleet:
    k=p['key']
    assert digests[k+'-R4.zip']=='sha256:'+p['hash'],k
    roster.append(['F-4E',p['station'],p['region'],k,p['name'],root+'front/assembly/#'+k,release+'f4e-r4/'+k+'-R4.zip',k+'.xlsx',p['hash']])
    docs[k]={'BOM':sheet(data/(k+'.csv'))}
def tag(k):return 'VDI-D1' if k=='vdi' else 'H1-hsd' if k=='hsd' else 'T1-'+k
def pack(k):
    p=cards[k];t=tag(k);folder=P('docs')/t
    if k=='vdi':
        for a,b in [('VDI-D1-BOM.xlsx','xlsx'),('Materials.csv','csv')]:shutil.copyfile(here.parent/'vdi'/a,data/(t+'.'+b))
        return
    with zipfile.ZipFile(out/(t+'.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        def add(a,b):z.write(a,t+'/'+str(b))
        for f in sorted(folder.iterdir()):add(f,f.name)
        add(data/(t+'.xlsx'),t+'.xlsx')
        z.writestr(t+'/Definition.json',json.dumps(p,indent=1,ensure_ascii=False))
        if p['trial']['boards']:
            for f in ['SP24-A.kicad_pcb','SP24-A.pdf','SP24-A-fit.stl','SP24-A.step','README.md','drc.rpt']:
                add(here.parents[1]/'prototypes/R3.7/PCB'/f,'PCB/'+f)
        if k=='hsd':
            add(here/'hsd.py','hsd.py')
            h=P('hsd/kit')
            for f in sorted(h.rglob('*')):
                if f.is_file() and f.name!='Slicing.csv':add(f,f.relative_to(h))
        else:
            for sig,id in p['index'].items():
                for ext in ['stl','step','3mf']:add(P('mesh')/(sig+'.'+ext),ext.upper()+'/'+id+'.'+ext)
        for row in sheet(folder/'Printed.csv')[1:]:
            assert t+'/STL/'+row[-1]+'.stl' in z.namelist(),(t,row)
with ThreadPoolExecutor(5) as ex:list(ex.map(pack,cards))
for k,p in cards.items():
    t=tag(k)
    url=root+'vdi/VDI-D1.zip' if k=='vdi' else release+'flightdeck-h1/'+t+'.zip'
    summary.append({a:p[a]for a in ('key','name','w','h','region','use','station','source')}|dict(id=t,url=url))
    roster.append([' / '.join('F-14B(U)' if a=='BU' else 'F-14B' for a in p['use']),p['station'],p['region'],k,p['name'],root+'flight/#'+k,url,t+'.xlsx',digest((here.parent/'vdi' if k=='vdi' else out)/(t+'.zip'))])
    docs[k]={'BOM':sheet(data/(t+'.csv'))}
    for name in ['Wiring','Printed','Outputs','Controls','Lighting','Tests','Mount']:
        file=P('docs')/t/(name+'.csv')
        if file.exists():docs[k][name]=sheet(file)
    if k=='vdi':
        for title,src in [('Wiring','Connections.csv'),('Printed','Parts.csv')]:docs[k][title]=sheet(here.parent/'vdi'/src)
with open('Instrument-index.csv','w',encoding='utf-8-sig')as f:csv.writer(f,lineterminator='\n').writerows(roster)
assert len(roster)==225
with zipfile.ZipFile(out/'Instrument-BOMs.zip','w',zipfile.ZIP_DEFLATED)as z:
    z.write('Instrument-index.csv')
    for r in roster[1:]:
        for ext in ['xlsx','csv']:
            a=P(r[-2]).with_suffix('.'+ext)
            z.write(data/a,('Phantom' if r[0]=='F-4E' else 'Tomcat')+'/'+a.name)
save('sheets',docs)
save('bank',[cards,json.load(open('geometry.json'))])
(web/'H1.bin').write_bytes(base64.b64decode(json.load(open('hsd/mesh.json'))))
(web/'list.json').write_text(json.dumps(summary,ensure_ascii=False,indent=1))
for src,dest in [(P('docs/H1-hsd/Guide.pdf'),'HSD-Guide.pdf'),(data/'H1-hsd.xlsx','H1-hsd.xlsx'),(P('Instrument-index.csv'),'Instrument-index.csv')]:shutil.copyfile(src,web/dest)
print(len(summary),len(fleet),len(docs),'all packed')
for dest in ['bom','guides']:(web/dest).mkdir(exist_ok=True)
for p in fleet:
    k=p['key']
    shutil.copyfile(data/(k+'.xlsx'),web/'bom'/(k+'.xlsx'))
for k in cards:
    if k in ['vdi','hsd']:continue
    shutil.copyfile(data/(tag(k)+'.xlsx'),web/'bom'/(k+'.xlsx'))
    shutil.copyfile(P('docs')/tag(k)/'Guide.pdf',web/'guides'/(k+'.pdf'))
