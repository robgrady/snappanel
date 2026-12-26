"""SnapPanel R4 solid primitives. Model in mm, z upward on the print bed."""
from base import *
from math import sin,cos,pi,sqrt,ceil
import manifold3d as md
from manifold3d import CrossSection as C,Manifold as M
from functools import lru_cache
import contourpy
from PIL import Image
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties
from shapely import Polygon,LineString
def disc(r,x=0,y=0,n=0):return C.circle(r,n or min(176,max(40,int(r*6)))).translate((x,y))
def ring(r,s,x=0,y=0):return disc(r,x,y)-disc(s,x,y)
def rect(w,h,x=0,y=0,r=0):
    r=min(r,w/2-.04,h/2-.04)
    s=C.square((w-2*r,h-2*r),True)
    return (s.offset(r,quality=24) if r>0 else s).translate((x,y))
def poly(v):return C.even_odd(np.array(v,float))
def combine(a):return C.batch_boolean(list(a),md.OpType.Add)
def fuse(a):return M.batch_boolean(list(a),md.OpType.Add)
def up(p,h,z=0):return p.extrude(h).translate((0,0,z))
def around(r,n,f):
    return combine(f.translate((0,r)).rotate(360*j/n)for j in range(n))
def lathe(points):return poly(points).revolve(112)
def section(raw):
    t=trimesh.load(io.BytesIO(raw),file_type='stl')
    return M(md.Mesh(np.array(t.vertices,dtype=np.float32),np.array(t.faces,dtype=np.uint32))).slice(1)
def body(a):
    if isinstance(a,trimesh.Trimesh):return a
    if a.status()!=md.Error.NoError:raise ValueError(a.status())
    b=a.simplify(.001).to_mesh()
    return trimesh.Trimesh(b.vert_properties[:,:3],b.tri_verts,process=False)
def binary(a):
    t=body(a)
    # Re-read the actual single precision STL, including welded vertices.
    raw=trimesh.exchange.stl.export_stl(t)
    b=trimesh.load(io.BytesIO(raw),file_type='stl')
    if not (b.is_volume and b.body_count==1 and b.is_watertight and np.isfinite(b.vertices).all() and b.bounds[0,2]>-.01 and np.min(b.area_faces)>1.e-10):
        raise ValueError(('mesh',b.is_volume,b.body_count,b.bounds.round(2).tolist(),b.area_faces.min()))
    return raw
def relieved(p,height,ink,delta=.48):
    base=up(p,height)
    if ink.is_empty():return base
    return base+up(ink,delta+.12,height-.12)
@lru_cache(None)
def word(s,w,h):
    if not s.strip():return C()
    path=TextPath((0,0),s,size=32,prop=FontProperties(family='DejaVu Sans',weight='bold'))
    a=path.get_extents()
    ratio=min(w/a.width,h/a.height)
    out=C.even_odd([((q-(a.x0+a.width/2,a.y0+a.height/2))*ratio).round(3)for q in path.to_polygons()if len(q)>2])
    return out.simplify(.026)
def legend(s,w,h):
    text=s.split('|')
    return combine(word(t,w,h/len(text)*.83).translate((0,((len(text)-1)/2-i)*h/len(text))) for i,t in enumerate(text))
def art(p):
    parts=[]
    for row in p.get('art',[]):
        if row[0]=='t':
            _,x,y,s,f,w,col,a=row
            if s.strip():parts.append(word(s,w or 180,f*1.04).rotate(-a).translate((x,-y)))
        elif row[0]=='l':
            pts=np.array(row[1]).reshape(-1,2)*(1,-1)
            if len(pts)>1:parts.append(poly(LineString(pts).buffer(row[3]/2,quad_segs=4).exterior.coords))
    return combine(parts)
def relief(id,w,h,trim):
    # The project SVGs supply the numerals, arcs, tick patterns, reticles and counters.
    src=np.asarray(Image.open('masks/'+id+'.png'))[:,:,:3]
    z=np.pad(np.max(src,axis=2).astype(float),1)
    x=np.linspace(-w/2,w/2,z.shape[1])
    y=np.linspace(h/2,-h/2,z.shape[0])
    contours=contourpy.contour_generator(x=x,y=y,z=z).lines(91.5)
    paths=[]
    for arr in contours:
        simple=LineString(arr).simplify(.047,preserve_topology=False)
        if len(simple.coords)>3 and Polygon(simple.coords).area>.052:
            paths.append(np.around(simple.coords,3))
    if not paths:return C()
    return (C.even_odd(paths).offset(.055,quality=8).simplify(.024)^trim).simplify(.016)
def tube(ro,ri,h):return up(ring(ro,ri),h)
def mount(size,holes):
    return size-combine(disc(1.8,x,y)for x,y in holes)
def flute(radius,count):
    return disc(radius,n=count*4)-around(radius+.13,count,disc(.57,n=12))
def knob(r,h,bore,fin=False):
    main=flute(r,max(14,int(r*3.2)))
    # Constant bore to the cap. Separate face cap closes the hole after fitting.
    core=up(main-disc(bore),h)
    cap=disc(r-.55)
    mark=rect(1.15,r*.75,0,.53*r,.18)
    if fin:
        bar=rect(.57*r,1.67*r,r=.57)
        lid=up(cap,1.35)+up(bar,1.84,1.2)+up(mark,.60,2.94)
    else:lid=up(cap,1.45)+up(disc(.42*r),.5,1.36)+up(mark,.57,1.74)+up(mark,.56,1.32)
    return core,lid
def crown(name,r):
    return relieved(disc(r),2.2,legend(name,r*1.62,r))
def clamp(w,h,depth=2):
    return up(rect(w+3.4,h+3.4,r=1.3)-rect(w+.3,h+.3,r=.55),depth)
def scope():
    # R3 eyecup cross sections. Close both lips and check the resulting one-piece shell.
    verts=[];faces=[];n=128
    for x,y,z,e in [(76,65,0,.60),(74,62,8,.72),(69,53,24,.91),(70,54,35,.97),(72,56,38,.96),(75,59,38,.93),(78,62,35,.86),(81,65,17,.70),(81,66,0,.50)]:
        for j in range(n):
            a=2*pi*j/n
            f=lambda t:np.sign(t)*abs(t)**e
            verts.append([x*f(cos(a)),y*f(sin(a)),z])
    for i in range(9):
        for j in range(n):
            ids=[i*n+j,i*n+(j+1)%n,(i+1)%9*n+(j+1)%n,(i+1)%9*n+j]
            faces.extend([[ids[0],ids[1],ids[2]],[ids[2],ids[3],ids[0]]])
    u=trimesh.Trimesh(verts,faces)
    if u.volume<0:u.invert()
    return u
