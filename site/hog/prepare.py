"""Make the H2C layout and reconcile its positions with the slicer's exact input bytes."""
from pathlib import Path
import json,zipfile,hashlib,xml.etree.ElementTree as ET
from h2c_layout import h2c_layout

def prepare():
    root=Path('plates')
    for folder in sorted(root.glob('pilot-HG-*')):
        rec=json.loads((folder/'record.json').read_text())
        output=Path('beds')/folder.name
        for plate,count,span in rec['plates']:
            path=output/(plate+'.3mf')
            h2c_layout(folder/path.name,path)
            with zipfile.ZipFile(path) as archive:
                tree=ET.fromstring(archive.read('3D/3dmodel.model'))
            names={o.attrib['id']:o.attrib['name'] for o in tree.findall('.//{*}object')}
            rows=[a for a in rec['placed'] if a[0]==plate]
            assert len(rows)==count
            for row,item in zip(rows,tree.findall('.//{*}item'),strict=True):
                assert names[item.attrib['objectid']]==row[1]
                x,y,z=map(float,item.get('transform').split()[-3:])
                assert z==0
                row[3:]=[round(x,1),round(y,1)]
        (output/'record.json').write_text(json.dumps(rec))

def reconcile():
    import sys
    evidence=json.loads(Path(sys.argv[1]).read_text())
    out=Path('slices')
    out.mkdir(exist_ok=True)
    for path in [*Path('beds').glob('*/*.3mf'),*Path('FirstFit').glob('*.stl')]:
        test=evidence[path.name]
        assert test['sha256']==hashlib.sha256(path.read_bytes()).hexdigest(),path
        assert not test['warnings'] and test['grams']>0 and 'H2C' in test['printer']
        (out/(path.stem+'-H2C.json')).write_text(json.dumps(dict(test,ok=True)))

if __name__=='__main__':
    import sys
    prepare()
    if len(sys.argv)>1:reconcile()
