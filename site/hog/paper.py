from ledger import *
import matplotlib.font_manager as fm
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase.pdfmetrics import registerFont,stringWidth
from reportlab.lib.utils import simpleSplit
from pypdf import PdfReader
from PIL import Image,ImageDraw
from reportlab.lib.utils import ImageReader
def plan_image(path):
 from xml.etree import ElementTree as ET
 with zipfile.ZipFile(path)as f:tree=ET.fromstring(f.read('3D/3dmodel.model'))
 shapes={}
 for node in tree.findall('.//{*}object'):
  verts=np.array([[float(e.get(i))for i in 'xyz']for e in node.findall('.//{*}vertex')])
  idx=np.array([[int(e.get(v))for v in ['v1','v2','v3']]for e in node.findall('.//{*}triangle')])
  tri=verts[idx]
  delta=tri[:,1:]-tri[:,:1]
  norm=np.cross(delta[:,0],delta[:,1])
  faces=tri[norm[:,2]>0]
  shapes[node.get('id')]=faces[:,:,:2]
 img=Image.new('RGB',(768,768),'#F1F6F4');p=ImageDraw.Draw(img)
 for i in range(0,768,96):
  p.line((i,0,i,767),'#DAE4E2');p.line((0,i,767,i),'#DAE4E2')
 for i,item in enumerate(tree.findall('.//{*}item')):
  x,y,_=map(float,item.get('transform').split()[-3:])
  faces=(shapes[item.get('objectid')]+[x,y])*[2,-2]+[34,703]
  col=['#184254','#14786E','#3C6077'][i%3]
  for tri in faces.astype(int).reshape((-1,6)).tolist():p.polygon(tri,fill=col)
 return img
for b,weight in [('reg','normal'),('bold','bold')]:
 registerFont(TTFont(b,fm.findfont(fm.FontProperties(family='DejaVu Sans',weight=weight))))
navy='#132d42';teal='#126965';ink='#233b4d';grey='#456275';ice='#e9f3f3';white='#ffffff'
def guide(m):
 k=m['id'];r=json.loads((out/(k+'.json')).read_text());s=r['sheets']
 folder=out/'guides';folder.mkdir(exist_ok=True)
 file=folder/(k+'.pdf');c=Canvas(str(file),pagesize=(595,842),invariant=1)
 c.setTitle('SnapPanel B3 • REVIEW / '+k+' / '+m['name']);c.setAuthor('SnapPanel')
 def box(x,y,w,h,col):
  c.setFillColor(HexColor(col));c.rect(x,842-y-h,w,h,stroke=0,fill=1)
 def txt(x,y,text,size=9,col=ink,b=False,width=510):
  f='bold'if b else'reg';t=str(text)
  size=min(size,width*size/max(.1,stringWidth(t,f,size)));c.setFont(f,size);c.setFillColor(HexColor(col));c.drawString(x,842-y,t)
 def wrap(text,w,sz=9,b=False):
  f='bold'if b else'reg'
  return simpleSplit(str(text),f,sz,w)
 y=0
 def page(name):
  nonlocal y
  if y:c.showPage()
  box(0,0,595,7,teal);txt(35,34,'SNAPPANEL    /    B3 • REVIEW     +     '+m['air']+'     /     '+m['seat'].upper(),9,teal,True,390)
  txt(439,34,k+'    •    '+str(c.getPageNumber()).zfill(2),10,grey,True,122)
  txt(35,65,name,20,navy,True,521)
  box(35,791,525,1,teal);txt(35,810,k+'    /    '+m['name']+'    •    Bench fit only    /    Dimensions in mm',8,grey,False,400)
  txt(455,810,'Flight manual  ↗',9,teal,True,106)
  c.linkURL(m['url'],(446,19,562,48),relative=0)
  y=84
 page(m['name'])
 box(35,y,525,97,navy)
 txt(49,y+23,'PASSIVE FIT TRIAL     /     '+m['region']+'     /     '+m['rev']+' BASE',9,'#96e3d5',True)
 for i,(v,t)in enumerate([(r['count'],'printed pieces'),(r['plates'],'3MF plates'),(str(r['grams'])+' g','PLA estimate'),(m['ports'],'service ports')]):
  x=49+i*130;txt(x,y+56,v,22,white,True);txt(x,y+80,t,9,'#cedce2')
 y=204
 def para(t,w=519):
  nonlocal y
  for line in wrap(t,w,9.3):
   txt(35,y,line,9.3);y+=14
  y+=7
 para('Passive fit trial. Do not order or drill from this guide. Use this list for quantities. Use the face center as origin, X right and Y up. Service pieces use their own backboard coordinates. Choose one mounting route and one implementation per output.')
 para('Keep all electronics off the fixture. The dial or indexed grip belongs in the print set. Screens, live mechanisms and donor fit require separate verification. The working electrical routes are planning references.')
 if m['rev']=='PTID':para('Source • Heatblur F-14B(U) manual, RIO center console and PTID systems chapter. See the source link in the kit.')
 y+=8
 txt(35,y,'Plate schedule',13,teal,True);y+=10
 for i,line in enumerate(s['Plates']):
  if y>744:page('Plate schedule   /   continued')
  box(35,y,525,21,teal if i==0 else ice if i%2 else '#f6f9fa')
  for x,val in zip([41,276,339,415,480],line):txt(x,y+14,val,8.3,white if not i else ink,not i,215 if x==41 else 79)
  y+=21
 y+=24
 para('Span is the longest part on that plate. Bambu Studio estimates use H2C, 0.4 mm nozzle, 0.2 mm Standard, Generic PLA and a Cool Plate. See H2C for walls and supports. Select your actual plate and re-slice. Geometry only. Slicer template diagnostics remain open.')
 if y>702:page('Reference and feedback')
 txt(35,y,'Check before fitting',12,teal,True);y+=20
 para('Use the control IDs in Positions or the reference drawings to locate parts. The plate manifest lists every copy. Options are outside the default count. The workbook carries the full wiring schedules for fitted interfaces.')
 txt(35,y,'Reference   /   '+m['url'],8.4,teal,True)
 c.linkURL(m['url'],(35,842-y-3,550,842-y+12),relative=0)
 page('Face map   /   pilot view')
 para('Locate the references before removing loose pieces. Match each ID to Controls. Origin is the center of the face. Use Mount for the nominal holes. This picture is a locator only.')
 width,height=r['width'],r['height']
 scale=min(495/width,515/height)
 center=294
 middle=137+scale*height/2
 def xy(x,y):return center+scale*x,middle-scale*y
 box(*xy(-width/2,height/2),width*scale,height*scale,navy)
 for _,_,x,y,w,h,_ in s.get('Windows',[[]])[1:]:
  box(*xy(x-w/2,y+h/2),w*scale,h*scale,'#266b6b')
  txt(xy(x,y)[0]-29,xy(x,y)[1]+3,'W01   /   insert',8,white,True,62)
 for _,x,y,d in s['Mount'][1:]:
  X,Y=xy(x,y)
  c.setFillColor(HexColor(white));c.circle(X,842-Y,scale*d/2,stroke=0,fill=1)
 for ref,title,t,x,y,bore,detail in s['Controls'][1:]:
  X,Y=xy(x,y)
  bw,bh=(32,12) if title=='MASTER CAUTION' else ((24,12) if detail=='LEFT / RIGHT' else (12,21)) if t=='Rocker' else (17,17) if t=='Selector' else (11.5,8.2 if title.startswith('LSK') else 11.5)
  box(X-scale*bw/2,Y-scale*bh/2,scale*bw,scale*bh,'#ffdc96' if t=='Rocker' else '#8eded7' if t=='Selector' else ice)
  txt(X-8,Y+2.6,ref,7.2,navy,True,17)
 y=166+height*scale
 para('Gold marks rockers. White circles show the mounting holes. The small HG-Q first-fit exercise uses representative pieces from the left display. It is separate from this set.')
 para('At the bench, stop if two parts touch, a control hides a legend, or a cable would block removal. Log the actual part, side, measured gap and proposed correction.')
 page('Assembly sequence')
 for step,title,desc in s['Assemble'][1:]:
  lines=wrap(desc,473,9.2)
  if y+37+13*len(lines)>780:page('Assembly sequence   /   continued')
  box(35,y,28,23,teal);txt(42,y+16,str(step).zfill(2),10,white,True)
  txt(77,y+14,title,11,navy,True);y+=32
  for line in lines:txt(77,y,line,9.2,ink,False,480);y+=13
  y+=9
 for name,caption,widths in [
 ('H2C','Bambu Studio   /   Apply each row manually. Review supports and fine strokes in Preview.',[198,62,121,54,90]),
 ('Assembly','Routes   /   Only the passive fit set is intended for physical trial.',[68,124,50,283]),
 ('Print','STL quantities   /   Use once per module. All sizes in mm.',[33,133,72,95,192]),
 ('Buy','Hardware   /   Match the route before ordering. Check donor choices separately.',[68,37,190,230]),
 ('Cut','Stock   /   Measure on the actual assembly. Verify lens corners and loom travel.',[62,36,145,282]),
 ('Controls','Viewed from the front. Coordinates in mm from face center.',[41,107,68,51,51,55,152]),
 ('Wiring','Trace each contact from J1 through J2 to the rig. Isolate all OPEN pins.',[34,34,77,56,56,71,132,65]),
 ('Reference','DCS-BIOS identifiers are reference points. Leave unused functions unbound.',[40,112,129,244]),
 ('Windows','Printed inserts. Use actual openings to check the live hardware.',[44,160,73,73,65,65,45]),
 ('Mount','Use the printed part as a template. Dimensions below are for reference.',[70,145,145,165]),
 ('Options','Alternates and gauges   /   Excluded from Print. Check route before use.',[61,30,131,69,234])]:
  if name not in s:continue
  def heading():
   nonlocal y
   page(name);txt(35,y,caption,9,grey,True,525);y+=10;row(s[name][0],0)
  def row(vals,i):
   nonlocal y
   lines=[wrap(t,w-11,8,not i) for t,w in zip(vals,widths)]
   h=max(len(l)for l in lines)*11+13
   if y+h>780:heading()
   x=35;box(x,y,525,h,navy if not i else ice if i%2 else '#f5f8fa')
   for w,l in zip(widths,lines):
    for j,t in enumerate(l):txt(x+5,y+14+j*11,t,8,white if not i else ink,not i,w-9)
    x+=w
   y+=h
  heading()
  for i,line in enumerate(s[name][1:],1):row(line,i)
  if name=='Cut':
   if y>598:page('Bench record')
   y+=36;txt(35,y,'Fit record    /    '+k+'    •    B3 • REVIEW',13,teal,True)
   for lab in ['Printer, material, profile and date','Actual part, shaft or mounting hardware','Smallest measured clearance in mm','Free travel, plug removal and service access','Finding, photo reference and proposed correction']:
    y+=31;txt(35,y,lab,8.5);box(35,y+6,525,.45,grey)
 for i,(name,qty,span,mass,time) in enumerate(s['Plates'][1:]):
  if i%6==0:
   page('Print bed maps')
   para('Top view of the supplied 3MF files. The front of the bed is at the bottom. Color separates adjacent footprints. Match each copy to Placements.csv using its lower left X and Y in mm. Use the files for scale.')
  x=35+(i%2)*267;y=125+(i%6//2)*215
  box(x,y,255,202,ice)
  txt(x+9,y+15,name,8.5,navy,True,235)
  img=plan_image(D/k/(name+'.3mf'))
  c.drawImage(ImageReader(img),x+9,842-y-193,168,168)
  for j,(val,key)in enumerate([(qty,'pieces'),(str(mass)+' g','estimate'),(str(span)+' mm','max span')]):
   txt(x+185,y+55+j*45,val,10,teal,True,65)
   txt(x+185,y+69+j*45,key,8,grey,False,63)
 c.save()
 pdf=PdfReader(file)
 assert len(pdf.pages)>=5 and all(k in page.extract_text()for page in pdf.pages)
 return k,len(pdf.pages)
if __name__=='__main__':
 from concurrent.futures import ProcessPoolExecutor
 with ProcessPoolExecutor(4)as pool:
  for result in pool.map(guide,read(out/"list.json")):print(*result,flush=True)
