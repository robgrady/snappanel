"""Host-specific layout envelopes. All dimensions in mm. No load rating."""
from geometry import *
from itertools import product
def bracket(s,q):
    return s if q==1 else s.mirror('YZ')
def hosts(store):
    def add(n,v,c='steel',role='mts'):
        store(n,v,c,role,'center')
    # Approximate the side tube assemblies in STEP. Higher-detail context meshes are used on the web.
    for s in [1,-1]:
        def both(n,v,c='steel',role='mts'):add(n,bracket(v,s),c,role)
        both('Tube_reference',box(440,270,-316,32,654,32,2,'Y'),'marine','sfref')
        for y in (0,540):
            for b in [box(291,y,-188,37,37,224,2),box(344,y,-73,140,36,6),box(357.5,y,-316,133,32,32)]:
                both('Side_support',b,'steel','sfref')
        # 1400 long profiles, 475 clear, two nominal slots on each visible face.
        a=box(277.5,310,-414,80,1400,80,2,'Y')
        for off in [-20,20]:
            for sign in [-1,1]:
                a=a.cut(box(277.5+off,310,-414+sign*39,8,1402,5),box(277.5+sign*39,310,-414+off,5,1402,8))
        both('MTS_base',a,'dark')
        for y in (-392,1012):both('End_cap',box(277.5,y,-414,80,4,80,2,'Y'),'black')
        for y in (0,540):
            # Bespoke welded concept. Verify pitch and access on the physical extrusion.
            both('Mast',box(352,y,-221,52,66,290,3),'marine')
            # Clearance plate and four top access holes. Hardware is schematic.
            cap=box(344,y,-73,166,136,6,4)
            for i,j in product([-50,50],repeat=2):cap=cap.cut(cyl(344+i,y+j,-77,2.6,8))
            both('Mast_top',cap,'alloy')
        for y,ox,ow in [(0,312,146),(540,312,146),(150,353,228),(800,368,258)]:
            foot=box(ox,y,-370,ow,112,8,3)
            for dx,dy in product([-20,20],[-37,37]):
                x=277.5+dx
                foot=foot.cut(cyl(x,y+dy,-375,4.5,10))
                both('M8_heads',cyl(x,y+dy,-366,7,5),'brass')
            both('Slot_foot',foot,'sea')
        both('Lower_eye_pedestal',box(443,150,-333,40,62,66),'marine')
        both('Front_riser',box(464,800,-333,52,52,66),'marine')
        both('Slider_guide',box(172.5,255,-354.25,40,550,39.5,2,'Y'),'steel')
    for y in [-285,60,444,887]:
        add('Cross_profile',box(0,y,-414,475,80,80,2,'X'),'steel')
    add('Pedal_plate',box(0,826,-369,463,326,10,6),'alloy')
    # Desk pods take the two inner switch stations, each with its own board.
    def desk(n,b,c='steel'):add(n,b,c,'desktop')
    top=float(os.environ.get('SNAP_DESK_MM',25))
    assert 18<=top<=45
    desk('Desktop_top',box(0,709,-top/2,1350,602,top,4),'brass')
    for xx in (-344,344):
        start=458.4 if xx>0 else 496.5
        desk('Desk_pad',box(xx,536,1.5,176,250,3,4),'rubber')
        desk('Desk_plate',box(xx,526,6,180,280,6,4),'marine')
        for j in (-1,1):
            x=xx+j*56
            desk('Clamp_web',box(x,398,-35.5,34,14,77,1.5))
            low=box(x,430,-79,34,78,10,2).cut(cyl(x,452,-85,4.5,13))
            desk('Clamp_jaw',low)
            desk('Clamp_screw',cyl(x,452,-78-top,4,72),'silver')
            desk('Clamp_pad',cyl(x,452,-6-top,15,6),'black')
            desk('Handwheel',cyl(x,452,-90-top,21,12),'sea')
            x=xx+79*j
            desk('Desk_wall',box(x,(start+648.9)/2,61.5,8,648.9-start,105,1),'steel')
            desk('Desk_lip',box(xx+73.206*j,(start+648.9)/2,105,3.588,648.9-start,18),'alloy')
            rail=box(xx+j*67.8435,(start+648.9)/2,112.841,7.137,648.9-start,4.318)
            rail=rail.fuse(box(xx+j*(BACK-1.321),(start+648.9)/2,107.061,2.642,648.9-start,15.878)).clean()
            rail=rail.cut(*[cyl(xx+j*HALF,row(i),98,3.075,19) for i in range(20 if xx>0 else 16)])
            desk('Desk_strip',rail,'silver')
        desk('Front_cover',box(xx,start-1.5,62,166,3,106,1,'Y'),'dark')
        back=box(xx,650.4,62,166,3,106,1,'Y').cut(box(xx,650.4,25,32,6,17,3,'Y'))
        desk('Back_cover',back,'dark')
        desk('Board_case',box(xx,595,13,130,55,8,3),'pcb')
        desk('Board_terminals',box(xx,584,18.5,115,11,3),'socket')
    # Top and bottom pads just touch the 25 mm reference surface. Select rated commercial clamps after measuring.
def use(d,host):
    if d['role'] in ['simfab','sfref']:return host=='SimFab'
    if d['role']=='mts':return host=='MTS'
    if d['role']=='desktop':return host=='Desk'
    if host=='Desk':return d['tag'] in ('LI1','LI2','RI1','RI2') and d['role'] in ('wire','panel')
    return d['role']!='park' and d['lane']!='solo'
