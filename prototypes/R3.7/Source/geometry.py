import cadquery as cq, math,sys,os,zipfile,json,csv
from pathlib import Path
import numpy as np, trimesh as tm
import xml.etree.ElementTree as ET
PITCH,HALF=9.525,68.135
AFT,FWD=-42.,654.
D=540. # target center spacing. Recheck all hole spacings and travel after editing.
STATIONS={'R':[('Blank',n) for n in [11,13,8,11,10,9,10]]}
SIDES=['R']
AX=344.
def row(i):return FWD-5.1-(i+.5)*PITCH
def box(x,y,z,w,l,h,r=0,ax='Z'):
    s=cq.Workplane().box(w,l,h)
    if r:s=s.edges('|'+ax).fillet(r)
    return s.val().translate((x,y,z))
def cyl(x,y,z,r,l,ax='Z'):
    return cq.Solid.makeCylinder(r,l,(x,y,z),{'X':(1,0,0),'Y':(0,1,0),'Z':(0,0,1)}[ax])
def xc(y,z,r,w=100):return cyl(-w/2,y,z,r,w,'X')
def comp(L):return cq.Compound.makeCompound(L)
def shift(a,x=0,y=0,z=0):return a.translate((x,y,z))
def turn(s,a):return s.rotate((0,0,0),(1,0,0),a)
def save(s,f):
    assert s.isValid(),f
    cq.exporters.export(s,str(Path('STEP')/(f+'.step')))
def saddle(back):
    a=box(0,0,-63,130,130,6,8)
    for i in [-50,50]:
        for j in [-50,50]:a=a.cut(cyl(i,j,-68,2.4,11))
    for s in [-1,1]:
        ear=box(30.875*s,19.5 if back else 0,-24,7.75,65 if back else 42,72,3,'X')
        # Keep bottom edge flat against base
        ear=ear.fuse(box(30.875*s,19.5 if back else 0,-58,7.75,65 if back else 42,4))
        a=a.fuse(ear)
    if back:
        a=a.fuse(box(0,38,17,69.5,28,6)).fuse(box(0,38,13,69.5,28,2))
        # open shelf underside set at 14 above axis
        a=a.cut(box(0,38,13,54,30,2))
        a=a.cut(xc(38,0,4.0))
    else:
        a=a.fuse(box(0,0,-37,54,36,46))
    return a.cut(xc(0,0,6.0 if back else 4.0)).clean()
def head(back):
    a=box(0,0,24,166,44,8,4)
    if back:
        a=a.fuse(box(0,0,-9,52,28,58)).fuse(xc(0,-38,14,52))
        a=a.cut(xc(0,-38,4.0)).cut(xc(0,0,6.0))
    else:
        a=a.fuse(box(0,0,10,52,28,20)).fuse(xc(0,0,14,52)).cut(xc(0,0,4.0))
    for x in [-HALF,HALF]:
        for y in [-13,13]:
            a=a.cut(cyl(x,y,19,2.75,11))
    return a.clean()
def pin(r):
    # Nominal 70 grip, minimum diametral clearance and simplified head and tip
    grip=70.;tip=11.6 if r==6 else 9.2;head=32.2 if r==6 else 27.2
    return cyl(34.75-grip-tip,0,0,r-.02,grip+tip,'X').fuse(cyl(34.75,0,0,10 if r==6 else 7,head,'X')).clean()
def plate():
    a=box(0,0,-68,170,170,4,7)
    for i in [-50,50]:
        for j in [-50,50]:a=a.cut(cyl(i,j,-72,2.6,9))
    return a
# Datum to the back of the angle. Check a strip before finishing both carriers.
BACK=HALF+3.277
LOOM_Y=[-29,76,185,290,399,497,610]
def striprows():
    return [row(0)-4.764-i*PITCH for i in range(0,71,5)]
# The historical layout uses a nominal metal cup. Printed wings use
# a separate non-captive trial bore and the same 100 degree relief.
FDM_BORE=6.9
def relief(x,y,z,bore):
    r=bore/2
    assert 6.1 <= bore <= 7.3
    return cq.Solid.makeCone(4.1656,r,(4.1656-r)/math.tan(math.radians(50)),(x,y,z))
def print_wing(n,bore=FDM_BORE):
    return wing(n,bore)
def wing(n,bore=6.5278):
    # One side of a module, in assembly XZ, centered in Y.
    a=box(63.25,0,66.5,22.5,n*PITCH-.6,3,.9)
    for t in [-1,1]:
        y=t*(n-3)*PITCH/2
        a=a.cut(cyl(57,y,64,1.25,5)).cut(cyl(HALF,y,64,bore/2,5))
        a=a.cut(relief(HALF,y,65,bore))
    return a.clean()
def stud(x,y):
    return cyl(x,y,56,2.7,10).fuse(cyl(x,y,65,3.24,3)).fuse(cyl(x,y,68,4.826,7.24)).cut(box(x,y,75.3,12,1.3,2.6)).clean()
def railbolt(y):return along(BACK-2.642,y,53.9,1.21,8).fuse(along(BACK-4.3,y,53.9,2.85,1.658)).clean()

def m5(x,y):
    return cyl(x,y,20,2.05,14).fuse(cyl(x,y,15,4.25,5))
def m4(x,y):
    # 20 mm bolt through 6 mm foot and 4 mm proxy, 2 x 0.8 mm washers
    head=cyl(x,y,-59.2,3.5,4)
    return head.fuse(cyl(x,y,-79.2,2,20)).fuse(cyl(x,y,-60,4.5,.8)).fuse(cyl(x,y,-70.8,4.5,.8)).fuse(cyl(x,y,-75.8,4.05,5))
def fascia(n):
    a=box(0,0,69.5,122,n*PITCH-.60,3,2)
    for x in [-57,57]:
        for j in [-1,1]:a=a.cut(cyl(x,j*(n-3)*PITCH/2,67,1.75,6))
    return a
def grip(y):
    # Generic profile only. The tall handle is an ergonomic placeholder.
    def curve(pts):
        s=cq.Workplane('XY')
        v=0
        for z,dy,a,b in pts:
            s=s.workplane(offset=z-v).moveTo(0,y+dy).ellipse(a,b)
            v=z
        return s.loft(combine=True,ruled=False).val()
    neck=curve([(100,-1,13,14),(111,-2,19,25),(118,-6,23,31),(122,-6,23,31),(128,-2,18,24),(146,1,16,21),(170,4,17,20),(185,5,20,21),(200,2,23,23),(211,-1,26,22)])
    face=box(0,y,219,63,52,58,13).rotate((0,y,214),(1,y,214),-11)
    # Barrel rings and strain relief.
    ring=[cyl(0,y,68,23,6),cyl(0,y,74,16,28),cyl(0,y,86,18,11),cyl(0,y,97,14,11)]
    grips=[neck,face,box(24,y-5,213,18,38,44,8)]
    black=[cyl(0,y,72,24,5),cyl(0,y,96,17,3),box(0,y+20,196,20,16,35,6,'X')]
    bright=[cyl(0,y,78,16.3,3)]
    reds=[box(0,y+27,198,17,14,28,5,'X')]
    for x,z,r in [(-16,231,8.2),(12,231,8.3),(-15,208,6.5),(12,206,7)]:
        black.append(cyl(x,y-34,z,r+2,15,'Y'))
        if (x,z)==(-15,208):reds.append(cyl(x,y-39,z,r-1,6,'Y'))
        else:
            bright.append(cyl(x,y-38,z,r,5,'Y'))
            black.extend([box(x,y-41,z,3,4,r*1.6,1),box(x,y-41,z,r*1.6,4,3,1)])
    black.extend([cyl(-36,y,205,9,8,'X'),cyl(31,y-1,224,8,8,'X')])
    bright.append(cyl(-40,y,205,6,5,'X'))
    for z in (132,139,146,153,160,167):
        black.append(box(0,y+20,z,19,4.5,3,1,'X'))
    return dict(grip=comp(grips),black=comp(black),bright=comp(bright),reds=comp(reds),neck=comp(ring))
def body():
    # The base plate bounding box and its through-hole centers are from the OEM drawing.
    # All other appearance, edge shape, grip placement, case geometry and height are proxies.
    assert 43<=H<=58
    mount=71-H
    p=drills(box(0,306,mount+1.5,142,272,3,4))
    casing=box(0,306,(71+mount+3)/2,139,231,H-3,6)
    switch=[];bright=[];caps=[];grips=[];warning=[]
    # split lever and stationary control deck proxies for an ergonomic fit study
    for x in [-44,-8]:
        caps +=[box(x,306,72,32,130,2,7),box(x,306,77,21,119,8,8)]
        grips.append(box(x,307,113,19,31,78,6,'X').rotate((x,307,80),(x+1,307,80),-10))
        grips.append(box(x,318,156,34,78,47,14,'X'))
        caps.append(box(x,343,173,27,28,11,5,'X'))
        bright.append(box(x,292,74,1.6,103,3))
        for y in [308,326]:switch.append(cyl(x,y,176,5,7))
    for z,cy,rr in [(151,303,6),(153,335,8),(168,322,5)]:
        caps.append(cyl(8,cy,z,rr+1,5,'X'))
        switch.append(cyl(13,cy,z,rr,5,'X'))
    warning+=[cyl(17,303,151,4,3,'X'),cyl(-47,356,157,5.7,4,'Y')]
    for x,y in [(-47,215),(-14,215),(39,215),(23,324),(52,324),(23,348),(52,348)]:
        caps.append(cyl(x,y,71,6,3));bright.append(cyl(x,y,74,4,3))
        bright.append(cyl(x,y,77,1.9,12));bright.append(cyl(x,y,87,2.65,4))
        bright.append(box(x,y-10,71.25,12,1.1,.5))
    for x,y in [(29,268),(12,215),(29,305),(23,394),(52,394)]:switch.extend([cyl(x,y,71,8,5),cyl(x,y,76,5.5,8)])
    caps.append(box(59,280,76,14,49,10,3))
    switch.append(cyl(53,280,80,19,12,'X'))
    for y in range(266,296,4):bright.append(box(59,y,80+(19**2-(y-280)**2)**.5,11,1.1,1))
    for x in [-62,-26,10]:
        for y in range(247,372,12):bright.append(box(x,y,71.3,3,1,.6))
    for x in [-44,-37,-30,-23,-16]:bright.append(box(x,400,72,5,7,2,.5))
    for y in [200,412]:
        for x in (-62,62):
            bright.append(cyl(x,y,71,2.7,.8))
    return dict(base=p,case=casing,grips=comp(grips),switch=comp(switch),light=comp(bright),caps=comp(caps),red=comp(warning))
def hydraulics(a):
    y,z,d,r=path(a)
    p=cq.Vector(102,150,-270);v=cq.Vector(0,y-150,z+270).normalized()
    def tube(s,t,r):return cq.Solid.makeCylinder(r,t-s,p+v*s,v)
    # Only a clearance envelope. No attempt to represent threads, detailed eyes or valving.
    return dict(barrel=tube(20,248,11), heads=comp([tube(18,26,11.3),tube(239,249,11.3)]),
                rod=tube(248,d-8,5),eyes=comp([cyl(97,150,-270,7,10,'X'),cyl(97,y,z,7,10,'X'),tube(0,19,6),tube(d-12,d,6)]))
def drills(p,Y=306,r=3):
    return p.cut(*[cyl(x,Y+offset,-5,r,105) for x in [-55,55] for offset in [-129,129]])
def path(a):
    t=radians(a)
    y,z=60*cos(t)-20*sin(t),60*sin(t)+20*cos(t)
    l=hypot(150-y,270+z)
    r=(270*y+150*z)/l
    return y,z,l,r
from math import cos,sin,radians,hypot
H=50.0
