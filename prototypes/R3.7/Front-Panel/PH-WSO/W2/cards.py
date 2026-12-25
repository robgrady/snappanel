"""Illustrated mechanical chapter for each rear insert."""
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit
from reportlab.lib.pagesizes import A4
from pathlib import Path
from pypdf import PdfReader,PdfWriter
from collections import Counter
import csv,json,os
work=Path(os.environ['W']);stage=Path(os.environ['STAGE'])
def read(path):return list(csv.DictReader(path.open()))
layout={r['Insert']:r for r in read(stage/'Frames/Layout.csv')}
for p in json.loads((work/'data.json').read_text()):
 k=p['key'];folder=stage/'modules'/k
 rows=read(folder/'Fit-parts.csv')
 parts=Counter()
 for r in rows:
  if r['Part'].startswith('Fit-') or r['Part']=='rail-pad':parts[r['Part']]+=int(r['Qty'])
 title=' / '.join([k,p['name']])
 path=work/(k+'.pdf')
 page=canvas.Canvas(str(path),pagesize=A4)
 def line(x,y,text,size=10,font='Helvetica',color='#193a40'):
  page.setFont(font,size);page.setFillColor(color);page.drawString(x,y,text)
 page.setFillColor('#10353a');page.rect(0,763,596,80,stroke=0,fill=1)
 line(34,813,'SNAPPANEL    /    PH-02    +    W2                                REAR STATION     /     '+p['variant'].upper(),10,'Helvetica-Bold','#7dd6bb')
 line(34,780,title,19,'Helvetica-Bold','#ffffff')
 page.drawImage(str(work/'photos'/(k+'.jpg')),34,510,277,236,preserveAspectRatio=True)
 page.linkURL('https://robgrady.github.io/snappanel/front/wso/#'+k,(34,510,310,747))
 line(330,729,'PRINT   /   one face + fit pieces',11,'Helvetica-Bold')
 y=709
 for n,count in parts.items():
  line(330,y,str(count)+'  x  '+n,10);y-=14
 assert y>513,k
 line(34,495,'Select the image to inspect the assembly in 3D. The purchased devices are illustrative.',9)
 line(34,463,'ASSEMBLY   /   '+str(p['w'])+' × '+str(round(p['h'],1))+' mm     /     3 mm face     /     '+str(p['depth'])+' mm shell',12,'Helvetica-Bold')
 position=layout.get(k)
 if position:seat='Set the top left of this face '+position['Left mm']+' mm right and '+position['Top mm']+' mm down from the top left of frame '+position['Frame']+'. Check the 2 mm seat and plan independent retention.'
 elif p['rows']:seat='Reserve '+str(p['rows'])+' rows. Align the rail pads with the rear M3 holes. Check the stud cutouts on both edges and slide the carrier between the rails.'
 else:seat='Make a separate bracket mock-up. Compare the donor controls and bracket travel with the seated view. No fixed bracket pattern has been verified.'
 kinds={c['t'] for c in p['controls']}
 if k=='WS-07A':fit='Locate the 141 × 118 mm image first. Trial the mask behind the face. Set the hood flare upward. Dry-fit two side strips and two rails on 160 × 108 mm centers. Remove the jig to measure the actual LCD and plug depth.'
 elif 'dial' in kinds:fit='Match each bezel and cell to its C number in Fit-parts.csv. Place the 1 mm clear disc into the lens seat. Index the SVG at twelve. Check shaft spacing with the trial back where supplied. Leave room for a display if selected.'
 elif 'brake' in kinds:fit='Seat each guide behind its slot. Pass the stem through the guide and slide the handle onto it. Retain temporarily and check for rubbing. Stops, return mechanism and sensor brackets require separate trials.'
 elif k=='WS-07D':fit='Trial the crank on the shaft. Mark the 28 mm crank radius. Check hand clearance and build a separate stop before selecting a donor sensor.'
 else:fit='Match the C numbers to Controls.csv. Dry-fit shafts and switches before fitting caps. Place any light baffles against the back of the matching windows. Check separation and full rotation.'
 steps=[('Scale', 'Print the Face template at 100%. Check the 100 mm bar. Compare every donor against the opening before drilling. '+p['note']),('Seat',seat),('Stack',fit),('Rear access','Fit the open shell with its cable notch up. Use an insulated carrier for the soldered SP24-A. Check the mating plug and service loop before securing any panel.'),('Connect','Use the following wiring sheets with Pads.csv. Assign a separate WSO controller. Label the keyed WAGO plugs and verify continuity with power disconnected. Record measured lengths in Cut-list.csv.'),('Check',p['shop']['check']+' Record the result in Tests.csv with rig, revision and device.')]
 y=436
 for i,(label,txt) in enumerate(steps,1):
  line(34,y,'0'+str(i)+'   '+label,10,'Helvetica-Bold','#147764')
  for a in simpleSplit(txt,'Helvetica',10,411):
   line(148,y,a);y-=13
  y-=13
 assert y>=40,(k,y)
 line(34,24,'FIT STUDY    /    Retention, power, firmware and DCS operation remain unverified.',9,'Helvetica-Bold')
 page.showPage();page.save()
 guide=folder/'Guide.pdf';orig=work/(k+'-electrical.pdf')
 if 'PH-02' not in PdfReader(guide).pages[0].extract_text():
  orig.write_bytes(guide.read_bytes())
 out=PdfWriter();out.append(str(path));out.append(str(orig));out.write(guide)
print('49 mechanical chapters')
