import sys
from pathlib import Path
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src.parent/'b2'))
from ledger import *
from paper import guide
from records import book,enrich,slicelog
from pack import archive,table,mesh
lookup=read(site.parent/'quality/a10cii-controls.json')
bridge='https://github.com/landre-cerp/WCtrlDcsBiosBridge/wiki/A-10C'
radio='https://forum.dcs.world/applications/core/interface/file/attachment.php?id=325310&key=c91d66f4e446c1c3c9fb7839e4f0f532#page=9'
def caveat(b):
 if b in ('CDU_NA1','CDU_NA2'):return 'Blank spare. Leave unbound.'
 if b in ('UFC_COM_SEC','UFC_IFF','UFC_ECCM','UFC_IDM'):return 'Inactive in the radio supplement. Leave unbound.'
 if b=='UFC_COM2':return 'Depends on radio configuration. Leave unbound pending test.'
 if b=='UFC_MASTER_CAUTION':return 'Input only. Lamp and driver unverified.'
 if b.endswith(('_CON','_DSP','_SYM')):return 'No function per handbook. Leave unbound.'
 if b.endswith('_ADJ'):return 'Depends on selected display page. Verify in DCS.'
 if b.endswith('_PWR'):return 'NT at center. Simulated selection only.'
 return 'Test binding and response in DCS.'
def records(m):
 prop=produce(m);k=m['id'];path=out/(k+'.json');a=read(path);s=a['sheets']
 rows=s['Reference']=[['Ref','Source ID','Actuator','Scope']]
 actions=s['Checks']=[['Ref','DCS-BIOS','Direction','Host','PCB','Signal pad','COM pad','Contact','Return','Meter','Host cycle','DCS','Note']]
 for c,row in zip(m['controls'],s['Controls'][1:],strict=True):
  ref=c['ref'];b=c['bios']
  if c['type']=='S':row[2]='Rocker'
  if c['type']=='R':row[6]='OFF / NT / DAY'
  rows.append([ref,b,lookup['controls'][b],caveat(b)])
  leads=[z for z in m['wires'][1:]if z[1]==ref and z[2]!='OPEN']
  ret=leads[1]
  for l in leads[::2]:
   assert l[0]==ret[0]and ret[2]=='COM'
   actions.append([ref,b,l[2],l[6],l[0],l[3],ret[3],l[5],ret[5],'Pending','Pending','Unbound'if 'unbound'in caveat(b)else 'Pending',caveat(b)])
 steps=s['Assemble'];end=steps.pop()
 def step(n,v):steps.append([len(steps),n,v])
 step('Check each direction','With the loom disconnected, test each signal and its listed common in Checks. One throw closes at a time. Release to neutral and check that both are open. Check adjacent pins and repeat at the far end. Stop on any unexpected reading.')
 if m['group'] in ('LMFD','RMFD'):
  step('Check bezel order','Face the display. Count OSB 1 to 5 across the top, 6 to 10 down the right, 11 to 15 right to left, then 16 to 20 up the left. Check all five rocker pairs. For the maintained selector, OFF closes only OFF, NT opens both and DAY closes only DAY. Verify center sensing on the controller. Never route supply power through this selector.')
 if m['group']=='CDU':
  step('Try an existing CDU first','A WINCTRL or WINWING MCDU, PFP3N, PFP7 or PFP4 is an alternative to this entire build. Check the community WCtrlDcsBiosBridge A-10C page. Connect by the device’s own interface. Keep its electronics off the WAGO input harness. Verify ten display lines, map the keys separately in DCS and disable both bridge key forwarding and performance pages for direct bindings. If you enable forwarding, remove the matching DCS bindings to avoid duplicate entries. Confirm every rocker, legend and missing action. No drop-in bracket or native compatibility is assumed.')
  step('Measure before fitting','Measure case width, depth, cable bend and access. Mock up an independent support above the AAP on the right console. Check hand travel, removal and exit with the MFCD in place. Record interference before ordering hardware.')
  s['Buy'].append(['Buy instead',1,'WINCTRL MCDU or PFP device','Optional whole-unit substitute. Skip the DIY face and switch order. Verify exact model, software, bindings and separate support first.'])
 if m['group']=='UFC':step('Verify the added keys','Confirm COM1, COM SEC, IFF, COM2, ECCM and IDM against the installed radio version. The master caution key has a contact only. Verify illumination independently before designing a driver.')
 step('Log simulator evidence','Record the host controller, firmware, DCS build and variant. Map one input at a time. Compare the observed cockpit action, release, adjacent controls and reconnection. Leave inactive and reserved controls unbound. Record failures before proceeding.')
 step(end[1],end[2])
 if m['group']=='CDU':
  early=[r for r in steps if r[1] in ('Try an existing CDU first','Measure before fitting')]
  steps[2:]=early+[r for r in steps[2:]if r not in early]
  for i,row in enumerate(steps[1:],1):row[0]=i
 enrich(a,m)
 book(a,out)
 save(path,a)
 print(guide(prop))
 return prop
def package(m):
 k=m['id'];a=read(out/(k+'.json'));p=read(D/k/'record.json');dest=Path('review');dest.mkdir(exist_ok=True)
 name=dest/a['kit']
 with archive(name)as z:
  z.writestr('START.txt','PASSIVE DESIGN REVIEW • B3 • '+k+'\nUnpowered fit study. B2 remains on hold. Use HG-Q first. Read H2C.csv for individual print settings before slicing. Never run generated machine code from these checks. No physical build, donor transfer, live signal, display, DCS or installed cockpit claim. Do not order from these files. The .stl and .3mf routes are alternatives. Use one only.\n'+a['note']+'\nRead the PDF and compare Reference.csv before evaluating. All contact and DCS results in Checks.csv start unverified.\n\nEagle Dynamics · figs. 82, 134, 205\n'+m['source']+'\nARC-210 addendum, p. 9\n'+radio+'\nDCS-Skunkworks DCS-BIOS · functional identifiers and types\n'+lookup['source']+'\nOptional community bridge · landre-cerp\n'+bridge+'\n')
  z.write(site.parent/'LICENSE','LICENSE')
  for folder,ext in [('guides','.pdf'),('bom','.xlsx')]:z.write(out/folder/(k+ext),k+ext)
  for n,t in a['sheets'].items():z.writestr(n+'.csv',table(t))
  for n,t in p['parts'].items():
   content=mesh(t['hash'])
   assert hashlib.sha256(content).hexdigest()==t['hash']
   z.writestr('Print/'+n+'.stl',content)
  z.writestr('Placements.csv',table([['Plate','Part','Ref','X mm','Y mm'],*p['placed']]))
  files=sorted((D/k).glob('*.3mf'))
  for path in files:z.write(path,'Print/Plates/'+path.name)
  z.writestr('Slicing.csv',table(slicelog(files)))
  z.writestr('Model.json',json.dumps(a,ensure_ascii=False))
  for path in sorted(Path('FirstFit').glob('*')):z.write(path,'FirstFit/'+path.name)
  for ext in ['.kicad_pcb','.step','.pdf']:
   f=d/'pcb'/('SP24-A'+ext);z.write(f,'PCB/'+f.name)
 with zipfile.ZipFile(name)as z:assert not z.testzip() and len(z.namelist())==len(set(z.namelist()))
 print(name.name,name.stat().st_size)
if sys.argv[-1]=='pack':
 for m in data:package(m)
else:save(out/'list.json',[records(m)for m in data])
