"""Map published wiring to one passive PCB pattern. Run from the repository root."""
import csv, json
from pathlib import Path
from collections import Counter,defaultdict

def files(source,folder):
    def read(name):
        with (folder/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
            return list(csv.DictReader(f))
    def group(name):
        d=defaultdict(list)
        for row in read(name): d[row['Panel']].append(row)
        return d
    for face in (['panels'] if source=='modules' else ['side','front']):
        front=face=='front'
        wire=group('Front-Wiring' if front else 'Wiring')
        for spec in json.loads((folder/(face+'.json')).read_text()):
            code=spec['code']
            rows=wire.pop(code,[])
            assert len(rows)==spec['digital']+spec['analog'],code
            result=dict(key=source+'-'+code,code=code,source=source,aircraft=spec['family'],function=spec['kind'],
                bay=spec['station'],front=front,rows=spec.get('rows'),active=spec.get('active',True),ports=spec['ports'],
                digital=spec['digital'],analog=spec['analog'],maps=[],circuits=[])
            if not front:
                # Board runs across the face near the forward edge. 3 mm edge margin.
                length=spec['rows']*9.525-.6
                y=length/2-14
                gap=min(y-11-ctrl['y']-ctrl['keep']/2 for ctrl in spec['controls'])
                assert gap>0
                result.update(center=round(y,1),planGap=int((gap+1e-7)*10)/10)
            for block in spec['ports']:
                if block=='A6':
                    assert not front
                    k=2
                else:
                    assert block.startswith('D8-') and len(block)==4
                    k=ord(block[3])-ord('A')
                assert 0<=k<15
                while len(result['maps'])<=k//3:result['maps'].append(['','',''])
                assert not result['maps'][k//3][k%3]
                result['maps'][k//3][k%3]=block
            table={}
            for r in rows:
                if front:
                    port,pins,action,ref,label,board,ch=[r[k] for k in ('Block','Pins','Action','Ref','Legend','Board','Channel')]
                else:
                    port,pins,action,ref,label,board,ch=[r[k] for k in ('Port','Contacts','Function / return','Control','Upper legend','Suggested board','Input')]
                assert port in spec['ports']
                if port=='A6':
                    ns=list(map(int,pins.split(',')))
                    assert ns in [[1,2,3],[4,5,6]]
                    jobs=['5 V reference','wiper','axis return']
                else:
                    ns=list(map(int,pins.split('/')))
                    assert ns in ([1,2],[3,4],[5,6],[7,8])
                    use,ret=action.split(' / ')
                    jobs=[use,None if 'open' in ret else ret]
                for pin,job in zip(ns,jobs):
                    assert (port,pin) not in table
                    table[port,pin]=[ref,label,job,board,ch] if job else []
            assert set(x[0] for x in table)==set(spec['ports'])
            for i,ports in enumerate(result['maps'],1):
                for bank,port in zip('XYZ',ports):
                    for n in range(1,9):
                        raw=table.get((port,n),[])
                        pad=bank+str(n)
                        target=str(n) if port and (port!='A6' or n<=6) else ''
                        info=dict(copy=i,pad=pad,port=port,pin=target,ref='',label='',role='OPEN',board='',input='')
                        if raw:
                            info.update(zip(('ref','label','role','board','input'),raw))
                        result['circuits'].append(info)
            result['wired']=sum(r['role']!='OPEN' for r in result['circuits'])
            assert bool(result['wired'])==bool(spec['ports'])
            yield result
        assert not wire,wire.keys()

def export(root,out):
    records=list(files('modules',root/'modules'))
    for series in ('PH','BU','HU','HG'):
        records.extend(files('pilot',root/'pilot'/series))
    assert len(set(d['key'] for d in records))==len(records)
    lookup={r['key']:r for r in records}
    assert lookup['modules-VP-04']['wired']==6
    assert lookup['pilot-HG-02']['wired']==16
    assert len(lookup['pilot-HG-A4']['maps'])==5
    assert all(len(d['maps'])==1 for d in records if not d['front'])
    holds=json.loads((Path(__file__).resolve().parents[3]/'quality/holds.json').read_text())
    def write(name,header,rows):
        with (out/name).open('w',encoding='utf-8-sig',newline='') as f:
            w=csv.writer(f);w.writerow(header+['Review'])
            for row in rows:
                key=row[0]+'-'+row[1]
                w.writerow(row+['HOLD - comparison only. '+holds[key] if key in holds else 'Unverified - check host pinout'])
    write('Modules.csv',['Collection','Module','Aircraft','Function','Bay','Position','PCB count','Used paths','Wire joints at PCB','Board allocation','Forward offset mm','Control gap in plan mm','Mechanical review'],
        ([d['source'],d['code'],d['aircraft'],d['function'],d['bay'],'front' if d['front'] else 'side',len(d['maps']),d['wired'],2*d['wired'],
          ' | '.join(str(i)+' '+', '.join(bank+'='+port for bank,port in zip('XYZ',ps) if port) for i,ps in enumerate(d['maps'],1)),
          d.get('center',''),d.get('planGap',''),'Flat insert, no circuits' if not d['maps'] else 'Front support required' if d['front'] else '2D envelope only'] for d in records))
    write('Pad-map.csv',['Collection','Module','Default bay','PCB','Control pad','Plug pad','Port','Pin','Control','Legend','Action','Host board','Default input'],
        ([d['source'],d['code'],d['bay'],p['copy'],'J1.'+p['pad'],'J2.'+p['pad'],p['port'],p['pin'],p['ref'],p['label'],p['role'],p['board'],p['input']]
         for d in records for p in d['circuits']))
    def bom(d):
        qty=len(d['maps'])
        if not qty:return
        for part,n,note in [
            ('SP24-A bare board',qty,'Draft only. Verify before fabrication'),
            ('Insulating standoff set with M3 hardware',2*qty,'Provide a dedicated carrier. Select length after measuring stack'),
            ('Low-profile insulating lead tie',2*len(d['ports']),'Trial per row and used bank. Check slot and head fit'),
            ('Control lead',d['wired'],'Count existing factory leads toward this quantity. J1 end soldered'),
            ('Plug lead',d['wired'],'One J2 solder end and one untinned WAGO end. Measure service loop'),
            ('Identification and insulation set',qty,'Mark the copy and bank, insulate exposed control terminals and support both bundles')]:
            yield [d['source'],d['code'],part,n,note]
        for port in d['ports']:
            n=6 if port=='A6' else 8
            yield [d['source'],d['code'],'231-60%d + 231-10%d/037-000'%(n,n),1,port+' pair already in harness counts. Key both halves']
    write('BOM.csv',['Collection','Module','Item','Quantity','Trial notes'],(r for d in records for r in bom(d)))
    (out/'allocations.json').write_text(json.dumps(records,ensure_ascii=False,separators=(',',':'))+'\n')
    print('Panel records',len(records),'board quantities',dict(Counter(len(d['maps']) for d in records)))
    print('Side designs',sum(not d['front'] for d in records),'minimum plan gap',min(d.get('planGap',99)for d in records))
    return records

if __name__=='__main__':
    import sys
    export(Path(sys.argv[1]),Path(sys.argv[2]))
