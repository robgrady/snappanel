"""Export separate metalwork studies and verify the nominal March envelope.
Run from Source or via python Source/mtcheck.py. No hardware capacities implied.
"""
from pathlib import Path
from collections import defaultdict
import cadquery as cq
import mts
from geometry import comp
root=Path(__file__).resolve().parents[1]
parts=defaultdict(list)
def add(name,shape,color='steel'):
    parts[name].append((shape,color))
mts.make(add)
notes=[]
def eq(a,b):
    assert abs(a-b)<.001,(a,b)
def bounding(part):return part[0].BoundingBox()
beam1,beam2=map(bounding,parts['MTS_base'])
eq(beam1.ylen,1400)
eq(beam1.xlen,80)
eq(beam1.zlen,80)
eq(beam1.xmin-beam2.xmax,475)
eq(beam1.xmax-beam2.xmin,635)
eq(bounding(parts['MTS_post'][0]).zlen,550)
left,right=map(bounding,parts['MTS_seat'])
eq(left.xmin-right.xmax,305)
eq(left.zmax-beam1.zmax,150)
eq(left.ylen,400)
notes.append('March 2025 reference | 1,400 x 80 x 80 rails, 475 clear and 635 across. Raised seat supports 400 long, 150 rise, 305 clear. Posts 550.')
for key,expected in [('Side_plate',[80,620]),('Eye_plate',[230]),('Return_plate',[1360])]:
    pieces=parts[key]
    assert len(pieces)==2*len(expected)
    for i,(sh,col) in enumerate(pieces):
        bb=sh.BoundingBox()
        eq(bb.center.y-beam1.ymin,expected[i//2])
        eq(bb.xmin if i%2==0 else -bb.xmax,beam1.xmax)
        holes=[f.Center() for f in sh.Faces() if f.geomType()=='CYLINDER' and f.Area()>210]
        assert len(holes)==4
        for c in holes:
            eq(abs(c.y-bb.center.y),20 if key=='Return_plate' else 44)
            eq(abs(c.z-bb.center.z),63 if key=='Return_plate' else 20)
    notes.append(f'Proposed {key}: {len(pieces)} plates. Four reference bores apiece. Axes {expected} mm forward of rear bare rail end.')
assert len(parts['Side_M8']+parts['Eye_M8']+parts['Return_M8'])==32
for v,col in parts['Side_cap']:
    eq(v.BoundingBox().zmax,-70)
for v,col in parts['Eye_pedestal']:
    eq(v.BoundingBox().zmax,-300)
for v,col in parts['Return_riser']:
    eq(v.BoundingBox().zmax,289)
notes.append('Nominal top interfaces at Z -70, -300 and +289. Plate offsets, slot profiles and plate thicknesses are assumptions.')
colors={'steel':'42555D','dark':'242C30','rubber':'293339','silver':'A3B6B7','alloy':'788B8F','black':'151C22','marine':'405F70','sea':'158D80','brass':'C58647'}
for base,name in [(True,'MTS_March_2025_reference'),(False,'MTS_custom_interfaces')]:
    a=cq.Assembly(name=name)
    count=0
    for key,ls in parts.items():
        if key.startswith('MTS_')!=base:continue
        v=comp([b[0] for b in ls])
        count+=len(v.Solids())
        hx=colors[ls[0][1]]
        a.add(v,name=key,color=cq.Color(*[int(hx[j:j+2],16)/255 for j in (0,2,4)]))
    out=root/'STEP'/(name+'.step')
    a.export(str(out))
    model=cq.importers.importStep(str(out))
    assert model.val().isValid() and len(model.solids().vals())==count
    notes.append(f'{name}: reimported {count} solids.')
notes.append('No physical fit, slot engagement, structural margin, fatigue or human clearance established.')
(root/'Checks'/'MTS.txt').write_text('\n'.join(notes)+'\n')
print(*notes,sep='\n')
