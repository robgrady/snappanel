"""R3.7 side access study E1. Reuse released meshes, add parameterized proxy joints.
Coordinates in mm. +Y forward, +Z up. This is a motion model for design review.
"""
from pathlib import Path
import re,json
source=Path(__file__).resolve().parents[2]/'prototypes/R3.7/SnapPanel-R37-Cockpit.html'
items=json.loads(re.search(r'id=inventory>(.*?)</script>',source.read_text(),re.S)[1])
geometry=[]
hinge=[550,-214,44]
yaw=[368,40,0]
def add(n,shape,color,part='fixed',side='C',rig='all',d=(0,0,0),tag=''):
    geometry.append(dict(n=n,b=shape,c=color,g=part,s=side,r=rig,d=d,t=tag))
for i,(m,*_) in enumerate(items):
    s,n,k,col,t=(m[x] for x in ['side','name','role','color','tag'])
    sign=1 if s=='R' else -1
    if k=='host':
        if s=='C':add(n,i,col,'seat')
        elif n in ['tube','tee']:
            for side in ['L','R']:add('SF_'+n,i,col,'fixed',side,'sf',(344,0,0))
    if k=='simfab':add(n,i,col,rig='sf')
    if k=='mts' and n.startswith('MTS_'):add(n,i,col,rig='mts')
    if k=='equipment':
        opt=m['option']
        if opt.startswith('hot'):
            rot=n in ['Device_plate','Plate_arm','Cap_screw']
            add('MT_'+n,i,'a47743' if rot else col,'hot' if rot else 'fixed',opt[-1],'mts',(0,0,140.5 if rot else 0))
        else:
            add(n,i,col,'desk','C',opt if opt in ('small','large') else 'mts',(0,160 if opt in ('small','large','slider') else 0,0))
    if k=='display' and not m.get('round'):add(n,i,col,'front',tag=t)
    if k=='front' and n in ['Forebeam','Lower_beam','Lower_ear','Fixed_board','Front_plug','Fan_tab'] or k=='front' and n.startswith('Pilot_fan'):
        add(n,i,col,'front')
    if k=='panel' or (k=='lamp' and m['lane']=='outer') or (k=='frame' and m['lane']=='outer' and n in ('DZUS_angle','Strip_support','Box_spine')):
        add(n,i,col,'lift',s,'all',(sign*24 if m['lane']!='outer' else 0,-108,0),t)
    if k in ('control','tray') and t in ['LI3','RI3']:
        add(n,i,col,'hot',s,'all',(sign*24,160-(344.1 if s=='L' else 306),0),t)

iron='3b4b57';steel='71828b';dark='23313c';rib='247a80';sea='128b8e';brass='d38e44';bright='ffb33e'
for side,sign in [('L',-1),('R',1)]:
    def box(n,x,y,z,w,l,h,c=iron,g='fixed',r='all'):
        add(n,['box',x*sign,y,z,w,l,h],c,g,side,r)
    def cyl(n,x,y,z,radius,h,ax='z',c=steel,g='fixed',r='all'):
        add(n,[ax,x*sign,y,z,radius,h],c,g,side,r)
    # Per-host feet. MTS keeps the March frame, existing HOTAS base, mast and lower swivel.
    # SimFab keeps the side tube and ties, replacing the old upper posts.
    for rig in ['mts','sf']:
        x,z=(317.5,-524.5) if rig=='mts' else (440,-316)
        outer=333.5 if rig=='mts' else 466
        for y in (-25,520):
            if rig=='mts':
                box('Slot_pad',325.5,y,z,16,90,76,rib,r=rig)
                for yy in [y-32,y+32]:
                    for zz in [z-20,z+20]:cyl('Slot_fastener',336,yy,zz,6,5,'x',brass,r=rig)
            else:
                box('Tube_saddle',440,y,z-21,52,52,10,rib,r=rig)
                box('Tube_cap',440,y,z+21,52,52,10,rib,r=rig)
                for xx in (419,461):box('Saddle_cheek',xx,y,z,10,52,32,rib,r=rig)
            box('Lower_pickup',(outer+576)/2,y,z,576-outer,44,52,iron,r=rig)
        box('Rear_return',550,-130.5,z,52,167,52,iron,r=rig)
        box('Rear_foot',550,-227,z,52,26,52,iron,r=rig)
        box('Hinge_post',550,-214,(z+26-6)/2,48,50,-6-z-26,iron,r=rig)
        box('Landing_post',550,520,(z+26+3)/2,48,44,3-z-26,iron,r=rig)
    # MTS bridge has its own lower-rail takeoff, outside the desk footprint.
    box('Portal_pad',325.5,800,-524.5,16,130,76,rib,r='mts')
    box('Portal_foot',474.75,800,-524.5,282.5,56,52,iron,r='mts')
    box('Portal_riser',586,800,-104.75,52,52,787.5,iron,r='mts')
    box('Portal_cap',580,800,284,54,56,10,rib,r='mts')
    box('Seat_rail',230,255,-316,32,480,32,iron,r='sf')
    for yy in (112,396):box('Seat_tie',125,yy,-316,210,32,32,iron,r='sf')
    for yy in (112,396):box('Seat_tie_pad',118,yy,-269,195,32,62,iron,r='sf')
    # Thin fixed trim closes the gap to the bridge above the forward desk edge.
    # The rear edge of the trim stays forward of the landing post.
    box('Bridge_return',460,644,113.5,340,184,15,dark,'front')
    box('Bridge_edge',460,556,112,340,8,19,steel,'front')
    box('Bridge_back',464,731,166,146,10,90,iron,'front')
    for x in (414,514):
        box('Corner_tie',x,760,183,24,48,50,iron,'front')
        box('Corner_strap',x,778,244,24,12,90,iron,'front')
    for x in (364,547):
        box('Inset',x,629,122,106,106,2,iron,'front')
        for j in range(9):box('Vent',x,590+10*j,123.5,83,5,1,dark,'front')
    for x in (300,620):
        for yy in (570,714):cyl('Edge_stud',x,yy,122,3,2,c=steel,g='front')
    # SimFab control post from a tube saddle, same turning head.
    for dz in [-21,21]:box('Control_clamp',440,40,-316+dz,52,24,10,rib,r='sf')
    for xx in [419,461]:box('Control_cheek',xx,40,-316,10,24,32,rib,r='sf')
    box('Control_link',378,40,-316,72,28,44,iron,r='sf')
    box('Control_post',368,40,-194.25,52,46,199.5,iron,r='sf')
    box('Control_top',368,40,-89.5,78,60,10,rib)
    cyl('Yaw_base',368,40,-78.5,33,12,c=iron)
    cyl('Yaw_bearing',368,40,-70.5,32,4,c=brass)
    cyl('Yaw_head',368,40,-63.25,32,10.5,c=steel,g='hot')
    # Rotating arm lands on the stock MTS plate arm or a short SimFab adapter.
    box('Swing_root',368,56,-57,74,92,2,brass,'hot')
    box('SimFab_carrier',368,100,-36,74,80,40,iron,'hot','sf')
    box('SimFab_plate',368,166,-12,112,214,8,brass,'hot','sf')
    for x in (338,398):
        for y in (114,215):
            z=58 if side=='L' else 54
            box('Device_standoff',x,y,(z-8)/2,26,22,z+8,iron,'hot')
    for x in (295,441):
        box('Tray_stiffener',x,160,89,4,300,58,iron,'hot')
    for y in (12,308):
        box('Tray_end',368,y,89,142,6,58,iron,'hot')
    for x in (300,436):
        for y in [22,298]:cyl('Tray_fastener',x,y,122,3,2,c=steel,g='hot')
    # Small index marks and panel hardware identify the moving side of the joint.
    for x in (310,426):
        for yy in (29,287):cyl('Tray_screw',x,yy,122.5,3,3,c=dark,g='hot')
    box('Index_tab',368,18,-59,36,14,8,dark,'hot')
    box('Index_dot',368,15,-54,8,6,2,bright,'hot')
    # The damper is represented by the inboard pivot housing. Locks are visual envelopes.
    box('Hinge_shelf',550,-214,-1,140,66,10,rib)
    for x in (501,599):
        box('Pivot_cheek',x,-214,25,12,50,42,iron)
        cyl('Pivot_ear',x,-214,46,25,12,'x',iron)
    cyl('Pivot_axle',550,-214,44,12,142,'x',steel)
    cyl('Rotary_assist',477,-214,44,37,36,'x',dark)
    cyl('Arrest_cap',616,-214,44,25,18,'x',rib)
    cyl('Position_mark',627,-214,44,13,4,'x',brass)
    box('Landing_saddle',550,520,7,90,54,8,rib)
    box('Seat_pad',550,520,12.5,74,48,3,dark)
    box('Latch_housing',599,520,0,19,36,22,iron)
    cyl('Latch_state',610,520,0,8,4,'x',brass)
    # One continuous lifting assembly. A hollow bearing and through-axle are represented by proxies.
    cyl('Pivot_hub',550,-214,44,26,82,'x',sea,'lift')
    box('Main_beam',550,166,44,74,760,60,sea,'lift')
    # Overlapping solids in a rigid group denote welded or bolted proxy envelopes.
    for y in (-118,12,173,320,510):
        box('Cross_tie',550,y,83,150,22,18,rib,'lift')
    for x in [480,620]:box('Side_rail',x,198,66,9,696,24,iron,'lift')
    for y in [-157,-107,47,201,355,490,523]:
        cyl('Beam_head',588,y,43,5,2,'x',steel,'lift')
    box('Beam_groove',587.5,172,24,1,728,4,dark,'lift')
    box('Beam_groove',587.5,172,63,1,728,3,dark,'lift')
    # Forward inside panels are carried by the same spine, clear of the HOTAS opening.
    begin=388.5 if side=='L' else 350.4
    for x in [289,447]:
        box('Inner_rail',x,(begin+546)/2,84,8,546-begin,60,iron,'lift')
        box('Wing_land',x+(10 if x<368 else -10),(begin+546)/2,112,18,546-begin,6,steel,'lift')
    for y in (begin+16,515):box('Inner_bridge',435,y,40,300,25,28,rib,'lift')
    box('Filler',368,(begin+316)/2,117,166,begin-316,8,dark,'lift')
    box('Filler_under',368,begin-2,85,160,9,56,iron,'lift')
    box('Aft_bridge',435,-95,40,300,36,28,rib,'lift')
    box('Aft_riser',368,-95,82,125,29,56,iron,'lift')
    box('Armrest_shell',368,-77,115.5,162,138,11,dark,'lift')
    box('Armrest_pad',368,-77,131,142,127,20,'303943','lift')
    # Flush black reveal along the outer row, partly above the inset control.
    box('Deck_seam',459,196,115,14,689,11,dark,'lift')
    for y in [-114,96,291,512]:box('Seam_join',464,y,99,24,11,21,iron,'lift')

data=dict(hinge=hinge,yaw=yaw,items=geometry)
if __name__=='__main__':
    print(json.dumps(data,separators=(',',':')))
