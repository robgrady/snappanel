"""Generate loose pointer coupons. Dimensions in millimeters. Each center is a gauge pin trial only."""
import math,json,csv
from pathlib import Path
import cadquery as cq,trimesh
from shapely.geometry import Polygon,Point
from shapely.geometry.polygon import orient
kit=Path('kit');kit.mkdir(exist_ok=True)
with open('Pointers.csv','w',newline='') as f:
 writer=csv.writer(f,lineterminator='\n')
 writer.writerow(['Part','Instrument','Pivot from center right (mm)','Pivot down (mm)','Tip reach (mm)','Tail reach (mm)','Hub OD (mm)','Trial bore (mm)','Thickness (mm)','Example clockwise (deg)','Color','Style','Seat check'])
 for h in json.load(open('hands.json')):
  name=h['id'];a=h['aperture']/200
  pts=[(x*a,-y*a)for x,y in h['outline']]
  reach=h['len']*a;tail=h['tail']*a if 'tail' in h else max(-y for x,y in pts)
  hub=max(2.35,h['hub']*a)
  thick=.8
  hole=2.2
  # A 1.2 mm spine supports a flat three-line print. Keep the separate artwork for scale.
  mesh=Polygon(pts).union(Polygon([(-.6,-tail),(.6,-tail),(.6,reach-.35),(-.6,reach-.35)])).union(Point(0,0).buffer(hub,quad_segs=30)).simplify(.012)
  assert mesh.is_valid and not mesh.interiors
  profile=list(orient(mesh,1).exterior.coords)[:-1]
  body=cq.Workplane("XY").polyline(profile).close().extrude(thick).cut(cq.Workplane("XY").circle(hole/2).extrude(1)).val()
  assert body.isValid() and len(body.Solids())==1,name
  for ext in ['step','stl','3mf']:
   cq.exporters.export(body,str(kit/(name+'.'+ext)),tolerance=.015,angularTolerance=.08)
  t=trimesh.load(kit/(name+'.stl'),force='mesh')
  assert t.is_watertight and t.is_volume and t.body_count==1 and t.euler_number==0,name
  # Exact graphic overlay with its original narrow stem and colored hub.
  R=math.ceil(max(hub,max(abs(x)for x,y in pts))+1)
  H=math.ceil(reach+max(hub,tail)+2)
  outline=' '.join(f'{x:.3f},{-y:.3f}'for x,y in pts)
  (kit/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{R*2}mm" height="{H}mm" viewBox="{-R} {-reach-1} {R*2} {H}"><polygon points="{outline}" fill="{h["c"]}"/><circle r="{a*h["hub"]}" fill="#252724"/><circle r="0.25" fill="#bdbdbd"/></svg>\n')
  writer.writerow([name,h['dial'],round(h['x']*a,1),round(h['y']*a,1),round(reach,1),round(tail,1),round(hub*2,1),hole,thick,h['a'],h['c'],h['style'],'Loose study only. Check adjacent hands and dial clearance.'])
  print(name,flush=True)
