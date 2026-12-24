"""SnapPanel R3.6. Run with Python 3.12. Rebuilds the bench coupon and fascia in the parent folder."""
from pathlib import Path
import cadquery as cq,zipfile,trimesh as tm,xml.etree.ElementTree as ET,math
root=Path(__file__).resolve().parent.parent
for name in ['STEP','Print','Checks']:(root/name).mkdir(exist_ok=True)
BORE=30.0 # set after coupon test
HEIGHT=3.0
PITCH=9.525
assert 29 <= BORE <= 31
def three_mf(path,items,meshes):
    # Standard 3MF Core, independent objects in mm. No machine instructions.
    model=ET.Element('model',unit='millimeter',xmlns='http://schemas.microsoft.com/3dmanufacturing/core/2015/02')
    resources=ET.SubElement(model,'resources')
    build=ET.SubElement(model,'build')
    for i,(key,x,y,a) in enumerate(items,1):
        obj=ET.SubElement(resources,'object',id=str(i),type='model',name=key+'_'+str(i))
        mesh=ET.SubElement(obj,'mesh')
        verts=ET.SubElement(mesh,'vertices')
        for v in meshes[key].vertices:
            ET.SubElement(verts,'vertex',x=f'{v[0]:.6f}',y=f'{v[1]:.6f}',z=f'{v[2]:.6f}')
        faces=ET.SubElement(mesh,'triangles')
        for f in meshes[key].faces:
            ET.SubElement(faces,'triangle',v1=str(f[0]),v2=str(f[1]),v3=str(f[2]))
        cs=1 if a==0 else -1
        ET.SubElement(build,'item',objectid=str(i),transform=f'{cs} 0 0 0 {cs} 0 0 0 1 {x} {y} 0')
    with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')
        z.writestr('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')
        z.writestr('3D/3dmodel.model',ET.tostring(model,encoding='utf-8',xml_declaration=True))

def make(name,w,h,holes):
    panel=cq.Workplane('XY').rect(w,h).extrude(HEIGHT).edges('|Z').fillet(2)
    for x,y,dia in holes:
        cutter=cq.Workplane('XY').center(x,y).circle(dia/2).extrude(HEIGHT+2).translate((0,0,-1))
        panel=panel.cut(cutter)
    solid=panel.val()
    target=(w*h-(4-math.pi)*4-sum(math.pi*d*d/4 for x,y,d in holes))*HEIGHT
    step=root/'STEP'/(name+'.step')
    stl=root/'Print'/(name+'.stl')
    cq.exporters.export(solid,str(step))
    solid.exportStl(str(stl),tolerance=.008,angularTolerance=.07,relative=False)
    read=cq.importers.importStep(str(step)).val()
    assert read.isValid() and abs(read.Volume()-target)<.001
    m=tm.load_mesh(str(stl))
    assert m.is_volume and m.body_count==1 and m.euler_number==2-2*len(holes)
    assert abs(m.volume-target)<target*.001
    three_mf(root/'Print'/(name+'.3mf'),[(name,128,128,0)],{name:m})
    return f'{name} | {w:g} x {h:g} x {HEIGHT:g} mm | {len(holes)} bores | STEP volume {read.Volume():.3f} mm^3 | closed STL {m.volume:.3f} mm^3 | {len(m.faces)} triangles\n'+'\n'.join(f'  {x:8.4f} {y:8.4f}  diameter {d:7.3f}' for x,y,d in holes)
summary=['Geometry checks in mm | x, y from center on bottom face. Unmarked coupon, measure diameters.']
summary.append(make('01_Fit',124,42,[(-40,0,29.8),(0,0,30),(40,0,30.2)]))
summary.append(make('02_Four_inputs',122,10*PITCH-.60,[(x,y,BORE) for y in (21,-21) for x in (-21,21)]+[(x,y,3.5) for y in (3.5*PITCH,-3.5*PITCH) for x in (-57,57)]))
for i,n in enumerate((8,10,12),3):
    summary.append(make(f"0{i}_Blank_{n}",122,n*PITCH-.60,[(x,y,3.5) for x in [-57,57] for y in [-(n-3)*PITCH/2,(n-3)*PITCH/2]]))
print(*summary,sep='\n')
(root/'Checks'/'Geometry.txt').write_text('\n'.join(summary)+'\n')
