"""Compose the R4 mounting instructions, 1:1 templates and per-module print kits."""
from bank import *
from solids import section
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
import csv,sys,shutil
out=Path(os.getenv('O','release'));out.mkdir(exist_ok=True)
Path('kits').mkdir(exist_ok=True)
site='https://robgrady.github.io/snappanel/'
credit='Biggus (Biggus22), Des (Des-mundo) and the dedicated OpenPhantom team are building fully functional Phantom cockpits. See github.com/Biggus22/OpenPhantom. SnapPanel mounts are independent. Des proposed the soldered board.'
def csvtext(rows):
    s=io.StringIO();csv.writer(s).writerows(rows)
    return s.getvalue().encode('utf-8-sig')
def dim(x):return f'{x:.1f}'.rstrip('0').rstrip('.')
def hardware(k,m):
    n=m['boards'];front='14'if k=='FP-04'else '12'
    a=[['Route','Qty','Item','Location'],
        ['Local',4,'M3 x '+front+' mm screw','Face to threaded spacer'],
        ['Local',4,'M3 x '+str(m['depth'])+' mm insulated female/female spacer','6 mm max OD, at least 6 mm thread depth each end'],
        ['Local',4,'M3 x 8 mm screw','Rear bridge to spacer'],
        ['Remote option',4,'M3 x '+front+' mm screw + washer + locknut','Replaces front screws and long spacers'],
        ['Remote option',4,'M3 fixings sized to separate support','Secure rear bridge with tool clearance'],
        ['Both',n,'SP24-A soldered PCB','PCB files inside R2 reference'],
        ['Both',2*n,'M3 x 20 mm bolt, insulating washer pair and locknut','Check solder clearance'],
        ['Both',2*n,'8 mm insulating through spacer','Under PCB, 80 mm pitch']]
    if m['edge']:a.append(['Edge',4,'M3 x 12 mm screw, washer and nut','Two per angle leg, 14 mm pitch'])
    if m['rail']:a.append(['Rails',4,'Quarter-turn stud, retainer and socket','Measure grip for actual wing, rail and retainer. Test a matched set first.'])
    if k in ('FP-30','WS-09'):a.append(['Clock',2,'M3 x 16 mm screw, washer and locknut','Diagonal A2 holes. Check head clearance.'])
    for code in m['ports']:
        a.append([code,1,'WAGO 231-60'+code[1]+' + 231-10'+code[1]+'/037-000','Panel male, host female, matching coding set and labels'])
    a+=[['Loom',len(m['ports'])*2,'Low profile 2.5 mm wide insulating tie','Pair per printed cable ID. Add separate restraints at bridge and host.'],
        ['Loom','Fit','Wire, sleeve, strain relief and keys','Measure routing before cutting. See port map and device BOM.']]
    return a
def guide(k,m):
    buf=io.BytesIO()
    w,h=m['w'],m['h']
    W,H=(297*mm,210*mm) if w>180 else (210*mm,297*mm)
    c=Canvas(buf,pagesize=(210*mm,297*mm),invariant=1)
    c.setTitle(k+' / '+m['name']+' / R4 mounting guide')
    ink='#132b36';green='#08746d';rust='#ac5029'
    def text(x,y,t,size=10,b=False,col=ink):
        c.setFont('Helvetica-Bold' if b else 'Helvetica',size);c.setFillColor(HexColor(col));c.drawString(x,y,t)
    def rect(x,y,u,v,col):
        c.setFillColor(HexColor(col));c.rect(x,y,u,v,stroke=0,fill=1)
    def link(x,t,url):
        text(x,60,t,10,True,green);c.linkURL(url,(x,57,x+c.stringWidth(t,'Helvetica-Bold',10),70))
    def head(n,label):
        rect(0,763,600,80,ink);text(35,813,'SNAPPANEL    /    F-4E    +    R4      /      '+k,10,True,'#87e0ce')
        text(35,780,label,21,True,'#ffffff')
        rect(35,44,525,1,'#c8d9d8');text(35,26,'SIMULATOR FIT PROTOTYPE     /     UNPOWERED     /     '+k,9,True,green);text(532,26,str(n)+' / 3',10,True)
    def para(s,bold=False,col=ink,size=10):
        nonlocal y
        for line in simpleSplit(s,'Helvetica-Bold' if bold else 'Helvetica',size,521):
            text(36,y,line,size,bold,col);y-=size*1.33
        y-=6
    def step(title,body):
        nonlocal y
        para(title,True,green,11);y+=3;para(body);y-=5
    rail=m['rail'];angle=m['edge'];clock=k in ('FP-30','WS-09')
    front=5 if k=='FP-04' else 3;dep=m['depth'];back=front+3+dep+3
    head(1,m['name'])
    label='WING + RAIL' if rail else 'THROUGH PANEL'
    text(35,734,label+'    /    '+dim(w)+' × '+dim(h)+' mm    /    '+str(len(m['parts']))+' STL FILES INCLUDING OPTIONS',11,True,green)
    text(35,707,'Section through one fixing',12,True)
    for xx,ww,cc in [(81,15,ink),(96,15,green),(111,191,'#dee9e9'),(302,15,ink),(317,26,'#bed8d6'),(343,8,green)]:
        rect(xx,656 if ww==15 else 664,ww,42 if ww==15 else 26,cc)
    rect(56,673,79,7,rust);rect(56,667,10,19,rust);rect(277,673,52,7,rust)
    text(147,673,str(dep)+' mm   /   spacer',10,True)
    text(368,683,'Edge sled turns 90°' if angle else 'PCB on 8 mm spacers',10,True)
    text(368,665,'Section is schematic',9,False,green)
    text(35,637,str(front)+' mm face   +   3 mm '+('wing' if rail else 'host')+'                                            3 mm bridge',10,True)
    y=609
    step('01    Check the opening', 'Print sheet 3 on A4 at actual size. Check its scale bar. Use scrap first. Verify seat, variant, tool access, hand travel and exit path. Leave structural members intact.'+(' This is a service interface for testing. Keep flight-control loads off it.'if k in ['WS-grip','WS-throt','WS-ahc']else ''))
    step('02    Print the interface first','Start with '+('11-BayAdapter' if k=='FP-04'else 'R4-face')+' and '+('four R4-wing pieces, then two Rail-witness strips for spacing.' if rail else 'Panel-receiver. Use it as a host sample or trace its openings into supported 3 mm sheet. Use one host layer.')+' Print Rear-bridge. Use 100% scale, the flat base down and a 0.2 mm layer trial. Check for missing lettering or bridges in preview. Print options separately.')
    step('03    Fasten the face',('Place each wing behind the face with the large hole outboard. Rotate right wings 180°. Fit matched studs and sockets to the actual rails. The witness strips only check pitch.' if rail else 'Align the four holes with the receiver. The outer edge on sheet 3 marks the footprint. Cut only the inner contours in a larger panel. Support the surrounding sheet.')+' Pass four M3 × '+str(front+9)+' mm screws from the front into '+str(dep)+' mm female spacers, OD up to 6 mm. Check for 6 mm usable thread depth. Attach Rear-bridge with four M3 × 8 mm screws.')
    step('04    Choose a board location',('Print Edge-angle and Edge-board-sled. Fit the two 14 mm pairs to the bridge and sled with four M3 × 12 mm bolts and nuts. 'if angle else '')+'Allow at least '+str(back+(110 if angle else 10))+' mm from the face, plus fittings, wire bend and service space. '+('The 44 mm shield gap in the side study is too shallow. 'if rail else '')+'For a shallow bay, use four through bolts and locknuts at the face. Secure the bridge separately on a supported service plate with insulated clearance. Keep the removable loom accessible.')
    step('05    Check alignment',('Use A1, A2, A3, C01-Static-watch, A5, A6 and A7. Omit A4 for the raised dial. See sheet 2.'if clock else 'Use the detail list before fitting instruments. Check donor bodies and moving clearances with the bridge removed. Fit one control at a time.')+' Remove and reinstall the assembly before finishing. Check adjacent panels stay in place.')
    assert y>45,(k,y)
    c.showPage()
    head(2,'Board and removable harness')
    y=730
    step('06    Fit '+str(m['boards'])+' passive SP24-A board'+('s'if m['boards']>1 else ''),'Use SP24-A-fit as a drill check. The two holes are 80 mm apart. Fit each real PCB on two 8 mm insulating spacers with M3 × 20 mm bolts, insulating washers and locknuts. '+('Turn the board on edge along the sled.' if angle else 'Board long axis runs '+('vertically.' if m['rotate'] else 'horizontally.'))+' Check solder clearance and tie leads to the bridge. See the PCB drawing in the reference kit.')
    step('07    Make the detachable tails','Use Port-map.csv. Solder control leads to J1 and matching tails to J2, one net per matching pad. Route B4 separately when listed. Buy the mating plugs. Match molded pin numbers end to end and key both halves before mating. Attach printed IDs to insulated leads. Support both bundles independently.')
    rect(35,y-7,524,21,'#e0efec');text(41,y,'ID',9,True);text(110,y,'PANEL  /  WAGO',9,True);text(238,y,'HOST  /  WAGO',9,True);text(381,y,'USE',9,True);y-=23
    for code in m['ports']:
        n=code[1]
        for xx,s in zip([41,110,238,381],[code,'231-60'+n,'231-10'+n+'/037-000',{'8':'Switch contacts','6':'Analog inputs','4':'Backlighting'}[n]]):text(xx,y,s,9.5)
        y-=15
    y-=10
    step('08    Test without power','Isolate both ends. Check every terminal to its host pin and check for shorts to adjacent pins and the frame. Exercise each input. Confirm keys prevent cross-connection. Keep display cables, drivers and power on their own routes. Verify supply, protection and polarity before any powered trial.')
    if clock:step('Clock installation','Seat A1 on the face. Feed A3 through the 51.6 mm opening from the front and seat A2 on A1. Use two M3 × 16 mm screws with washers and locknuts on the diagonal. Dry-fit the dial and A5 rim. Turn A6 and A7 over into their sockets. Use removable adhesive for static parts. The loose hands require a separate movement.')
    elif k=='FP-04':step('Attitude director','Use the ADI guide for internal fit. Choose the screen or mechanical set. Additional bars, fixed wing and flag are loose studies. Check adapter, hardware and sweep before fitting the bridge.')
    else:step('Choose one instrument route','Parts.csv lists each file. Use raised dials and trim for an unpowered sample. Omit opaque inserts for a display. Motion parts require measured shafts, drives and stops. Earlier cases and tapped pads are alternatives. Check envelopes before bonding.')
    para('Open checks',True,rust,11)
    para('Bench fit, strength, contact retention, motion and DCS remain unverified. Report printer, material, measured error, depth and plug access using the module link.')
    para(credit,False,green,9)
    assert y>75,(k,y)
    link(35,'3D and feedback',site+'front/print/#'+k);link(175,'Build workshop',site+'front/assembly/#'+k);link(311,'Source reference',m['source']);link(451,'OpenPhantom','https://github.com/Biggus22/OpenPhantom')
    c.showPage()

    c.setPageSize((W,H))
    text(27,H-28,'03   /   '+k+'     '+('Rail spacing and face' if rail else 'Panel cutout')+'    ·    FRONT VIEW    /    TOP',11,True,green)
    text(27,H-43,'A4 at 100%    /    Confirm 50 mm before use    /    Dashed or outer perimeter = footprint only',9)
    c.saveState();c.translate(W/2,H/2);c.scale(mm,mm)
    c.setLineWidth(.18);c.setStrokeColor(HexColor(ink))
    name=('R4-face'if rail else 'Panel-receiver')
    a=next(a for a in m['parts']if a[1]==name)
    contours=section((mesh/(a[2]+'.stl')).read_bytes()).to_polygons()
    path=c.beginPath()
    for ring in contours:
        path.moveTo(*ring[0])
        for point in ring[1:]:path.lineTo(*point)
        path.close()
    c.setFillColor(HexColor('#eff4f4'));c.drawPath(path,fill=1,stroke=1,fillMode=0)
    c.setStrokeColor(HexColor(green));c.setDash(2,1);c.rect(-w/2,-h/2,w,h);c.setDash()
    for x,y in m['holes']+m['studs']:
        if [x,y]in m['studs']:c.circle(x,y,3.45)
        c.line(x-3,y,x+3,y);c.line(x,y-3,x,y+3)
    c.restoreState();c.setLineWidth(.9)
    for x in (28,28+50*mm):c.line(x,29,x,39)
    c.line(28,34,28+50*mm,34);text(186,31,'50 mm     /     '+dim(w)+' × '+dim(h)+' mm    /    '+('Check studs against sockets'if rail else 'Four M3 clearance holes'),10,True,green)
    c.showPage();c.save();return buf.getvalue()
def packet(k):
    m=data[k]
    pdf=guide(k,m)
    if k in ['FP-30','WS-09','PH-comm']:(out/(k+'-Mount.pdf')).write_bytes(pdf)
    refs={x[0]:x[1]for x in m['refs']}
    table=[['Ref','Function','File','Count for trial','Use','Size XYZ (mm)','Assembly note','Orca PLA (g)','Orca time','Bambu PLA (g)','Bambu time','SHA-256']]
    path=Path('kits',k+'-R4.zip')
    with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
        def add(n,b,raw=False):z.writestr(zipfile.ZipInfo(k+'-R4/'+n),b,zipfile.ZIP_STORED if raw else zipfile.ZIP_DEFLATED,6)
        add('Start-here.pdf',pdf)
        for ref,n,h,num,mode,note in m['parts']:
            d=verified[h]
            file='STL/'+mode+'/'+n+'.stl'
            add(file,(mesh/(h+'.stl')).read_bytes())
            table.append([ref,' / '.join(refs.get(r,r)for r in ref.split()),file,num,mode,' x '.join(map(dim,d['size'])),note,*d['OrcaSlicer'],*d['BambuStudio'],h])
        add('Parts.csv',csvtext(table))
        add('Mount-BOM.csv',csvtext(hardware(k,m)))
        add('Drill-centres.csv',csvtext([['Fixing','From left (mm)','From top (mm)']]+[[t,dim(w+m['w']/2),dim(m['h']/2-y)] for t,coords in [('M3',m['holes']),('Rail stud',m['studs'])]for w,y in coords]))
        add('Port-map.csv',csvtext([['PCB','Control','Terminal','Color','Input','Output','Connector and pin','Host']]+m['pads']+[['External','Lighting',s,color,'Bypass','Bypass','B4 · '+pin,n]for pin,color,s,n in m['lighting']]))
        add('Assembly.json',json.dumps(m,indent=1,ensure_ascii=False))
        add('Readme.md',f"""# {k} / {m['name']} / R4 simulator mount

Read Start-here.pdf before printing. Mount-BOM.csv supplements the instrument BOM. Parts.csv lists one STL per row, including mutually exclusive alternatives, optional detail and test gauges. Use the R4 Mount folder for the plate and rear support. Package sizes and trial quantities describe each part individually. Do not sum the alternatives. File dimensions use mm. Print at 100%. Do a trial fit and inspect first-layer spread, relief visibility and hardware before bonding.

Use Port-map.csv and Connections-R2.csv for signal assignments. The preserved R2 archive contains the original reference guides, board files, per-route BOMs, calibration and wiring. It includes older trial geometry. R4 supersedes its plate, rear mounting and printed details. Do not stack the earlier housing or pads behind a revised mount without a clearance check. The installed arrangement needs donor hardware. Only use matched purchased connectors. Motion, displays and drives need separate hardware selection and integration.

All listed STLs passed individual positive-volume and watertight mesh checks and produced extrusion paths in OrcaSlicer and Bambu Studio on an A1 0.4 mm PLA trial profile, 0.2 mm layers and three walls. Estimates in Parts.csv cover one copy. Fine relief, supports, strength, moving fit, continuity and simulator behavior require bench tests. For a physical build report include dimensions, hardware, photos, printer settings and any interference.

[Print viewer and feedback]({site}front/print/#{k}) · [Assembly]({site}front/assembly/#{k}) · [Reference]({m['source']})

{credit}
""")
        old=Path('packs',k+'-R2.zip')
        with zipfile.ZipFile(old)as base:
            for file in base.namelist():
                if Path(file).name=='Connections-R2.csv' or file.endswith('LICENSE.txt'):add(Path(file).name,base.read(file))
        add('Reference/'+old.name,old.read_bytes(),True)
        if k in ['FP-30','WS-09']:
            for file in ['Waltham-Guide.pdf','Clock-fit.step','BOM.csv']:
                add('Reference/Clock/'+file,Path('Clock',file).read_bytes())
    if k in ['FP-30','WS-09','PH-comm']:shutil.copyfile(path,out/path.name)
    print(k,path.stat().st_size,flush=True)
if __name__=='__main__':
    for k in sys.argv[1:]or data:packet(k)
    if not sys.argv[1:]:
        shutil.copyfile('Mount-checks.csv',out/'Mount-checks.csv')
        with zipfile.ZipFile(out/'F-4E-STL-R4.zip','w')as z:
            for k in data:z.write('kits/'+k+'-R4.zip',k+'-R4.zip')
            z.write('Mount-checks.csv')
            z.writestr('START.txt','Choose one module ZIP by ID from Mount-checks.csv. Open its Start-here.pdf first. Use A4 at actual size for page 3. All kits are unpowered simulator fit prototypes.\n'+site+'front/print/\n'+credit)
