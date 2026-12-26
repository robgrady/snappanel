"""Interfaces are centered XY with +Y toward the label top. Rear views keep the same coordinates."""
from solids import *
def plate_angles():
    # Upright 24 mm long with 14 mm pitch on both legs. Print on the end.
    side=poly([(0,0),(14,0),(14,3),(5.2,3),(3,5.2),(3,14),(0,14)])
    a=up(side,24)
    for z in (5,19):
        a-=up(disc(1.8),6,-1).rotate((0,90,0)).translate((0,8,z))
        a-=up(disc(1.8),6,-1).rotate((-90,0,0)).translate((8,0,z))
    return a
def anchor(p,base,detail):
    k,w,h=p['key'],p['w'],p['h']
    face=next(r for r in base if r[1]==k or r[1]=='11-BayAdapter')
    blank=section((mesh/(face[2]+'.stl')).read_bytes())
    if k!='FP-04':blank=blank.translate((-w/2,h/2))
    outer=rect(w,h)
    rail=bool(p.get('mounts'))
    holes=[(round(a[0]-w/2,4),round(h/2-a[1],4))for a in p.get('mounts',[])or p.get('bolts',[])]
    stock=len(holes)
    if len(holes)<4:
        for sy in ([1,-1] if not holes else [-1]):
            for sx in [-1,1]:
                def clear(x,y):
                    return (disc(3.65,x,y)-blank).area()<.0001
                spot=next(((x,y)for a,b in [(5,5),(4.5,4.5),(5,9),(9,5),(5,14),(14,5),(8,8),(11,11),(6,17),(17,6)]if clear(x:=sx*(w/2-a),y:=sy*(h/2-b))),None)
                assert spot,k
                holes.append(spot)
        blank=mount(blank,holes[stock:])
    assert len(holes)==4
    for x,y in holes:
        assert (disc(1.68,x,y)^blank).area()<.0001,(k,x,y)
        assert (ring(3.14,1.9,x,y)-blank).area()<.001,(k,'web',x,y)
    # Replace the oversized early clock aperture with the A1 profile.
    clock=k in ('FP-30','WS-09')
    if clock:
        x,y=(0,0) if k=='FP-30' else (-38,1)
        originalRadius=32 if k=='FP-30' else 27.5
        blank=blank+disc(originalRadius+.15,x,y)
        for a,b,r in [(0,0,25.8),(-24.1,24.1,1.75),(24.1,-24.1,1.75),(-21.2,-21.2,2.25),(21.2,21.2,1.8)]:
            blank=blank-disc(r,x+a,y+b)
    if k!='FP-04':
        words=art(p).translate((-w/2,h/2)) if p.get('art')else C()
        words=(words^blank.offset(-.35,quality=12)).simplify(.036)
        if k=='WS-R5':words=words.offset(.04).offset(-.04).simplify(.03)
        for x,y in holes:
            words-=disc(3.3,x,y)
        if k=='WS-command':words-=disc(18.4,0,-2)
        pos=detail('Face','R4-face',relieved(blank,3,words),'Mount','Use this face with the matching R4 interface. Rear face down. The original panel datum is unchanged.')
        face[4]='Alternate'
        face[5]='Earlier face. Use R4-face for this mount.'
    else:
        pos=face;pos[0]='Face';pos[4]='Mount';pos[5]='ADI R1 adapter with the original 112 mm instrument pattern.'
    if not rail:
        # Every face cutout is enlarged, never encroached on. Use as the panel drill/cut template.
        back=blank.offset(-.28,quality=12).simplify(.015)
        assert len(back.decompose())==1,(k,'receiver islands')
        assert (back-blank).area()<.001,(k,'overlap')
        detail('Mount','Panel-receiver',up(back,3),'Mount','3 mm host sample and aperture template. Use one receiver or transfer to a supported host panel.')
    else:
        # The original rail pad has a 2.5 mm pilot to tap. R4 uses a smooth M3 clearance
        # bore because one bolt now reaches the unthreaded bracket and threaded spacer.
        ux=abs(p['mounts'][0][2]-16)
        pad=rect(22.5,13,-6.25,0,1)-disc(1.8)-disc(3.45,-ux,0)
        detail('Mount','R4-wing',up(pad,3),'Mount','Four identical pads. Rotate the two right pads 180 degrees. Use purchased studs.',4)
        for a in base:
            if a[1]=='rail-pad':a[4]='Alternate';a[5]='Earlier tapped wing. R4 uses the clearance wing.'
        witness=rect(11,h-.8,r=1)
        for x,y,stud in p['mounts']:
            sign=1 if x>73 else -1
            assert (disc(5.0,stud-w/2,h/2-y)^blank).area()<.001,k
            if sign<0:witness=witness-disc(3.45,0,h/2-y)
        detail('Mount','Rail-witness',up(witness,3),'Gauge','One strip per side. Check stud spacing against real rail sockets. Clearance test only.',2)
    # The rear bridge uses the same 4 fastener axes. SP24-A holes use its 80 mm pitch.
    count=max(int(z[0])for z in p['pads'])
    orient=0 if w>=106 and h>=26*count+5 else 90 if h>=106 and w>=26*count+5 else -1
    if orient<0:assert count==1,k
    rear=mount(rect(122 if rail else w-.8,h-.8,r=3),holes)
    cut=C()
    # Opening for the loom and two restraint slots straddling a solid web.
    if orient<0:
        # The bracket foot spans 14 x 24 mm. Its two holes are on the short transverse pitch.
        rot=0 if w>=h else 90
        cut=disc(1.8,0,7)+disc(1.8,0,-7)
        cut+=rect(6,12,-12,0,1)+rect(3,6,11,-5,.6)+rect(3,6,11,5,.6)
        cut=cut.rotate(rot)
        detail('Mount','Edge-angle',plate_angles(),'Mount','Stand the sled on edge with the two-hole foot. Seat the broad flat against the bridge. Use M3 hardware.')
        foot=rect(110,24,55,0,2)-disc(1.8,8,-7)-disc(1.8,8,7)-disc(1.8,22,0)-disc(1.8,102,0)
        for b in (-7,7):foot=foot-rect(5,3.4,61,b,.7)
        detail('Mount','Edge-board-sled',up(foot,3),'Mount','Mount SP24-A on the 80 mm pair. Attach the 14 mm pair to the angle, or a separate support if depth is limited.')
    else:
        rot=orient
        for i in range(count):
            cy=((count-1)/2-i)*26
            cut+=disc(1.8,40,cy)+disc(1.8,-40,cy)
            cut+=rect(39,10,0,cy,2)
            for sign in [-1,1]:
                for sy in [-1,1]:cut+=rect(4.4,3.3,sign*28,cy+sy*6,.58)
        cut=cut.rotate(rot)
    # The four spacer seats must remain uncut and accessible.
    assert (cut-rear).area()<.001,(k,'bridge edges')
    for x,y in holes:assert (cut^disc(3.4,x,y)).area()<.001,(k,'tool')
    rear=rear-cut
    assert len(rear.decompose())==1,k
    detail('Mount','Rear-bridge',up(rear,3),'Mount','Fit behind the face on four insulated spacers. Use cable slots for separate strain relief.')
    # Electrical mate lives on a tail. The restraint is sized by pole count with no contact cavity.
    plugs=sorted({r[6].split(' · ')[0]for r in p['pads']})+(['B4']if p['lighting']else [])
    for code in plugs:
        poles=int(code[1])
        length=5*poles+9
        pad=rect(length,20,r=2)
        for a in [-1,1]:pad-=rect(4.2,10,a*(length/2-5),0,1)
        pad-=rect(length-22,3.4,0,-5,.6)
        printarea=legend(code,length-22,5.7).translate((0,2.4))
        detail('Port',code+'-tie',relieved(pad,2.2,printarea),'Plug','Fit to insulated cable behind '+code+' on the removable side. Keep the latch clear. Use the purchased plug.')
    return dict(studs=[[r[2]-w/2,h/2-r[1]] for r in p.get("mounts",[])],holes=holes,stock=stock,rail=rail,w=w,h=h,rotate=rot,edge=orient<0,boards=count,ports=plugs,depth=110 if k=='FP-04' else 60)
