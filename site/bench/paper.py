"""Print edition of the two supported 12-row SnapPanel builds. Run via paper.mjs."""
import json, math, sys
from pathlib import Path
import reportlab
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

src, dest = map(Path, sys.argv[1:])
data = json.loads((src/'guide.json').read_text())
kit, steps = data['kit'], data['steps']
code = kit['code']
multi = code == 'HG-02'
title = 'TACAN' if multi else 'Autopilot'
tray = 'SP12-Tray' if multi else '06_WAGO_tray'
url = data['url']
report = 'https://robgrady.github.io/snappanel/roadmap/#test'
count = 5 + math.ceil(len(steps)/4)
fonts = Path(reportlab.__file__).parent/'fonts'
for name, f in [('V','Vera.ttf'), ('B','VeraBd.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(fonts/f)))
W,H = letter
L,R = 44, W-44
c=canvas.Canvas(str(dest/(code+'-Paper.pdf')),pagesize=letter,pageCompression=1,invariant=1)
c.setTitle('SnapPanel  /  '+code+' '+title+'  /  Print edition')
c.setAuthor('SnapPanel')
c.setViewerPreference('PrintScaling','None')
def text(x,y,s,size=10,font='V',align='left',gray=.08):
    c.setFillGray(gray)
    c.setFont(font,size)
    {'left':c.drawString, 'center':c.drawCentredString, 'right':c.drawRightString}[align](x,y,s)
def line(x,y,u,v,w=.55,g=.5):
    c.setStrokeGray(g);c.setLineWidth(w);c.line(x,y,u,v)
def box(x,y,w=10,h=10):
    c.setLineWidth(.85);c.setStrokeGray(.15);c.rect(x,y,w,h)
def wrap(s,width,size,font='V'):
    lines=['']
    for w in s.split():
        a=(lines[-1]+' '+w).strip()
        if pdfmetrics.stringWidth(a,font,size)>width:
            lines.append(w)
        else:
            lines[-1]=a
    assert all(pdfmetrics.stringWidth(t,font,size)<=width+.2 for t in lines),s
    return lines
def para(x,y,s,width,size=10,lead=13,font='V'):
    for a in wrap(s,width,size,font):
        text(x,y,a,size,font)
        y-=lead
    return y
def qr(url,x,y,side):
    q=QrCodeWidget(url,barWidth=side,barHeight=side,barBorder=4)
    d=Drawing(side,side);d.add(q);renderPDF.draw(d,c,x,y)
    c.linkURL(url,(x,y,x+side,y+side),relative=0)
def start(n,heading,section,desturl=None):
    c.bookmarkPage('p'+str(n))
    c.addOutlineEntry(heading,'p'+str(n))
    text(L,750,'SNAPPANEL    /    '+code+'     +     '+title.upper(),9,'B')
    text(R,750,'R3.7     /     HARDWARE B      •      '+section,8,'B','right')
    line(L,741,R,741,1.8,.08)
    text(L,710,heading,20,'B')
    if desturl:
        qr(desturl,R-50,688,53)
    line(L,55,R,55,.8,.24)
    text(L,40,'HOME SIMULATOR     /     USB AND DC DISCONNECTED',7.8,'B')
    text(R,40,str(n).zfill(2)+'   /   '+str(count).zfill(2),9,'B','right')
def fig(n,x,y,w):
    c.drawImage(str(src/(str(n)+'.png')),x,y,width=w,height=w*416/600)
    c.linkURL(url+'#s'+str(n),(x,y,x+w,y+w*416/600),relative=0)
def rule(y,label):
    text(L,y,label,9,'B')
    line(L,y-18,R,y-18,.5,.42)
def ruler(y):
    x=306-50*mm
    text(L,y-3,'SCALE CHECK',8,'B')
    text(R,y-3,'100 mm',9,'B','right')
    line(x,y,x+100*mm,y,1,.05)
    for j in range(11):
        X=x+j*10*mm
        line(X,y-5,X,y+5,.65,.06)
    text(306,y-22,'Print at actual size (100%). Measure between the two outer marks.',9,'V','center')
def draw_template(n,face):
    start(n, 'Panel and wing layout' if face else 'Tray and tie layout','FULL SIZE   /   '+('A' if face else 'B'))
    text(L,687, ('Top view   /   '+code+'   /   149 × 113.7 mm with wings') if face else ('Top view   /   '+tray+'   /   '+('146 × 110 mm' if multi else '66 × 78 mm')),10,'B')
    ruler(658)
    text(306,608,'FORWARD',8,'B','center')
    c.saveState()
    c.translate(306,429);c.scale(mm,mm)
    c.setLineWidth(.26);c.setStrokeGray(.1)
    def hole(x,y,d):
        c.setStrokeGray(.07);c.setLineWidth(.23)
        c.circle(x,y,d/2)
        line(x-1,y,x+1,y,.13,.36);line(x,y-1,x,y+1,.13,.36)
    def label(x,y,s,sz=3):
        text(x,y,s,sz,'B','center')
    if face:
        for sign in [-1,1]:
            c.setLineWidth(.21);c.setStrokeGray(.12)
            c.roundRect(63.25*sign-11.25,-56.85,22.5,113.7,.9)
        c.setFillGray(1)
        c.roundRect(-61,-56.85,122,113.7,2,fill=1)
        for side in [-1,1]:
            for end in [-1,1]:
                hole(68.135*side,42.8625*end,6.9)
                hole(57*side,42.8625*end,3.5)
        label(0,44,code+'   /   '+title.upper(),4)
        for ctrl in kit['controls']:
            x,y,d=ctrl['x'],ctrl['y'],ctrl['bore']
            hole(x,y,d)
            label(x,y+d/2+3,ctrl['ref']+'  '+ctrl['label'],2.9)
            label(x,y-d/2-5,str(d)+' mm',2.8)
        label(0,-47,'FRONT OF FACE    /    122 mm WIDE',2.6)
    else:
        w,d=(146,110) if multi else (66,78)
        for y in (-16,16):
            c.setStrokeGray(.5);c.setLineWidth(.17);c.setDash([2,1])
            c.rect(-75,y-5,150,10)
            c.setDash()
        c.setStrokeGray(0);c.setLineWidth(.27)
        c.roundRect(-w/2,-d/2,w,d,5 if multi else 4)
        if multi:
            slots=data['slots']
            assert len(slots)==26
            for x in [-68,-19.5,19.5,68]:c.roundRect(x-1,1.5,2,6,.7)
        else:
            slots=[('bar',s*26,v*y,6,3) for s in [-1,1] for v in [-1,1] for y in (9,23)]
            slots+=[('lead',s*13,v*32,3,6) for s in [-1,1] for v in [-1,1]]
            for x in [-31.5,31.5]:
                for y in [-24,24]:c.roundRect(x-1.5,y-5,3,10,1)
        for role,x,y,a,b in slots:
            c.setLineWidth(.2);c.setStrokeGray(.08);c.setFillGray(.68 if role=='bar' else 1)
            c.roundRect(x-a/2,y-b/2,a,b,.65 if multi else 1,fill=1)
        for name,p in data['ports'].items():
            x=p['x']
            label(x,0,name,3.7)
            label(x,-5,'PANEL LEADS '+('AFT' if p['d']<0 else 'FWD'),2.25)
        label(0,-62,'AFT   /   BAR CENTERS 32 mm APART',2.7)
    c.restoreState()
    notes=([('Wing holes','The outer four circles show the 6.9 mm trial bores. Check the actual stud on SP-Stud-Check. Metal fastening hardware needs its own preparation.'),
            ('Face screws','The inner four circles show 3.5 mm clearance holes. The matching wing pilots are 2.5 mm before tapping M3. Keep the reliefs underneath.'),
            ('Controls','Measure the real bushings and check SP-Fit. Allow room below the face for the bodies and cable bends.')] if face else
           [('Bar ties','Dashed rectangles show two 150 × 10 × 3 mm support bars. Each gray slot pair takes one wrap around the underlying bar.'),
            ('Other ties',('The other 18 slots take nine ties. Use a band and two lead ties per connector pair. Leave latches accessible.' if multi else 'Pass one lead tie through each end pair. Check independent housing support and allow slack before closing the face.')),
            ('Service',('Fit D8-A and D8-B first. Reverse A6 and install it last. Remove A6 first and operate latches off the tray.' if multi else 'Lift the mated pair off the tray before releasing the latches. Separate the housings without pulling on the wires.'))])
    y=221
    for k,v in notes:
        text(L,y,k,10,'B')
        y=para(143,y,v,R-143,9.5,12.7)-10
    assert y>93,(y,code)
    text(L,73,'Paper fit reference only. Check physical parts before drilling or cutting.',9,'B')
    c.showPage()

start(1,kit['family']+'    /    '+title,'PARTS',url)
text(L,689,'Build '+code+' at '+kit['station']+'    /    '+str(len(steps))+' steps    /    Scan to open the 3D assembly.',9.5)
fig(1,L,571,156)
text(217,653,'BEFORE YOU PRINT',9,'B')
para(217,633,'Print single-sided at 100%. Check the scale on pages '+str(count-2)+' and '+str(count-1)+'. Start with the stud gauge. Use page 2 for wiring. Tick each step after the check passes.',R-217,10,14)
text(217,569,'Record any failed or blocked step on the last page.',9.6,'B')
for size in [9.8,9.55,9.3,9.1,8.9,8.7]:
    gap=size*1.25
    heights=[len(wrap(v,R-161,size))*gap+10 for k,v in data['shop']]
    if sum(heights)<414:break
y=545
for (k,v),h in zip(data['shop'],heights):
    line(L,y+12,R,y+12,.5,.66)
    box(L,y-1,8,8)
    text(L+16,y,k,9.4,'B')
    para(161,y,v,R-161,size,gap)
    y-=h
assert y>121,(y,code)
line(L,123,R,123,1,.18)
assert para(L,106,data['limits'],R-L,9.2,12.7)>57
c.showPage()
start(2,'Pin chart and continuity log','WIRING')
y=685
for note in data['wiringNotes']:
    y=para(L,y,note,R-L,9.7,12.8)-5
def pin_table(name,p,x,y):
    text(x,y,name+'   /   '+p['board'],11.4,'B')
    line(x,y-6,x+247,y-6,.95,.14)
    for i,v in enumerate(['PIN','PANEL LEAD','HOST','OK']):
        text(x+[0,32,145,228][i],y-19,v,7.8,'B')
    y-=37
    for i,(a,b) in enumerate(zip(p['pins'],p['to'])):
        line(x,y+12,x+247,y+12,.4,.65)
        text(x+4,y,str(i+1),9,'B')
        text(x+32,y,a or 'Leave open',9)
        text(x+145,y,b or '—',9)
        box(x+230,y-1,8,8)
        y-=18
    return y
y-=14
y1=pin_table('D8-A',data['ports']['D8-A'],L,y)
if multi:
    pin_table('D8-B',data['ports']['D8-B'],320,y)
    y=pin_table('A6',data['ports']['A6'],L,y1-17)
    text(320,y1-17,'Trace the analog circuit',10,'B')
    para(320,y1-40,'A6 uses a single compatible 5 V axis block. Check the wiper and both ends. Isolate it from dry contacts. Keep pins 4, 5 and 6 empty. D8-B needs its own expansion board.',243,10,14)
else:
    text(320,y,'Check both center positions',10,'B')
    para(320,y-22,'ROLL closes 1 to 2 or 3 to 2. PITCH closes 5 to 6 or 7 to 6. Check that both paths are open at the center of each switch. Leave positions 4 and 8 empty.',241,10,14)
    y=y1
assert y>185,(y,code)
rule(y-12,'Measured results and any unexpected paths')
rule(y-57,'Controller, port labels and wiring revision')
text(L,77,'Check the disconnected harness first. Keep all power off during this build.',9.5,'B')
c.showPage()

for j in range(0,len(steps),4):
    part=steps[j:j+4]
    start(3+j//4,'Steps %02d–%02d'%(j+1,j+len(part)),'ASSEMBLY',url+'#s'+str(j+1))
    text(L,689,'Tick each box after you check the result. Scan to open the first step on this sheet.',9)
    for a,s in enumerate(part):
        y=674-153*a
        line(L,y,R,y,.8,.22)
        box(L,y-22,12,12)
        text(L+22,y-20,'%02d   /   %s'%(s['id'],s['title']),12,'B')
        c.linkURL(url+'#s'+str(s['id']),(L+20,y-23,L+323,y-6))
        text(R,y-19,s['chapter'].upper(),7.8,'B','right',.27)
        fig(s['id'],L,y-142,162)
        x=219
        text(x,y-39,s['item'],9.3,'B')
        act=s['action'].replace('Open Parts for tools, hardware and print files.', 'Use the checklist on page 1.').replace('See Parts for SP-D6.', 'See page 1 for SP-D6.')
        for fs in (10.25,10,9.75,9.5,9.25,9):
            if (len(wrap(act,R-x,fs))+len(wrap(s['check'],R-x-46,fs)))*fs*1.28<93:break
        last=para(x,y-57,act,R-x,fs,fs*1.28)-5
        text(x,last,'CHECK',8,'B')
        last=para(x+46,last,s['check'],R-x-46,fs,fs*1.28)
        assert last>y-157,(s['id'],y-last)
    if len(part)<4:
        rule(185,'Final readings and questions')
        rule(135,'Next test and revision')
    c.showPage()
draw_template(count-2,True)
draw_template(count-1,False)
start(count,'Bench test record','FEEDBACK',report)
text(L,688,'Use one copy per attempt. Scan to report the result or keep this sheet with the parts.',9)
for y,label in [(650,'Date, host and bay'),(595,'Part ID, revision and step number'),(540,'Printer, material, nozzle and layer height'),(485,'Measured stud and bore diameters in mm'),(430,'Minimum clearance in mm and service access'),(375,'Steps taken'),(310,'Expected result'),(245,'Observed result, measurements and evidence')]:
    rule(y,label)
for x,t in zip([44,142,235,326,420],['Works','Partial','Failed','Blocked','Safety concern']):
    box(x,177);text(x+15,178,t,9.4,'B')
rule(146,'Linked issue, change and revision to retest')
para(L,95,'Stop if anything binds, drops or strains the wiring. Never repeat a hazardous failure to collect evidence. Remove personal details before posting a public report.',R-L,9.5,13)
c.showPage()
c.save()
print(code,count,'pages')
