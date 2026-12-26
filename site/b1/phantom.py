"""Make R4-derived B1 dials, overlays and mount parts. Coordinates are millimeters."""
from build import *
import build as base
from verify import loadraw,check
from functools import lru_cache
@lru_cache(64)
def orig(n):
 f=source.read(k+'-R4/STL/'+types[n]+'/'+n+'.stl')
 a=trimesh.load_mesh(io.BytesIO(f),file_type='stl')
 return M(md.Mesh(a.vertices.astype(np.float32),a.faces.astype(np.uint32))).translate((0,0,-a.bounds[0,2]))
def tray(t):
 return {'ALT':[(-46,2),(-16,2),(41,-26)],'BDHI':[(31,0)],'HSI':[(-29,-72),(29,-72)],'FUEL':[(0,-31)],'ILS':[(0,74)]}.get(t,[])
def update(k,m,a):
 start(k)
 p=groups[k];buy=p['buy'];cut=p['cut'];steps=p['steps'];loc=p['placements']
 bodies=[]
 def pose(n,x,y,z,angle=0,color='dark',stage=1):
  loc[n]=[x,y,z,angle,color,stage]
 def new(n,t,r,x,y,z,note,color='light',angle=0,stage=1,ink=False):
  add(n,t,r,[x,y,z,angle],note,color,stage,ink)
 def tip(n,q,r,l,x,y,z,angle,color):
  f=disc(2.55)+poly([(-1.22,3.5),(-1.22,-l+4),(0,-l),(1.22,-l+4),(1.22,3.5)])
  new(n,up(f-disc(1.2),.8),r,x,y,z,'Separate '+q+'. Check the hub on a 2 mm trial pin. Space above the previous hand.',color,angle+180,3)
 if k=='FP-04':
  for old,n,h,*_ in read('adi.json'):
   p['swap'][old]=record(n,None)
  # line up four thin cue sheets above the cut lens, centered on the globe datum
  cut.append(['C01',1,'Transparent base disc','Ø111 mm × 1 mm, per ADI R1. Check flange seating.'])
  cut.append(['C01',3,'Clear cue sheet','Ø88 mm × 0.5 mm. Center on globe datum. Keep the trim wheel clear.'])
  new('ADI-landing',up(ring(44.7,42),1), 'C01',0,3,8.5,'Center on the clear outer disc. Seat the first overlay here.','dark')
  for j in range(2):new('ADI-layer',up(ring(44,42),1.5),'C01',0,3,10+j*2,'Between successive clear cue sheets. Use two.','dark',stage=2+j)
  for n,x,y,z,c,i in [('Pitch-bar',0,3,10,'gold',2),('Bank-bar',0,3,12,'gold',3),('Fixed-wing',0,3,14,'light',4),('Failure-flag',19,23,14,'red',4)]:
   pose('C01-'+n,x,y,z,0,c,i)
  steps.append(['Stack the ADI cues','Print the engraved hemispheres equators down, contrast-fill the grooves and align the meridians. Use the ADI R1 mechanical order. Center the landing ring on the cover 3 mm above the frame center. Fit the three clear cue sheets with one layer ring between each pair. From rear to front fit pitch, bank, then fixed wing with flag 19 mm right and 20 mm up. Retain the static cues with clear removable film.'])
  stats['ADI']=1
 clock=k in ('FP-30','WS-09')
 if clock:
  steps.append(['Fit the clock','Use A1, A2, A3, C01-Static-watch and A5 through A7. Fit crown and pusher inverted into the sockets. Use the two M3 clock fasteners. Skip the A4 blank and loose hands for this fixed route.'])
 for j,c in enumerate(a['controls']):
  r='C%02d'%(j+1);f=r+'-';t=c['s'];typ=c['t']
  if typ=='guard':
   x,y=c['x']-m['w']/2,m['h']/2-c['y']
   # Replace the old floating cover gauge with a captive lid trial.
   control_guard(c,r,x,y)
   del p['omit'][-2:]
   p['omit'].append(f+'Hinged-cover')
   steps.append(['Fit the guard','Dry-fit the frame above the switch using two 2 mm support rails. Align the center ear with the side ears. Fit and retain the trial pin. Check full travel. Use a locking commercial guard for operational switches.'])
   for side in [-1,1]:
    new('Guard-rail',up(rect(1.25,22,r=.35),2),r,x+side*6.08,y,0,'Support the hinged frame along both edges.','red')
  if typ=='lamp':
   cut.append([r,1,'Diffusing film',f'{c["hole"][0]-.8:g} × {c["hole"][1]-.8:g} mm inside light well. Match the printed corner radii.'])
  if typ in ['window','counter','screen']:
   if k=='FP-62':cut.append([r,1,'Clear combiner','Trace the available combiner between the printed side clamps before cutting. Use the reticle only for alignment.'])
   else:
    w,h=c['hole']
    cut.append([r,1,'Window',f'{w-.8:g} × {h-.8:g} mm × 0.3 mm clear sheet. Test on scrap.'])
    # hold the removable 1.6 mm readout behind the aperture, without blocking the rear mask.
    add('Window-saddle',up(rect(8,4,r=.6),1.2),r,None,'Pair of removable retaining tabs for the fixed readout. Attach across the rear mask edges with removable film, away from mounting hardware.','dark',-2,False,2)
    if k in ('PH-compass','WS-bow'):
     new('Sync-needle'if k=='PH-compass'else 'Compass-line',up(rect(1.1,min(12,h-1),r=.3),.8),r,c['x']-m['w']/2,m['h']/2-c['y'],3,'Affix to clear stock as a static reference mark.','gold')
  if typ!='dial' or t in ('ADI','CLOCK'):continue
  radius=c['hole'][0]/2;x,y,z,_=m['poses'][f+'Turned-bezel']
  wall=5 if k.startswith('WS-') else 4
  cut.append([r,1,'Flat clear cover',f'Ø{radius*2:g} mm × 0.3 mm. Seat on Ø{radius*2-1.26:.1f} mm shoulder inside Ø{radius*2+.36:.1f} mm lip. Trace first. Omit retaining-land option.'])
  if t in 'RPM EGT FLOW NOZZLE OIL HYD BOOST AIR TRIM G CABIN PSI OXY AOA VVI'.split():
   clip=up(rect(4.9,2.8,r=.45),.9)+up(disc(.87),.55,.84)
   for sign in [-1,1]:
    new('Bezel-clip',clip,r,x,y+sign*(radius+.73),wall+.6,'Set one tab at 12 and one at 6. Bond the outer portion to the bezel only.')
    stats['clips']+=1
  if tray(t):
   for i,(u,v) in enumerate(tray(t),1):
    group=f+'Counter'+str(i)+'-'
    for n,(ox,oy,oz,_)in m['poses'].items():
     if n.startswith(group):
      pose(n,ox+u*radius/100,oy+v*radius/100,round(oz+1.98,2),0,'dark'if n.endswith('-tray')else 'digit',-1 if n.endswith('-tray')else 0)
   steps.append(['Locate '+r+' number trays','Seat the trays on the raised static face at the offsets on the Assemble sheet. Back flat against the relief. Place each digit in its numbered slot and secure with removable film. Check all pointers before closing the lens.'])
   stats['traysets']+=1
  hands=[n for n in types if re.fullmatch(re.escape(k+'-'+r)+r'-H\d+',n)]
  for i,n in enumerate(sorted(hands)):
   vernier=t in ['RPM','EGT'] and i==0
   u,v=((-radius*.28,radius*.32) if t=='RPM'else (radius*.3,radius*.33))if vernier else (0,0)
   ang=[44,-55,116][i]
   if k=='WS-01B' and r=='C02':
    # Shorten only the distal end. Leave the hub and bore unchanged.
    def shorten(v):
     v=v.copy();v[:,1]-=np.maximum(v[:,1]-10,0)*.042
     return v
    p['swap'][n]=record('WS-01B-Airspeed',orig(n).warp_batch(shorten))
   pose(n,x+u,y+v,-2.9+1.25*i,ang,['light','gold','red'][i],i+1)
  if hands:
   buy.append(['Static dial',1+int(t in ('RPM','EGT')),'Ø2 mm test pin, washers and removable stops',r+' · use a separate adhesive pivot for a vernier. Verify each hand bore.'])
   new('Arbor-cap',up(ring(2.5,1.15),1.35)+up(disc(2.5),.9,1.29),r,x,y,1.4,'Short center cap. Trim the pin and verify lens clearance.','steel',stage=4)
  if k=='WS-01A' and r=='C02':tip('Thousands-hand','thousands hand',r,24,x,y,-1.6,-66,'light')
  if k=='FP-01':tip('Threshold-hand','threshold index',r,32,x,y,-1.6,-90,'gold')
  if t=='HSI':
   tip('Course-arrow','course arrow',r,55,x,y,-1.6,-35,'gold')
   new('Heading-bug',up(poly([(-5,0),(5,0),(5,-4),(2,-4),(0,-1),(-2,-4),(-5,-4)]),1),r,x+22,y+53,-4,'Fit to the compass scale at the selected heading.','gold')
   pose(f+'Aircraft-symbol',x,y,.14,0,'light',3)
   pose(f+'Course-bar',x-8,y,-4.35,0,'light',1)
  if t=='COMPASS':
   new('Compass-index',up(rect(1.2,23),1.1),r,x,y,-4,'Fit on a clear overlay over the printed heading scale.','gold')
  if t in ('STBY','ATT'):
   new('Bank-datum',up(poly([(-3,0),(3,0),(0,-5)]),1.2),r,x,y+radius*.83,-3.5,'Attach to the inside of the cover at the neutral bank reference.','gold')
   pose(f+'Horizon-Sky',x,y,-6.46,0,'sky',-1)
   pose(f+'Horizon-Ground',x,y,-6.46,0,'earth',-1)
   pose(f+'Aircraft-datum',x,y,-3,0,'light',1)
  if t=='TURN':
   pose(f+'Slip-channel',x,y-radius*.39,-5,0,'light',-1)
   buy.append(['Static dial',1,'Ø5 mm ball sample',r+' · secure in the slip channel for static display.'])
  if t=='KNOTS':pose(f+'Mach-ring',x,y,-5.7,0,'light',-1)
  for i,o in enumerate([q for q in m['outputs']if q[1]==r and q[3]=='Flag']):
   label=o[4].upper().strip()
   n='Flag-'+re.sub('[^A-Z0-9]+','-',label)
   add(n,relieved(rect(13,5.5,r=.7),1.2,word(label,11,3.5)),r,None,'Loose indication. Set on the outside of the cover with removable clear film. Keep the shaft and hand sweep free.','red',4,True,1,'Option')
   stats['flags']+=1
 if any(c['t']=='dial'and c['s']not in ['CLOCK','ADI']for c in a['controls']):
  steps.append(['Close the dial','Use the turned bezel, cell, raised scale and rear stop. Align hands as shown in the print view. Test the clear sample on the inner shoulder. Secure with removable clear film. Use the B1 lens size instead of earlier reference stock. Check pointer sweep and remove any interference before installing.'])
 for n,(x,y,z,rx)in m['poses'].items():
  if types[n]in ('Detail','Dial') and n.startswith('C'):
   bodies.append([n,orig(n).rotate((rx,0,0)).translate((x,y,z)),False])
 for n,(x,y,z,rz,*_) in loc.items():
  bodies.append([n,(loadraw(p['swap'][n]) if n in p['swap'] else orig(n)).rotate((0,0,rz)).translate((x,y,z)),True])
 for i in p['add']:
  if i['pos']:
   x,y,z,rz,rx=(i['pos']+[0])[:5];bodies.append([i['file'],loadraw(i['file']).rotate((rx,0,rz)).translate((x,y,z)),True])
 return check(k,bodies)
if __name__=='__main__':
 issues=[]
 for k,m in cat['modules'].items():
  types={q[1]:q[4]for q in m['parts']}
  orig.cache_clear()
  with zipfile.ZipFile('phantom/'+k+'-R4.zip')as source:
   issues+=update(k,m,records[k])
 print(stats,'collisions',len(issues),issues[:14])
 Path('phantom-hits.json').write_text(json.dumps(issues))
 Path('p-record.json').write_text(json.dumps(groups))
