"""Inventory the R2 modules and the separate revised Waltham clock. Keep original source solids intact."""
from pathlib import Path
import os,hashlib,json,re,io,zipfile,collections
import trimesh,numpy as np
src=Path(__file__).resolve().parent
db=json.loads((src.parent/'r2/assemblies.json').read_text())
mesh=Path('mesh');mesh.mkdir(exist_ok=True)
def store(raw):
    h=hashlib.sha256(raw).hexdigest()
    f=mesh/(h+'.stl')
    if not f.exists():f.write_bytes(raw)
    return h
def inherit(p):
    k=p['key'];items=[]
    qty=collections.Counter()
    for n,count,_ in p['trials']:
        if isinstance(count,int):qty[n]+=count
    def add(name,raw,ref,mode,desc,num=1):
        items.append([ref,name,store(raw),num,mode,desc])
    with zipfile.ZipFile('packs/'+k+'-R2.zip')as z:
        for file in sorted(z.namelist()):
            if not file.lower().endswith('.stl'):continue
            n=Path(file).stem
            if n.startswith(('Fit-Hand-','Fit-Needle-')):continue
            if k=='FP-30' and n not in (k,'SP24-A-fit'):continue
            if k=='WS-09' and (n.startswith('WS-09-C01')or n in ['Fit-bezel-62','Fit-Cell-55','Fit-Back-55']):continue
            if k=='WS-command' and n.startswith(('Fit-Pull','Fit-handle')):continue
            ref='Frame'
            mode='Carrier'
            note='Existing fit part. Check the original assembly guide.'
            if n==k:ref='Face';mode='Plain';note='Original face. Choose this or the raised legend version.'
            elif n=='SP24-A-fit':mode='Gauge';note='Board clearance dummy only. Use the actual soldered PCB.'
            elif re.search(r'-C\d\d-H\d',n):
                ref=n[len(k)+1:len(k)+4];mode='Motion';note='Loose hand with trial bore. Confirm spindle, sweep and stack height.'
            elif k=='FP-04':
                ref='B01' if n[0:2]in ['08','09','10'] else 'C01'
                mode={'mechanical':'Motion','screen':'Screen'}.get(next((str(t[2]).lower() for t in p['trials'] if t[0]==n),''),'Carrier')
                note='ADI R1. Follow its route and quantity table.'
            elif n.startswith(('Fit-knob','Fit-keycap','Fit-Outer','Fit-Inner','Fit-Button','Fit-Push','Fit-Lip','Fit-bezel','Fit-switch-shield','Fit-handle')):
                mode='Alternate';note='Earlier fit sample. Do not stack with its detailed replacement.'
            if ref=='Frame':
                ids=list(dict.fromkeys(a[3]for a in p['cad']if a[0]==n and re.fullmatch('[BC][0-9]+',a[3])))
                if ids:ref=' '.join(ids)
            if n=='rail-pad':note='Keep the rail orientation shown on the template.'
            add(n,z.read(file),ref,mode,note,qty.get(n,1))
    if k in ('FP-30','WS-09'):
        for f in sorted(Path('Clock/Fit-parts').glob('*.stl')):
            ref={'A6':('B01' if k=='FP-30' else 'B02'),'A7':('B02' if k=='FP-30' else 'B03')}.get(f.stem[:2],'C01')
            add(f.stem,f.read_bytes(),ref,'Clock','R3 Waltham fit study. Check the separate guide and keep the clock unpowered.')
        for f in sorted((Path('Clock/Loose-hands')/k).glob('*.stl')):
            add(f.stem,f.read_bytes(),'C01','Motion','Waltham hand trial. H3 elapsed minutes, H4 elapsed seconds. Check each separately.')
    return items
if __name__=='__main__':
    records={p['key']:inherit(p) for p in db}
    Path('base.json').write_text(json.dumps(records))
    print(len(records),sum(map(len,records.values())),len(list(mesh.glob('*.stl'))),flush=True)
    for f in mesh.glob('*.stl'):
        t=trimesh.load(f,force='mesh')
        if not (t.is_volume and t.is_watertight and t.body_count==1):
            print(f.stem[:12],t.is_volume,t.body_count,[a[1] for v in records.values() for a in v if a[2]==f.stem][:4])
