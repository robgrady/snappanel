"""MTS equipment and potential conflicts with SnapPanel. Trial settings in mm."""
import json,numpy as np,manifold3d as md,trimesh as tm
from pathlib import Path
root=Path(__file__).resolve().parents[1]
d=root/'mesh'
cat=json.loads((d/'catalog.json').read_text())
gear=json.loads((d/'equipment.json').read_text())
def load(k):
    m=tm.load_mesh(d/(k+'.stl'))
    v=md.Manifold(md.Mesh(np.asarray(m.vertices,dtype=np.float32),np.asarray(m.faces,dtype=np.uint32)))
    assert v.status()==md.Error.NoError
    return v
def intersects(v,w):
    a=v.bounding_box();b=w.bounding_box()
    if not all(min(a[i+3],b[i+3])-max(a[i],b[i])>.002 for i in range(3)):return False
    return (v^w).volume()>.02
base={k:load(k) for k,m in cat.items() if m['role']=='mts' and m['name'].startswith('MTS_')}
adapters={k:load(k) for k,m in cat.items() if m['role']=='mts' and not m['name'].startswith('MTS_')}
installed={k:load(k) for k in gear}
report=['03/2025 reference. Closed pose and nominal accessory positions. Screening threshold 0.02 cubic mm.']
for size in ['small','large']:
    active={k:v for k,v in installed.items() if gear[k]['option'] not in (['small'] if size=='large' else ['large'])}
    overlaps=[]
    for k,v in active.items():
        for j,w in {**base,**active}.items():
            if j in active and j<=k:continue
            if intersects(v,w):overlaps.append((k,j))
    print(size,overlaps,flush=True)
    assert not overlaps
    report.append('Factory options / '+size+' desk. No tested base or intergroup overlap. Intragroup geometry and hardware excluded.')
report.append('Interference with the proposed SnapPanel metalwork. A conflict is expected with the deck installed.')
for k,v in installed.items():
    for j,w in adapters.items():
        if intersects(v,w):report.append(k+' vs '+cat[j]['name'])
report.append('Visual configuration only. No inferred fit from a clear sample. Installed lengths, clamps, motion, seat, devices, wiring, tolerances, strength and human clearances require separate checks.')
# Precompute contacts by setting for the comparison overlay. Test the custom metal only.
test={}
for group in ('hotL','hotR','deskFrame','small','large','slider','monitor'):
    positions=range(160,351,10) if group.startswith('hot') else range(0,161,10) if group in ['small','large','slider'] else [0]
    test[group]={}
    for dist in positions:
        hits=[]
        for k,v in installed.items():
            if gear[k]['option']!=group:continue
            vv=v.translate([0,dist-(230 if group.startswith('hot') else 0),0])
            for j,w in adapters.items():
                if intersects(vv,w):hits.append([gear[k]['name'],cat[j]['name']])
        test[group][dist]=hits
(root/'Source'/'gear_hits.json').write_text(json.dumps(test,indent=1)+'\n')
report.append('See Source/gear_hits.json for accessory vs custom adapter contacts at the selectable offsets. Seat hardware, equipment, console and user loads are outside this screen.')
print(*report,sep='\n')
(root/'Checks'/'MTS-equipment.txt').write_text('\n'.join(report)+'\n')
