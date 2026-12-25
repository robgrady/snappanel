"""Package PH-02 W2 guides, patterns, stock frames and slicer evidence."""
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
assert len(report)==4*len(list(kit.glob('*.stl')))
for m in summary:
 m['pages']=len(PdfReader(out/'modules'/m['key']/'Guide.pdf').pages)
assert sum(m['pages'] for m in summary)==480
(out/'shared/Workshop.json').write_text(json.dumps(summary,indent=2))
for p,m in zip(catalog,summary,strict=True):
 key=p['key'];assert key==m['key']
 folder=out/'modules'/key
 face=folder/'Face'
 for file in (build/'Artwork').glob(key+'-C*.svg'):shutil.copy(file,face)
 assert (folder/'Fit.step').exists() and (folder/'Fit-parts.csv').exists()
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
 c.drawString(12,H-17,f'{w:g} × {h:.1f} mm    /    3 mm thick    /    WSO W2    /    Actual size    /    TOP')
 c.saveState();c.translate((W-w)/2,(H+h)/2-1);c.setLineWidth(.2)
 line=c.beginPath()
 for i,(x,y) in enumerate(p['perimeter']):(line.lineTo if i else line.moveTo)(x,-y)
 line.close();c.drawPath(line)
 for x,y,u in p['mounts']:c.circle(x,-y,1.75)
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
for f in kit.glob('*.stl'):assert len([r for r in report if r['Part']==f.stem])==4
shutil.copy(build/'slice-report.csv',out/'register')
shutil.copy(here/'README.md',out)
shutil.copy(here/'catalog.json',out/'shared')
for title,omit in [('DSCG',{'03D','keyer','L8','R7'}),('DMAS',{'03C','R4','R5','L8','R7'})]:
 for tab in ['Index','BOM-Screen','BOM-Physical','BOM','Pads','Outputs','Wiring-Screen','Wiring-Physical','Controls','Lighting','Calibration','Tests','Cut-list','Hardware']:
  src=out/'register'/(tab+'.csv')
  with src.open() as f:rows=list(csv.reader(f))
  with (out/'register'/(title+'-'+tab+'.csv')).open('w') as f:
   i=rows[0].index('Key')
   csv.writer(f).writerows(r for r in rows if r[i][3:] not in omit)
 with (out/'register'/(title+'-Index.csv')).open() as f:
  active=list(csv.DictReader(f))
  print(title,len(active),sum(int(r['Boards']) for r in active))
for f in ['templates','book']:
 pdf=templates if f=='templates' else book
 filename=build/('WSO-'+f+'.pdf')
 pdf.write(filename)
 print(filename,len(pdf.pages),filename.stat().st_size)
with (out/'register/Checksums.txt').open('w') as f:
 for p in sorted(out.rglob('*')):
  if 'web' not in p.relative_to(out).parts and p.is_file() and p.name!='Checksums.txt':f.write(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p.relative_to(out))+'\n')
archive=build/'WSO-W2.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=7) as z:
 for p in sorted(out.rglob('*')):
  if 'web' not in p.relative_to(out).parts and p.is_file():z.write(p,'WSO-W2/'+str(p.relative_to(out)))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
print(archive,archive.stat().st_size)
