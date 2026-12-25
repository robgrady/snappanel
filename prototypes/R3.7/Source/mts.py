"""March 2025 frame envelope and alternative SnapPanel take-offs, millimetres.
See MTS-Fit.html for datum, page references, unverified interfaces and exclusions.
"""
from geometry import box,cyl,cq
from itertools import product
from functools import lru_cache
REAR=-80
TOP=-484.5
END=REAR+1400
X=277.5
Z=TOP-40
U=END-40
@lru_cache(None)
def section(axis,w,l,h):
    # Show the mouths only. Groove and internal die contours need witness samples.
    a=box(0,0,0,w,l,h,1.5,axis)
    dims=[w,l,h]
    k='XYZ'.index(axis)
    tools=[]
    for i in range(3):
        if i==k:continue
        j=3-k-i
        for sign in (-1,1):
            for off in ((-20,20) if dims[j]==80 else (0,)):
                pos=[0,0,0]
                pos[i]=sign*(dims[i]/2-1.5)
                pos[j]=off
                cut=dims[:]
                cut[k]+=2
                cut[i],cut[j]=5,8
                tools.append(box(*pos,*cut))
    return a.cut(*tools)
def profile(axis,x,y,z,w,l,h):
    return section(axis,w,l,h).translate((x,y,z))
def make(add):
    def pair(n,v,c='steel'):
        add(n,v,c)
        add(n,v.mirror('YZ'),c)
    # Base manual pp. 2, 5–14. Four lower longitudinal pieces and three cross ties.
    pair('MTS_base',profile('Y',X,REAR+700,Z,80,1400,80),'dark')
    for y in (REAR-2,END+2):pair('MTS_cap',box(X,y,Z,80,4,80,2,'Y'),'black')
    for y,l in [(REAR+20,40),(REAR+400,80),(END-20,40)]:
        add('MTS_cross',profile('X',0,y,Z,475,l,80))
    pair('MTS_short',profile('Y',117.5,REAR+200,TOP-20,40,320,40))
    for y in (REAR+28,REAR+682,END-28):
        pair('MTS_leveler',cyl(X+20,y,TOP-100,7,20),'alloy')
        pair('MTS_pad',cyl(X+20,y,TOP-116,22,16),'rubber')
    for y in (REAR+20,REAR+380):
        pair('MTS_seat_leg',profile('Z',172.5,y,TOP+35,40,40,70))
    pair('MTS_seat',profile('Y',172.5,REAR+200,TOP+110,40,400,80),'steel')
    for i in (20,380):
        add('MTS_seat_'+('rear' if i==20 else 'front'),profile('X',0,REAR+i,TOP+130,305,40,40))
    pair('MTS_post',profile('Z',X,U,TOP+275,80,80,550),'dark')
    pair('MTS_cap',box(X,U,TOP+552,80,80,4,2),'black')
    add('MTS_header',profile('X',0,U,TOP+360,475,40,80))
    def cheek(x,points,t):
        return cq.Workplane('YZ',origin=(x,0,0)).polyline(points).close().extrude(t).val()
    pair('MTS_brace',cheek(317.5,[(U+40,TOP+205),(U-40,TOP+205),(U-40,TOP+143),(U-160,TOP-4),(U-160,TOP-80),(U-80,TOP-80),(U-80,TOP-23),(U+40,TOP+126)],6),'alloy')
    for dy,dz in product((-20,20),repeat=2):
        for y,z in [(U-120,Z),(U,TOP+165)]:
            pair('MTS_fixing',cyl(323.5,y+dy,z+dz,7,3,'X'),'silver')
    # Adjustable pedal assembly pp. 15–21. Neutral attitude, illustrative plate.
    pair('MTS_pedal_rail',profile('Y',212,U-275,TOP+55,40,550,40))
    for y in (U-530,U-20):add('MTS_pedal_tie',profile('X',0,y,TOP+55,384,40,40))
    plate=box(0,U-378,TOP+78,462,344,6,5)
    slots=[box(x,U-y,TOP+78,9,102,12,4) for x in [-171,-114,-57,57,114,171] for y in [316,448]]
    add('MTS_pedal_deck',plate.cut(*slots),'alloy')
    plate=cheek(232,[(U-324,TOP+33),(U-324,TOP+77),(U-68,TOP+77),(U-48,TOP+194),(U+26,TOP+194),(U+40,TOP+116),(U-32,TOP+33)],5.5)
    pair('MTS_pedal_bracket',plate,'steel')
    for dy,dz in product((-20,20),repeat=2):
        pair('MTS_pedal_head',cyl(226,U-7+dy,TOP+150+dz,7,6,'X'),'silver')
    # Custom take-offs use two outboard grooves. Hole pitches and clearance are trials only.
    def interface(n,y,z,L,H,py,pz):
        a=box(321.5,y,z,8,L,H,4,'X')
        bores=[]
        for dy,dz in product((-py,py),(-pz,pz)):
            bores.append(cyl(316.5,y+dy,z+dz,4.5,10,'X'))
            pair(n+'_M8',cyl(325.5,y+dy,z+dz,7,7,'X'),'brass')
        pair(n+'_plate',a.cut(*bores),'sea')
    for y in (0,540):
        interface('Side',y,Z,120,80,44,20)
        pair('Side_mast',box(355.5,y,(-76+TOP-80)/2,60,52,-76-TOP+80,2),'marine')
        cap=box(344,y,-73,166,136,6,4)
        for i,j in product([-50,50],repeat=2):cap=cap.cut(cyl(344+i,y+j,-77,2.6,8))
        pair('Side_cap',cap,'sea')
    interface('Eye',150,Z,120,80,44,20)
    pair('Eye_outrigger',box(394.25,150,Z,137.5,52,60,2,'X'),'marine')
    pair('Eye_pedestal',box(443,150,(Z+30-300)/2,40,52,-300-Z-30,2),'marine')
    # Fixed front panel. Compare MTS WINCTRL MIP p.19. This is a different bracket.
    interface('Return',U,TOP+440,80,168,20,63)
    pair('Return_arm',box(351.5,(826+END)/2,TOP+440,52,END-826,60,2,'Y'),'marine')
    pair('Return_elbow',box(407.75,800,TOP+440,164.5,52,60,2,'X'),'sea')
    pair('Return_riser',box(464,800,(289+TOP+470)/2,52,52,289-TOP-470,3),'marine')
