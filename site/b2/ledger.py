from catalog import *
import hashlib,math,re,numpy as np
from collections import Counter
out=Path(os.environ.get('SNAP_RECORDS',site/'b2/data'));out.mkdir(exist_ok=True)
D=Path(os.environ.get('SNAP_BEDS','plates'))
data=[read(f)for f in sorted(Path('build').glob('*.json'))]
base='https://github.com/robgrady/snappanel/releases/download/build-b2/'
def save(f,m):f.write_text(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n')
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def produce(m):
 k=m['id'];p=read(D/k/'record.json')
 q=p['parts'];count=len(p['placed'])
 assert Counter(a[1]for a in p['placed'])==Counter({n:v['qty']for n,v in q.items()})==Counter(row[0]for row in m['poses'])
 for n,t in q.items():assert t['qty']==len(t['refs'])
 jobs=[];grams=0;warnings=[]
 for file,num,span in p['plates']:
  z=read('slices/'+file+('-H2C' if m['kind']=='B3' else '-OrcaSlicer')+'.json')
  assert z['ok']and z['sha256']==digest(D/k/(file+'.3mf')),file
  grams+=float(z['grams']);jobs.append([file,num,span,float(z['grams']),z['time']])
  if z['warnings']:warnings.append(file+' '+str(z['warnings']))
 checks=m['wires'];active=[row for row in checks[1:]if row[2]!='OPEN']
 ports={row[5].split(' · ')[0] for row in active}
 refs={row[1]for row in active}
 for c in m['controls']:
  if c['type']not in ('H','L'):
   assert c['ref']in refs and len([row for row in active if row[1]==c['ref']])>=2,(k,c)
 if k=='rio-ptid':
  assert [c['label']for c in m['controls'][:20]]==['PB%02d'%i for i in range(1,21)]
  assert len(ports)==9 and len({r[6]for r in active if r[2]=='NO'})==20
 if k=='rio-ptidaux':assert len({r[6]for r in active if r[2]=='NO'})==3
 qty=math.ceil(grams*.12)*10
 buy=[['Route','Qty','Item','Use / check'],['Print',qty,'PLA allowance (g)','Estimate plus 20% rounded up to 10 g. Add contrast paint or filament.'],['Fit',1,'Removable mounting film','For static trial parts only. Keep switches free.'],*m['buy']]
 cut=[['Ref','Qty','Stock / operation','Measure before cutting'],['Frame',1,'Mating support','Allow '+str(round(m['w'],1))+' × '+str(round(m['h'],1))+' mm for the face. Mark from the actual print and check edge clearance.'],*m['cut']]
 steps=[['Step','Task','Method']]
 def step(t,v):steps.append([len(steps),t,v])
 step('Identify the module',m['air']+' • '+m['seat']+' • '+m['bay']+' • '+k+'. '+m['note'])
 step('Print a test piece','Check the smallest post, socket or hole before committing to all '+str(len(jobs))+' plates. Open 3MF in mm at 100%. Check bed exclusions. Use STLs for a different bed and keep all mating parts at full size.')
 step('Finish the face','Use the Print quantities once. Support overhanging key shoulders, switch collars and D sockets as needed. Inspect the first layer and fine legends. Top plate numbers give the base height in mm for a color change. Remove supports and dry fit before painting.')
 if m['rows']or k in ('HG-tacan','HU-tacan'):
  step('Attach the wings','From behind, place the two wings on 126.5 mm centers with the small pilots inward. Rotate the left wing 180° in plane. Check M3 threads on a spare first. Fit four screws through the face. Check the stud gauge against both rails.')
 elif k=='VP-misc':step('Slide in the face','Mount the two opposing rails to a separate support. Try the face from the open end and fit removable stops. Check all edge clearances and retention before installing controls.')
 else:step('Transfer the mount','Align the face on an independent frame. Transfer the holes in Mount to a test piece. Verify screw grip, edge margins, access and support. Check rear space through the full control travel before cutting the final support.')
 if m['windows']:
  step('Build the inserts','Match the printed scales to Windows. Insert the narrow side through the rear of the face until the flange seats. Align each separate rim on the front. Secure with removable film. Trim optional lens stock to suit.')
  if any(v['hands']for v in m['windows']):step('Stack the pointers','Insert each pivot from the back. Fit the base shim, then Hand 1 and any additional hands in numerical order with thin shims between them. Check free sweep and mark a reference angle before retaining the tip.')
  step('Select a live route','Keep the printed inserts for the fit trial. For a live screen remove its insert and support the donor on the frame. For a moving dial retain the scale and adapt the hub to the movement. Use a separate driver, power and data connection for either route. Check travel, heat and service access.')
 if m['controls']:
  step('Populate the face','Use Controls and Positions. Fit printed keys, toggle stems and trial pins to their matching references. Align each indexed grip to its flat. Test finger access. Exchange the dummy stems for actual switches or matched shafts before wiring. Keep the printed dials.')
 if m['boards']:
  step('Support the boards',f"Install {m['boards']} SP24-A carrier(s) on a separate backboard. Use the 96 × 24 mm fixing pattern and two 8 mm posts on 80 mm centers per board. Keep the solder joints clear. Secure the tails at the tie slots.")
  if any('Tray'in n or 'tray'in n for n in q):step('Fit the plug tray','Place the two support bars on the rig. Secure all four corners. Keep plug release and cable bends accessible. Trial mate one keyed pair at a time.')
  step('Wire by reference',f"Disconnect all power. Identify each switch terminal with a meter. Use Wiring to solder each lead at J1 and its separate plug tail at the matching J2 on the stated board. Label {len(ports)} plug pair(s). Insulate unused pins. Keep analog, contact and display circuits separate.")
  if m['kind']in ('PTID','Layout','B3'):step('Map host inputs','Each D8 has four signal and return pairs. Shared-contact groups take one common on the first return only. Leave OPEN pins isolated. Use compatible common-return input banks. Names refer to proposed logical inputs, so record actual controller terminals and bindings before use.')
  if k=='rio-ptid':
   step('Check all 20 keys','Face the screen. Start at top right and go down PB01–07. Move right to left across PB08–13, then up the left PB14–20. With power off meter every NO and COM pair. Verify release and all neighbors. PB20 is MENU on TAC. Use the online button check with a mapped gamepad.')
   step('Check the upper controls','Bank PTID-2 handles six NAV detents, two encoder pairs for brightness, one for contrast and four PWR detents. PWR is a simulated selector only. Never switch display power through the dry contacts. Confirm each detent and both encoder directions independently.')
  if k=='rio-ptidaux':step('Check the three keys','Meter TCS, JAM STROBE and LAUNCH ZONE separately on AUX-1. Keep the FAULT lens unpowered. Check that no other pair closes on each press.')
  step('Check continuity','Meter from the device terminal through both solder points to the unplugged rig connector. Test press, release, throws and quadrature as applicable. Check adjacent pins for shorts. Verify host compatibility and record actual pin assignments before powered testing.')
 step('Record the trial','Check reach, line of sight, removal, cable slack and cockpit entry on your rig. Record the printed revision and measured clearances. Log fit, electrical tests and simulator bindings as separate results.')
 region=m['bay'];rev=m['kind'];props=dict(id=k,air=m['air'],seat=m['seat'],name=m['name'],region=region,rev=rev,kit=('B3-'+k+'.zip' if rev=='B3' else base+'B2-'+k+'.zip'),url=(m['source'] if rev=='B3' else 'https://robgrady.github.io/snappanel/bench/#'+k),count=count,plates=len(jobs),grams=math.ceil(grams),ports=len(ports),b2=rev!='B3',assigned=m.get('assigned',''))
 sheets=dict(Print=[['Qty','STL name','Ref','Size (mm)','Fit / finish']]+[[t['qty'],n,', '.join(t['refs']),t['size'],t['note']] for n,t in q.items()],Buy=buy,Cut=cut,Assemble=steps,Plates=[['Plate','Copies','Span (mm)','PLA (g)','Estimate'],*jobs])
 if m['controls']:sheets['Controls']=[['Ref','Function','Actuator','X mm','Y mm','Bore mm','Detail']]+[[c['ref'],c['label'],dict(T='Toggle',S='3-position',E='Encoder',P='Pot',D='Dual',K='Key',B='Button',R='Selector',L='Lamp',G='Guarded',H='Inert')[c['type']],round(c['x'],1),round(c['y'],1),c['bore'],' / '.join(c.get('positions',[]))or c.get('sub','')] for c in m['controls']]
 if active:sheets['Wiring']=checks
 if m['windows']:sheets['Windows']=[['Ref','Marking','Center X mm','Center Y mm','Width mm','Height mm','Hands']]+[[v[t] for t in ['ref','name','x','y','w','h','hands']]for v in m['windows']]
 if m['mounts']:sheets['Mount']=[['Hole','X mm','Y mm','Diameter mm']]+[[i,*[round(v,1)for v in a]]for i,a in enumerate(m['mounts'],1)]
 sheets['Positions']=[['Ref','Part','X mm','Y mm','Z mm','Angle °','Assembly']]+[[ref,n,round(x,2),round(y,2),round(z,2),round(rot,1),'Service'if service else 'Face']for n,x,y,z,rot,stage,col,layer,ref,service in m['poses']]
 if warnings:sheets['Slicer']=[['Plate','Review']]+[[i,s]for i,s in enumerate(warnings,1)]
 save(out/(k+'.json'),dict(**props,sheets=sheets,poses=m['poses'],source=m['source'],note=m['note'],width=m['w'],height=m['h']))
 return props
if __name__=='__main__':
 assert len(data)==142
 items=[produce(m) for m in data]
 save(out/'list.json',items)
 print(len(items),sum(v['plates']for v in items),sum(v['count']for v in items))
