"""Unpowered front mock-up only. Build beside hands.json and kit/. All sizes in mm."""
from pathlib import Path
import cadquery as cq
import trimesh, itertools, json
from xml.etree import ElementTree as ET

kit=Path('kit')
kit.mkdir(exist_ok=True)
pieces={}
def ring(outer,inner,depth):
    return cq.Workplane('XY').circle(outer/2).circle(inner/2).extrude(depth)
def cut(part,holes):
    for x,y,r in holes:
        part=part.cut(cq.Workplane('XY').center(x,y).circle(r).extrude(8))
    return part
def save(name,part,x=0,y=0,z=0):
    body=part.val()
    assert body.isValid() and len(body.Solids())==1,name
    for ext in ('step','3mf','stl'):
        cq.exporters.export(body,str(kit/(name+'.'+ext)),tolerance=.02,angularTolerance=.08)
    mesh=trimesh.load(kit/(name+'.stl'),force='mesh')
    assert mesh.is_watertight and mesh.is_volume and mesh.body_count==1,name
    # Use this exact validated tessellation for the fluted crown in both formats.
    if name=='A6-crown':
        mesh.export(kit/(name+'.3mf'))
    pieces[name]=body.translate((x,y,z))
    print(name,flush=True)
mounts=[(-24.1,24.1,1.75),(24.1,-24.1,1.75)]
stems=[(-21.2,-21.2,2.25),(21.2,21.2,1.8)]
save('A1-adapter',cut(ring(73.6,51.6,1),mounts+stems))
plate=cq.Workplane('XY').rect(60.3,60.3).extrude(1.8).edges('|Z').fillet(5.3)
save('A2-face',cut(plate,mounts+stems+[(0,0,24.3)]),z=1)
save('A3-sleeve',ring(50.8,44.6,35.6),z=-34.6)
save('A4-static-dial',cq.Workplane('XY').circle(23.8).extrude(1.4),z=1)
# Recesses leave space for both buttons. A flat back lets the bezel print face up.
rim=ring(55.2,47.2,3.8).edges('>Z').fillet(.8)
save('A5-rim',cut(rim,[(-21.2,-21.2,4.2),(21.2,21.2,3.6)]),z=2.8)
for idx,(n,x,r,rr,h) in enumerate([('A6-crown',-21.2,3.9,5.3,3.6),('A7-pusher',21.2,3.3,3.35,2.8)]):
    cap=cq.Workplane('XY').circle(rr).extrude(h).edges('<Z').fillet(.35)
    cap=cap.faces('>Z').workplane().circle(r).extrude(4.6)
    if idx==0:
        import math
        for j in range(36):
            t=math.pi*j/18
            cap=cap.cut(cq.Workplane('XY').center(5.38*math.cos(t),5.38*math.sin(t)).circle(.31).extrude(h))
    # Print on cap. Invert it in the assembly.
    save(n,cap,x,x,0)
    pieces[n]=pieces[n].rotate((x,x,0),(x+1,x,0),180).translate((0,0,2.8+4.6+h))
for (key,a),(name,b) in itertools.combinations(pieces.items(),2):
    assert a.intersect(b).Volume()<.001,(key,name)
assembly=cq.Assembly()
for k,v in pieces.items():
    assembly.add(v,name=k)
assembly.export('Clock-fit.step')
# Replace single-colour trial artwork with the two-tone Waltham overlays.
for h in json.loads(Path('hands.json').read_text()):
    if h['dial']!='CLOCK': continue
    f=kit/(h['id']+'.svg')
    doc=ET.fromstring(f.read_text())
    doc[0].set('fill','#25292c')
    u=h['aperture']/200
    doc.insert(1,ET.Element('{http://www.w3.org/2000/svg}polygon',{'points':' '.join(f'{x*u},{y*u}' for x,y in h['tip']),'fill':h['c']}))
    ET.register_namespace('','http://www.w3.org/2000/svg')
    f.write_text(ET.tostring(doc,encoding='unicode')+'\n')
