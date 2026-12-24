"""Compare bench fascia with R3.2 production concept metal wings. Geometric check only."""
from pathlib import Path
import cadquery as cq
import json
root=Path(__file__).resolve().parent.parent
def loadstep(f):return cq.importers.importStep(str(root/'STEP'/(f+'.step'))).val()
wing=loadstep('M7_Wing_10').translate((52,0,-3))
left=wing.rotate((0,0,0),(0,0,1),180)
face=loadstep('02_Four_inputs')
def circles(obj,r):
 return set((round(e.arcCenter().x,5),round(e.arcCenter().y,5)) for e in obj.Edges() if e.geomType()=='CIRCLE' and abs(e.radius()-r)<.00001)
expected=set((i*57,j*33.3375) for i in [-1,1] for j in [-1,1])
assert circles(face,1.75)==expected==(circles(left,1.25)|circles(wing,1.25))
assert (circles(wing,3.2639)|circles(left,3.2639))==set((i*68.135,j*33.3375) for i in [-1,1] for j in [-1,1])
assert abs(wing.BoundingBox().zmax-face.BoundingBox().zmin)<1e-5
for s in (wing,left):assert face.intersect(s).Volume()<.00001
cq.exporters.export(cq.Compound.makeCompound([face,wing,left]),str(root/'STEP'/'Panel_and_metal_wings.step'))
result=['PASS | Four fascia centers match R3.2 metal wing tap centers on 114 x 66.675 mm.','PASS | Stud centers on 136.27 x 66.675 mm. Zero nominal gap and zero overlapping volume between face and wings.','Does not verify actual button clips, posts, fasteners, leads or installed clearances.']
data=json.loads((root/'Source'/'stations.json').read_text())
for lane in ['LI','LO','RI','RO']:
 a=[i for d in data if d['id'].startswith(lane) for i in range(d['first'],d['first']+d['rows'])]
 assert a==list(range(1,73))
 result.append(f'PASS | {lane} = 72 allocated rows, no repeated rows.')
for board,n in [('L',32),('R',32),('F',20)]:
 a=sorted(i for d in data if d['board']==board and d['start'] for i in range(d['start'],d['start']+4))
 assert a==list(range(1,n+1))
 result.append(f'PASS | Board {board} reserves {n} digital inputs once each.')
(root/'Checks'/'Interface.txt').write_text('\n'.join(result)+'\n')
print(*result,sep='\n')
from geometry import wing
for n in [8,10,12]:
    blank=loadstep('0'+str([8,10,12].index(n)+3)+'_Blank_'+str(n))
    part=wing(n).translate((-52,0,-65))
    if n!=10:cq.exporters.export(part,str(root/'STEP'/f'M7_Wing_{n}.step'))
    base=loadstep('M7_Wing_'+str(n)).translate((52,0,-3))
    taps=circles(base,1.25)
    assert circles(blank,1.75)==taps|{(-u,v) for u,v in taps}
    assert blank.intersect(base).Volume()<.0001
    with open(root/'Checks'/'Interface.txt','a') as out:out.write(f'PASS | {n}-row insert alignment to nominal M7 wing.\n')
