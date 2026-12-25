"""E2 comparison. Dimensions in mm, origin and upper deck from E1.
Replacement chassis envelopes only, never fabrication or load data.
"""
import json
from geometry import geometry, hinge, yaw

floor={'mts':{'E1':-600.5,'E2':-600.5},'sf':{'E1':-342,'E2':-587.5}}
# XYZ, outer and inner centerline offsets. Y runs toward the pedals.
shoe=dict(size=[120,300,110],start=830,finish=300,y=300,
          stop={'mts':377.5,'sf':520.5},lane=[120,480])
parts=[]
replaced=set("""
MTS_base MTS_cap MTS_cross MTS_short MTS_leveler MTS_pad MT_Bridge MT_Foot MT_End
MT_Swivel MT_Bearing MT_Socket SF_tube SF_tee Seat_rail Seat_tie Seat_tie_pad
Slot_pad Slot_fastener Tube_saddle Tube_cap Saddle_cheek Lower_pickup Rear_return Rear_foot
Hinge_post Landing_post Control_clamp Control_cheek Control_link Control_post
""".split())
red='bc573b'
spine='126c91'
bracket='3b6375'
clamp='6298ac'
ink='243945'
silver='a5bbc0'
teal='257d80'
for piece in geometry:
    d=piece.copy()
    n=d['n']
    if n in replaced:
        d['ed']='E1'
        if n in ('MTS_base','SF_tube','SF_tee','MT_Bridge'):d['c']=red
    # Lower frame-only view keeps the seat mounting structure and the front hard points.
    if d['g']=='fixed' and n not in ('MTS_cap','MT_Lever','MT_Clamp','MTS_post','MTS_header','MTS_brace','MTS_fixing',
            'Portal_riser','Portal_cap','Front_post','Landing_post','Hinge_post','Control_post',
            'MT_Mast','Control_top','Yaw_base','Yaw_bearing') and not n.startswith(
            ('Hinge_','Pivot_','Rotary_','Position_','Arrest_','Latch_','Landing_','Seat_pad')):
        d['lower']=True
    parts.append(d)
    if n=='MTS_base':
        # Shift both 1,400 mm members from X ±277.5 to X ±110.
        parts.append(dict(d,ed='E2',c=spine,inset=177.5))
    if n in ('MT_Bridge','MT_Foot','MT_End','MT_Swivel','MT_Bearing','MT_Socket'):
        # Handed lower bracket envelope. Mast axis stays put. Requires new interfaces.
        parts.append(dict(d,ed='E2',c=bracket,reverseY=80))

def part(n,shape,color,rig,s='C',low=True):
    parts.append(dict(n=n,b=shape,c=color,g='fixed',s=s,r=rig,d=(0,0,0),
                      t='',ed='E2',lower=low))
def cross(n,y,z,width,depth,h,color,rig):
    part(n,['box',0,y,z,width,depth,h],color,rig)

# MTS: saddle plates under the long sections at the back, front and pedal end.
# The existing side bridge is re-handed above the aft crosspiece.
for y,span,length in [(-49,1152,62),(660,1152,80),(1280,635,80)]:
    cross('Cross_plate',y,-574.5,span,length,20,bracket,'mts')
for y in (-49,300,660,1280):
    cross('Central_tie',y,-524.5,140,40,80,bracket,'mts')
# SimFab: low transverse tubes under the two seat runners. Separate feet at each end.
for y in (-50,650):
    part('Cross_tube',['x',0,y,-546.5,25,1152],bracket,'sf')
for y in (60,405):
    cross('Riser_bridge',y,-342.5,384,58,16,clamp,'sf')

for side,sign in [('R',1),('L',-1)]:
    def box(n,x,y,z,w,l,h,c,rig,low=True):
        part(n,['box',sign*x,y,z,w,l,h],c,rig,side,low)
    def rod(n,x,y,z,r,length,axis,c,rig,low=True):
        part(n,[axis,sign*x,y,z,r,length],c,rig,side,low)
    def post(n,x,y,z0,z1,w,l,c,r,low=False):
        box(n,x,y,(z0+z1)/2,w,l,z1-z0,c,r,low)
    for y in (-82,1322):
        box('Spine_end',110,y,-524.5,80,4,80,ink,'mts')
    box('Portal_end',277.5,1280,67.5,80,80,4,ink,'mts',False)
    box('Aft_arm',363,-70,-524.5,426,100,80,bracket,'mts')
    box('Seat_pickup',177,300,-524.5,54,54,80,bracket,'mts')
    box('Front_runner',277.5,970,-524.5,80,700,80,ink,'mts')
    box('Runner_end',277.5,1322,-524.5,80,4,80,ink,'mts')
    for y in (660,1280):
        box('Nose_tie',193.75,y,-524.5,87.5,80,80,bracket,'mts')
    box('Front_arm',446.75,660,-524.5,258.5,80,80,bracket,'mts')
    for y,x in [(-49,538),(660,538),(1280,277.5)]:
        rod('Floor_pad',x,y,-592.5,30,16,'z',ink,'mts')
    for y in (-49,660):
        for x in (179,452,498):
            if x==179 and y<0:continue
            rod('Arm_bolt',x,y,-481.5,6,6,'z',silver,'mts')
    # SimFab is a proposed replacement cradle, not an extra rail clipped to the previous tube.
    rod('Seat_runner',130,300,-496.5,25,810,'y',spine,'sf')
    for y in (-107,707):
        rod('Tube_end',130,y,-496.5,25,4,'y',ink,'sf')
    for y in (-50,650):
        box('Saddle',130,y,-521.5,64,68,26,clamp,'sf')
        box('Tube_foot',538,y,-565,64,72,45,ink,'sf')
        for x in (102,158):
            rod('Saddle_bolt',x,y,-505,5,12,'z',silver,'sf')
    for y in (60,405):
        post('Seat_riser',130,y,-471.5,-350.5,60,54,bracket,'sf',True)
        box('Riser_shoe',130,y,-476.5,62,68,14,clamp,'sf')
    # Plate on the rear tube ties the mast back to the rear support.
    box('Mast_foot',368,-5,-511.5,78,154,20,bracket,'sf')
    box('Mast_saddle',368,-50,-530,78,65,22,clamp,'sf')
    post('Control_post',368,40,-501.5,-94.5,52,46,ink,'sf')
    box('Front_clamp',464,650,-526.5,70,65,22,clamp,'sf')
    post('Tower_link',464,650,-515.5,-332,48,52,bracket,'sf',True)
    # Front and rear supports stop at the crosspieces. Neither foot runs beside the seat.
    for rig in ('mts','sf'):
        mts=rig=='mts'
        f=660 if mts else 650
        z=-484.5 if mts else -510.5
        if mts:
            box('Heel_return',550,-180,-524.5,52,120,80,bracket,rig)
        else:
            for y in (-50,f):
                box('Post_saddle',550,y,-528.5,60,64,36,clamp,rig)
            box('Heel_return',550,-145,-487.5,52,190,46,bracket,rig)
        post('Hinge_stand',550,-214,z if mts else -464.5,-6,48,50,ink,rig)
        post('Forward_stand',550,f,z,-45,48,50,ink,rig)
        # Landing saddle stays in the E1 position. Short return from a forward upright.
        box('Saddle_return',550,(f+518)/2,-25,65,f-468,40,bracket,rig,False)
        box('Landing_spacer',550,520,-1,70,50,8,clamp,rig,False)
        for yy in (f,-214):
            for zz in (-157,-117):
                rod('Post_bolt',575,yy,zz,6,4,'x',silver,rig,False)
        box('Gusset',550,f-40,-74,45,30,58,bracket,rig,False)

data=dict(hinge=hinge,yaw=yaw,items=parts,floor=floor,shoe=shoe)
if __name__=='__main__': print(json.dumps(data,separators=(',',':')))
