"""Package Pilot 03 guides, patterns, stock frames and slicer evidence."""
from pathlib import Path
import os,csv,json,shutil,zipfile,hashlib
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4,landscape
from pypdf import PdfWriter,PdfReader
here=Path(__file__).resolve().parent
out=Path(os.environ['STAGE']);build=Path(os.environ['W']);kit=build/'kit'
summary=json.loads((out/'shared/Workshop.json').read_text())
catalog=json.loads((build/'data.json').read_text())
report=list(csv.DictReader((build/'slice-report.csv').open()))
assert len(set((r['Part'],r['Program'],r['Format']) for r in report))==len(report)
book=PdfWriter();templates=PdfWriter()
for p,m in zip(catalog,summary,strict=True):
 key=p['key'];assert key==m['key']
 folder=out/'modules'/key
 face=folder/'Face'
 for ext in ('step','stl','3mf'):shutil.copy(kit/(key+'.'+ext),face)
 w,h=p['w'],p['h']
 sheet=landscape(A4) if w>188 else A4
 W,H=sheet[0]/mm,sheet[1]/mm
 assert w<W-15 and h<H-48
 c=canvas.Canvas(str(face/'Template.pdf'),pagesize=sheet)
 c.setTitle(key+' • Face template')
 c.scale(mm,mm)
 c.setFont('Helvetica-Bold',4.5)
 c.drawString(12,H-11,key+'   /   '+p['name'])
 c.setFont('Helvetica',3.2)
 c.drawString(12,H-17,f'{w:g} × {h:.1f} mm    /    3 mm thick    /    Pilot 03    /    Actual size    /    TOP')
 c.saveState();c.translate((W-w)/2,(H+h)/2-1);c.setLineWidth(.2)
 line=c.beginPath()
 for i,(x,y) in enumerate(p['perimeter']):(line.lineTo if i else line.moveTo)(x,-y)
 line.close();c.drawPath(line)
 for x,y in p["bolts"]:c.circle(x,-y,1.75)
 for i,d in enumerate(p['controls'],1):
  x,y=d['x'],-d['y'];hole=d['hole']
  if len(hole)==1:c.circle(x,y,hole[0]/2)
  else:c.rect(x-hole[0]/2,y-hole[1]/2,*hole)
  c.setLineWidth(.12);c.line(x-2,y,x+2,y);c.line(x,y-2,x,y+2)
  c.setFont('Helvetica',2.7);c.drawCentredString(x,y+hole[-1]/2+1,f'C{i:02}')
 c.restoreState()
 c.setLineWidth(.35);c.line(12,13,112,13)
 for x in range(12,113,10):c.line(x,11,x,15)
 c.drawString(12,6,'100 mm check    /    Disable page scaling    /    Trial openings only')
 c.showPage();c.save()
 templates.append(str(face/'Template.pdf'),outline_item=key)
 assert len(PdfReader(folder/'Guide.pdf').pages)==m['pages']
 book.append(str(folder/'Guide.pdf'),outline_item=key+' '+m['title'])
for path in kit.iterdir():
 if path.suffix=='.csv':shutil.copy(path,out/'register')
 elif path.name.startswith(('Fit-','rail-pad')):
  dest=out/'shared/Print';dest.mkdir(exist_ok=True)
  shutil.copy(path,dest)
def write(file,rows):
 with file.open('w',newline='') as f:csv.writer(f).writerows(rows)
reg=out/'register'
total=[['Key','Qty','Part','Purpose']]
layout=[['Key','Configuration','Group','Centre X mm','Centre Y down mm','Z toward pilot mm','Width mm','Height mm','Reference']]
for p in catalog:
 k=p['key'];w=p['w'];d=p.get('dial')
 folder=out/'modules'/k
 assert (folder/'Fit.step').exists(),k
 layout.append([k,p['variant'],p['group'],*p['place'],w,p['h'],p['source']])
 parts={}
 def add(name,kind='Trial print',n=1):
  if name.startswith('Fit-'):assert (kit/(name+'.step')).exists(),name
  parts[name,kind]=parts.get((name,kind),0)+n
 add(k,'Face in core BOM')
 add('M3 through bolt and locknut','Measure assembled stack and carrier',len(p['bolts']))
 if d:
  shutil.copy(build/'Artwork'/(k+'-dial.svg'),folder/'Face')
  for item in ['Lip','Barrel']:add(f'Fit-{item}-{w}')
  add(f'Clear disc Ø{w-9.2:g} mm × 1 mm','Cut sample')
  if d not in ['DSCG','RWR']:add(f'Fit-Drive-{w}','Optional shaft trial')
  if d not in ('ADI','STBY','FUEL','COMPASS','RWR','DSCG'):add('Fit-Hand-'+str(int((w-12)*.4)),'Single pointer trial only')
 elif k!='FP-62':add('Fit-Case-'+k)
 for c in p['controls']:
  t=c['t']
  if t=='lamp':add('Fit-Well-%dx%d'%tuple(c['b']))
  if t in ['gear','handle']:
   for part in ['Lever','Yoke','Pivot-'+k[-2:],'GearWheel' if t=='gear' else 'HookGrip']:add('Fit-'+part)
   add('M5 smooth shank pin and retainer','Pivot and grip trials',2)
   add('M3 flush screw and nut','Yoke base trial',2)
  for part in (['Crank'] if k=='FP-52' else {'dual':['Inner','Outer'],'knob':['Encoder'],'selector':['Encoder'],'bat':['Collar'],'dark':['Push'],'redcap':['Push']}.get(t,[])):add('Fit-'+part,'Optional shaft or cap sample')
 lines=[[k,n,*item] for item,n in parts.items()]
 write(folder/'Fit-parts.csv',[total[0],*lines]);total.extend(lines)
write(reg/'Hardware.csv',total);write(reg/'Placement.csv',layout)
inv=list(csv.reader((reg/'Inventory.csv').open()))
for row,p in zip(inv[1:],catalog,strict=True):row[8]=len(p['bolts'])
write(reg/'Inventory.csv',inv)
shutil.copy(build/'slice-report.csv',reg)
for variant in ['DSCG','DMAS']:
 keys={p['key'] for p in catalog if p['variant'] in ('Both',variant)}
 dest=reg/variant;dest.mkdir(exist_ok=True)
 for src in reg.glob('*.csv'):
  rows=list(csv.reader(src.open()))
  if 'Key' not in rows[0]:continue
  i=rows[0].index('Key')
  selected=[r for r in rows[1:] if r[i] in keys]
  if src.stem=='Index':
   assert len(selected)==len(keys)
   for r in selected:r[-1]='../'+r[-1]
  write(dest/src.name,[rows[0],*selected])
book.write(build/'Pilot-03-Guides.pdf');templates.write(build/'Pilot-03-Templates.pdf')
print(len(book.pages),len(templates.pages),flush=True)
with zipfile.ZipFile(here/'Pilot-03.zip','w',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
 z.write(here/'README.md','README.md')
 for root in ('shared','modules','register'):
  for f in sorted((out/root).rglob('*')):
   if f.is_file() and not f.name.startswith('.'):z.write(f,f.relative_to(out))
