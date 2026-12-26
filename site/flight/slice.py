"""Run after building mesh/ in a separate work directory. Do not distribute machine G-code."""
from pathlib import Path
import hashlib,csv,os,sys,json,subprocess,concurrent.futures,tempfile,re,traceback
from threading import local
worker=local()
out=Path("slices");out.mkdir(exist_ok=True)
def check(job):
    app,p=job
    key=p.stem
    record=out/(key+'-'+app+'.json')
    digest=hashlib.sha256(p.read_bytes()).hexdigest()
    if record.exists():
        previous=json.loads(record.read_text())
        if previous.get('ok') and previous.get('sha256')==digest:return
    root=Path('/Applications')/(app+'.app')/'Contents'
    profiles=root/'Resources/profiles/BBL'
    if not hasattr(worker,'profiles'):worker.profiles={}
    if app not in worker.profiles:
        folder=Path(tempfile.mkdtemp(prefix='engine-',dir=out)).resolve()
        worker.profiles[app]=folder
        def load(where,name):
            settings=json.loads((profiles/where/(name+'.json')).read_text())
            return {**(load(where,settings.pop('inherits')) if 'inherits' in settings else {}),**settings}
        for t,n in [('machine','Bambu Lab A1 0.4 nozzle'),('process','0.20mm Standard @BBL A1'),('filament','Generic PLA @BBL A1')]:
            cfg=load(t,n)
            if t=='process':cfg.update(wall_loops='3',brim_type='no_brim')
            (folder/(t+'.json')).write_text(json.dumps(cfg))
    f=worker.profiles[app]
    data={'shape':key,'sha256':digest,'engine':app,'ok':False}
    with tempfile.TemporaryDirectory(dir=f) as tmp:
        a=Path(tmp)
        cmd=[str(root/'MacOS'/app),'--datadir',str(f/'data'),'--load-settings',str(f/'machine.json')+';'+str(f/'process.json'),'--load-filaments',str(f/'filament.json'),'--arrange','1','--orient','0','--slice','0','--outputdir',tmp,str(p.resolve())]
        try:
            pre=subprocess.run(cmd,cwd=a,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=180)
            if pre.returncode:raise RuntimeError(str(pre.returncode)+' '+pre.stdout.decode('utf-8','replace')[-350:])
            raw=(a/'plate_1.gcode').read_text()
            warnings=[]
            if (a/'result.json').exists():
                d=json.loads((a/'result.json').read_text())
                warnings=[x.get('warning_message')for x in d.get('sliced_plates',[]) if x.get('warning_message')]
                assert d['return_code']==0
            grams=re.search(r'filament (?:used|weight) \[g\] [=:] ([\d.]+)',raw)[1]
            estimate=re.search('total estimated time: (.+)',raw)[1]
            assert len(raw)>1500 and re.search(r'^G[123] [XY].* E[.0-9]',raw,re.M)
            length=re.search(r'filament (?:used|length) \[mm\] [=:] ([\d.]+)',raw)
            data.update(ok=True,engine=app,grams=grams,length=length[1] if length else '',time=estimate,warnings=warnings)
        except Exception as e:data.update(error=repr(e)[:350])
    record.write_text(json.dumps(data))
    print(key[:12],app,data['ok'],data.get('warnings',data.get('error')),flush=True)
with concurrent.futures.ThreadPoolExecutor(int(os.getenv('THREADS',3)))as pool:
    list(pool.map(check,[(app,p)for p in sorted(Path('mesh').glob('*.stl'))+sorted(Path('hsd/kit/STL').glob('*.stl'))for app in ['OrcaSlicer']]))

with open('hsd/kit/Slicing.csv','w',newline='') as f:
    w=csv.writer(f)
    w.writerow(['STL','Machine profile','Material','Layer mm','Length mm','Estimate g','Estimated time','Evidence'])
    for src in sorted(Path('hsd/kit/STL').glob('*.stl')):
        row=json.loads((out/(src.stem+'-OrcaSlicer.json')).read_text())
        assert row['ok'],row
        w.writerow([src.name,'Orca / Bambu Lab A1 0.4 mm','Generic PLA',0.2,row['length'],row['grams'],row['time'],'G-code only'])
