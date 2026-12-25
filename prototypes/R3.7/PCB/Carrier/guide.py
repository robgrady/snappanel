"""Generate the US Letter fit guide from the viewer's six step figures."""
from pathlib import Path
import reportlab,sys,csv
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
src=Path(__file__).resolve().parent
out=src/'parts'
fig=Path(sys.argv[1])
for font,file in [('B','VeraBd.ttf'),('R','Vera.ttf')]:
    pdfmetrics.registerFont(TTFont(font,str(Path(reportlab.__file__).parent/'fonts'/file)))
c=canvas.Canvas(str(out/'SP24-C1.pdf'),pagesize=letter,invariant=1,pageCompression=1)
c.setTitle('SnapPanel  /  SP24-C1  /  Carrier fit trial')
c.setAuthor('SnapPanel')
c.setViewerPreference('PrintScaling','None')
ink='#122f38'
sea='#065e5b'
amber='#824307'
url='https://robgrady.github.io/snappanel/pcb/carrier/'
def txt(x,y,t,size=10,b=False,col=ink,width=525):
    font='B' if b else 'R'
    assert pdfmetrics.stringWidth(t,font,size)<=width,(t,width,pdfmetrics.stringWidth(t,font,size))
    c.setFillColor(col);c.setFont(font,size);c.drawString(x,792-y,t)
def para(x,y,s,w=520,sz=10,b=False,col=ink,dy=14):
    line=''
    for word in s.split():
        trial=(line+' '+word).strip()
        if pdfmetrics.stringWidth(trial,'B' if b else 'R',sz)>w:
            txt(x,y,line,sz,b,col,w)
            line=word
            y+=dy
        else:line=trial
    txt(x,y,line,sz,b,col,w)
    return y+dy
def rule(x,y,X,Y,col=ink):
    c.setStrokeColor(col);c.setLineWidth(.65)
    c.line(x,792-y,X,792-Y)
def rect(x,y,w,h,color):
    c.setFillColor(color);c.rect(x,792-y-h,w,h,stroke=0,fill=1)
def head(i,title):
    txt(42,40,'SNAPPANEL    /    R3.7     +     SP24-C1    /    HARDWARE B',9,True,sea)
    txt(519,40,'0%d / 04'%i,10,True)
    rule(42,53,570,53)
    txt(42,87,title,22,True)
    rule(42,743,570,743)
    txt(42,762,'FIT TRIAL    /    KEEP USB AND DC DISCONNECTED',8,True)
    txt(344,762,'robgrady.github.io/snappanel/pcb/carrier/',8.5,True,sea)
    c.linkURL(url,(337,20,577,45),relative=0)
def end():c.showPage()
head(1,'Mount the SP24-A board')
para(42,114,'One carrier attaches to the two forward face screws. The panel, board and WAGO plug tails lift out together. The connector tray and controller stay on the rig. Try VP-04 first, then HG-02.')
txt(42,163,'01   /   Print one dummy and one carrier',12,True,sea)
para(42,183,'Use SP24-A-fit.stl and either SP24-C1.3mf or SP24-C1.stl. Print flat at 100% with the two raised posts up. Trial profile uses PLA, a 0.4 mm nozzle, 0.2 mm layers, three walls and no supports.')
txt(42,235,'02   /   Check the pattern at actual size',12,True,sea)
para(42,255,'Print on US Letter at actual size. Check the 100 mm scale before comparing the four holes. This is an alignment check only. Keep the original wings and face intact.')
c.saveState()
c.translate(306,792-323);c.scale(mm,mm)
c.setLineWidth(.2);c.setStrokeColor(ink)
c.roundRect(-62,-6,124,12,4)
for s in [-1,1]:
    for x in [40*s,57*s]:
        c.circle(x,0,1.75)
        c.line(x-2.5,0,x+2.5,0);c.line(x,-2.5,x,2.5)
    c.circle(40*s,0,4)
    c.setDash(1,.8)
    c.rect(-44,-11,88,22)
    c.setDash()
c.restoreState()
txt(85,325,'W',7,True)
txt(510,325,'W',7,True)
txt(232,326,'C1  /  POST SIDE UP',9,True)
txt(135,373,'Outer pair 114 mm     /     Inner pair 80 mm     /     Dashed PCB',9,True)
x=306-50*mm
rule(x,394,x+100*mm,394)
for i in range(11):rule(x+i*10*mm,390,x+i*10*mm,398)
txt(284,413,'100 mm',9,True)
txt(42,450,'03   /   Hardware for one panel',12,True,sea)
parts=[('1','SP24-C1 carrier','124 mm × 12 mm × 10 mm including both posts'),
('1','SP24-A dummy board','88 mm × 22 mm × 1.6 mm. Substitute the PCB only after review.'),
('2','M3 × 14 mm, low head','Forward face screws. Replace the original forward pair.'),
('2','M3 × 6 mm, low head','Reuse the rear face screws.'),
('2','M3 × 16 mm, low head','Board to carrier. Fully threaded. Head height up to 2 mm.'),
('4','M3 hex nut','Trial size 5.5 mm across flats and 2.4 mm thick.'),
('4','Insulating M3 washer','Trial OD 7 mm, ID 3.2 mm, 0.5 mm thick. One under each nut.')]
with (out/'BOM.csv').open('w',newline='') as f:
    w=csv.writer(f,lineterminator='\n');w.writerow(['Quantity','Trial item','Use']);w.writerows(parts)
for j,row in enumerate(parts):
    y=478+j*24
    rect(42,y-15,528,23,'#ecf3f1' if j%2==0 else '#f7f8f7')
    txt(49,y,row[0],9,True);txt(69,y,row[1],9,True,width=158)
    txt(227,y,row[2],8.5,width=342)
para(42,663,'Use fully threaded screws with heads up to 6 mm across and 2 mm high. Verify the grip on the actual hardware. The integrated posts replace the two loose stand-offs in the generic PCB list.',sz=9.6)
para(42,708,'Tools    /    Calipers, feeler gauges, matching driver, nut driver and an independent panel support.',sz=9.4,b=True)
end()
head(2,'Check the two screw stacks')
para(42,115,'Both screws point down when seated. These enlarged sections show the forward edge of a 12-row panel. Measure screw length under the head. Dimensions are nominal.')
for k in (0,1):
    x=43+268*k;cx=x+53
    txt(x,175,'INNER   /   M3 × 16 mm' if k else 'OUTER   /   M3 × 14 mm',12,True,sea)
    txt(x,196,'At each PCB support' if k else 'At each forward wing',10)
    z=226;scale=13
    def slab(a,h,width,color):
        rect(cx-width/2,z+a*scale,width,h*scale,color)
    def label(a,t):
        y=z+a*scale;rule(cx+43,y,cx+60,y,'#779193');txt(cx+65,y+3,t,9,width=140)
    slab(0,3,102,'#b6c9d0');label(1.5,'Face   3 mm')
    if k==0:
        slab(3,3,102,'#6d8b9d');label(4.5,'Tapped wing   3 mm')
    else:
        slab(4,2,66,'#61727d')
        label(3.5,'Gap   1 mm')
        label(5,'Head   2 mm')
    slab(6,4,102,'#389e94');label(8,'C1 bar   4 mm')
    if k:
        slab(10,6,83,'#76bfb4');label(13,'Post   6 mm')
        slab(16,1.6,102,'#246751');label(16.75,'Board   1.6 mm')
    a=17.6 if k else 10
    slab(a,.5,80,'#dec78b');label(a+.25,'Washer   0.5 mm')
    slab(a+.5,2.4,68,'#ba8543');label(a+1.85,'Nut   2.4 mm')
    slab(6 if k else 0,16 if k else 14,31,'#374650')
    if not k:slab(-2,2,66,'#61727d')
    label(a+3.65,'Tip   1.5 mm' if k else 'Tip   1.1 mm')
txt(42,552,'Check before fitting the real PCB',12,True,sea)
y=578
for sentence in [
 'The outer screw passes through the face, threads through the existing wing and projects about 8 mm below it. Fit the carrier, washer and nut over that projection.',
 'The inner screw head sits in the gap under the face. Hold it while fitting the board on the bench. Its nominal 1 mm clearance is the tightest part of the stack.',
 'Allow up to 2 mm for solder tails in this trial. That leaves 4 mm under the bar before ties or insulation. Verify both sides. Reject any contact, bow, crushed insulation or loose hardware.']:
    txt(42,y,'[   ]',10,True)
    y=para(77,y,sentence,488,9.7)+12
assert y<729
end()
steps=[
 ('Print and inspect','Set C1 on its flat back with the two posts up. Measure the hole centers and the 10 mm overall height. Test the four M3 screws by hand.','No forcing, rocking or cracks. The posts are level.'),
 ('Fit the dummy','Start the two 16 mm screws from the flat side. Put the board on the posts. Add an insulating washer and a nut at each end. Hold the heads while fitting the nuts.','The board rests on both posts. No screw head exceeds 2 mm in height.'),
 ('Change the forward pair','Use the original tapped wings. After the four-screw dry fit, replace only the two forward screws with 14 mm screws. The lower edge in this view is forward.','Check for about 8 mm of projection at the front. Rear screws stay flush.'),
 ('Fit the carrier','Slide the assembled carrier onto the forward screws. Put a washer and nut on each one. Support both wings and hold the screw heads. Check under the face with a feeler gauge.','C1 seats on both wings. Record the smallest gap above the inner screw heads.'),
 ('Add the controls','Try the knobs, retainers, sample leads and ties. J1 points toward the controls. J2 is nearest the forward edge. Use the SP24-A sheet before any soldering.','No rubbing at the board, screw tips or rail. Check the real wire bends.'),
 ('Try a supported swap','Use the original single tray for VP-04 or SP12-Tray for HG-02. Free the panel-side ties. Grip the housings and release HG-02 center A6 first. Keep the panel supported.','Unplug without tugging a wire. Repeat and note any snag, movement or intermittent reading.')]
for i in range(2):
    head(3+i,['Prepare the removable assembly','Fit and remove the panel'][i])
    para(42,113,'HG-02 shown. VP-04 uses the same hardware. The figures omit leads and ties. Select a figure to open that step in the interactive guide.',sz=9.5)
    for j in range(3):
        n=i*3+j
        title,action,check=steps[n]
        y=157+j*155
        rule(42,y-8,570,y-8,'#becfca')
        path=str(fig/('step%d.png'%(n+1)))
        w,h=ImageReader(path).getSize()
        hh=235*h/w
        c.drawImage(path,42,792-y-64-hh/2,width=235,height=hh)
        c.linkURL(url+'#kit=HG-02&step='+str(n+1),(42,792-y-136,277,792-y),relative=0)
        txt(292,y+13,'0%d    %s'%(n+1,title),11.5,True,sea,280)
        last=para(292,y+31,action,277,9.35,dy=12.5)
        last=para(292,last+6,'Check   /   '+check,277,9,True,amber,12.5)
        assert last<y+148,(n,last-y)
    if not i:
        txt(42,645,'Before joining the two assemblies',12,True,sea)
        para(42,668,'Verify each threaded wing pilot grips the screw. Confirm that the low heads are on the flat side of C1. Take the carrier off the face before loosening either board nut. The inner heads become inaccessible after fitting.',sz=10)
    else:
        txt(42,642,'Test record    /    SP-02',12,True,sea)
        txt(42,665,'Panel ___________   Rig ______________   Material ___________   Date _______________',10)
        txt(42,685,'Head gap ______ mm    Lead gap ______ mm    Swaps ______    First snag __________________',10)
        txt(42,711,'Log the measured result and photos in the SnapPanel roadmap  >  SP-02',10,True,sea)
        c.linkURL('https://robgrady.github.io/snappanel/roadmap/#test=SP-02&part=SP24-C1&stage=Bench',(40,68,570,96),relative=0)
    end()
c.save()
