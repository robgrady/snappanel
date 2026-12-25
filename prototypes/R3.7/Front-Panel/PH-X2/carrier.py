"""PH-X2B mechanical fit study. Run with Python, cadquery 2.7, trimesh, manifold3d and numpy.
Datum: original X2 face center. X right, Y up, Z toward pilot. All dimensions mm.
Supply a checkout of the pinned OpenPhantom tree to review.py for the independent STL check.
"""
from pathlib import Path
from math import cos,sin,pi
import cadquery as q, trimesh as tm,numpy as np,json,sys
here=Path(__file__).resolve().parent
folder=here/'parts'
def box(w,h,d,x,y,z,r=0):
    b=q.Workplane('XY').box(w,h,d)
    if r:b=b.edges('|Z').fillet(r)
    return b.val().translate((x,y,z))
def cyl(x,y,z,r,d):
    return q.Solid.makeCylinder(r,d,(x,y,z))
def octagon(x,y,z,a,s,d):
    p=[(-s,-a),(s,-a),(a,-s),(a,s),(s,a),(-s,a),(-a,s),(-a,-s)]
    return q.Workplane('XY').polyline(p).close().extrude(d).val().translate((x,y,z))
alt=(38,68,37.275)
vvi=(-44,68,23.335)
def pattern(g):
    return [(g[0]+i*g[2],g[1]+j*g[2]) for i in [-1,1] for j in [-1,1]]
def cut(b,g):
    x,y,_=g
    aperture=octagon(x,y,-8,42,27,10) if g==alt else cyl(x,y,-8,29.1,10)
    return b.cut(aperture,*(cyl(i,j,-8,1.75,10) for i,j in pattern(g)))
def plate():
    b=box(194,216,6,0,6,-3,6)
    for g in [vvi,alt]:b=cut(b,g)
    return b.cut(*(cyl(x,-32,-8,33,10) for x in [-43,43]),
        box(78,12,10,0,-86,-3,2),*(cyl(x,y,-8,2.25,10) for x in [-88,88] for y in [-2,-48]))
def clamp(x):
    # Jaw and top seat in one piece. Blind tap pilots for illustrative M4 and M6 engagements.
    b=box(16,112,50,x,-23,-31).fuse(box(16,6,53,x,18,-82.5)).clean()
    return b.cut(*(cyl(x,y,-24,1.65,19) for y in (-48,-2)),
                 *(cyl(x,y,-58,2.5,24) for y in (-71,25)))
def cap(x):
    return box(16,112,8,x,-23,-116).cut(*(cyl(x,y,-121,3.3,10) for y in (-71,25)))
def tube():
    return box(1214,76,56,203,-23,-84).cut(box(1216,70,50,203,-23,-84))
def preview_body(g):
    x,y,_=g
    if g==alt:
        b=box(83.5,83.5,9.525,x,y,4.7625,4).fuse(octagon(x,y,-116.5,41.28,26.28,116.5))
    else:
        b=box(60.34,60.34,9.525,x,y,4.7625,4).fuse(cyl(x,y,-84.4,28.5,84.4))
    return b.cut(*(cyl(i,j,-120,2,132) for i,j in pattern(g)))
def export(name,b,printable=False):
    assert b.isValid() and len(b.Solids())==1,name
    path=folder/(name+'.step')
    b.exportStep(str(path))
    assert abs(q.importers.importStep(str(path)).val().Volume()-b.Volume())<0.1
    if printable:
        flat=b.translate((0,0,6))
        flat.exportStl(str(folder/(name+'.stl')),tolerance=.02,angularTolerance=.08,relative=False)
        mesh=tm.load_mesh(folder/(name+'.stl'))
        assert mesh.is_volume and mesh.body_count==1 and abs(mesh.volume/b.Volume()-1)<.001
        mesh.units='mm'
        mesh.export(folder/(name+'.3mf'))
        t=tm.load_mesh(folder/(name+'.3mf'))
        assert t.is_volume and np.allclose(mesh.bounds,t.bounds,atol=.005)
def assemble():
    folder.mkdir(exist_ok=True)
    p=plate()
    export('PH-X2B-Face',p,True)
    for g,size,key in [(alt,98,'ALT'),(vvi,76,'VVI')]:
        export('Check-'+key,cut(box(size,size,6,g[0],g[1],-3,4),g).translate((-g[0],-g[1],0)),True)
    export('Jaw-study',clamp(0))
    export('Cap-study',cap(0))
    pieces={}
    def put(n,s,c):pieces[n]=(s,c)
    put('Original_beam',tube(),'355764')
    put('Face',p,'37474c')
    put('ALT_volume',preview_body(alt),'ad7a51')
    put('VVI_volume',preview_body(vvi),'178d87')
    for x,k in [(-88,'L'),(88,'R')]:
        put(k+'Jaw',clamp(x),'557382')
        put(k+'Cap',cap(x),'557382')
        for y in [-71,25]:
            # Only show shank outside threaded stock. 8 mm grip, 17 mm nominal engagement.
            put(k+'Tie'+str(y),cyl(x,y,-120,3,8).fuse(cyl(x,y,-126,5,6)),'a0adac')
        for y in [-48,-2]:
            put(k+'Face'+str(y),cyl(x,y,-6,2,6).fuse(cyl(x,y,0,4,3)),'a0adac')
    for g in (alt,vvi):
        for x,y in pattern(g):
            access=cyl(x,y,-10.475,1.5,20).fuse(cyl(x,y,9.525,2.8,2.6),cyl(x,y,-8.5,3.18,2.5))
            put('Gauge_fixing_'+str(len(pieces)),access,'a0adac')
    for x,k in [(-43,'IAS'),(43,'STBY')]:
        put(k+'_insert',box(72,72,.3,x,-32,-6.15),'152125')
    put('Marker_insert',box(82,16,.3,0,-86,-6.15),'152125')
    checks=0
    for i,(name,(b,col)) in enumerate(pieces.items()):
        assert b.isValid(),name
        bb=b.BoundingBox()
        for key,(o,_) in list(pieces.items())[:i]:
            checks+=1
            a=o.BoundingBox()
            if all(min(getattr(bb,k+'max'),getattr(a,k+'max'))-max(getattr(bb,k+'min'),getattr(a,k+'min'))>.001 for k in 'xyz'):
                common=b.intersect(o).Volume()
                assert common<.001,(key,name,common)
    ass=q.Assembly(name='PH-X2B')
    for name,(b,col) in pieces.items():
        ass.add(b,name=name,color=q.Color(*[int(col[j:j+2],16)/255 for j in (0,2,4)]))
    stack=str(folder/'PH-X2B-Assembly.step')
    ass.export(stack)
    s=q.importers.importStep(stack).val()
    assert s.isValid() and len(s.Solids())==len(pieces)
    assert abs(tube().Volume()-1214*(76*56-70*50))<.01
    # Geometry in the browser comes from the same BReps.
    models={}
    for k,b in [('face',p),('jaw',clamp(0)),('cap',cap(0)),('beam',tube())]:
        vs,ts=b.tessellate(.025,.10)
        models[k]=[[round(f,3) for v in vs for f in v.toTuple()],[int(i) for tri in ts for i in tri]]
    (here/'carrier.json').write_text(json.dumps(models,separators=(',',':'))+'\n')
    print('STEP solids',len(pieces),'nominal pair checks',checks,'interference-free')
if __name__=='__main__':assemble()
