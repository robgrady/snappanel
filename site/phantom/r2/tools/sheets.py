"""Build a printable R2 register and each assembly's illustrated review sheets."""
from pathlib import Path
import csv, json, io, os
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as font
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.lib.utils import simpleSplit
from PIL import Image
root=Path(os.environ['XF'])/'r2'
ps=json.loads((root/'assemblies.json').read_text())
out=Path(os.environ['O'])
folder=Path('sheets')
folder.mkdir(exist_ok=True)
fontdir=Path(os.environ['FONTDIR'])
for name,file in [('A','Arial.ttf'),('B','Arial Bold.ttf')]:
 font.registerFont(TTFont(name,str(fontdir/file)))
ink='#172f34';gray='#4e6369';teal='#006756';line='#dce4df';pale='#eff4f1';light='#eef6e9';rust='#844320'
st={'FP':'PILOT    /    FRONT','PH':'PILOT    /    SIDE','WS':'WSO    /    REAR'}
web='https://robgrady.github.io/snappanel/front/assembly/#'
gh='https://github.com/robgrady/snappanel/releases/download/f4e-r2/'
pointers=list(csv.reader(open('Pointers.csv')))[1:]
warn={'FP-02':'S01.03 moves the Mach ring around one speed hand. Check ring clearance against the stationary airspeed scale.',
'WS-01B':'S01.08 moves the Mach ring around one speed hand. Confirm the scale and cage against WSO hardware.',
'WS-09':'Four hands. R2 adds S05.21 for stopwatch minutes and B03 on E02 B26 for start and reset. S02.21 tracks elapsed seconds. Verify the new addresses and upper right pusher.',
'FP-30':'S03.22 tracks elapsed seconds and S03.23 tracks elapsed minutes. Verify spacing and pusher travel.',
'FP-20':'Use four drums for internal fuel in 10 lb increments. R2 leaves S03.09 unused. Check the separate fuselage tape scale.',
'FP-04':'Use the R1 adapter geometry. The sphere trial is a manual spindle. Motorization and retention remain open.',
'FP-62':'Check combiner angle, glare, sight line and head clearance with the pilot seated.',
'PH-vor':'Confirm the B01 power cam and detents at C02 on the chosen NAV control.'}
def num(t):return f'{t:.1f}'.rstrip('0').rstrip('.')
def rect(x,y,w,h,c):
 pdf.setFillColor(HexColor(c));pdf.rect(x,792-y-h,w,h,stroke=0,fill=1)
def txt(x,y,s,sz=10,c=ink,b=False,w=534,url=None):
 s=str(s).replace('\n',' ').replace('−','-').replace('Ω','ohm').replace('↔','/').strip()
 face='B' if b else 'A'
 wid=font.stringWidth(s,face,sz)
 if wid>w:sz*=w/wid
 assert sz>=6.5,(s,sz)
 pdf.setFillColor(HexColor(c));pdf.setFont(face,sz);pdf.drawString(x,792-y,s)
 if url:pdf.linkURL(url,(x,792-y-3,x+min(wid,w),792-y+sz),relative=0,thickness=0)
def para(x,y,s,sz=9.5,w=526,c=gray,leading=13):
 for row in simpleSplit(s,'A',sz,w):
  txt(x,y,row,sz,c,w=w);y+=leading
 return y
def photo(k,view,x,y,w,h):
 im=Image.open('verify/'+k+'-'+view+'.png').convert('RGBA')
 base=Image.new('RGB',im.size,'#eaf0ec');base.paste(im,mask=im.getchannel('A'))
 rect(x,y,w,h,'#eaf0ec')
 scale=min(w/base.width,h/base.height);a=base.width*scale;b=base.height*scale
 pdf.drawImage(ImageReader(base),x+(w-a)/2,792-y-h+(h-b)/2,a,b)
def head(k,name,title):
 rect(0,0,612,47,ink)
 txt(34,30,'SNAPPANEL     /     F-4E     +     COMPONENT WORKSHOP     /     R2',10,light,True)
 txt(470,30,k,11,light,True,110)
 txt(34,74,title,9,teal,True)
 txt(34,103,name,23,ink,True,536)
def foot(k,n):
 rect(34,741,544,1,line)
 txt(34,758,'Open 3D review',9,teal,True,url=web+k)
 txt(140,758,'Download kit',9,teal,True,url=gh+k+'-R2.zip')
 txt(240,758,'Reference',9,teal,True,url=p['source'])
 txt(323,758,'SIMULATOR STUDY    /    '+k+'    ·    '+str(n),8,gray,True,248)
 txt(34,773,'OpenPhantom    /    Biggus, Des and the team building functional Phantom cockpits    /    Sources and license',8,gray,url='https://robgrady.github.io/snappanel/front/openphantom/')
 pdf.showPage()
def header(label,y):
 txt(34,y,label,11,teal,True)
 return y+16
def assembly(q):
 global p
 p=q
 k=p['key'];name=p['name'];ptr=[r for r in pointers if r[0].startswith(k+'-')]
 title=st[k[:2]]+'    ·    '+(p.get('variant')or 'Check aircraft configuration').replace('Both','DSCG and DMAS')
 pdf.bookmarkPage(k);pdf.addOutlineEntry(k+'   '+name,k,level=0)
 head(k,name,title)
 boards=max(int(r[0]) for r in p['pads'])
 summary=f"{num(p['w'])} × {num(p['h'])} mm     /     {len(p['controls'])} face positions     /     {len(p['pads'])} input leads     /     {boards} × SP24-A"
 txt(34,124,summary,10,gray,True)
 for i,(a,t) in enumerate([('front','01    /    FACE'),('explode','02    /    LAYERS')]):
  x=34+i*277
  photo(k,a,x,144,267,182);txt(x,343,t,9,teal,True)
 photo(k,'wire',34,366,272,183)
 txt(34,565,'03    /    INPUT CONNECTIONS',9,teal,True)
 txt(321,381,'Dry-fit sequence',12,ink,True)
 y=402
 for i,s in enumerate(['Check the template scale and reference. Mark the top edge and confirm panel clearance.',
 'Dry-fit the face and retainers. Choose one print format and one display route.',
 'Check switch travel and room for service. Fit the cable restraint before soldering.',
 'Verify every pad pair with power off. Test outputs separately, then check DCS.']):
  txt(321,y,str(i+1),10,teal,True);y=para(339,y,s,9,235,gray,11.4)+6
 assert y<574,(k,y)
 y=header('Before installation',596)
 text=warn.get(k)or p.get('note')or 'Confirm pilot reach, DZUS access and cable clearance with adjacent panels in place.'
 y=para(34,y,text,9.4,c=rust if k in warn else gray)+3
 y=para(34,y,'The drawings show fit geometry and example hardware. The wiring view spreads the passive boards and contacts apart. Measure actual terminals, depths, cable paths and clearances before fabrication.',9.2)+4
 if ptr:y=para(34,y,str(len(ptr))+' loose pointer trial(s) included. Each is 0.8 mm thick with a 2.2 mm gauge bore. Confirm the actual shaft, axle location, hand spacing and balance.',9.2)
 assert y<716,(k,y)
 txt(34,726,'Bench result   _________________________________________    Date   ______________    Builder   __________________',9,gray)
 foot(k,1)
 n=2
 def newpage():
  head(k,name,title+'    /    WORKSHEET '+str(n))
  return 128
 y=newpage()
 def section(label,headings,widths,rows):
  nonlocal y,n
  if not rows:return
  count=0
  while count<len(rows):
   if y>651:
    foot(k,n);n+=1;y=newpage()
   y=header(label+('   /   continued' if count else ''),y)
   rect(34,y-10,544,18,ink);x=38
   for h,w in zip(headings,widths):txt(x,y+2,h,8.1,light,True,w-8);x+=w
   y+=8
   while count<len(rows):
    row=rows[count]
    cols=[simpleSplit(str(a) or '—','A',8.5,w-9)for a,w in zip(row,widths)]
    height=9+10.7*max(len(c)for c in cols)
    if y+height>721:break
    if count%2==0:rect(34,y,544,height,pale)
    x=38
    for c,w in zip(cols,widths):
     for j,a in enumerate(c):txt(x,y+13+j*10.7,a,8.5,w=w-6)
     x+=w
    y+=height;count+=1
   if count<len(rows):
    foot(k,n);n+=1;y=newpage()
   else:y+=22
 section('Control positions and actions',['ID','Function','Opening','Device','Expected action'],[39,143,75,94,193],[(r[0],r[2],r[6],r[3],r[4])for r in p['refs']])
 section('SP24-A    /    continuity with power off',['OK','ID','Terminal','Lead','Board','From','To','WAGO','Host'],[25,38,90,53,40,55,55,88,100],[('[  ]',r[1],r[2],r[3],r[0],*r[4:])for r in p['pads']])
 section('Indications    /    choose Physical or Screen and retain common rows',['Set','ID','Element','Channel','Driver or check'],[60,38,140,65,241],[(r[0],r[1],'Mach ring study' if r[4]=='Mach' else r[4],r[5],r[6]) for r in p['outputs']])
 section('Lighting    /    independent harness',['Pin','Color','Function','Destination'],[40,78,162,264],p['lighting'])
 section('Fit inventory    /    compare with the option BOM',['Qty','Trial part or material','Purpose'],[40,231,273],[(b,a,c) for a,b,c in p['trials']])
 section('Loose pointer trials    /    centers relative to the dial, in mm',['ID','Right','Down','Tip reach','Hub OD','Bore','Gauge angle'],[152,54,54,68,64,54,98],[(a[0],a[2],a[3],a[4],a[6],a[7],a[9]+'°') for a in ptr])
 foot(k,n)
def start(path):
 global pdf
 pdf=canvas.Canvas(str(path),pagesize=(612,792),pageCompression=1,invariant=True)
 pdf.setTitle('SnapPanel   /   F-4E Component Workshop R2')
 pdf.setAuthor('SnapPanel')
if __name__=='__main__':
 for q in ps:
  k=q['key'];start(folder/(k+'.pdf'));assembly(q);pdf.save()
 start(out/'F-4E-Review.pdf')
 for i in range(0,len(ps),45):
  head('INDEX  '+str(i//45+1),'F-4E component register','135 ASSEMBLIES    /    621 FEATURES    /    1,074 INPUT LEADS')
  txt(34,124,'Select an assembly to open its illustrated review and continuity checklist.',10,gray)
  for j,q in enumerate(ps[i:i+45]):
   k=q['key'];x=34+276*(j//23);y=161+23*(j%23)
   if not j%2:rect(x,y-15,267,22,pale)
   txt(x+4,y,k,9,teal,True,70);txt(x+80,y,q['name'],9,ink,False,184)
   pdf.linkAbsolute(k,k,(x,792-y-6,x+267,792-y+15),thickness=0)
  para(34,709,'Fit studies only. Use the individual kit for CAD, printing, BOMs and wiring. The separate P05 workshop remains the benchmark. Aircraft hardware comparisons, bench tests and simulator validation are still open.',9.5)
  txt(34,765,'Launch workshop',10,teal,True,url=web+'WS-01A');txt(310,765,'P05 pilot workshop',10,teal,True,url='https://robgrady.github.io/f4e-pilot-panel/')
  pdf.showPage()
 for q in ps:assembly(q)
 print(pdf.getPageNumber()-1,'pages');pdf.save()
