"""Build the bookmarked shop manual, self-contained workbench and download kit."""
from generate import *
from publish import digest,zipdata
from pypdf import PdfReader,PdfWriter
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
import sys
ms=build()
validate(ms)
summary=json.loads((out/'shared/Workshop.json').read_text())
assert len(summary)==len(ms)
write('shared/Read-me.md',Path('README.md').read_bytes())
write('shared/Slice-checks.csv',(D/'slice-report.csv').read_bytes())
write('register/Sources.json',json.dumps(digest(),indent=2))
sheets={}
deps=Counter()
for i,m in enumerate(ms):
 k=m['key']
 assert summary[i]['key']==k
 sheet=''.join(pages(m))
 assert sheet==(out/'web'/f'{k}.html').read_text()
 assert (out/'web'/f'{k}.sha256').read_text()==hashlib.sha256((sheet+Path('sheets.css').read_text()).encode()).hexdigest()
 sheets[k]=sheet
 assert len(list((out/'modules'/k/'Face').iterdir()))==5
 for a in m['out']:
  if a['channel'].startswith(('L','S')):deps[a['channel'].split('.')[0]]+=1
table('register/Driver-loads','Host|Used channels across all designs|Capacity|All listed FS0307 stall sum at 4.8 V in A|Action',([h,n,24 if h.startswith('S') else 64,fmt(n*.4) if h.startswith('S') else 'Use LED data','Recalculate for installed subset and review supply and protection'] for h,n in sorted(deps.items())))
web=Path('workshop.html').read_text().replace('/*SHEETS*/',Path('sheets.css').read_text()).replace('/*INDEX*/',json.dumps(summary,ensure_ascii=False)).replace('/*HTML*/',json.dumps(sheets,ensure_ascii=False).replace('</','<\\/'))
write('Workshop.html',web)
def book(entries,file,ph):
 front=io.BytesIO()
 c=Canvas(front,pagesize=A4,invariant=True)
 ink='#142f3f'
 teal='#086c70'
 gray='#526978'
 def rect(x,y,w,h,col):
  c.setFillColor(HexColor(col))
  c.rect(x,y,w,h,stroke=0,fill=1)
 def text(x,y,s,n=11,col=ink,bold=False):
  c.setFont('Helvetica-Bold' if bold else 'Helvetica',n)
  c.setFillColor(HexColor(col))
  c.drawString(x,y,s)
 def top(label):
  rect(38,805,519,4,ink)
  text(38,788,'SNAPPANEL   /   REPLICA WORKSHOP',9,ink,1)
  text(405,788,label,9,teal,1)
 def bot(n):
  rect(38,43,519,.6,gray)
  text(38,28,'R3.7   /   W2     ·     Simulator bench drafts',9,gray)
  text(484,28,n,9,gray)
 top('BUILDER EDITION   /   W2')
 text(38,723,'F-4E pilot workshop' if ph else 'Replica workshop',40,ink,1)
 text(38,694,'48 DSCG cockpit modules    /    23 side and 25 forward studies' if ph else 'Wiring, assembly and test guides for 81 simulator modules',16,teal)
 rect(38,608,519,59,ink)
 for x,a,b in [(51,'PILOT PANELS','F-4E  /  DSCG' if ph else '48 Phantom + 33 others'),(247,'HARDWARE','SP24-A  /  WAGO 231'),(416,'GUIDE SHEETS',str(sum(m['pages'] for m in entries)))]:
  text(x,647,a,8,'#8dd5ce',1)
  text(x,623,b,12,'#ffffff',1)
 for i,(title,lines) in enumerate([
  ('Use the index on page 2', ['Choose a panel or use the PDF bookmarks. Each guide restarts its sheet numbers.', 'Try PH-afcs for switches, PH-vor for analog controls or PH-comm for the UHF panel.' if ph else 'For a first digital fit, try R02 DFCS. For analog and digital together, try R01 UHF 1.']),
  ('Start with paper', ['The guide illustrations show positions. Print the separate templates at actual size.', 'Confirm the 100 mm bar, control travel, rear depth and the seated pilot’s reach.']),
  ('Choose the outputs before ordering', ['For a readout, add either the screen set or the physical set to the common BOM.', 'Count each host device once by ID. Lighting is optional. Check actual parts first.']),
  ('Wire with power isolated', ['Match pad, plug and controller IDs. Read both mating faces and check continuity.', 'Keep SP24-A passive. Review every protection device and current budget before power.']),
  ('Record evidence by step', ['Complete the per-panel test sheet in the ZIP. Attach photographs, readings and', 'simulator version. Record a failed test and a retest separately.'])]):
  y=570-84*i
  text(38,y,'0'+str(i+1),13,teal,1)
  text(73,y,title,14,ink,1)
  for j,l in enumerate(lines):text(73,y-20-15*j,l,10.8,gray)
 rect(38,92,519,72,'#fdf1e5')
 text(51,143,'BENCH DRAFT    /    HOME SIMULATOR ONLY',9,'#924518',1)
 text(51,124,'Fit, movement hardware, electrical loads, driver integration and DCS behavior remain untested.',10)
 text(51,108,'The workshop includes face and PCB files. Final cases and mechanisms require measured designs.',10)
 if ph:
  text(38,82,'OpenPhantom   /   Biggus, Des and the dedicated team building functional Phantom simulator cockpits',9,teal,1)
  c.linkURL('https://github.com/Biggus22/OpenPhantom',(38,77,550,94),relative=0)
 text(38,67,'robgrady.github.io/snappanel/workshop/     ·     Kits, templates and checklists',10,teal,1)
 c.linkURL(site+'workshop/',(38,61,542,84),relative=0)
 bot('01   /   Start')
 c.showPage()

 links=[]
 start=2+math.ceil(len(entries)/30)
 for i,m in enumerate(entries):
  if not i%30:
   top('INDEX   /   PILOT MODULES')
   text(38,752,'Find a module',25,ink,1)
   text(38,732,'Select a row or use the bookmarks. Page numbers count from the start of this file.',10,gray)
   for x,a in zip([43,80,161,392,511],['ID','VARIANT','MODULE','LOCATION','PAGE']):text(x,707,a,8,teal,1)
  y=687-19.5*(i%30)
  if i%2==0:rect(38,y-5,519,19.5,'#ecf3f4')
  for j,(x,a) in enumerate(zip([43,80,161,392,520],[m['number'],m['family'],m['title'],m['location'],str(start)])):
   text(x,y,a,9.4,teal if j in (0,4) else ink,j in (0,2,4))
  links.append((start-1,y))
  start+=m['pages']
  if i%30==29 or i==len(entries)-1:
   bot(str(2+i//30)+'   /   Index')
   c.showPage()
 c.save()
 w=PdfWriter()
 w.append(PdfReader(front),import_outline=False)
 w.add_outline_item('Module index',1)
 for i,m in enumerate(entries):
  k=m['key']
  guide=PdfReader(out/'modules'/k/'Guide.pdf')
  assert len(guide.pages)==m['pages'],k
  assert len(w.pages)==links[i][0]
  w.append(guide,outline_item=m['number']+' · '+m['family']+' · '+m['title'],import_outline=False)
 from pypdf.annotations import Link
 for i,(ix,y) in enumerate(links):w.add_annotation(1+i//30,Link(rect=(38,y-5,557,y+13),target_page_index=ix))
 w.add_metadata({'/Title':file[:-4]+' W2','/Author':'SnapPanel'})
 w.compress_identical_objects()
 w.write(file)
 print(len(w.pages),'pages in',file)

book(summary,'SnapPanel-Workshop.pdf',False)
book([m for m in summary if m['family']=='F-4E'],'SnapPanel-F-4E.pdf',True)
for f in (out/'register').glob('*.csv'):
 rows=list(csv.reader(f.open()))
 if rows[0][0]=='ID':
  table('Phantom/'+f.stem,'|'.join(rows[0]),[r for r in rows[1:] if r[1]=='F-4E'])
def files():
 for p in sorted(out.rglob('*')):
  n=p.relative_to(out).as_posix()
  if p.is_file() and (n.startswith(('modules/','shared/','register/','Phantom/')) or n=='Workshop.html') and not p.name.startswith('.') and ' 2.' not in n:
   yield n,p.read_bytes()
zipdata('SnapPanel-Workshop.zip',files())
print('Packaged',Path('SnapPanel-Workshop.zip').stat().st_size,'bytes')

# Keep the scale sheet and its A4 tiles with each individual download.
templates=PdfReader(out/'shared/SnapPanel-Templates.pdf')
def split_patterns():
 tile=1+len(ms)
 for i,m in enumerate(ms):
  w=PdfWriter()
  w.add_page(templates.pages[i+1])
  if m['w']>191 or m['h']>201:
   for j in range(2):w.add_page(templates.pages[tile+j])
   tile+=2
  buf=io.BytesIO()
  w.write(buf)
  yield m['key']+'.pdf',buf.getvalue()
 assert tile==len(templates.pages)
zipdata('Scale-sheets.zip',split_patterns())
Path('Manuals.json').write_text(json.dumps({n:hashlib.sha256(Path(n).read_bytes()).hexdigest() for n in ['SnapPanel-Workshop.pdf','SnapPanel-F-4E.pdf','SnapPanel-Workshop.zip','Scale-sheets.zip']},indent=2)+'\n')
