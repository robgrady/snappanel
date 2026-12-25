"""Check exported carrier meshes and A1 toolpaths from scratch jobs. G-code stays local."""
from carrier import out, name, r
import csv, sys, re, hashlib, json
from pathlib import Path
import numpy as np
import trimesh as tm
from check import paths

root=Path(sys.argv[1])
spec=json.loads((out/'mesh.json').read_text())
results=[]
for ext in ['stl','3mf']:
    f=out/(name+'.'+ext)
    assert hashlib.sha256(f.read_bytes()).hexdigest()==spec['mf_sha256' if ext=='3mf' else 'stl_sha256']
    m=tm.load_mesh(f)
    assert m.is_volume and m.is_watertight and m.euler_number==-6 and m.body_count==1
    assert np.allclose(m.extents,[124,12,10],atol=.001)
    for slicer in ['orca','bambu']:
        folder=root/slicer/'slicer'/(name+'-'+ext)
        g=(folder/'plate_1.gcode').read_text()
        if slicer=='bambu':
            result=json.loads((folder/'result.json').read_text())
            assert result['return_code']==0 and not any(i.get('warning_message') for i in result['sliced_plates'])
        assert all('; '+t+'\n' in g for t in ['layer_height = 0.2','wall_loops = 3','outer_wall_line_width = 0.42','nozzle_diameter = 0.4','printer_model = Bambu Lab A1','enable_support = 0'])
        assert re.search(r'^; total layer number: (\d+)',g,re.M)[1]=='50'
        grams=float(re.search(r'; (?:total filament weight|filament used) \[g\]\s*[:=] ([\d.]+)',g)[1])
        ds=[]
        for layer in range(1,51):
            pts=paths(g,'%g'%(layer*.2))
            if layer==1:
                flip=np.ptp(pts,axis=0)[1]>60
                c=(pts.max(0)+pts.min(0))/2
            pts=pts-c
            if flip:pts=pts[:,::-1]
            for x in ([-57,-40,40,57] if layer<=20 else [-40,40]):
                radius=np.linalg.norm(pts-[x,0],axis=1)
                assert 1.8<min(radius)<2.2 and sum(radius<2.3)>45,(ext,slicer,layer,x,min(radius))
                if layer>1:ds.append(2*min(radius)-.42)
        assert len(ds)==136 and min(ds)>3.2
        results.append([name,ext,slicer,grams,re.search('total estimated time: (.+)',g)[1],50,4,round(min(ds),1)])
print(results)
with (out/'Slices.csv').open('w',newline='') as file:
    w=csv.writer(file,lineterminator='\n')
    w.writerow(['Part','Format','Slicer','PLA g','Slicer time estimate','Layers','Holes','Minimum estimated bore after first layer mm'])
    w.writerows(results)
