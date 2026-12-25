"""Produce per-panel pick lists and physical pin maps. All envelopes in mm."""
import csv,math,json,itertools
from pathlib import Path
from design import PANELS,PARTS
root=Path(__file__).resolve().parent
def patch(b,p):
 n=int(b[2]);board=b[0];start=(n-1)*4+9
 axis=(board+'-EXT',2*n-1) if n<=4 else (board,5 if n==5 else 7)
 return {'D8-A':(board,start),'D8-B':(board+'-EXT',start),'A6':axis}
def board(p):
 return patch(p['station'],p)
def write(fn,rows):
 with (root/fn).open('w',newline='',encoding='utf-8-sig') as f:csv.writer(f,lineterminator='\n').writerows(rows)
def main():
 w=[['Panel','Aircraft','Function','Suggested bay','Control','Upper legend','Lower legend','Part','X mm','Y mm','Bore mm','Port','Contacts','Function / return','Suggested board','Input','Notes']]
 b=[['Panel','Aircraft','Function','Source','Item','Quantity','Details']]
 for p in PANELS:
  def add(h,ref,n,detail):
   if n:b.append([p['code'],p['family'],p['kind'],h,ref,n,detail])
  route=board(p)
  add('Print',p['code'],1,'Choose STL or 3MF. Print flat. Body 3 mm plus 0.4 mm type.')
  add('Print','SP12-Wing',2,'Turn the second wing 180 degrees in the plane. Tap M3 pilots after coupon testing.')
  add('Buy','M3 face screw',4,'Low head. Try 6 mm long. Check engagement and projection against your rail.')
  add('Buy','Stud and matching receptacle',4,'3 mm wing, 6.9 mm trial bore. Verify on gauge. No captive cup installation in plastic.')
  for key,part in PARTS.items():
   add('Buy',part[0],sum(c['type']==key for c in p['controls']),f'Prewired, no tab or locating pin. Hole {part[1]:.1f} mm. Bezel up to {part[2]} mm. Body up to {part[3]} mm across including terminals. Rear projection up to {part[4]} mm before a cable bend. Verify 3 mm grip.')
  add('Print or buy','SP-D6 knob',sum(c['type'] in 'PE' for c in p['controls']),'Optional 6 mm D shaft with 4.5 mm across flat. Match the shaft or use a factory knob, maximum OD 19 mm.')
  for part,side in [('231-608','Panel'),('231-108/037-000','Host')]:
   add('Buy',part,p['blocks'],side+' D8 half. Isolate and physically code A and B separately.')
  for part,side in [('231-606','Panel'),('231-106/037-000','Host')]:
   add('Buy',part,int(p['analog']>0),side+' A6 passive axes. Use a 5 V compatible host.')
  extra=len(p['ports'])>1
  if extra:
   assert p['rows']==12
   add('Print','SP12-Tray',1,'Hardware folder. One per multi-port side bay, in place of the original tray. Reuse both bars.')
   add('Buy','Tray ties',4+3*len(p['ports']),'Trial 2.5 mm wide, up to 1 mm thick. Four bar ties plus a band and two lead ties per pair. Check closure and length.')
  else:add('Host','06_WAGO_tray',1,'Keep the original single-pair tray. Reuse rig supports and ties.')
  add('Host','D8-A',1,'Reserve four board inputs on the original bay. Mark the A socket.')
  add('Host','D8-B',p['blocks']-1,'Additional independent four-input block on a separate expansion board. Use B on the SP12-Tray.')
  add('Host','5 V analog input',p['analog'],'One compatible input per pot on the specified board. Confirm unused channels.')
  add('Supply','Lead set, identification and strain relief',1,'Size conductors and clamps for actual terminals. Use existing rig strain relief or add one before service.')
  used=set()
  for c in p['controls']:
   for v in c['wiring']:
    port,group,tr=v.split(' ')
    card,start=route[port]
    if port=='A6':
     pins=tr;act='5 V, wiper, return';slot='AX'+str(start+int(group=='Y'))
     note='Bring each pot excitation and return from its own axis block.'
    else:
     pins=group;act=tr+' / return';slot='D'+str(start+(int(pins.split('/')[0])-1)//2)
     note={'S':'Both contacts open at center. Map releases too.','E':'Common to first even return only. Leave second even return open.','T':'UP closes, DOWN opens. Map both edges.','B':'Normally open. Momentary.'}[c['type']]
    assert (port,pins) not in used
    used.add((port,pins))
    if c['type']=='E' and tr=='B':act='B / leave even pin open'
    if c['type']=='S':
     act=tr+(' / common' if tr=='up' else ' / leave even pin open')
     note='Up and down on odd contacts. Common on first even only. Both open at center.'
    w.append([p['code'],p['family'],p['kind'],p['station'],c['ref'],c['label'],c['sub'],PARTS[c['type']][0],c['x'],c['y'],c['bore'],port,pins,act,card,slot,note])
  assert len(used)==p['digital']+p['analog']
 write('Wiring.csv',w);write('Parts.csv',b)
 if (root/'slices.json').exists():
  checks=json.loads((root/'slices.json').read_text())
  write('Slices.csv',[list(checks[0])]+[[r.get(k,'') for k in checks[0]] for r in checks])
if __name__=='__main__':main()
