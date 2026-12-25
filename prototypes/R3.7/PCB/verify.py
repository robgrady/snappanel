"""Independent cross-check of routed board and build exports. Requires sexpdata."""
from pathlib import Path
from collections import Counter
import csv,sys,sexpdata

def nodes(s,key):
    return [x for x in s if isinstance(x,list) and str(x[0])==key]
def attr(s,key):
    link,=nodes(s,key)
    return link[1:]
def read(p):
    with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))

def check(folder,out):
    pcb=sexpdata.loads((Path(__file__).parent/'SP24-A.kicad_pcb').read_text())
    expected={b+str(i+1):x+i*2.5 for b,x in zip('XYZ',[110,135.25,160.5]) for i in range(8)}
    nets={k:v for _,k,v in nodes(pcb,'net') if k}
    assert len(nets)==24 and set(nets.values())==set(expected)
    seen=set()
    for fp in nodes(pcb,'footprint'):
        ref=nodes(fp,'fp_text')[0][2]
        x,y=attr(fp,'at')
        if ref=='H1':
            assert Counter(tuple(map(str,attr(p,'drill'))) for p in nodes(fp,'pad'))=={('oval','2','3.2'):12,('3.2',):2}
            continue
        for p in nodes(fp,'pad'):
            name=p[1]
            assert (ref,name) not in seen
            seen.add((ref,name))
            px,py=attr(p,'at')
            assert x+px==expected[name] and y+py=={'J1':92.5,'J2':99.5}[ref]
            assert attr(p,'drill')==[1.1] and attr(p,'size')==[2,2]
            assert nets[attr(p,'net')[0]]==name==attr(p,'net')[1]
    assert len(seen)==48
    assert not nodes(pcb,'zone') and not nodes(pcb,'via')
    tracks=nodes(pcb,'segment')
    assert Counter(attr(t,'net')[0] for t in tracks)==Counter(nets.keys())
    for t in tracks:
        x=expected[nets[attr(t,'net')[0]]]
        assert attr(t,'start')==[x,92.5] and attr(t,'end')==[x,99.5] and attr(t,'width')==[.5]
        assert attr(t,'layer')==['F.Cu']
    rows={}
    for p in [folder/'modules/Wiring.csv',*folder.glob('pilot/??/*Wiring.csv')]:
        for d in read(p):
            tag='modules' if p.parent.name=='modules' else 'pilot'
            port=d.get('Block',d.get('Port'))
            nums=d.get('Pins',d.get('Contacts')).replace('/',',').split(',')
            action=d.get('Action',d.get('Function / return'))
            roles=action.split(' / ') if len(nums)==2 else ['5 V reference','wiper','axis return']
            assert len(roles)==len(nums)
            for n,r in zip(nums,roles):
                if 'open' in r:continue
                k=(tag,d['Panel'],port,n)
                assert k not in rows
                rows[k]=(d.get('Ref',d.get('Control')),d.get('Legend',d.get('Upper legend')),r,d.get('Board',d.get('Suggested board')),d.get('Channel',d.get('Input')))
    ids=Counter()
    used=len(rows)
    for d in read(out/'Pad-map.csv'):
        identity=d['Collection'],d['Module']
        ids[identity]+=1
        pad=d['Control pad'][3:]
        assert d['Control pad']=='J1.'+pad and pad in expected and d['Plug pad']=='J2.'+pad
        pos=(int(d['PCB'])-1)*3+'XYZ'.index(pad[0])
        port=d['Port']
        assert not port or port=='D8-'+chr(65+pos) or (port=='A6' and pos==2)
        assert d['Pin']==('' if not port or (port=='A6' and pad[1]>'6') else pad[1])
        key=identity+(port,d['Pin'])
        assert tuple(d[x] for x in ['Control','Legend','Action','Host board','Default input'])==rows.pop(key,('','','OPEN','','')),key
    assert not rows
    modules=read(out/'Modules.csv')
    for d in modules:assert ids[d['Collection'],d['Module']]==24*int(d['PCB count'])
    print('Verified 24 paths, 48 pads,',len(modules),'records,',used,'wired paths,',sum(ids.values())-used,'open positions')
if __name__=='__main__':check(*map(Path,sys.argv[1:]))
