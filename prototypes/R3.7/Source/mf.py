"""SnapPanel R3.7. Run with Python 3.12. Rebuilds the bench coupon and fascia in the parent folder."""
from pathlib import Path
import cadquery as cq,zipfile,trimesh as tm,xml.etree.ElementTree as ET,math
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
