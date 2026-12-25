"""Direct-mount concept, mm. No fabrication, load or occupied-use approval.
Run from a checkout with R3.7 and R3.8 present. Python 3.12, R3.7 requirements.
"""
from pathlib import Path
import sys,os,json,base64,math
root=Path(__file__).resolve().parents[1]
prev=root.parent/'R3.8'/'Source'
sys.path.insert(0,str(prev))
import build as base
from geometry import box,cyl,cq,comp,np
from deck import tubeX,tubeY,colors
os.chdir(root)
out=root/'STEP';out.mkdir(exist_ok=True)
store=[]
# Coordinates in the R3.8 cockpit frame. All direct parts are fixed in world space.
def put(name,obj,c='marine',group='link'):
    if hand=='L':obj=obj.mirror('YZ')
    assert obj.isValid(),name
    m=dict(name=name,side=hand,role='direct',tag='',lane='direct',fit=fit,zone=zone,
           group=group,color=colors.get(c,c),r39=True)
    store.append((m,obj))
def upright(x,y,lo,hi,w=60,d=60):
    z=(lo+hi)/2
    return box(x,y,z,w,d,hi-lo,3).cut(box(x,y,z,w-6,d-6,hi-lo+2,1))
def flange(x,y,top):
    # Permanent joint of steel concept posts to their outboard flanges.
    # Mating plane at x-38. Four removable through pins shown as plain bolt proxies.
    put('Post',upright(x,y,-520,top),'steel','post')
    holes=[(y+i,-433+j) for i in (-44,44) for j in (-50,50)]
    for a,key,c in [(-42,'Host_flange','sea'),(-34,'Post_flange','alloy')]:
        blank=box(x+a,y,-433,8,120,144,6,'X')
        put(key,blank.cut(*[cyl(x-50,q,z,5.5,25,'X') for q,z in holes]),c,'joint')
    for q,z in holes:
        bolt=cyl(x-58,q,z,5,28,'X').fuse(cyl(x-30,q,z,8,7,'X'))
        nut=cyl(x-56,q,z,9,10,'X').cut(cyl(x-57,q,z,5.25,12,'X'))
        put('Transfer_bolt',bolt,'brass','joint')
        put('Transfer_nut',nut,'silver','joint')
def rail_shoe(y):
    # Two external longitudinal slots. End engagement inside the die is intentionally omitted.
    plate=box(322.5,y,-524.5,10,156,76,5,'X')
    holes=[(y+dy,-524.5+dz) for dy in (-56,56) for dz in (-20,20)]
    put('Slot_shoe',plate.cut(*[cyl(315,q,z,4.5,15,'X') for q,z in holes]),'sea','clamp')
    for q,z in holes:
        put('Slot_head',cyl(317.5,q,z,4,10,'X').fuse(cyl(327.5,q,z,7,7,'X')),'brass','clamp')
def mts_mount(x,y):
    q=20 if y<0 else y
    rail_shoe(q)
    cx=x-76
    if y<0:
        put('Rear_takeoff',tubeX(327.5,cx+30,q,-524.5,60,60,3))
        put('Aft_return',tubeY(cx,y+30,q-30,-524.5,60,60,3))
        # Internal corner tie with relief at the corner.
        tie=cq.Workplane('XY',origin=(0,0,-547)).polyline([(cx-30,q-40),(cx-30,q-126),(cx-126,q-30),(cx-40,q-30)]).close().extrude(45).val()
        # Envelope of a welded triangular knee, with a lightening hole.
        put('Corner_tie',tie.cut(cyl(cx-60,q-60,-548,16,47)),'steel')
    else:put('Takeoff',tubeX(327.5,cx-30,q,-524.5,60,60,3))
    put('Mount_riser',upright(cx,y,-554.5,-361))
def sf_jaw(x,y,transverse=False):
    # Two independent channel halves. A 2 mm split remains across the horizontal mid-plane.
    z=-528.5
    w,l=(70,76) if transverse else (76,70)
    # Trial bores use the assumed across-flat dimension, no friction or wall strength inferred.
    bore=box(x,y,z,74,30,30) if transverse else box(x,y,z,32,74,32)
    holes=[(x+i*(24 if transverse else 28),y+j*(28 if transverse else 24)) for i in (-1,1) for j in (-1,1)]
    for h in (-1,1):
        jaw=box(x,y,z+h*14.5,w,l,27,3).cut(bore)
        put(('Tee' if transverse else 'Rail')+('_upper' if h==1 else '_lower'),jaw.cut(*[cyl(u,v,z-33,4.5,66) for u,v in holes]),'sea' if h==1 else 'alloy','clamp')
    for u,v in holes:
        put('Collar_bolt',cyl(u,v,z-38,4,66).fuse(cyl(u,v,z+28,6.5,7)),'brass','clamp')
        put('Collar_nut',cyl(u,v,z-36,7,8).cut(cyl(u,v,z-37,4.3,10)),'silver','clamp')
def sf_frame():
    # Trial reference only. Y clamps avoid control couplers. The seat and tube heights are unmeasured.
    global zone
    zone='host'
    def sf(n,b,c='354B54'):put(n,b,c,'host')
    sf('Side_rail',box(440,270,-528.5,32,654,32,2,'Y'))
    sf('Seat_rail',box(154,270,-354.5,40,624,40,3,'Y'))
    sf('Seat_chassis',box(198,270,-528.5,42,614,42,2,'Y'))
    if hand=='R':
        for y in (78,455):
            sf('Seat_cross_tie',tubeX(-177,177,y,-528.5,40,40,3))
    for y in (78,455):
        sf('Seat_riser',box(179,y,-441,40,42,133,3))
        sf('T_extension',box(321,y,-528.5,202,30,30,2,'X'))
        sf('T_socket',box(229,y,-528.5,22,42,42,2,'X').cut(box(231,y,-528.5,24,30,30)))
        sf('T_head',box(440,y,-528.5,42,45,42,2,'Y').cut(box(440,y,-528.5,32,48,32)).cut(box(419,y,-528.5,8,30,30)))
        sf('Chassis_pad',box(198,y,-575,42,45,51,2))
    for y in (0,540):
        sf('L_coupler',box(440,y,-513.5,46,47,71,3).cut(box(440,y,-528.5,32,50,32)))
        sf('L_arm',box(354,y,-513.5,126,30,30,2,'X'))
        sf('Lower_L',box(291,y,-409.5,30,30,178,2))
        sf('Upper_L',box(291,y,-198.25,37,37,244.5,2))
        sf('Control_pad',box(344,y,-73,140,36,6,2))
        for z in [-146,-190]:
            sf('Knob',cyl(309.5,y,z,14,15.5,'X'),'alloy')
        sf('Coupler_head',cyl(463,y,-507,4,2,'X'),'alloy')
    sf('Device_tray',box(344,270,-66,156,570,8,8),'alloy')
    zone='backbone'
    put('Side_spine',tubeY(504,-192,835,-530.5,48,60,3))
    for q,y in [(78,150),(455,390)]:
        zone='aft' if q==78 else 'nose'
        sf_jaw(330,q,True)
        sf_jaw(440,y)
        lo,hi=(q-25,y-15) if q<y else (y+15,q+25)
        put('T_link',tubeY(330,lo,hi,-478.5,30,44,3))
        put('Cross_link',tubeX(315,528,y,-478.5,30,44,3))
    zone='bridge'
    put('Bridge_reach',tubeX(528,619,805,-530.5,60,60,3))
def design():
    global hand,zone,fit
    for fit in ('Big','Standard','SimFab'):
        for hand in ('R','L'):
            if fit=='SimFab':sf_frame()
            for zone,y in [('aft',-162),('nose',620),('bridge',805)]:
                x=665 if zone=='bridge' or fit=='Big' else 580
                flange(x,y,200 if zone=='bridge' else -256)
                if fit=='SimFab':
                    put('Mount_riser',upright(x-76,y,-500.5,-361,48 if zone!='bridge' else 60))
                    if zone!='bridge':
                        # Fill the 6 mm step between 48-wide riser and host flange.
                        put('Face_key',box(x-49,y,-433,6,48,135),'steel')
                else:mts_mount(x,y)
def pack():
    enc=lambda a:base64.b64encode(a.tobytes()).decode()
    arr=[]
    for m,b in store:
        pts,faces=b.tessellate(.075,.22)
        xyz=np.asarray([p.toTuple() for p in pts])
        assert len(pts)<65535 and abs(xyz).max()<1023
        arr.append([m,enc(np.rint(xyz*32).astype('<i2')),enc(np.asarray(faces,dtype='<u2'))])
    (root/'Source/direct.json').write_text(json.dumps(arr,separators=(',',':')))
def export(host,angles,name,subset=False):
    model=cq.Assembly(name=name)
    def include(key,obj,m):
        color=cq.Color(*[int(m['color'][i:i+2],16)/255 for i in (0,2,4)])
        model.add(obj,name=key+'_'+m['side']+'_'+m['name'],color=color)
    for i,(m,b) in enumerate(store):
        if m['fit']!=host or (subset and (m['side']=='L' or m['group']=='host')):continue
        include('A'+str(i),b,m)
    if not subset:
        for i,(m,b,_) in enumerate(base.parts):
            if m['role'] in ('base','stand','sf'):continue
            obj=base.pose(m,b,host,angles)
            if obj is not None:include('R'+str(i),obj,m)
    path=str(out/(name+'.step'))
    model.export(path);loaded=cq.importers.importStep(path).val()
    assert loaded.isValid()
    print(name,len(loaded.Solids()),'solids, valid STEP reimport',flush=True)
if __name__=='__main__':
    design();pack()
    print(len(store),'direct groups across 3 variants',flush=True)
    for k in ('Big','Standard','SimFab'):export(k,(0,0),k+'_right_adapters',True)
    base.design()
    export('Big',(0,0),'MTS_Big_installed')
    export('Standard',(90,0),'MTS_Standard_left_up')
    export('SimFab',(0,90),'SimFab_right_up')
