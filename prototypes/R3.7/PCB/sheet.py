"""Run with the folder containing allocations.json. Requires ReportLab."""
from pathlib import Path
import sys,json,reportlab
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from board import BANKS,SLOTS
data={d['code']:d for d in json.loads((Path(sys.argv[1])/'allocations.json').read_text()) if d['code'] in ('VP-04','HG-02')}
pdf=canvas.Canvas(str(Path(__file__).with_name('SP24-A.pdf')),pagesize=letter,invariant=1,pageCompression=1)
pdf.setTitle('SnapPanel   /   SP24-A   /   Bench trial')
pdf.setAuthor('SnapPanel')
pdf.setViewerPreference('PrintScaling','None')
for key,file in [('V','Vera.ttf'),('B','VeraBd.ttf')]:
    pdfmetrics.registerFont(TTFont(key,str(Path(reportlab.__file__).parent/'fonts'/file)))
def txt(x,y,s,size=10,b=False,w=530,g=0):
    f='B' if b else 'V'
    assert pdfmetrics.stringWidth(s,f,size)<w,(s,w)
    pdf.setFillGray(g)
    pdf.setFont(f,size)
    pdf.drawString(x,792-y,s)
    pdf.setFillGray(0)
def line(x,y,X,Y):
    pdf.line(x,792-y,X,792-Y)
def box(x,y,w,h,gray=1,edge=0):
    pdf.setFillGray(gray)
    pdf.rect(x,792-y-h,w,h,stroke=edge,fill=1)
    pdf.setFillGray(0)
def para(x,y,s,w=524,size=10,dy=15):
    row=''
    for t in s.split():
        if pdfmetrics.stringWidth((row+' '+t).strip(),'V',size)>w:
            txt(x,y,row,size,w=w+.1)
            row=''
            y+=dy
        row=(row+' '+t).strip()
    txt(x,y,row,size,w=w+.1)
    return y+dy
root='https://robgrady.github.io/snappanel/'
def begin(page,title,kind):
    pdf.setLineWidth(.6)
    txt(44,42,'SNAPPANEL    /    SP24-A      +      R3.7      /      '+kind,9,True)
    txt(516,42,'0%d / 04'%page,9,True)
    line(44,53,568,53)
    txt(44,86,title,22,True)
    line(44,741,568,741)
    txt(44,760,'DESIGN REVIEW     /     DISCONNECT ALL POWER',8,True)
    txt(342,760,'robgrady.github.io/snappanel/pcb/',9,True)
    pdf.linkURL(root+'pcb/',(334,20,570,44),relative=0)
def section(n,title,body,y):
    box(44,y-15,23,21,.14)
    txt(49,y,n,10,True,g=1)
    txt(79,y,title,11,True)
    return para(79,y+19,body,486,10,14)+17
begin(1,'One board stays with the panel','FIT   /   ACTUAL SIZE')
para(44,111,'Dry contacts and analog axes use a passive solder board. The service break is still the keyed WAGO 231 pair. Release it by hand with the rig disconnected. The controller stays on the rig.')
for i,(name,sub) in enumerate([('Control','Factory lead or lug'),('J1   /   J2','Two solder joints'),('WAGO 231','Removable pair'),('Rig','Existing controller')]):
    x=44+134*i
    box(x,155,122,48,.92)
    txt(x+8,175,name,10,True)
    txt(x+8,191,sub,8.5,w=115)
    if i<3:line(x+122,179,x+134,179)
txt(44,234,'01    Verify scale before cutting out the trial board',12,True)
para(44,255,'Use actual size on US Letter. Measure the line below. If the scale is wrong, stop. Trace on a 1.6 mm thick blank or print SP24-A-fit.stl. Mark the two support holes and twelve slots. This is a fit gauge only.')
x0=306-50*mm
line(x0,302,x0+100*mm,302)
for i in range(11):line(x0+i*10*mm,298,x0+i*10*mm,306)
txt(295,319,'100 mm',8,True)
pdf.saveState()
pdf.translate(306-44*mm,792-348)
pdf.scale(mm,mm)
pdf.setLineWidth(.15)
pdf.rect(0,-22,88,22)
for x in (4,84):pdf.circle(x,-11,1.6)
for x in SLOTS:
    for y in (-3,-19):pdf.roundRect(x-1,y-1.6,2,3.2,1)
for k,x in BANKS.items():
    pdf.setFont('B',1.6)
    for label,y in [('J1  CONTROL',-3.5),('J2  PLUG',-19.6)]:pdf.drawCentredString(x+8.75,y,label)
    for i in range(8):
        pos=x+2.5*i
        for y in (-7.5,-14.5):
            if i:pdf.circle(pos,y,1)
            else:pdf.rect(pos-1,y-1,2,2)
            pdf.circle(pos,y,.55)
        pdf.setFont('V',1.32)
        pdf.drawCentredString(pos,-11.5,k+str(i+1))
pdf.restoreState()
txt(130,433,'88 mm × 22 mm     /     Ø3.2 mm mounts on 80 mm centers',10,True)
y=section('02','Mock up the full stack before making a board','Center the long edge across the back of a side face, 3 mm in from its forward edge. Place the board on two trial insulated M3 supports. Provide a separate carrier. Keep the face, rail holes and tray unchanged. Front modules need individual placement checks.',473)
y=section('03','Load the mock-up with the actual parts','Add the switches, knobs, ties, cable loops, solder clearance and plugs. Check the nearest gap, service access, wing fasteners, tray and full supported travel. Nothing should rub or strain a lead. Stop if there is interference or no secure support.',y)
y=section('04','Record the limiting clearance','Panel and copy ______________    Stand-off height ______ mm    Gap ______ mm    Closest parts ________________________________',y)
assert y<762,y
pdf.showPage()
begin(2,'Prepare, solder and inspect','BENCH   /   UNPOWERED')
y=section('01','Select the correct module and bay','Print the pad map for the exact collection and panel. Use pages 3 and 4 for the two starter builds. Recheck the host export if the bay changed. Mark each board copy and port. Disconnect USB, DC, axes and all controllers.',122)
y=section('02','Check the loose board','Only proceed after a successful fit trial and fabrication review. Meter each matching J1 to J2 pair before adding leads. Every other path must be isolated. Check all 24 paths, including unused ones. Square pads mark position 1. Read the labels from the front of the board.',y)
y=section('03','Secure the wiring before soldering','Use approved leads that fit the actual plated holes and WAGO part. Dry-fit two low-profile ties per occupied bank, one for each row through the paired 2 mm × 3.2 mm slots. Leave slack at the pads. Keep tie heads away from solder and the carrier.',y)
y=section('04','Work one circuit at a time','Use eye protection, local fume extraction and an iron stand. Start with a factory control lead or solder and insulate a suitable control lug. Solder that lead to J1. Solder a separate plug lead to the matching J2 pad. Follow the wire and solder specifications. Inspect wetting, stray strands, bridges and heat damage under magnification.',y)
y=section('05','Terminate the removable plug','Keep the clamp end free of solder. With the male mating face toward you and tool slots up, logical pin 1 is left. Count from the right at wire entry. Mirror the female mating face. Check markings and continuity. Use the exact strip length and tool. Open the spring, insert one conductor fully, release and tug-check. Physically key each pair.',y)
y=section('06','Verify every route and repeat after handling','Meter through the disconnected loom. Check switch states, encoder commons and smooth pot resistance. Verify all unused contacts are empty. Never join returns. Check expected component paths separately from accidental shorts. Repeat while gently moving supported cables and after unplugging and remating. Stop for intermittent readings, damage or any solder joint taking load.',y)
assert y<701,y
box(44,694,524,36,.92)
txt(53,709,'Keep P2, B4, USB, HDMI and 12 V off the board. No hot swapping.',9,True)
txt(53,722,'A6 uses the matched axis reference only. Check host compatibility before any powered test.',9)
pdf.showPage()
for n,code in enumerate(['VP-04','HG-02'],3):
    d=data[code]
    begin(n,code+'    /    '+d['function'],d['aircraft']+'   /   '+d['bay'])
    count=d['wired']
    para(44,111,f"1 × SP24-A  /  2 insulated supports  /  {len(d['ports'])*2} trial ties  /  {count} control leads  /  {count} plug leads  /  {count*2} PCB joints. Count existing leads and WAGO pairs once. Mark each route after the meter check.")
    txt(44,155,'OPEN means leave both pads and the corresponding clamp empty.',10,True)
    def cells(y,values,head=False):
        xs=[51,191,253,316,414,527,568]
        for i,v in enumerate(values):txt(xs[i],y,v,8.6,head or i in (1,2),xs[i+1]-xs[i]-3)
    box(44,169,524,21,.84)
    cells(183,['Control / action','J1','J2','Male / pin','Host group','Test'],True)
    for i,r in enumerate(d['circuits']):
        y=203+18*i
        if i%2==0:box(44,y-12,524,18,.94)
        if i in (8,16):line(44,y-12,568,y-12)
        used=r['role']!='OPEN'
        desc=' '.join([r['ref'],r['label'],r['role']]).strip()
        port=r['port']+'   /   '+r['pin'] if r['pin'] else '-'
        host=r['board']+'  '+r['input'] if used else '-'
        cells(y,[desc,r['pad'],r['pad'],port,host,''])
        box(533,y-8,8,8,1,1)
    line(44,624,568,624)
    para(44,643,'The host group identifies the input or its assigned return. Keep the common on its designated return. '+('VOL uses the three terminals of one compatible 5 V axis. Leave Z7 and Z8 empty.' if n==4 else 'At center both throws must be open. Confirm that only the selected throw closes to its own common.'),size=9.5,dy=13)
    txt(44,691,'Copy ID ____________    Date ______________    Measured cycles _________    Result ______________',9.3)
    txt(44,714,'Record the first fault, exact pad and reading at the SP-03 test page. Keep the rig unplugged.',9,True)
    pdf.linkURL(root+'roadmap/#test=SP-03&stage=Inputs&part='+code+'+SP24-A',(42,68,566,90),relative=0)
    pdf.showPage()
pdf.save()
