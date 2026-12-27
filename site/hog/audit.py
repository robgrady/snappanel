"""Verify published passive B3 archives and emit the same metadata for the viewer."""
import csv,hashlib,io,json,zipfile
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree as ET

base=Path(__file__).resolve().parent
reference=json.loads((base.parents[1]/'quality/a10cii-controls.json').read_text())
limits={'X1':('LMFD',26,32,39,5),'X5':('RMFD',26,32,39,5),'A3':('UFC',30,35,40,3),'A4':('CDU',63,67,84,4)}
def rows(raw):return list(csv.reader(io.StringIO(raw.decode('utf-8-sig'))))
def check():
    models={}
    profiles={r['file']:r for r in csv.DictReader((base/'H2C-slices.csv').read_text().splitlines())}
    hashes=set()
    def sliced(name,raw,count):
        r=profiles[name]
        assert r['sha256']==hashlib.sha256(raw).hexdigest()
        assert int(r['copies'])==int(r['first_layer_copies'])==count
        assert not r['warnings'] and float(r['path_margin_mm'])>0
        hashes.add(name)
    with zipfile.ZipFile(base/'kits/HG-Q.zip') as z:
        assert not z.testzip()
        samples={f:z.read(f) for f in z.namelist()}
        assert len([f for f in samples if f.endswith('.stl')])==5
        for f,raw in samples.items():
            if f.endswith('.stl'):sliced(f,raw,1)
    sources={};hosts=set()
    for key,(group,count,channels,qty,plates) in limits.items():
        k='pilot-HG-'+key
        path=base/'kits'/('B3-'+k+'.zip')
        with zipfile.ZipFile(path) as z:
            assert not z.testzip() and len(set(z.namelist()))==len(z.namelist())
            assert all(z.read('FirstFit/'+f)==raw for f,raw in samples.items())
            assert z.read(k+'.pdf').startswith(b'%PDF') and z.read(k+'.xlsx').startswith(b'PK')
            assert z.read('PCB/SP24-A.kicad_pcb') and z.read('PCB/SP24-A.step')
            m=models[k]=json.loads(z.read('Model.json'))
            assert m['id']==k and m['rev']=='B3' and not m['b2'] and m['kit']==path.name
            s=m['sheets']
            for name,tab in s.items():assert rows(z.read(name+'.csv'))==[[str(v) for v in r] for r in tab],name
            assert len(s['Reference'])==len(s['Controls'])==count+1
            assert len(s['Checks'])==channels+1
            for ref,b,act,_ in s['Reference'][1:]:
                assert b.startswith(group+'_') and b not in sources
                sources[b]=act
                checks=[r for r in s['Checks'][1:] if r[0]==ref]
                assert len(checks)==(1 if act=='PushButton' else 2)
                for r in checks:
                    assert r[1]==b and r[3] not in hosts
                    hosts.add(r[3])
                    paths=[w for w in s['Wiring'][1:] if w[0]==r[4] and w[1]==ref]
                    assert any(w[2]==r[2] and w[3]==r[5] and w[5]==r[7] and w[6]==r[3] for w in paths)
                    assert any(w[2]=='COM' and w[3]==r[6] and w[5]==r[8] for w in paths)
            pins=s['Wiring'][1:]
            assert len(pins)==m['ports']*8 and len(s['Pads'])-1==24*((channels+11)//12)
            for i,(pcb,ref,term,j1,j2,plug,host,status) in enumerate(pins):
                pad='XYZ'[i//8%3]+str(1+i%8)
                assert (pcb,j1,j2,plug)==(1+i//24,'J1.'+pad,'J2.'+pad,'D8-'+chr(65+i//8)+' · '+str(1+i%8))
                assert (term=='OPEN')==(host=='OPEN')==(status=='Isolate')
            assert m['count']==qty and m['plates']==plates
            expected={r[1]:r[0]for r in s['Print'][1:]}
            placed=rows(z.read('Placements.csv'))[1:]
            assert all(len(z.read('Print/'+n+'.stl'))>84 for n in expected)
            assert len(placed)==qty and Counter(r[1] for r in placed)==expected==Counter(p[0] for p in m['poses'])
            for plate,n,*_ in s['Plates'][1:]:
                f=plate+'.3mf'
                raw=z.read('Print/Plates/'+f)
                sliced(f,raw,n)
                with zipfile.ZipFile(io.BytesIO(raw)) as pack:
                    tree=ET.fromstring(pack.read('3D/3dmodel.model'))
                names={v.get('id'):v.get('name') for v in tree.findall('.//{*}object')}
                these=[r for r in placed if r[0]==plate]
                assert len(these)==n
                for item,row in zip(tree.findall('.//{*}item'),these,strict=True):
                    assert names[item.get('objectid')]==row[1]
                    assert [round(float(x),1) for x in item.get('transform').split()[-3:]]==[float(row[3]),float(row[4]),0]
    assert len(hashes)==len(profiles)==22 and sources==reference['controls'] and len(hosts)==166
    return models

if __name__=='__main__':print(json.dumps(check(),ensure_ascii=False))
