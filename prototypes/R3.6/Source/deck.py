"""SnapPanel R3.6 integrated review model. Coordinates in mm. Run from kit/ .
Hardware, instruments, grips, locks and services are fit envelopes.
The nominal face datum is 121 above the pivot. Section sizes are study dimensions.
"""
from geometry import *
from functools import lru_cache
from collections import defaultdict
from itertools import product
src=Path(__file__).resolve().parent
dest=src.parent
os.chdir(dest)
out=Path('mesh');out.mkdir(exist_ok=True)
stations=json.loads((src/'stations.json').read_text())
catalog={}
batches=defaultdict(list)
groups={}
index=0
side='R'
def store(name,a,tone,role='deck',lane='inner',tag=''):
    k=(side,role,lane,name,tone,tag)
    batches[k].extend(a if isinstance(a,list) else [a])
def rod(a,b,r):
    p=cq.Vector(*a);q=cq.Vector(*b)
    return cq.Solid.makeCylinder(r,(q-p).Length,p,(q-p).normalized())
def tubeX(start,end,y,z,w,h,t=2):
    return box((start+end)/2,y,z,end-start,w,h).cut(box((start+end)/2,y,z,end-start+2,w-2*t,h-2*t))
def tubeY(x,y1,y2,z,w,h,t=1.8):
    return box(x,(y1+y2)/2,z,w,y2-y1,h).cut(box(x,(y1+y2)/2,z,w-2*t,y2-y1+2,h-2*t))
def beam(y0,y1,off,z,w,h):
    x1,x2=off
    b=box(0,0,z,math.hypot(x2-x1,y1-y0),w,h)
    return b.rotate((0,0,0),(0,0,1),math.degrees(math.atan2(y1-y0,x2-x1))).translate(((x2+x1)/2,(y0+y1)/2,0))
def chan(q):
    # Two plates in a double-ended closed-tube splice. Pin bores on both sides.
    a,b=tubeX(-83,82.8,q,44,28,20),tubeX(83.2,289,q,44,28,20)
    t=box(83,q,44,88,23.6,15.6)
    for x in (54,112):
        hole=cyl(x,q-18,44,3.3,36,'Y')
        if x==54:a=a.cut(hole)
        else:b=b.cut(hole)
        t=t.cut(hole)
        store('Splice_pin',cyl(x,q-16,44,3,32,'Y'),'silver','frame','outer')
    store('Crossmember',a,'marine','frame')
    store('Cantilever',b,'marine','frame','outer')
    store('Splice_key',t,'brass','frame','outer')
def frame(left):
    a,b=(191.7,496.5) if left else (153.6,458.4)
    for y in (0,a,b,540,632):chan(y)
    for j,k in [(0,a),(a,b),(b,632)]:
        store('Diagonal_upper',beam(j+8,k-8,(133,279),32,14,4),'sea','frame','outer')
        store('Diagonal_lower',beam(j+8,k-8,(279,133),27,14,4),'sea','frame','outer')
        for x,y in [(279,j+8),(133,k-8)]:
            store('Brace_stand',box(x,y,31.5,10,10,5),'sea','frame','outer')
    for dx,lane in [(0,'inner'),(206,'outer')]:
        for h in (-1,1):
            x=dx+79*h
            store('Box_spine',tubeY(x,-42,654,84,8,60,1.8),'steel','frame',lane)
            # Narrow top return along the panel banks. Control trays retain 150 clear.
            first= -36.9 if dx else b
            end=648.9
            store('Strip_support',box(dx+73.206*h,(end+first)/2,105,3.588,end-first,18),'steel','frame',lane)
            r=box(dx+h*67.8435,(end+first)/2,112.841,7.137,end-first,4.318)
            r=r.fuse(box(dx+h*(BACK-1.321),(end+first)/2,107.061,2.642,end-first,15.878)).clean()
            r=r.cut(*[cyl(dx+h*HALF,row(i),98,3.075,19) for i in range(72) if first<row(i)<end])
            store('DZUS_angle',r,'silver','frame',lane)
        lampY,lampL=(398,508) if not dx and not left else (306,692)
        # long hood and luminous strip on the outward edge
        store('Light_shield',box(dx+81,lampY,122,4,lampL,16,1),'dark','lamp',lane)
        store('Flood_strip',box(dx+78.35,lampY,127.5,1.3,lampL-11,4),'led','lamp',lane)
    for y in (0,540):
        store('Raise_block',box(0,y,31,166,36,6),'steel','frame')
        store('Hinge_head' if not y else 'Nose_head',shift(head(not y),y=y),'steel','frame')
        store('Seat_receiver',shift(saddle(not y),y=y),'marine','fixed')
        store('Type_D_pad',shift(plate(),y=y),'alloy','fixed')
    # Moving index sector on inboard side, two holes on a 38 mm radius
    sec=cyl(-48,0,0,50,9,'X').intersect(box(-43.5,-17,-15,12,66,70))
    sec=sec.cut(*[cyl(-50,y,z,r,14,'X') for y,z,r in [(0,0,6.6),(0,-38,5.5),(-38,0,5.5)]])
    store('Index_sector',sec,'brass','frame')
    collar=cyl(-82,0,-38,10,33,'X').fuse(box(-60,0,-49,20,18,22))
    collar=collar.cut(cyl(-85,0,-38,5.3,39,'X'))
    store('Spring_cassette',collar,'steel','fixed')
    store('Index_bolt',cyl(-85,0,-38,5,47,'X'),'orange','index')
    store('Pivot',pin(6),'sea','fixed')
    store('Nose_safety',shift(pin(4),y=540),'brass','safe')
    store('Park_safety',shift(pin(4),y=38),'brass','park')
    # Paired guarded paddles on the stationary aft bracket. Bowden routes are conceptual.
    store('Rear_bar',box(0,-95,-84,166,18,20,2,'X'),'steel','fixed')
    store('Rear_tab',[box(x,-79,-77,24,14,14,1) for x in (-46,46)],'steel','fixed')
    store('Rear_extension',box(177.5,-95,-84,189,18,20,2,'X'),'steel','fixed','outer')
    for x,lane in [(-75,'inner'),(265,'outer'),(75,'solo')]:
        store('Guard',box(x,-100,-69,22,26,10,3),'dark','fixed',lane)
        store('Release',box(x,-100,-61,13,21,6,2),'orange','fixed',lane)
    # Upper eye bracket joins the outboard face of the primary spine.
    store('Eye_bracket',[box(86,60,57,6,34,34,2,'X'),box(101,60,46,24,32,7),
      box(94,60,31,5,20,26,3,'X'),box(110,60,31,5,20,26,3,'X'),cyl(88,60,20,4,28,'X')],'marine','frame')
    store('Clevis',[box(99,150,-295,36,46,10,2),box(94,150,-279,5,24,26,3,'X'),box(110,150,-279,5,24,26,3,'X'),cyl(88,150,-270,4,28,'X')],'marine','fixed')
    # Dynamic cylinder is split into piston and barrel assemblies.
    p=cq.Vector(102,150,-270);v=cq.Vector(0,-90,290).normalized();dd=math.hypot(90,290)
    def tube(s,t,r):return cq.Solid.makeCylinder(r,t-s,p+v*s,v)
    store('Barrel',[tube(20,248,11),cyl(97,150,-270,7,10,'X'),tube(0,20,6)],'sea','barrel')
    store('Gland',[tube(18,26,11.3),tube(239,249,11.3)],'dark','barrel')
    store('Piston',[tube(185,dd-8,5),cyl(97,60,20,7,10,'X'),tube(dd-12,dd,6)],'silver','rod')
def controls(left):
    if left:
        y=344.1
        store('Throttle_floor',drills(box(0,y,60.5,150,304.8,5),y),'brass','tray','inner','LI3')
        store('Spacer',drills(box(0,y,67,142,272,8,3),y),'alloy','tray','inner','LI3')
        for k,v in body().items():
            col=dict(grips='dark',switch='alloy',red='red',caps='black',light='ivory',base='steel',case='panel')[k]
            store('Throttle_'+k,shift(v.mirror('YZ'),y=38.1,z=50),col,'control','inner','LI3')
        for h in (-1,1):
            store('Flush_trim',box(0,y+h*133.95,119.5,149,34,3,1.5),'panel','control','inner','LI3')
    y=77.4 if left else 306
    key='LI4' if left else 'RI3'
    low,high=(-36.9,191.7) if left else (153.6,458.4)
    store('Stick_bridge',box(0,y,57,150,146,6),'brass','tray','inner',key)
    store('Base_allowance',cyl(0,y,60,57,58),'alloy','control','inner',key)
    cover=box(0,y,119.5,149,high-low-1,3,1.5).cut(cyl(0,y,116,44,7))
    store('Stick_bezel',cover,'panel','control','inner',key)
    store('Boot',[cyl(0,y,118+i*3,43-i*4,3) for i in range(5)],'black','control','inner',key)
    for k,v in grip(y).items():
        store('Grip_'+k,shift(v.mirror('YZ') if left else v,z=54),dict(grip='dark',neck='black',black='black',bright='silver',reds='red')[k],'control','inner',key)
    if not left:
        store('Rest_rails',[box(x,58,120,8,146,12,1) for x in [-79,79]]+[box(0,y,128,166,19,4) for y in [-4,120]],'alloy','tray','inner','RI4')
        p=box(0,58,146,110,174,32,19);p=p.fillet(10,[e for e in p.Edges() if e.Center().z>161.9])
        store('Arm_pad',p,'rubber','control','inner','RI4')
    # Interface board and mount stay with the primary frame.
    store('USB_shelf',[box(0,602,1,144,58,4,3)]+[box(h*68.5,608,18.5,7,50,31,1) for h in (-1,1)],'steel','wire')
    store('Input_board',box(0,602,6,123,49.5,3,1),'pcb','wire')
    store('Push_blocks',[box(0,602+j*18,13.5,111,10,12,1) for j in [-1,1]],'socket','wire')
    for yy in [584,620]:
        store('Terminals',[cyl(j*3.2-49.6,yy,19.5,1,1) for j in range(32)],'gold','wire')
    store('Outer_signal_trunk',box(165,306,85,9,655,7,2,'Y'),'gold','wire','outer')
    store('Outer_link',[box(165,563,51,5,5,68),box(113,563,17,104,5,5),box(61,573.5,17,5,26,5),box(58.25,584,17,5.5,5,5)],'gold','wire','outer')
@lru_cache(None)
def module(n):
    w=wing(n);return comp([w,w.mirror('YZ')]),fascia(n)
def panels():
    for d in stations:
        if d['board']!=side or not d['start']:continue
        key=d['id'];outer=key[1]=='O'
        lane='outer' if outer else 'inner'
        cx=206 if outer else 0
        j=d['first']-1;n=d['rows'];y=(row(j)+row(j+n-1))/2
        w,f=module(n)
        if key=='RI1':f=f.cut(*[cyl(x,b,67,15,6) for x,b in product((-21,21),repeat=2)])
        def part(name,v,color,role='panel'):
            store(name,v,color,role,lane,key)
        part('Wing',shift(w,cx,y,50),'steel')
        part('Face',shift(f,cx,y,50),'panel')
        for xx in [-1,1]:
            for yy in [row(j+1),row(j+n-2)]:
                part('Stud',shift(stud(cx+xx*HALF,yy),z=50),'silver')
                part('M3',cyl(cx+xx*57,yy,121,2.85,1.7),'alloy')
        if key=='RI1':
            for x,b in product((-21,21),repeat=2):
                part('Test_buttons',cyl(x,y+b,98,14.75,23),'rubber')
                part('Bezels',cyl(x,y+b,121,16.6,3),'black')
                part('Press',cyl(x,y+b,124,12.5,3.5),'alloy' if b<0 else 'orange')
        elif d['icon']=='switch':
            for x in [-32,0,32]:
                part('Toggle_seat',cyl(cx+x,y-6,121,7,4),'alloy')
                part('Toggle',rod((cx+x,y-6,125),(cx+x,y+(3 if x==0 else -14),144),2.7),'silver')
        elif d['icon']=='hat':
            part('Mini_neck',cyl(cx,y-7,121,8,12),'black')
            part('Mini_hat',cyl(cx,y-7,133,15,7),'silver')
            part('Mini_cross',[box(cx,y-7,141,23,6,2,1),box(cx,y-7,141,6,23,2,1)],'black')
        else:
            radio=d['icon']=='radio'
            for x in ([33] if radio else [-28,28]):
                part('Dial',cyl(cx+x,y-4,121,17,5),'alloy')
                part('Knob',cyl(cx+x,y-4,126,14,16),'black')
                part('Pointer',box(cx+x,y+4,142.5,2,10,1),'ivory')
            if radio:
                part('Radio_readout',box(cx-20,y-5,122.5,59,24,3,3),'glass')
                part('Transfer',cyl(cx-20,y-32,121,6,4),'alloy')
        part('MC_socket',box(cx,y,80,31.27,16.1,11.1,1),'socket','wire')
        part('IMC_plug',box(cx,y+14,80,31.27,11.9,11.1,1),'pcb','wire')
        part('Loop',rod((cx,y+20,80),(cx,y+20,108),2.5),'gold','wire')
        if outer:part('Drop',rod((cx-3,y-8,80),(165,y-8,85),2.6),'gold','wire')
        else:
            u=-46 if j==0 else 46
            part('Home_run',[rod((0,y-8,80),(u,y-8,81),2.5),rod((u,y-8,81),(u,584,81),2.5),rod((u,584,81),(u,584,20.5),2.5)],'gold','wire')
def fan(x,y,z,typ):
    # Rear cooling fans and pilot fans have separate controllers.
    store(typ+'_rim',box(x,y,z,99,25,99,8,'Y').cut(cyl(x,y-16,z,44,32,'Y')),'dark','front')
    store(typ+'_hub',cyl(x,y-10,z,14,20,'Y'),'alloy','front')
    for i in range(7):
        blade=box(x+10,y,z+28,16,5,25,4,'Y').rotate((x,y,z),(x,y+1,z),i*360/7)
        store(typ+'_blades',blade,'steel','front')
    for i in [-2,-1,0,1,2]:
        store(typ+'_guard',box(x+17*i,y-14,z,2,2,94),'alloy','front')
def front():
    global side
    side='C'
    def add(n,v,col='marine',role='front',tag=''):store(n,v,col,role,'center',tag)
    add('Forebeam',tubeX(-607,607,800,327,56,76,3))
    for s in (-1,1):
        add('Front_post',box(464*s,800,-5.5,52,52,589,4))
        add('Host_rail',box(464*s,685,-316,43,282,32,2,'Y'))
        add('Front_tab',box(452*s,565,-292,56,38,16,2))
    for j,x in enumerate([-406,-203,0,203,406]):
        key='X'+str(j+1)
        def face(n,v,col):add(n,v,col,'display',key)
        face('Display_base',box(x,744,350,194,56,204,10,'Y'),'panel')
        if j!=2:
            face('MFD_glass',box(x,713,350,148,6,148,4,'Y'),'glass')
            for a in [-1,1]:
                for i in [-2,-1,0,1,2]:
                    face('MFD_keys',[box(x+a*85,711,350+i*29,12,10,16,2,'Y'),box(x+i*29,711,350+a*86,16,10,12,2,'Y')],'alloy')
        else:
            face('UFC_glass',box(x,713,410,156,6,40,3,'Y'),'glass')
            for r,k in product(range(4),range(5)):
                face('UFC_key',box((k-2)*32,710,374-r*31,27,12,23,3,'Y'),'alloy')
    add('Lower_beam',tubeX(-377,377,767,196,34,68,3))
    for x in (-337,337):add('Lower_ear',box(x,789,242.5,35,10,93))
    for j,x in enumerate([-279,-93,93,279]):
        key='F'+str(j+1)
        def ft(n,v,col):add(n,v,col,'display',key)
        ft('Front_module',box(x,726,190,181,48,102,5,'Y'),'panel')
        for s,k in product([-1,1],repeat=2):ft('Stud',cyl(x+s*68.135,698,190+k*33.3375,4,4,'Y'),'silver')
        if j==2:ft('RWR',cyl(x,696,181,31,6,'Y'),'glass')
        elif j==1:
            ft('Jettison',cyl(x,691,181,17,11,'Y'),'red')
            ft('Guard',[box(x+s*23,693,181,5,18,50) for s in (-1,1)],'orange')
        else:
            ft('Handle',box(x,687,183,9,30,9,2),'silver')
            ft('Handle_cap',cyl(x-18,672,183,13,36,'X'),'ivory' if j==0 else 'dark')
    for s in [-1,1]:
        fan(s*559,759,330,'Pilot_fan')
        fan(s*164,808,209,'Equipment_fan')
        add('Fan_tab',box(s*559,771.75,330,26,.5,12))
    add('Fan_duct',[box(x,810,273.75,88,18,30.5) for x in (-164,164)],'steel')
    add('Fixed_board',box(0,793,185,123,18,49.5,2),'pcb')
    for j in range(5):add('Front_plug',box((j-2)*35,792,141,31,16,11,1),'socket')
    add('Cup_arm',box(557,814,197,134,22,14,3),'steel')
    add('Cup_wall',cyl(613,748,171,50,76).cut(cyl(613,748,175,46,78)),'dark')
    add('Cup_lip',cyl(613,748,247,53,5).cut(cyl(613,748,246,45,8)),'alloy')
    add('Cup_drain_tray',cyl(613,748,164,55,7),'steel')
    add('Cup_link',[box(613,814,172,21,12,36),box(613,788,159,21,40,10)],'steel')
    add('Keyboard_rail',tubeX(-471,471,859,61,36,32,2))
    for x in [-464,464]:add('Drawer_anchor',box(x,833.5,61,35,15,31))
    for x in [-227,227]:add('Slide',box(x,759,82,14,317,10))
    add('Keyboard_shelf',box(0,829,93,470,192,12,8),'steel','desk','X6')
    add('Keyboard',box(-69,829,103,308,129,8,7),'black','desk','X6')
    for i in range(5):
        for j in range(15):add('Key',box(-205+j*19.5,883-i*21,110,17,17,6,1),'alloy','desk','X6')
    add('Spacebar',box(-69,778,110,126,15,6,2),'alloy','desk','X6')
    add('Mouse_pad',box(155,829,101,131,171,4,7),'rubber','desk','X6')
    add('Mouse',box(155,829,117,56,98,28,24),'alloy','desk','X6')
    # Switch panel on a fixed seat lip. The prop is completely independent of the catches.
    add('Seat_lip',box(0,503,-166,202,38,144,6),'steel')
    add('Seat_switch',box(0,504,-80,177,48,28,6),'panel','front','F5')
    add('Arm_guard',box(63,503,-57,22,23,18,3),'red','front','F5')
    add('Handle_loop',[cyl(x,505,-66,7,47) for x in (-60,30)]+[cyl(-60,505,-19,7,90,'X')],'orange','front','F5')
    add('Handle_bands',[cyl(x,505,-19,7.2,7,'X') for x in range(-55,26,15)],'black','front','F5')
colors={'orange':'F5A539','ivory':'E0E7DC','steel':'42555D','panel':'344247','dark':'242C30','rubber':'293339','pcb':'10614D','silver':'A3B6B7','alloy':'788B8F','socket':'249779','black':'151C22','marine':'405F70','glass':'0A242B','sea':'158D80','gold':'E89D46','red':'D55245','brass':'C58647','led':'FFF6DD'}
def build(together=True):
    global side
    for side in ('R','L'):
        frame(side=='L')
        controls(side=='L')
        panels()
    front()
    ship=cq.Assembly(name='SnapPanel_R36')
    for i,((s,role,lane,name,tone,tag),ls) in enumerate(batches.items()):
        v=comp(ls)
        if s=='L':v=v.mirror('YZ')
        if s!='C':v=shift(v,AX if s=='R' else -AX)
        assert v.isValid(),name
        key='%03d_'%i+s+'_'+name+('_'+tag if tag else '')
        catalog[key]=dict(name=name,side=s,role=role,lane=lane,color=colors[tone],tag=tag)
        v.exportStl(str(out/(key+'.stl')),tolerance=.12,angularTolerance=.32,relative=False)
        groups[key]=v
        if role!='park' and lane!='solo':
            hx=colors[tone]
            ship.add(v,name=key,color=cq.Color(*[int(hx[j:j+2],16)/255 for j in (0,2,4)]))
    (out/'catalog.json').write_text(json.dumps(catalog))
    print(len(catalog),'groups checked. Meshes ready.',flush=True)
    if together:
        fn='STEP/Integrated_cockpit.step'
        ship.export(fn)
        print(fn,flush=True)
        assert cq.importers.importStep(fn).val().isValid()
        print('PASS cockpit STEP readback',flush=True)
    for s in ['L','R']:
        for kind in ['Frame','Upright']:
            items=[]
            for k,m in catalog.items():
                if m['side']!=s or m['lane']=='solo':continue
                if kind=='Frame' and m['role'] in ('frame','tray'):items.append(groups[k])
                if kind=='Upright' and m['role'] not in ('safe','rod','barrel'):
                    items.append(groups[k] if m['role'] in ('fixed','park','index') else turn(groups[k],90))
            if kind=='Upright':
                for v in hydraulics(90).values():items.append(shift(v if s=='R' else v.mirror('YZ'),344 if s=='R' else -344))
            file=s+'_'+kind
            save(comp(items),file)
            assert cq.importers.importStep('STEP/'+file+'.step').val().isValid()
            print('PASS',file,'STEP readback',flush=True)
if __name__=='__main__':build('--fast' not in sys.argv)
