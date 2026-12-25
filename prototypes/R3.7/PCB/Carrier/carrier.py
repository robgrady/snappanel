"""SP24-A removable board carrier C1. Work in mm, with +Y forward and +Z up.
Run with the R3.7 CAD dependencies from a checkout after building site/dist.
"""
from pathlib import Path
import json, sys, csv, math, base64, hashlib
import cadquery as cq
import trimesh as tm
import numpy as np

src=Path(__file__).resolve().parent
r=src.parents[1]
sys.path[:0]=[str(r/'Source'),str(r/'Modules'),str(r/'Hardware')]
import geometry as g
import hardware as hw
import fabricate as fab
import wago
from geometry import box,cyl,shift
from assembly import mesh,move,group

y0=g.PITCH*4.5
name='SP24-C1'
out=src/'parts'
out.mkdir(exist_ok=True)
site=r.parents[1]/'site/dist'
def bar():
    p=box(0,0,2,124,12,4,4)
    for side in [-1,1]:
        x=side*40
        foot=cq.Solid.makeCone(5.5,4,1.5,(x,0,4))
        p=p.fuse(foot,cyl(x,0,5.5,4,4.5))
        p=p.cut(cyl(x,0,-1,1.75,12),cyl(side*57,0,-1,1.75,12))
    return p.clean()
def one(shape,path):
    assert shape.isValid() and len(shape.Solids())==1
    cq.exporters.export(shape,str(path))
    read=cq.importers.importStep(str(path)).val()
    assert read.isValid() and abs(read.Volume()-shape.Volume())<.002
def printable():
    a=bar()
    one(a,out/(name+'.step'))
    fab.out=out
    info=fab.export(name,hw.engrave(a,[]),4)
    model=tm.load_mesh(out/(name+'.stl'))
    assert abs(model.volume-a.Volume())<.002*a.Volume()
    assert np.allclose(model.extents,[124,12,10])
    (out/'mesh.json').write_text(json.dumps(info,indent=2)+'\n')
    return a
def upside(q,z):
    return shift(q.rotate((0,0,0),(1,0,0),180),0,y0,z)
def screw(x,y,z,length):
    # Plain nominal major diameter. Thread engagement is intentional.
    return cyl(x,y,z-length,1.5,length).fuse(cyl(x,y,z,3,2))
def ring(x,z):
    return cyl(x,y0,z,3.5,.5).cut(cyl(x,y0,z-.1,1.6,.7))
def nut(x,z):
    s=cq.Workplane('XY').polygon(6,5.5/math.cos(math.pi/6)).extrude(2.4).val()
    return shift(s.cut(cyl(0,0,-.1,1.5,3)),x,y0,z)
def rowset():
    for folder,filename in [('modules','panels'),*[('pilot/'+k,'side') for k in ('PH','BU','HU','HG')]]:
        for panel in json.loads((site/folder/(filename+'.json')).read_text()):
            yield folder,panel
def floor1(n):return math.floor(n*10+1e-6)/10
def scan():
    # Conservative XY spacing to the nearest square around each control.
    rows=[]
    for folder,p in rowset():
        y=g.PITCH*(p['rows']-3)/2
        edge=p['rows']*g.PITCH/2-.3
        gap=min(y-11-c['y']-c['keep']/2 for c in p['controls'])
        assert gap>0 and edge>y+11
        rows.append([folder,p['code'],p['rows'],round(y,1),floor1(edge-y-11),floor1(gap),
            'Closed CAD trial' if p['code'] in ('VP-04','HG-02') else 'Plan only'])
    with (out/'Screen.csv').open('w',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['Source','Code','Rows','Center forward mm','Forward margin min mm','Control separation in plan min mm','Review'])
        w.writerows(rows)
    print('Plan screen',len(rows),'minimum',min(q[5] for q in rows),flush=True)
def build(code,part):
    multi=code=='HG-02'
    folder,p=next((d,p) for d,p in rowset() if p['code']==code)
    assert p['rows']==12
    cad=cq.Assembly(name='SnapPanel_'+code.replace('-','_'))
    scene=[]
    def add(layer,label,color,solid,display=None):
        assert solid.isValid(),label
        cad.add(solid,name=label,color=cq.Color(*(int(color[i:i+2],16)/255 for i in (0,2,4))))
        scene.append([layer,label,color,*mesh(solid.copy() if display is None else display)])
        return solid
    bridge=add('carrier','C1','128d86',upside(part,115))
    board=cq.importers.importStep(str(src.parent/'SP24-A.step')).val()
    # STEP is centered at XY zero, Z=0..1.6. Front labels face down in service.
    pcb=add('board','SP24_A','226746',upside(board,105))
    assert abs(pcb.BoundingBox().zmax-105)<.001 and abs(pcb.BoundingBox().xmin+44)<.001
    digits=[]
    for x in [-34,-8.75,16.5]:
        for n in range(8):
            for yy in [y0-3.5,y0+3.5]:
                u=x+n*2.5
                land=box(u,yy,103.375,2,2,.05) if n==0 else cyl(u,yy,103.35,1,.05)
                digits.append(land.cut(cyl(u,yy,103.25,.55,.3)))
    scene.append(['board','Pads','edbd66',*mesh(group(digits))])
    parts=[bridge,pcb]
    studs=[];wings=[];bolts=[];rails=[]
    for sign,k in [(-1,'L'),(1,'R')]:
        x=sign*40
        bolt=add('inbolt','Board_bolt_'+k,'bbc5cb',screw(x,y0,115,16))
        bware=add('innut','Board_nut_'+k,'d0b374',group([ring(x,102.9),nut(x,100.5)]))
        parts.extend([bolt,bware])
        x=sign*57
        bolts.append(add('facebolt','Wing_bolt_'+k,'bbc5cb',screw(x,y0,121,14)))
        parts.append(add('outnut','Wing_nut_'+k,'d0b374',group([ring(x,110.5),nut(x,108.1)])))
        add('wing','Rear_screw_'+k,'bbc5cb',screw(x,-y0,121,6))
        wings.append(add('wing','Wing_'+k,'556777',move(g.print_wing(12),0,0,50,sign)))
        studs.append(add('stud','Studs_'+k,'adbcc6',group([shift(g.stud(sign*g.HALF,y),z=50) for y in (-y0,y0)])))
        # Continuous closed rail envelope, no relief for stud holes.
        rails.append(add('host','Rail_envelope_'+k,'627783',group([box(sign*67.8435,0,112.841,7.137,114.3,4.318),box(sign*73.206,0,105,3.588,114.3,18)])))
    panelpath=site/folder
    face=cq.importers.importStep(str(panelpath/'STEP'/(code+('.step' if multi else '-Blank.step')))).val()
    face=shift(face,z=118-face.BoundingBox().zmin)
    fm=tm.load_mesh(panelpath/'Print'/(code+'.stl'))
    fm.apply_translation([0,0,118])
    add('face','Face','303e4a',face,fm)
    assert abs(face.BoundingBox().zmax-121)<.01
    env=[]
    for c in p['controls']:
        a,b=c['x'],c['y']
        env.append(cyl(a,b,118-c['rear'],c['keep']/2,c['rear']))
        add('control','Body_'+c['ref'],'5e6973',env[-1])
        add('control','Knob_'+c['ref'],'38434d',group([cyl(a,b,118,c['bore']/2-.2,3),cyl(a,b,121,c['diameter']/2,11)]))
    tray=add('host','Tray','3f8080',shift(hw.tray() if multi else wago.tray(),z=66))
    add('host','Bars','6c858e',group([box(0,v,64.5,150,10,3,1) for v in [-16,16]]))
    add('host','Loom','b88431',box(-68,0,89,9,114.3,7,2,'Y'))
    plugs=[]
    for key,x,y,n,d in (hw.SITES if multi else [('D8-A',0,0,8,1)]):
        for label,(items,col) in wago.connector(n).items():
            q=move(group(items) if type(items)==list else items,x,y,69,d)
            plugs.append(add('host',key.replace('-','_')+'_'+label,dict(silver='d3d6d1',alloy='9ba5a8',orange='fb822f',black='232e36',gold='c69742')[col],q))
    # Verify empty intersections except the nominal threads in the four tapped wing pilots.
    for j,s in enumerate(parts):
        for u in parts[:j]+bolts+env+wings+studs+rails+[face]:
            assert s.intersect(u).Volume()<1e-4,(code,j,s.intersect(u).Volume())
    for bolt in bolts:
        assert bolt.intersect(face).Volume()<1e-4
    assert all(abs(bridge.distance(w))<1e-6 for w in wings)
    assert bridge.distance(pcb)<1e-6
    # Check the two added forward screws align to the tapped wing axes.
    assert all(abs(b.intersect(w).Volume()-math.pi*(1.5**2-1.25**2)*3)<.001 for b,w in zip(bolts,wings))
    for x in [-40,40]:
        assert pcb.intersect(cyl(x,y0,103.4,1.59,1.6)).Volume()<1e-5
    addparts=group(parts+bolts)
    # The planes test the entire footprint including supported 2 mm lead ends.
    limits=dict(rail=min(bridge.distance(q) for q in rails),stud=min(bridge.distance(q) for q in studs),
        control=min(addparts.distance(q) for q in env),head=118-117,wing_to_board=115-105,
        solder=111-105-2,board_to_tray=103.4-tray.BoundingBox().zmax,
        plug_plane=addparts.BoundingBox().zmin-max(q.BoundingBox().zmax for q in plugs),
        edge=(p['rows']*g.PITCH-.6)/2-y0-11)
    assert min(limits.values())>.99
    print(code,limits,flush=True)
    (out/(code+'.json')).write_text(json.dumps(dict(code=code,gaps={k:floor1(v) for k,v in limits.items()},parts=scene),separators=(',',':'))+'\n')
    cad.export(str(out/(code+'-Fit.step')))
    check=cq.importers.importStep(str(out/(code+'-Fit.step'))).val()
    assert check.isValid()
if __name__=='__main__':
    scan()
    part=printable()
    for code in ['VP-04','HG-02']:build(code,part)
