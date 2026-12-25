"""Verify the separate Orca and Bambu Studio jobs and geometry of the printed hardware."""
from hardware import *
import re,csv
from verify_slice import tracks
def paths(path,layer):
 s=path.split('; Z_HEIGHT: '+layer+'\n',1)[1].split('; Z_HEIGHT: ',1)[0]
 if '; printing object ' not in s:s='; printing object wing\n'+s.split('; OBJECT_ID: ',1)[1]
 return tracks('; Z_HEIGHT: 1\n'+s,'1')
def check(base,root):
 meta=json.loads((base/'geometry.json').read_text())
 data=[]
 for p in meta['parts']:
  name=p['name']
  for ext in ('3mf','stl'):
   path=base/(name+'.'+ext)
   assert hashlib.sha256(path.read_bytes()).hexdigest()==p['mf_sha256' if ext=='3mf' else 'stl_sha256']
   m=tm.load_mesh(path,process=True)
   assert m.is_volume and m.is_watertight and m.body_count==1 and m.euler_number==2-2*p['through_holes']
   m.apply_translation([-m.bounds.mean(0)[0],-m.bounds.mean(0)[1],0])
   sec=m.section([0,0,1],[0,0,1.7])
   disks=sh.build_area(sh.MultiLineString([a[:,:2] for a in sec.discrete]))
   assert len(disks.interiors)==p['through_holes']
   if 'Wing' in name:
    v=float(name.split('-')[-1][:-2]) if name.endswith('mm') else 6.9
    assert np.allclose(sorted(a.bounds[2]-a.bounds[0] for a in disks.interiors),[2.5,2.5,v,v],atol=.005)
   if 'Tray' in name:
    for _,x,y,w,h in slots():
     slot=next(sh.Polygon(a) for a in disks.interiors if sh.Polygon(a).contains(sh.Point(x,y)))
     assert np.allclose(slot.bounds,[x-w/2,y-h/2,x+w/2,y+h/2],atol=.01)
   if 'Check' in name:
    for x,b in GAUGE:
     hole=next(sh.Polygon(a) for a in disks.interiors if sh.Polygon(a).contains(sh.Point(x,-3)))
     assert abs((hole.bounds[2]-hole.bounds[0])-b)<.01
   for slicer in ['orca','bambu']:
    fold=root/slicer/'slicer'/(name+'-'+ext)
    g=(fold/'plate_1.gcode').read_text()
    if slicer=='bambu':
     status=json.loads((fold/'result.json').read_text())
     assert status['return_code']==0 and not any(i.get('warning_message') for i in status['sliced_plates'])
    assert all('; '+key+'\n' in g for key in ['layer_height = 0.2','wall_loops = 3','nozzle_diameter = 0.4','printer_model = Bambu Lab A1','enable_support = 0'])
    height=float(re.search(r'^; max_z_height: ([\d.]+)',g,re.M)[1])
    assert abs(height-p['size_mm'][2])<.01
    grams=float(re.search(r'; (?:total filament weight|filament used) \[g\]\s*[:=] ([\d.]+)',g)[1])
    duration=re.search(r'total estimated time: (.+)',g)[1]
    est=''
    if name.startswith('SP') and name.endswith('Wing'):
     assert '; outer_wall_line_width = 0.42\n' in g
     ds=[];studSide=None
     for l in range(5,16):
      pts=paths(g,'%g'%(l*.2))
      if np.ptp(pts,axis=0)[0]>40:pts=pts[:,::-1]
      assert np.allclose(np.ptp(pts,axis=0),m.extents[:2],atol=.8),(name,slicer,ext,l,np.ptp(pts,axis=0),m.extents)
      c=(pts.max(0)+pts.min(0))/2
      for sign in [-1,1]:
       candidates={r:np.linalg.norm(pts-c-[r*(HALF-63.25),sign*(int(name[2:-5])-3)*PITCH/2],axis=1) for r in [-1,1]}
       if studSide is None:studSide=max(candidates,key=lambda r:min(candidates[r]))
       rr=candidates[studSide]
       assert 3.55<min(rr)<3.8
       assert sum(rr<4)>100
       ds.append(2*min(rr)-.42)
     est=round(min(ds),2)
     assert est>6.7,(name,slicer,ext,est)
    data.append([name,ext,slicer,grams,duration,est,p['through_holes']])
 with (base/'Slices.csv').open('w',newline='') as f:
  w=csv.writer(f);w.writerow(['Part','Format','Slicer','PLA g','Estimate','Standard wing estimated minimum bore mm','Through holes']);w.writerows(data)
 print('sliced',len(data),'minimum estimated bore',min(d[5] for d in data if d[5]))
if __name__=='__main__':check(Path(sys.argv[1]),Path(sys.argv[2]))
