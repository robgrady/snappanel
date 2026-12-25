"""Prepare independent per-aircraft purchasing lists, templates and fit records."""
from front import *
from collections import defaultdict
import re
def csvload(t,n):
 with (t/(n+'.csv')).open(encoding='utf-8-sig',newline='') as f:return list(csv.reader(f))[1:]
def build(k):
 root=folders(k)
 data=json.loads((root/'side.json').read_text())+json.loads((root/'front.json').read_text())
 selected=[d['code'] for d in data if d['active']]
 assert len(selected)==len({d['station'] for d in data if d['active']})==26
 sides=csvload(root,'Wiring')
 fronts=csvload(root,'Front-Wiring')
 picks=Counter();summary=[];alloc=defaultdict(set)
 for c,*r in sides+fronts:
  if c not in selected:continue
  board,channel=r[-3:-1] if len(r)==16 else r[-2:]
  assert channel not in alloc[board],(c,board,channel)
  alloc[board].add(channel)
 for p in data:
  code=p['code'];stn=p['station'];front='windows' in p
  if front:
   p['fit']='M3 corners' if stn[0]!='F' else 'FP stud pattern'
   p['file']='Front/'+code+'.3mf'
  else:
   p['fit']=str(p['rows'])+' rows'
   p['file']='Plates/'+code+'-Kit.3mf'
  job=next(r for r in csvload(root,'Slices') if r[0]==Path(p['file']).stem and r[1]=='3mf')
  p['grams']=round(float(job[3]),1);p['duration']=job[4]
  if p['active']:
   if not front:picks['Print','SP%d-Wing'%p['rows'],'Included twice with each matching grouped kit.']+=2
   picks['Print','Front fascia' if front else 'Side face','One per active position. See Manifest.csv for IDs.']+=1
   if p.get('windows'):picks['Paper','Instrument insert','Use the actual-size sheet in Inserts.pdf. Cut backing to match.']+=1
   for c in p['controls']:
    name,bore,dia,keep,rear=spec[c['type']]
    picks['Source',name,f'Bore {bore} mm. Bezel up to {dia} mm, body up to {keep} mm across, {rear} mm deep. Check 3 mm grip.']+=1
    if c['type'] in 'EP':picks['Fit','Rotary knob','Up to 19 mm across. Use SP-D6 only with a matching shaft.']+=1
   if not front:
    picks['Source','M3 face screw','Trial length 6 mm. Verify thread engagement.']+=4
    picks['Source','Side stud pair','Check 3 mm grip and 6.9 mm trial bore. No captive flaring in plastic.']+=4
    if len(p['ports'])>1:
     assert p['rows']==12
     picks['Print','SP12-Tray','Hardware folder. Multi-port bays replace the original tray. Reuse both bars.']+=1
     picks['Source','Tray ties','2.5 mm wide, up to 1 mm thick. Four plus three per populated pair. Verify fit.']+=4+3*len(p['ports'])
    else:picks['Reuse','06_WAGO_tray','Existing single tray for D8-A only. Keep its ties and bars.']+=1
   elif stn[0]=='F':picks['Source','Lower stud pair','Confirm actual FP stud grip and receptacle.']+=4
   else:picks['Fit','M3 front hardware','Custom backing required. Check grip after measuring carrier.']+=4
   for port in p['ports']:
    if port=='A6':picks['Fit','WAGO 231-606 + 231-106/037-000','Analog plug pair on compatible 5 V axis board.']+=1
    else:picks['Fit','WAGO 231-608 + 231-108/037-000','D8 pair, four contact circuits. Code each pair separately.']+=1
  summary.append([code,stn,'installed' if p['active'] else 'alternative',p['kind'],p['fit'],p['file'],p['width'],p['height'],p['grams'],p['duration'],p['digital'],p['analog'],' | '.join(p['ports']),p['note'],' | '.join(p['refs'])])
  if front:
   w,h=p['width'],p['height'];profile=10 if h==204 else 5
   holes=pattern(p)
  else:
   w,h=122,p['height'];profile=2;holes=[(x,y,3.5,3.5,0) for x,y in screws(p)]+[(c['x'],c['y'],c['bore'],c['bore'],0) for c in p['controls']]
  sw=w if front else 149
  tpl=f'<svg xmlns="http://www.w3.org/2000/svg" width="{sw}mm" height="{h}mm" viewBox="{-sw/2} {-h/2} {sw} {h}"><g fill="none" stroke="#19363e" stroke-width=".23">'
  if not front:
   tpl+=f'<rect x="-74.35" y="{-h/2+.15}" width="148.7" height="{h-.3}" fill="#eef1ef"/>'
   for sign,y in product([-1,1],[-(p["rows"]-3)*9.525/2,(p["rows"]-3)*9.525/2]):
    tpl+=f'<circle cx="{sign*68.135}" cy="{y}" r="3.3" stroke-dasharray="1 1"/>'
  tpl+=f'<rect x="{-w/2+.12}" y="{-h/2+.12}" width="{w-.24}" height="{h-.24}" rx="{profile}" fill="white"/>'
  for x,y,a,b,cr in holes:
   tpl+=f'<g transform="translate({x} {-y})">'+(f'<rect x="{-a/2}" y="{-b/2}" width="{a}" height="{b}" rx="{cr}"/>' if cr else f'<circle r="{a/2}"/>')+'<path d="M-2 0H2M0 -2V2" stroke-width=".14"/></g>'
  (root/'Templates').mkdir(exist_ok=True)
  (root/'Templates'/(code+'.svg')).write_text(tpl+'</g></svg>')
 records.write('Manifest.csv',[['ID','Bay','Role','Function','Interface','Print once','Installed width mm','Height mm','PLA g','Estimate','Digital','Analog','Ports','Notes','References']]+summary)
 records.write('Shopping.csv',[['Stage','Component','Count','Specification']]+[[j,n,q,note] for (j,n,note),q in sorted(picks.items())])
 records.write('Channels.csv',[['Controller','Assigned inputs','Count']]+[[board,' '.join(sorted(s,key=lambda t:(t[0],int(re.search('[0-9]+',t)[0])))),len(s)] for board,s in sorted(alloc.items())])
 (root/'catalog.json').write_text(json.dumps(data,indent=1)+'\n')
 report=dict(k=k,name=families[k][0],installed=len(selected),contacts=sum(len(v) for v in alloc.values()),openings=sum(len(p.get('windows',[])) for p in data),grams=round(sum(p['grams'] for p in data if p['active'])),boards={b:len(s) for b,s in sorted(alloc.items())},shopping=[[n,q] for (j,n,note),q in sorted(picks.items())])
 (root/'summary.json').write_text(json.dumps(report,indent=1)+'\n')
 print(k,len(data),'plates',report['contacts'],'contacts',report['openings'],'windows',report['grams'],'g')
if __name__=='__main__':
 for k in families:build(k)
