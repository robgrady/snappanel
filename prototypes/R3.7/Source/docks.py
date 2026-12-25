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
    import mts
    mts.make(add)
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
