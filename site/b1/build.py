"""Build B1 geometry and placement records in a scratch directory. See README."""
import os,sys,json,zlib,io,hashlib,re,itertools,zipfile,math
from pathlib import Path
from collections import Counter,defaultdict
site=Path(os.environ['SITE']);sys.path.insert(0,str(site/'phantom/r4'))
from solids import *
from shapely import affinity
from shapely.geometry import Point
def read(p):return json.loads(Path(p).read_text())
cards,bank=json.loads(zlib.decompress((site/'flight/data/bank.bin').read_bytes()))
records={m['key']:m for m in read(site/'phantom/r2/assemblies.json')}
cat=read(site/'phantom/r4/catalog.json')
data={i['id']:i for i in read('kits.json')}
changes={(a['id'],a['ref']):a for a in read('changes.json')}
mats={};groups={};stats=Counter()
def record(n,t):
 if n not in mats:
  if t is not None:Path('mesh',n+'.stl').write_bytes(binary(t))
  f=Path('mesh',n+'.stl').read_bytes()
  mats[n]=hashlib.sha256(f).hexdigest()
 return n
def start(k):
 global m,extras,extra,omit,steps,cut,buy,plan
 m=data[k]
 groups[k]=plan=dict(add=[],omit=[],steps=[],cut=[],buy=[],placements={},swap={},count=0)
 extra=plan['add'];omit=plan['omit'];steps=plan['steps'];cut=plan['cut'];buy=plan['buy']
def add(n,obj,r,pos,note,color='dark',layer=1,ink=False,qty=1,opt='Trial'):
 a=dict(file=record(n,obj),ref=r,pos=pos,note=note,color=color,stage=layer,ink=ink,qty=qty,use=opt)
 extra.append(a);return a
def cylinder(rad,length,x,y,z):
 return up(disc(rad),length).rotate((0,90,0)).translate((x,y,z))
def control_guard(c,r,x,y):
 w,h=c['w']-.5,c['h']-.5;name='Hinge-%dx%d'%(w+.5,h+.5)
 outer=rect(w,h,r=1.2);inner=rect(w-2.5,h-2.5,r=.65)
 gap=w*.4;u=h/2-1.2
 # hinge axis at 22.8 mm in installed coordinates. A gap at the rear rim allows opening.
 case=up(outer-inner,18.9)
 case-=up(rect(w+1,4.0,0,u),5.6,14)
 for sign in [-1,1]:
  L=w/2-gap/2-.3;xc=sign*(gap/2+.3+L/2)
  case+=up(rect(L,3.45,xc,u),4.2,16.6)
  case+=up(rect(1.1,4.55,sign*(w/2-.6),u-.52),4.9,13.7)
  case+=cylinder(1.7,L,xc-L/2,u,20.8)
 case-=cylinder(.92,w+2,-w/2-1,u,20.8)
 # print cover face down. Its inner hinge ear hangs from the cover in use.
 plate=up(outer-rect(w+1,4.0,0,u),1.8)
 plate+=up(rect(gap,4.6,0,u-.65),3.6)
 plate+=cylinder(1.7,gap,-gap/2,u,3.6)
 plate-=cylinder(.92,w+2,-w/2-1,u,3.6)
 plate=plate.rotate((180,0,0))
 plate=plate.translate((0,0,-plate.bounding_box()[2]))
 omit.extend([r+'-Guard',r+'-Guard-lid'])
 add(name+'-body',case,r,[x,y,2,0], 'Frame with two outer knuckles. Axis toward the upper label.','red',3)
 # store printable geometry oriented with the flat lid on the bed
 lid=plate.rotate((180,0,0));lid=lid.translate((0,0,-lid.bounding_box()[2]))
 add(name+'-lid',lid.mirror((0,1,0)),r,[x,y,26.4,0,180],'Flat face to bed. Fit the middle knuckle between the two ears.','red',4)
 buy.append(['Trial',1,'Ø1.5 mm smooth pin and removable keeper',r+' · retain at both ends after the swing check. Use a purchased locking guard for a working toggle.'])
 cut.append([r,1,'Hinge pin stock',f'Ø1.5 mm × {w+3:g} mm trial. Check end clearance.'])
 stats['guards']+=1
def remote():
 if not m['remote']:return
 n=m['remote']
 a=rect(108,36,r=3)
 for side in [-1,1]:
  a-=disc(1.8,40*side,0)
  for sign in [-1,1]:
   a-=disc(1.8,48*side,12*sign)
   a-=rect(4,3,29*side,8*sign,.6)
 a-=rect(42,9,r=2)
 add('Remote-SP24',up(a,3),'PCB',None,'Mount on an independent backboard. One carrier per remote board. Keep insulation and tie-downs on both sides.','mint',-4,False,n)
 add('Remote-post',up(ring(3.6,1.75),8),'PCB',None,'Use two per remote board on the 80 mm pair.','ivory',-3,False,n*2)
 buy.extend([['Inputs',n*2,'M3 × 18 mm insulated through sets', 'Remote PCB posts. Check nut engagement.'],['Inputs',n*4,'M3 fixing sets for remote carrier','Length follows backboard thickness.'],['Inputs',n*2,'Insulating 2.5 mm cable ties','Pair per remote board. Leave access for the keyed mates.']])
 cut.append(['PCB',n,'Remote backboard drill pattern','96 × 24 mm centers, four Ø3.6 mm holes per carrier. Reserve 108 × 36 mm plus loom space.'])
 steps.append(['Mount the remote boards',f'Place {n} separate carrier(s) on a supported backboard outside the switch sweep. Use the four corner holes for the support and the two 8 mm posts on 80 mm centers for each SP24-A. Tie the leads near the slot. Mark each board by its wiring sheet number.'])
 stats['boards']+=n
def tomcat(k,a):
 start(k);remote()
 if k in ['vdi','hsd']:
  w,h=(121,122) if k=='vdi'else (124,138)
  cut.append(['C01',1,'Unpowered gauge',f'{w} × {h} × 8 mm max, R{6 if k=="vdi"else 15} mm. Check the actual cable exit.'])
  steps.append(['Check the display pack','Use the printed bay and rear cover with a removable card. Center the card with the printed edge shims. Keep all wires clear of the display edge. Remove the card before fitting any donor.'])
  add('Display-shim',up(rect(18,6,r=.8),.8),'C01',None,'Optional flat gauge packers for card thickness under 7 mm. Install in pairs on the rear face.','ivory',-1,False,4,'Gauge')
  if k=='vdi':
   cut.append(['C06–08',6,'Key diffuser','Trace each half of 11-Twin-lens on 0.3 mm translucent sheet. Keep the two legends separate.'])
  return
 if a['mounts']:
  d=a['mounts'][0][0]-a['mounts'][0][2]
  wing=up(rect(22.5,13,-6.25,0,1)-disc(1.8)-disc(3.45,-d,0),3)
  for i,(x,y,s) in enumerate(a['mounts']):
   r='P%02d'%(i+1);omit.append(r+'-Spacer')
   add('Wing-rail',wing,r,[x,y,-6,180 if x>73 else 0],'Large opening outboard. Pair with 25 mm spacer.','mint',-1)
   add('Wing-spacer',up(ring(3.4,1.8),25),r,[x,y,-31,0],'25 mm plus 3 mm wing preserves the original 28 mm spacing.','dark',-2)
  steps.append(['Seat the four wings','Keep the Ø6.9 mm bores outboard. Rotate right wings 180°. Use one 3 mm wing and one 25 mm spacer on each M3 axis. Check stud grip and the purchased socket independently. Support the trial separately.'])
  stats['wings']+=4
 bycode={i['code']:i for i in a['pieces']}
 def sectionof(code):
  return C.even_odd([np.asarray(u)for u in bank[bycode[code]['shape']]['paths']])
 for j,c in enumerate(a['controls']):
  ref='C%02d'%(j+1);x,y=c['x'],c['y'];q=c['hole'];t=c['t'];r=ref
  if (k,r)in changes:
   ch=changes[k,r];omit.extend(ch['replace'])
   isknob=ch['type']=='Knob';src=bycode[ch['replace'][1 if isknob else 0]]
   add(ch['files'][0][0],None,r,[x,y,src['z'],c['a']if isknob else 0],f'{ch["name"]} · raised index or reading. Contrast above {ch["base"]:g} mm.','dark',src['stage'],True)
   if isknob:add('Pin-6mm',None,r,[x,y,-4.8,0],'Insert shoulder from rear. Check release before bonding.','steel',-1)
   if t=='dial':
    add(ch['files'][1][0],None,r,[x,y,-16,0],'Center between the rear stop and dial. Keep adhesive on the rim.','dark',-1)
    cut.append([r,1,'Optional flat cover',f'Ø{q[0]-1:g} mm × 0.5 mm clear sheet on top of the ring. Check pointer clearance.'])
    if any(p.startswith(r+'-Pointer') for p in bycode):
     add('Dial-cap',up(disc(2.45)-disc(1.12),1.6)+up(disc(2.45),.9,1.5),r,[x,y,4,0],'Trial cap. Trim the purchased 2 mm pin to end below its crown.','steel',4)
   stats[ch['type']]+=1
  elif t=='guard':control_guard(c,r,x,y)
  if r+'-Stem'in bycode and r+'-Stem'not in omit:
   stem=min(q[0]/2-.4,2.6)
   # Rear static capture around the original trial shank. Do not obstruct neighbouring contacts.
   washer=disc(q[0]/2+.8)-disc(stem+.18)
   add('Keeper-'+str(q[0])+'mm',up(washer,2),r,[x,y,-5,0],'Slip over the rear stem. Retain with removable adhesive for a fixed sample only.','ivory',-1)
  if r+'-Backer'in bycode:
   w,h=q
   flange=rect(w+1.6,h+1.6,r=.75)-rect(max(1,w-3),max(1,h-3),r=.45)
   # backer is flush to z=-5, carrier rear is at -3. Add shoulder and back stop.
   rim=rect(w+1.6,h+1.6,r=.75)-rect(w+.16,h+.16,r=.6)
   stop=up(flange,1.3)+up(rim,2.15,1.15)
   add('Stop-'+str(w)+'x'+str(h),stop,r,[x,y,-6.3,0],'Fit around backer from behind. Seat on rear of the carrier. Bond outside the aperture.','dark',-2)
   if t in ['lamp','bank','fault','screen']:
    cut.append([r,1,'Clear or diffusing insert',f'{w-1:g} × {h-1:g} mm × 0.3 mm inside lip. Check radii on the print.'])
 if any(i['file'].startswith('Hinge') for i in extra):
  steps.append(['Fit the moving cover','Print the lid flat. Place the center knuckle between the frame ears, slide in the pin and check the upper clearance by hand. Use a removable keeper for the fit trial. A live switch requires positive retention.'])
 if any(i['file'].startswith('Stop-') for i in extra):steps.append(['Retain the window inserts','Lay the marked side forward. Fit the printed shoulder over the rear of each insert. Check edge clearance, then tack the flange to the rear of the carrier. Leave the aperture clear.'])
 if any(i['file'].startswith('Keeper-') for i in extra):steps.append(['Capture the static stems','Fit the rear keeper rings before fitting the bridge. Temporarily secure the stem, tip and head contacts. Use the purchased device and its nut for a working control.'])
if __name__=='__main__':
 for k,a in cards.items():tomcat(k,a)
 print(stats)
 Path('t-record.json').write_text(json.dumps(groups))
