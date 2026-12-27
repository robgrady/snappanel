"""Make the HG-Q first-fit card and set from the actual left MFCD trial geometry."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"b2"))
from paper import *
from records import slicelog,settings
from sample import gauge

def build():
 folder=Path('FirstFit')
 folder.mkdir(exist_ok=True)
 (folder/'HG-Q.stl').write_bytes(gauge())
 parts=read('build/pilot-HG-X1.json')['parts']
 order=['HG-Q','Rocker-C21','Key-C01','D6-pin-7.4','Index-8.5']
 for n in order[1:]:
  (folder/(n+'.stl')).write_bytes(Path('mesh',parts[n]['hash']+'.stl').read_bytes())
 files=[folder/(n+'.stl')for n in order]
 if not Path('slices/HG-Q-H2C.json').exists():return
 for p in files:assert digest(p)==settings(p)['sha256']
 from pack import table,archive
 (folder/'H2C.csv').write_bytes(table(slicelog(files)))
 (folder/'Trial.csv').write_bytes(table([['Revision','Item','Printer / plate','Nozzle / layer mm','Material / lot','Profile','Before cleanup mm','After cleanup mm','Observed fit','Change','Retest','Photo or issue']]+[['B3 HG-Q',n,*['']*10]for n in order]))
 path=folder/'Start-HG-Q.pdf'
 c=Canvas(str(path),pagesize=(595,842),invariant=1)
 c.setTitle('SnapPanel • B3 • HG-Q • first fit');c.setAuthor('SnapPanel')
 def text(x,y,s,sz=10,bold=False,col=ink):
  c.setFont('bold'if bold else 'reg',sz);c.setFillColor(HexColor(col))
  c.drawString(x,842-y,s)
 def box(x,y,w,h,col):
  c.setFillColor(HexColor(col));c.rect(x,842-y-h,w,h,stroke=0,fill=1)
 def para(y,t,w=516):
  for line in simpleSplit(t,'reg',9.4,w):
   text(38,y,line,9.4);y+=13
  return y
 box(0,0,595,102,navy)
 text(36,29,'SNAPPANEL     /     A-10C II     •     B3     /     DISCONNECTED BENCH',10,True,'#90dfce')
 text(35,62,'HG-Q   /   Try the three bores first',21,True,white)
 text(36,84,'80 × 30 mm   •   3 mm thick   •   26 mm pitch   •   One set for four designs',10,False,white)
 text(38,125,'01    Print the strip and sample parts at 100% in mm',12,True,teal)
 para(145,'Slice the STLs separately as oriented. Place the strip flat, the key and rocker stem down, the selector pin flange down and the grip socket down. Use H2C, 0.4 mm nozzle, 0.2 mm Standard, Generic PLA and Classic walls. Select your actual build plate. Enable Normal auto supports from the bed only on the rocker and key. Inspect the first layer, shoulder support, socket roof and lettering before printing.')
 box(36,208,523,149,ice)
 c.setFillColor(HexColor(navy));c.roundRect(157,842-322,280,105,10,fill=1,stroke=0)
 for x,d in [(157,5),(206,6.6),(297,8.2),(388,7.4)]:
  c.setFillColor(HexColor(ice));c.circle(x,842-269,d*1.75,fill=1,stroke=0)
 for i,(x,d,n,cap)in enumerate([(206,'6.6','Rocker-C21','6.1 mm stem'),(297,'8.2','Key-C01','7.7 mm stem'),(388,'7.4','D6-pin-7.4','6.9 mm post')]):
  text(x-22,244,'Ø'+d+' mm',9,True,white)
  text(x-29,306,cap,8,False,white)
  text(x-30,341,n,8.5,True,teal)
 text(68,269,'Notch   →',11,True,teal)
 text(462,265,'Front view',10,True,teal)
 text(462,281,'Not to scale',9)
 text(38,381,'02    Fit by hand, with no tools or power',12,True,teal)
 para(401,'Let parts cool. Measure and record each bore and mating stem before cleanup. Remove support debris. With the notch at left, try the rocker and key from the front. Use these two checks for the UFC and CDU. The extra selector check applies to both MFCDs. Insert the pin from the back and gently align the flat of Index-8.5 from the front. The samples are static and loose by design. Use removable film if needed.')
 text(38,476,'03    Stop if a stem binds, a grip cracks or the web distorts',12,True,teal)
 para(496,'Expect a nominal 0.5 mm difference in diameter at each round bore. Check for sideways play, thin walls and lost markings. Record failure before cleanup. Check scale, first-layer spread and residual supports. Change one setting, then reprint only the affected pieces. Keep the original dimensions for comparison.')
 box(36,549,523,25,teal)
 for x,s in [(45,'Bore'),(152,'Actual hole, mm'),(281,'Actual stem, mm'),(408,'Fit and correction')]:text(x,566,s,9,True,white)
 for i,key in enumerate(['Rocker','Key','Selector']):
  y=574+28*i
  box(36,y,523,27,ice if i%2==0 else '#f6f8f8');text(45,y+18,key,9.4)
 text(38,682,'Printer, plate, material and date   ______________________________________________',10)
 text(38,706,'Bambu Studio   /   Digital preview only',10,True,teal)
 para(722,'The Cool Plate trial used Bambu Studio 02.09.02.65. The CLI reported template tool IDs T1001, T65535 and T65279. Inspect the new slice locally. Stop on warnings or unexpected motion in preview. No G-code supplied. This check does not establish installed fit, switch travel, electrical operation or DCS response.')
 box(36,778,523,1,teal)
 text(38,801,'Record HG-Q with the printer settings and evidence in Trial.csv.',9,True)
 text(422,801,'Report a result  ↗',10,True,teal)
 c.linkURL('https://robgrady.github.io/snappanel/roadmap/#test',(415,30,550,57))
 c.save()
 assert len(PdfReader(path).pages)==1
 (folder/'LICENSE').write_bytes((site.parent/'LICENSE').read_bytes())
 Path('review').mkdir(exist_ok=True)
 with archive('review/HG-Q.zip') as z:
  for f in sorted(folder.glob('*')):z.write(f,f.name)

if __name__=='__main__':build()
