"""MTS factory-option studies for the March base. Run after deck.py, before packview.py.
Accessory profiles follow the drawings in MTS-Fit.html. Adjustment positions, cutouts,
swivels, brackets and end plates are illustrative. No proprietary die geometry.
"""
from geometry import box,cyl,comp,cq
from mts import make,profile,TOP,REAR
from collections import defaultdict
from pathlib import Path
from itertools import product
import json
root=Path(__file__).resolve().parents[1]
def gear(add):
    dark='273A43'
    blue='336D89'
    light='508FA5'
    pale='95A9AE'
    black='19292F'
    # HOTAS 09/2023 pp 2, 7, 14–16. The transverse rail bears on BOTH frame levels.
    for s,key in [(1,'hotR'),(-1,'hotL')]:
        def part(n,v,col=blue):add(key,n,v if s==1 else v.mirror('YZ'),col)
        y=REAR+230
        part('Bridge',profile('X',307.5,y,TOP+110,230,80,80))
        part('Foot',profile('Z',277.5,y,TOP+35,80,40,70),dark)
        part('End',box(424.5,y,TOP+110,4,80,80,2,'X'),black)
        part('Swivel',box(367.5,y-27,TOP+66,88,126,8,9),pale)
        part('Bearing',cyl(368,y-63,TOP+70,18,8),black)
        part('Mast',profile('Z',368,y-110,TOP+215,80,40,350))
        part('Socket',box(368,y-90+17,TOP+83,64,34,10,3),light)
        part('Clamp',cyl(368,y-110,TOP+22,12,18),black)
        part('Lever',box(391,y-110,TOP+18,64,12,8,5),black)
        part('Plate_arm',profile('Y',368,y-50,TOP+308,80,80,40),light)
        cap=box(368,y+36,TOP+332,121,248,8,9) if s==-1 else box(368,y+12,TOP+332,112,199,8,18)
        for j,k in product((-1,1),repeat=2):
            cap=cap.cut(box(368+39*j,y+36+108*k,TOP+332,21,8,12,3.8) if s==-1 else cyl(368+j*38,y+12+k*78,TOP+326,4,12))
        part('Device_plate',cap,pale)
        for x in [348,388]:part('Cap_screw',cyl(x,y-57,TOP+336,7,3),black)
    # Desk 10/2023 pp 2, 10, 13–19. Trial setting relative to base top.
    def desk(n,v,c=blue):add('deskFrame',n,v,c)
    def sheet(x,pts,t):return cq.Workplane('YZ',origin=(x,0,0)).polyline(pts).close().extrude(t).val()
    z=TOP+470
    for s in (1,-1):
        def pair(n,v,c=blue):desk(n,v if s==1 else v.mirror('YZ'),c)
        pair('Arm',profile('Y',297.5,975,z,40,530,80))
        pair('Upright_plate',sheet(317.5,[(1240,z+20),(1320,z+20),(1320,z-60),(1240,z-60),(1000,z-40),(1000,z+40),(1110,z+40)],6),light)
        for y,h in product((1260,1300),(-40,0)):
            pair('Bolts',cyl(323.5,y,z+h,7,4,'X'),pale)
    desk('Crossbar',profile('X',0,1220,z,555,40,80),dark)
    def tray(n,v,c=blue):add('slider',n,v,c)
    tray('Slide',profile('X',0,730,z+85,518,80,40),light)
    for s in [1,-1]:
        side=sheet(272,[(690,z+65),(690,z+105),(760,z+105),(930,z+28),(930,z-35),(874,z-35)],5.5)
        tray('Tilt',side if s==1 else side.mirror('YZ'),light)
        tray('Link',box(s*265.5,730,z+85,13,68,32),dark)
        for yy in (868,912):tray('Knob',cyl(259 if s==1 else -272,yy,z+8,10,13,'X'),black)
    # Standard plate and Big Desk share a sliding member. Chamfers are illustrative.
    add('small','Tongue',profile('Y',0,590,z+85,80,200,40),dark)
    top=box(0,565,z+111,470,250,12,14).cut(box(0,688,z+111,85,37,18,4))
    add('small','Worktop',top,'647479')
    big=cq.Workplane('XY',origin=(0,0,z+105)).polyline([(-545,418),(-535,403),(535,403),(545,418),(545,620),(460,763),(-460,763),(-545,620)]).close().extrude(12).val()
    add('large','Worktop',big,'647479')
    # MTS Monitor, January 2025 manual. Towers sit on the desk side arms.
    for s in (1,-1):add('monitor','Tower',profile('Z',297.5*s,1080,z+365,40,80,650),blue)
    for offset in [400,570]:add('monitor','Rail',profile('X',0,1080,z+offset,555,40,40),dark)
    face=box(0,994,z+485,150,6,150,5,'Y')
    for offset in [37.5,50]:
        for i,j in product([-1,1],repeat=2):face=face.cut(cyl(i*offset,989,z+485+j*offset,3,12,'Y'))
    add('monitor','VESA',face,pale)
    for dz in [-1,1]:add('monitor','VESA_lip',box(0,1043.5,z+485+dz*62,120,93,6),pale)
    # Screen is optional visual context, excluded from STEP.
    add('screen','Display',box(0,969,z+485,724,44,424,10,'Y'),black)
    add('screen','Glass',box(0,946,z+486,706,2,403,6,'Y'),'2C505B')
def build():
    d=root/'mesh'
    d.mkdir(exist_ok=True)
    rows=defaultdict(list)
    gear(lambda kind,name,v,col:rows[kind,name,col].append(v))
    meta={}
    assy=cq.Assembly(name='MTS_equipment_study')
    def include(name,v,hx):
        assy.add(v,name=name,color=cq.Color(*[int(hx[j:j+2],16)/255 for j in (0,2,4)]))
    frame=defaultdict(list)
    make(lambda n,v,c='steel':frame[n].append(v))
    for n,parts in frame.items():
        if n.startswith('MTS_'):include(n,comp(parts),'34464F')
    for (kind,n,c),ls in rows.items():
        v=comp(ls)
        k='EQ_'+kind+'_'+n
        assert v.isValid(),k
        v.exportStl(str(d/(k+'.stl')),tolerance=.12,angularTolerance=.32,relative=False)
        meta[k]=dict(name=n,side='C',role='equipment',lane='center',color=c,tag='',option=kind)
        if kind not in ['large','screen']:include(k,v,c)
    (d/'equipment.json').write_text(json.dumps(meta))
    f=root/'STEP'/'MTS_equipped_reference.step'
    assy.export(str(f))
    assert cq.importers.importStep(str(f)).val().isValid()
    print('PASS',len(meta),'equipment groups and STEP reimport')
if __name__=='__main__':build()
