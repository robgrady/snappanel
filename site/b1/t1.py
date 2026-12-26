"""SnapPanel T1 local dial study. Run in scratch with SITE pointing at the SnapPanel site directory."""
import os,sys,zlib,json,math,hashlib,re,io,itertools
from pathlib import Path
site=Path(os.environ['SITE'])
sys.path.insert(0,str(site/'phantom/r4'))
from solids import disc,ring,rect,poly,combine,up,binary,word,C,M,np,md,trimesh
from shapely.geometry import Polygon
from shapely.affinity import translate,rotate
cards,geo=json.loads(zlib.decompress((site/'flight/data/bank.bin').read_bytes()))
paint=(site/'flight/paint.js').read_text()
cfg={i or j:(nums.split(),name,float(st),float(span)) for i,j,nums,name,st,span in re.findall(r"(?:'([^']+)'|([A-Z]+)):\['([^']*)','([^']*)',(-?[\d.]+),([\d.]+)\]",paint)}
root=Path('mesh');root.mkdir(exist_ok=True)
def tx(s,x,y,w,h):
 return word(str(s),w,h).translate((x,y))
def line(x,y,u,v,t):
 return rect(math.hypot(u-x,v-y)+.1,t).rotate(math.degrees(math.atan2(v-y,u-x))).translate(((x+u)/2,(y+v)/2))
def stroke(points,t):return combine(line(*p,*q,t)for p,q in zip(points,points[1:]))
def ink(s,D):
 # XY origin at centre, Y toward 12 o'clock. Match T1 station data, adapt stroke widths for printing.
 u=D/100; l=[]
 def t(v,x,y,w,h):l.append(tx(v,u*x,u*y,w*u,max(1.95,h*u)))
 def st(pts,width=.62):l.append(stroke([(u*x,u*y) for x,y in pts],width))
 if s in cfg:
  symbols,title,start,ran=cfg[s];n=len(symbols)*5
  for i in range(n):
   major=i%5==0;a=start+i*ran/n
   l.append(rect(max(.52,u*.85)if not major else max(.82,u*1.55),u*(7 if major else 4),0,u*(44.5 if major else 46)).rotate(-a))
   if major:
    rad=math.radians(a)
    text=word(symbols[i//5],u*(17.5 if len(symbols)<=8 else 15.5),u*(8.5 if s=='CLOCK'else 7.5))
    l.append(text.rotate(-a if s=='BDHI' else 0).translate((u*33*math.sin(rad),u*33*math.cos(rad))))
  if title:t(title,0,14,42,5.7)
  if s=='CLOCK':
   l.append(ring(u*10,u*10-.45,0,u*16))
   for i in range(12):l.append(rect(.46,u*2.5,0,u*8).rotate(30*i).translate((0,u*16)))
   st([(0,16),(5,17)]);t('8 DAYS',0,-15,35,5)
  if s=='ALT':
   l.append(rect(43*u,12*u,0,-14*u)-rect(43*u-1,12*u-1,0,-14*u))
   t('1 2 0 0 0',0,-14,38,7)
  if s=='BDHI':
   st([(-12,0),(12,0)]);st([(0,-11),(0,12)]);t('TACAN',0,-17,35,5)
  if s in ('OIL','HYD','NOZ','BRAKE'):
   t('L',-11,-13,8,6);t('R',11,-13,8,6)
  if s=='VVI':
   t('1000 FT/MIN',0,-16,41,4.8);t('UP',-18,8,11,4.5);t('DN',-18,-8,11,4.5)
 elif s=='ATT':
  l.append(ring(u*41,u*41-.55))
  for a in range(-60,61,10):l.append(rect(.65,u*5,0,u*45.5).rotate(a))
  for j in range(-3,4):
   if j:
    l.append(rect(22*u,.58,0,u*(j*10-2)).rotate(8))
    l.append(tx(abs(j*10),18*u,(j*10-2)*u,10*u,4.6*u).rotate(8))
  l.append(rect(80*u,.63,0,-2*u).rotate(8))
  st([(-32,0),(-14,0),(-8,-6),(0,0),(8,-6),(14,0),(32,0)],1.15)
 elif s=='TOTAL':
  t('TOTAL',0,19,58,8);t('1 6 2 0 0',0,0,78,12);t('LBS',0,-19,40,7)
  l.append(rect(84*u,17*u)-rect(84*u-1.3,17*u-1.3))
 elif s=='RWR':
  for r in [10,23,37]:l.append(ring(u*r,u*r-.52))
  for a in range(36):l.append(rect(.52,u*(5 if a%3==0 else 2.6),0,u*41).rotate(10*a))
  st([(0,7),(0,-6)]);st([(-5,0),(5,0)]);st([(-2,-5),(2,-5)])
  t('06',-16,14,10,4.5);t('S',26,6,5,4.5);t('15',-11,-26,9,4.5)
 elif s=='TID':
  t('RNG  20        MAG  240',0,34,56,3.4);t('3 ^ 2',0,29,12,2.8);t('WP 02',19,25,15,3.2)
  st([(-45,2),(-6,2)]);st([(6,2),(45,2)])
  st([(-23,-16),(12,21),(29,6),(11,-17)])
  st([(-20,-17),(-2,-33),(15,-17)])
  st([(0,-29),(0,-36),(-3,-33),(3,-33),(0,-36)])
  t('2450',0,-40,14,3.1);t('347',-27,-12,10,3.1);t('84',22,-14,9,3.1)
 else:raise ValueError(s)
 return (combine(l)^disc(D/2-.52)).simplify(.008)
def panel_ink(c,w,h):
 # Vertical tape artwork for static review, with separate tick marks and numerals.
 s=c['s'];v={'RPM':110,'EGT':12,'FF':15,'FUS':8,'WING':70,'AOA':30}.get(s,10)
 a=[tx(s,0,h*.443,w-.95,min(h*.058,w*.16))]
 for i in range(51):
  y=h*(.369-.78*i/50);l=w*(.185 if i%5==0 else .115)
  for j in (-1,1):a.append(rect(l,.59 if i%5==0 else .45,j*((w-l)/2-.64),y))
  if i%5==0:a.append(tx(f'{v*(1-i/50):g}',0,y,w*.49,min(h*.046,w*.17)))
 for j in (-1,1):a.append(rect(.63,h*.45,j*w*.46,-h*.19))
 return combine(a).simplify(.009)
def profile(g):
 return C.even_odd([np.array(i,dtype=float)for i in g['paths']])
def raised(p,base,art):
 return up(p,base)+up(art,0.5,base-.1)
def meshwrite(id,body):
 raw=binary(body)
 (root/(id+'.stl')).write_bytes(raw)
 return hashlib.sha256(raw).hexdigest()
rotors=set('knob dual selector silver star trim'.split())
scale_types=set('scale tape surface wheels'.split())
records=[];seen={};pairs=0
for k,a in cards.items():
 if not a.get('pieces'):continue
 old={i['code']:i for i in a['pieces']}
 def prof(id):
  return profile(geo[old[id]['shape']])
 def contour(id):
  v=old[id];p=geo[v['shape']]['paths'];q=Polygon(p[0],p[1:])
  return translate(rotate(q,v['angle'],origin=(0,0)),v['x'],v['y'])
 for i,c in enumerate(a['controls']):
  t=c['t'];r='C%02d'%(i+1);s=c['s'];prefix='T1-'+k+'-'+r
  if t not in rotors|scale_types|{'dial','wheel','digit','counter','green','red'}:continue
  files=[]
  def add(name,body,qty=1):
   if name not in seen:seen[name]=meshwrite(name,body)
   files.append([name,qty,seen[name]])
  if t=='dial':
   code=r+'-Scale';p=prof(code);D=c['hole'][0]-4.8
   central=len(geo[old[code]['shape']]['paths'])==2
   art=ink(s,D)
   if central:art=art-disc(1.85)
   assert (art-p).area()<.001
   label=prefix+'-'+s.replace(' ','-')
   body=raised(p,1.6,art)
   assert body.bounding_box()[5]<=2.0001
   add(label,body)
   # Rear-stop top -16 mm, dial underside -2 mm. Separate sleeve to support the original floating scale.
   radius=c['hole'][0]/2
   sleeve=disc(radius-2.28,n=80)-disc(radius-4.45,n=80)
   assert (sleeve^prof(r+'-Barrel')).area()<.001
   assert (sleeve^p).area()>sleeve.area()*.88 and (sleeve^prof(r+'-Rear-stop')).area()>sleeve.area()*.98
   assert old[r+'-Rear-stop']['z']==-18 and old[code]['z']==-2
   for a1,v in old.items():
    if a1.startswith(r+'-Pointer'):assert v['z']>=.55
   add('Sleeve-'+str(c['hole'][0])+'mm',up(sleeve,14))
   typ='Round';repl=[code];size=f'Ø{D:.1f} mm';base=1.6
  elif t in ('wheel','digit','counter','green','red'):
   wheel=t in ('wheel','digit')
   code=r+('-Lever' if wheel else '-Backer')
   p=prof(code);w,h=[v-(1.55 if wheel else .6)for v in c['hole']]
   text=(s.strip()or '0');parts=text.split('|')
   if len(parts)>1:
    art=combine(tx(v,0,h*((len(parts)-1)/2-j)/len(parts),w-1.25,h/len(parts)*.76) for j,v in enumerate(parts))
   else:
    art=tx(text,0,0,w-1.36,h*.70)
   art=(art^p.offset(-.47)).simplify(.009)
   assert art.area()>.1
   base=9.6 if wheel else 3.6
   body=raised(p,base,art)
   name=('Wheel-' if wheel else 'Counter-')+old[code]['shape'][:6]+'-'+hashlib.sha256(text.encode()).hexdigest()[:6]
   add(name,body)
   repl=[code];size=f'{w:.1f} × {h:.1f} mm';typ='Wheel' if wheel else 'Counter'
  elif t in scale_types:
   code=r+'-Backer';p=prof(code);w,h=c['hole'][0]-.6,c['hole'][1]-.6
   art=(panel_ink(c,w,h)^p.offset(-.55)).simplify(.01)
   body=raised(p,3.6,art)
   add(prefix+'-Tape',body)
   repl=[code];size=f'{w:.1f} × {h:.1f} mm';base=3.6;typ='Strip'
  else:
   # One printed cap with a blind round trial socket. Flange on rear trial pin bears against rear of face.
   repl=[r+'-'+n for n in ['Stem','Skirt','Grip']]
   assert c['hole']==[7.4]
   top=prof(repl[2]);skirt=prof(repl[1]);H=7 if t=='dual' else 3
   assert (top-skirt).area()<.001
   y=max(pt[1]for pt in geo[old[repl[2]]['shape']]['paths'][0])
   stripe=rect(1.1,y-.95,0,y/2-.09)
   body=(up(skirt,8)+up(top,H+.2,7.8)+up(stripe,.5,8+H-.1))-up(disc(3.2,n=80),6.5,-.1)
   sig=(old[repl[1]]['shape'],old[repl[2]]['shape'])
   name='Knob-'+sig[0][:5]+'-'+sig[1][:5]
   add(name,body)
   pin=up(disc(4.7,n=80),1.6)+up(disc(3.45,n=80),6.4,1.4)+up(disc(3,n=80),6.2,7.6)
   add('Pin-6mm',pin)
   # Check enlarged rear pin envelope against neighbouring placements, including other pins.
   sleeve=Polygon(disc(4.7,n=80).to_polygons()[0]);q=translate(sleeve,c['x'],c['y'])
   for nm,v in old.items():
    if nm in repl or v['z']>=-3.2 or v['z']+geo[v['shape']]['d']<=-4.8:continue
    assert q.intersection(contour(nm)).area<.0001,(k,r,nm)
    pairs+=1
   for cc in a['controls']:
    if cc is not c and cc['t'] in rotors:assert math.hypot(c['x']-cc['x'],c['y']-cc['y'])>9.4
   size='Ø6.4 mm socket';base=8+H;typ='Knob'
  records.append(dict(id=k,ref=r,type=typ,kind=t,name=c['n'],symbol=s,files=files,replace=repl,size=size,base=base,angle=c.get('a',0)))
Path('changes.json').write_text(json.dumps(records))
print('Checked',len(records),'inserts and',len(seen),'mesh files,',pairs,'rear tests')
