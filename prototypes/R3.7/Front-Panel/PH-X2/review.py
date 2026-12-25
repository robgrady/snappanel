"""Measure the two OpenPhantom case assemblies and prepare compressed browser meshes.
Usage: python review.py path/to/OpenPhantom. No downloads. OpenPhantom copyright 2025
Biggus22, MIT terms in OpenPhantom-LICENSE.txt. See gauge-sources.json for the pinned files.
"""
from pathlib import Path
import sys,json,numpy as np, trimesh as tm,zlib,base64,hashlib
from carrier import folder, here, alt,vvi
parts=json.loads((here/'gauge-sources.json').read_text())
base=Path(sys.argv[1])
bodies={}
def pack(f):
    s=f.read_bytes()
    return hashlib.sha1(b'blob '+str(len(s)).encode()+b'\0'+s).hexdigest()
for name,row in parts['files'].items():
    file=base/row['path']
    if not file.exists():file=base/(name+'.stl')
    assert pack(file)==row['blob'],row['path']
    m=tm.load_mesh(file)
    if not name.startswith('AI_'):m.apply_translation([120,0,0])
    bodies[name]=m
def project(v):
    xyz=np.round(v.vertices*128)
    assert abs(xyz).max()<32767
    raw=xyz.astype('<i2').tobytes()+v.faces.astype('<u4').tobytes()
    return [len(xyz),base64.b64encode(zlib.compress(raw,9)).decode()]
def check(gauge,label,front,body,old):
    x,y,ax=gauge
    meshes=[bodies[n] for n in body]
    top=bodies[front]
    seat=-top.bounds[0,2]
    ring=top.section((0,0,1),(0,0,-4))
    axes=[]
    for p in ring.discrete:
        w,h=np.ptp(p[:,:2],axis=0)
        if 3.95<w<4.05 and 3.95<h<4.05:
            axes.append((p[:,:2].max(0)+p[:,:2].min(0))/2)
    assert len(axes)==4 and np.allclose(abs(np.array(axes)),ax,atol=.01)
    v=np.concatenate([m.vertices for m in meshes])
    if label=='ALT':
        gaps=[42-np.abs(v[:,:2]).max(),(69-np.abs(v[:,:2]).sum(axis=1).max())/2**.5]
        assert min(gaps)>.65
    else:
        gaps=[29.1-np.linalg.norm(v[:,:2],axis=1).max()]
        assert min(gaps)>.58
    depth=-v[:,2].min()
    report={'top_is_volume':bool(top.is_volume),'axis_pitch_mm':round(2*ax,2),'minimum_case_cutout_clearance_mm':round(min(gaps),2),
    'depth_from_bezel_mm':round(depth,2),'seated_depth_from_face_mm':round(depth-seat,2),
    'body_to_beam_vertical_mm':round(y+v[:,1].min()-15,2),'desk_screen_plane_gap_mm':round(944-716+seat-depth,2)}
    # Section through the full beam swept volume, conservative even inside its hollow core.
    beam=tm.creation.box([1214,76,56]).apply_translation([203,-23,-84])
    for version,where in [('original',old),('raised',(x,y))]:
        overlaps=[]
        for m in meshes:
            assert m.is_volume
            moved=m.copy().apply_translation([*where,seat])
            hit=tm.boolean.intersection([moved,beam],engine='manifold')
            overlaps.append(float(max(0,hit.volume)))
        assert (sum(overlaps)>.001)==(version=='original')
        report[version+'_beam_envelope_hit']=bool(sum(overlaps)>.001)
    assert report['body_to_beam_vertical_mm']>11
    return report
results={'ALT':check(alt,'ALT','AI_Top_chassis',['AI_SHELL','AI_BASE'],(43,46)),
         'VVI':check(vvi,'VVI','VVI_Top_chassis',['Chassis','End_cap'],(43,-40))}
print(results,flush=True)
(here/'gauge-meshes.json').write_text(json.dumps({n:project(v) for n,v in bodies.items()},separators=(',',':'))+'\n')
(here/'fit.json').write_text(json.dumps(results,indent=2)+'\n')
