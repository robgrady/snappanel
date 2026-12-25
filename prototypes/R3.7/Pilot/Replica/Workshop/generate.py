"""Build the electrical schedule and printable workshop. Run from Workshop/."""
from pathlib import Path
import json, csv, io, math, os, re, zipfile, hashlib, shutil, base64
from collections import Counter, defaultdict
from urllib.parse import quote_plus
from spec import spec, extras, lights, motion, notes
from html import escape as esc
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
D=ROOT.parent
PCB=D.parents[1]/'PCB'
out=Path(os.environ.get('STAGE','_stage'))
out.mkdir(exist_ok=True)
def write(f,s):
 path=out/f
 path.parent.mkdir(exist_ok=True,parents=True)
 path.write_bytes(s.encode() if isinstance(s,str) else s)
def table(f,cols,rows):
 buf=io.StringIO()
 w=csv.writer(buf,lineterminator='\n')
 w.writerow(cols.split('|'))
 w.writerows(rows)
 write(f+'.csv',buf.getvalue())
def fmt(x):return f'{x:.1f}'.removesuffix('.0')
def dim(h):return ('Ø' if len(h)==1 else '')+' × '.join(map(fmt,h))+' mm'
def bbox(c):
 x,y=c['x'],c['y']
 w,h=c['hole'][0],c['hole'][-1]
 return [x-w/2,y-h/2,x+w/2,y+h/2]
def search(q):return 'https://www.digikey.com/en/products/result?keywords='+quote_plus(q)
def plug(n,host=False):
 part=f'231-10{n}_037-000' if host else f'231-60{n}'
 return 'https://www.wago.com/global/pluggable-connectors/1-conductor-'+('female' if host else 'male')+'-connector/p/'+part
site='https://robgrady.github.io/snappanel/'
sources={'bu':'https://www.leobodnar.com/products/BU0836X/BU0836X.pdf',
'led':'https://www.phidgets.com/docs/1032_User_Guide','servo':'https://www.pololu.com/product/3420',
'drv':'https://www.pololu.com/product/1356','drive':'https://www.pololu.com/docs/0J40/1.b',
'limits':'https://www.pololu.com/file/0J1429/FS0307-specs.pdf',
'leds':'https://www.phidgets.com/?prodid=27',
'display':'https://www.waveshare.com/wiki/13.3inch-FHD-Monitor',
'pot':'https://www.bourns.com/docs/product-datasheets/PTV09.pdf',
'enc':'https://www.bourns.com/docs/product-datasheets/PEC11R.pdf',
'dual':'https://www.leobodnar.com/products/BU0836X/ELMA-E37.pdf',
'sw':search('C&K 7000 miniature toggle switches'),
'solder':'https://www.hse.gov.uk/asthma/solderers.htm'}
types={'P':'10 kΩ pot','W':'10 kΩ wheel','T':'2 positions','M':'Push NO','N':'Spring center','S':'3 positions','E':'Encoder','Q':'Turn + press','D':'Concentric','K':'Pull/turn/push','R':'Turn + pull','H':'Two limits','F':'Cam contact','I':'Lit key','J':'Twist reset','A':'Lens','V':'Readout','B':'Keep clear'}
# One assembly per indexed device. Separate bodies for compound controls below.
parts={
'P':('10 kΩ linear pot, threaded PTV09 family + knob','pot'),
'W':('10 kΩ linear pot + axle, printed scale wheel and fork','pot'),
'T':('SPST maintained or SPDT ON-ON using COM and one throw','sw'),
'M':('NO momentary contact + guided cap or rear cam','momentary normally open subminiature switch'),
'N':('SPDT (ON)-OFF-(ON) spring center + actuator','sw'),
'S':('SPDT ON-OFF-ON maintained + lever','sw'),
'E':('PEC11R incremental A/B + knob, no switch required','enc'),
'Q':('PEC11R A/B with push + knob','enc'),
'K':('PEC11R A/B with push + sliding sleeve and pull stop','enc'),
'R':('PEC11R A/B + knob, sliding sleeve and pull stop','enc'),
'D':('ELMA E37 nested A/B pair + caps and rear support','dual'),
'H':('Lever, bracket, pivot, two stops and retainer','lever pivot'),
'F':('Pull or cover cam with guide, latch and stop','slide actuator'),
'I':('NO plunger switch + translucent cap, independent light well','tactile switch NO'),
'J':('Return cam + torsion spring and light guide','torsion spring')}
families={'BU':'F-14B(U)','PH':'F-4E','HU':'F-100D','HG':'A-10C II','VP':'F-16C'}
positions=dict(L='Left console',R='Right console',LV='Left vertical',RV='Right vertical',LF='Left front',RF='Right front',C='Center',LK='Left knee',RK='Right knee')
maps={'T':'Close first position, open second','S':'First / open / last','N':'Hold first or last, release to center','M':'Press closes, release opens','I':'Press NO, lamp independent','H':'UP / neither / DOWN','J':'Twist to close, release','F':'Close at pull or cover open','E':'CW + / CCW −','Q':'CW + / CCW − / press','K':'CW + / CCW − / push / pull','R':'CW + / CCW − / pull','D':'Inner then outer, CW + / CCW −','P':'Low to high, check idle','W':'Roll min to max','A':'Lamp feedback','B':'Clear of wires','V':'Match exported indication'}
colors={'signal':'White','common':'Black','second':'Blue','cw':'Orange','wiper':'Violet','ccw':'Gray','open':'—'}
counters=Counter()
def allocate(pool,cap,pre):
 n=counters[pool]
 counters[pool]+=1
 return pre+f'{1+n//cap:02}',n%cap
def ch(pool):
 u,x=allocate(pool,64 if pool=='L' else 24,pool)
 return f'{u}.{x:02}'
panels=json.loads((D/'data.json').read_text())
for panel in panels:
 if not panel.get('shop'):continue
 key=panel['key']
 design=panel['shop']
 spec[key]=('|'.join(a+':'+d['n'] for a,d in zip(design['types'],panel['controls'],strict=True)),panel['note'],design['check'])
 lights[key]={int(i):v for i,v in design['lamps'].items()}
 motion[key]={int(i):v for i,v in design['drives'].items()}
 if design['extra']:extras[key]=design['extra']
 notes[key]=panel['note']
assert len(panels)==len(spec)==81 and [p['key'] for p in panels]==list(spec)
patterns=zipfile.ZipFile(D/'SnapPanel-Patterns.zip')
def devices(p):
 k=p['key']
 defs,special,verify=spec[k]
 entries=defs.split('|')
 assert len(entries)==len(p['controls'])
 more=extras.get(k,[])
 if not more and all(a[0] in 'VAB' for a in entries):more=['M:Rear IDENT · local test']
 devices=[]
 for i,f in enumerate(entries+more):
  t,name=f.split(':')
  c=p['controls'][i] if i<len(entries) else None
  if c:
   idx=f'C{i+1:02}'
   hole=dim(c['hole'])
   assert (t in 'AIJ')==(i+1 in lights.get(k,{})),(k,i)
   assert (t=='V')==(k=='caution' or i+1 in motion.get(k,{})),(k,i)
  else:
   idx=f'B{i-len(entries)+1:02}'
   hole='Rear' if 'IDENT' in name else 'Bezel'
  devices.append(dict(id=idx,type=t,name=name,method=types[t],action=maps[t],hole=hole,part=c,route=[]))
 return devices,special,verify
def assign(m):
 banks=[]
 groups={'D8':[],'A6':[]}
 def group(d,kind,terms):
  size=len(terms)
  jump=3 if kind=='A6' else 2
  cap=6 if kind=='A6' else 8
  for bank in groups[kind]+[None]:
   if bank is None:
    j=len(groups[kind])
    if kind=='A6':
     h,n=allocate('analog',4,'E')
     base=1+n*2
     board=j
     b='Z'
    else:
     h,n=allocate('digital',8,'E')
     base=1+n*4
     width=2 if m['rows'] else 3
     board=j//width
     b='XYZ'[j%width]
    bank=dict(board=board+1,letter=b,port=kind+'-'+chr(65+j),host=h,start=base,pins={},cap=cap)
    groups[kind].append(bank)
    banks.append(bank)
   for ix in range(0,cap-size+1,size if size==4 else jump):
    if all(a not in bank['pins'] for a in range(ix,ix+size)):break
   else:continue
   break
  for a,(title,col) in enumerate(terms):
   offset=ix+a
   if not title:
    bank['pins'][offset]=None
    continue
   point=bank['start']+offset//jump
   end=('AX'+str(point)+' '+['+5 V','IN','GND'][offset%3]) if kind=='A6' else f'B{point:02}'+(' GND' if offset%2 else '')
   bank['pins'][offset]=dict(ref=d['id'],terminal=title,color=colors[col],endpoint=bank['host']+' '+end)
   if col not in ['common','cw','ccw']:d['route'].append(bank['host']+' '+end)
 for d in m['dev']:
  t=d['type']
  def one(label):
   group(d,'D8',[(label,'signal'),(label+' COM','common')])
  def two(first,second,com):
   group(d,'D8',[(first,'signal'),(com,'common'),(second,'second'),('','open')])
  if t in 'PW':
   group(d,'A6',[('CW end','cw'),('Wiper','wiper'),('CCW end','ccw')])
  elif t in 'SN':two('First throw','Last throw','COM')
  elif t in 'MTFIJ':one({'M':'NO','I':'NO','T':'First','F':'Cam NO','J':'Reset NO'}[t])
  elif t=='H':
   one('UP NO')
   one('DN NO')
  elif t in 'EQDKR':
   for name in (['Inner ','Outer '] if t=='D' else ['']):two(name+'A',name+'B',name+'C')
   if t in 'QK':one('Push NO')
   if t in 'KR':one('Pull NO')
  else:assert t in 'VAB'
 m['boards']=max(b['board'] for b in banks)
 m['ports']=[b['port'] for b in banks]
 m['pads']=[]
 for bn in range(1,m['boards']+1):
  for letter in 'XYZ':
   bank=next((b for b in banks if (b['board'],b['letter'])==(bn,letter)),None)
   for ix in range(8):
    pin=bank['pins'].get(ix) if bank else None
    m['pads'].append(dict(board=bn,pad=letter+str(ix+1),port=(bank['port']+' · '+str(ix+1)) if bank and ix<bank['cap'] else '—',**(pin or dict(ref='—',terminal='OPEN',color='—',endpoint='—'))))
def outputs(m):
 k=m['key']
 opts=[]
 def add(d,branch,kind,label,port):
  opts.append(dict(ref=d['id'],path=branch,kind=kind,load=label,channel=port))
  if port!='—' and branch=='Core':d['route'].append(port)
 for i,d in enumerate(m['dev'],1):
  for label in lights.get(k,{}).get(i,'').split(',') if i in lights.get(k,{}) else []:
   add(d,'Core','LED',label,ch('L'))
  if d['type']!='V':continue
  c=d['part']
  size=dim(c['hole'])
  add(d,'Screen','Mask',d['name']+' · '+size,m['number']+'A / '+d['id'])
  if k in ('caution','PH-tele'):
   for j,label in enumerate(c['s'].split(','),1):
    add(d,'Physical','LED' if label else 'Blank',f'{j:02} · '+(label or 'mask'),ch('L') if label else '—')
  else:
   for block in motion[k][i]:
    code,items=block.split(' ',1)
    kind={'P':'Pointer','F':'Flag','D':'Digit','T':'Tape','L':'LED','G':'Video','X':'Passive'}[code]
    for part in items.split(','):
     port=ch('L') if code=='L' else m['number']+'B' if code=='G' else '—' if code=='X' else ch('S')
     add(d,'Physical',kind,part,port)
 m['out']=opts
 m['advice']=notes.get(k,'')
 window=[bbox(d['part']) for d in m['dev'] if d['type']=='V']
 if window:
  x0,y0,x1,y1=[func(w[i] for w in window) for i,func in enumerate([min,min,max,max])]
  m['span']=f'{fmt(x1-x0)} × {fmt(y1-y0)} mm'
  m['offset']=f'{fmt(x0)} / {fmt(y0)} mm'
  m['clash']=', '.join(d['id'] for d in m['dev'] if d['part'] and d['type'] not in 'VB' and (lambda a,b,c,e:c>x0 and a<x1 and e>y0 and b<y1)(*bbox(d['part'])))
 m['b4']=[['1','Red','Protected +12 V','Common + to all three segments'],['2','White','White −','White dimmer sink'],['3','Green','Green −','Green dimmer sink'],['4','Brown','Red −','Red dimmer sink']]

def intersect(r,b):
 return r[0]<b[2] and r[1]<b[3] and r[2]>b[0] and r[3]>b[1]
def split(m):
 m['zones']=[]
 if 'span' not in m:return
 groups={'PH-comm':[[5,11],[16]],'PH-oxygen':[[1],[3],[2]],'left':[[1],[3,4,5,6]],'right':[[1],[3,4,5,6,7]],'vdi':[[1],[2],[3]],'quantity':[[1,2],[3,4,5]]}
 for j,g in enumerate(groups.get(m['key'],[[i for i,d in enumerate(m['dev'],1) if d['type']=='V']]),1):
  rs=[bbox(m['dev'][i-1]['part']) for i in g]
  v=[f(b[i] for b in rs) for i,f in enumerate([min,min,max,max])]
  assert not any(intersect(v,bbox(d['part'])) for d in m['dev'] if d['part'] and d['type']!='V'),m['key']
  assert not any(intersect(v,z['rect']) for z in m['zones'])
  ref=m['number']+f'A{j}'
  ids=[f'C{i:02}' for i in g]
  m['zones'].append(dict(id=ref,refs=', '.join(ids),rect=v,origin=f'{fmt(v[0])} / {fmt(v[1])} mm',size=dim([v[2]-v[0],v[3]-v[1]])))
  for o in m['out']:
   if o['path']=='Screen' and o['ref'] in ids:o['channel']=ref
 assert set().union(*(set(g) for g in groups.get(m['key'],[g])))=={i for i,d in enumerate(m['dev'],1) if d['type']=='V'}
def bom(m):
 items=m['bom']=[]
 def add(q,label,ref='',uri='',path='Core'):
  if not q:return
  if uri and not uri.startswith('https:'):uri=sources.get(uri,search(uri))
  items.append(dict(path=path,qty=q,item=label,ref=ref,link=uri))
 k=m['key']
 dev=m['dev']
 add(1,'3 mm face + legend overlay · choose STL or 3MF',k,site+'planner/#'+k)
 if m['rows']:
  add(4,'3 mm rail pad + trial M3 × 6 mm low head screw','Position only',site+'hardware/')
  add(4,'Hardware B stud sample for 6.9 mm trial bore','Check gauge',site+'hardware/')
 else:add(1,'Independent case cradle, bezel and retention set','Measure beam',site+'front/')
 add(1,'Insulated back carrier + coded plug bracket and strain reliefs','Custom fit')
 add(m['boards'],'SP24-A · 88 × 22 × 1.6 mm solder board','KiCad in kit',site+'pcb/')
 add(2*m['boards'],'M3 standoff + screw, insulating washer, nut','80 mm centers','M3 insulated standoff')
 for t,(label,u) in parts.items():
  names=[d['id'] for d in dev if d['type']==t]
  add(len(names),label,', '.join(names),u)
 cams=[d['id'] for d in dev for _ in range(2 if d['type']=='H' else 1 if d['type'] in 'FKRJ' else 0)]
 add(len(cams),'Subminiature NO lever microswitch for travel limits',', '.join(cams),'Omron D2F lever')
 if k=='PH-inboard':add(1,'Fixed insulating separator between lever locks','Between C04 and C05')
 if k in ('PH-inboard','PH-formation','PH-iff'):add(1,'Mixed return switch in place of listed center toggle',{'PH-inboard':'C03','PH-formation':'C01','PH-iff':'C16'}[k],'SPDT (ON) OFF ON')
 guards={'engine':'C01','gen':'C03','test':'C03','fuel':'C02','acm':'C01 C03'}.get(k,' '.join(f'C{v:02}' for v in next(q for q in panels if q['key']==k).get('shop',{}).get('guards',[])))
 add(len(guards.split()),'Hinged safety cover + pivot, positive stops',guards,'toggle switch guard')
 if k=='uhf':add(1,'Four-slot rocker guide + pivot rail','C06–C09')
 if k=='ecs':add(1,'Five-key guide and light-proof face mask','C05–C09')
 if k=='hud':add(1,'Removable sight-base dummy, rounded edges','C02')
 for name,n in [('D8',8),('A6',6)]:
  ports=[x for x in m['ports'] if x.startswith(name)]
  add(len(ports),f'WAGO 231-60{n} male + unique key and label',', '.join(ports),plug(n))
  add(len(ports),f'WAGO 231-10{n}/037-000 female + matching key','Host mates',plug(n,True))
 paths=[a for a in m['pads'] if a['ref']!='—']
 add(len(paths),'Wire sets · control lead, plug tail, host lead + ID sleeves','Measure on rig','stranded hookup wire 0.25 mm2')
 add(1,'Heat shrink, lacing, lug insulation, flux and solder','Shop stock','solder')
 for h in sorted({p['endpoint'].split()[0] for p in paths}):
  add(1,'BU0836X + USB data cable · reuse by host ID',h,'bu','Shared')
 def lamps(branch):
  leds=[o for o in m['out'] if o['kind']=='LED' and o['path']==branch]
  add(len(leds),'Diffused LED + baffle, lens and native isolated wire pair','Match Vf / mA','led',branch)
  for h in sorted({a['channel'].split('.')[0] for a in leds}):
   if any(b['ref']==h and '1032' in b['item'] for b in items):continue
   add(1,'PhidgetLED-64 Advanced 1032 + native supply and USB',h,'led','Shared' if branch=='Core' else 'Physical')
 lamps('Core')
 add(1,'231-604 panel + single B4 key set','B4',plug(4),'Lighting')
 add(1,'231-104/037-000 host mate + 4-wire loom','B4',plug(4,True),'Lighting')
 add(3,'12 V resistor-equipped segments, one white, green, red','1 per color','12V LED strip','Lighting')
 add(1,'Insulated four-way positive joint + diffuser mask','1 in / 3 out','WAGO 221-415','Lighting')
 add(1,'Protected 12 V branch + common-positive PWM sink set','Verify loads','12V common anode LED dimmer','Lighting')
 for zone in m['zones']:
  add(1,'LCD with controller, native PSU and HDMI lead · verify size',zone['id'],'display','Screen')
 if m['zones']:
  add(len(m['zones']),'Removable mask, spacers and bracket set','Per image zone','','Screen')
 lamps('Physical')
 counts=Counter(o['kind'] for o in m['out'] if o['path']=='Physical')
 for kind,description in [('Digit','Printed digit strip, slider and captured return'),('Flag','Indexed flag, pivot and stop'),('Pointer','Pointer, sector scale, pivot and coupling'),('Tape','Printed tape, idler, tensioner and drive linkage'),('Passive','Clear rounded mock combiner, base and edge trim'),('Video','Native LCD + controller, PSU, HDMI, bezel and baffle')]:
  add(counts[kind],description,'Fit to mask','display' if kind=='Video' else '','Physical')
 servos=[o for o in m['out'] if o['kind'] in ('Digit','Flag','Pointer','Tape')]
 add(len(servos),'FEETECH FS0307 positional servo + horn and mount','Trial movement','servo','Physical')
 add(len(servos),'Polarized servo extension and breakout + tag','One per drive','servo extension cable','Physical')
 for h in sorted({o['channel'].split('.')[0] for o in servos}):
  add(1,'Mini Maestro 24 #1356 + USB mini-B lead',h,'drv','Physical')
  add(1,'External protected 4.8 V servo distribution and supply',h,'limits','Physical')
 if m['zones']:add(1,'Black aperture mask, printed legends and case hardware','Custom fit','','Physical')
def validate(ms):
 nets=set()
 unique=set()
 footprints=(PCB/'SP24-A.kicad_pcb').read_text().split('(footprint ')[1:3]
 for idx,fp in enumerate(footprints,1):
  assert f'reference "J{idx}"' in fp and f'(at 100 {92.5 if idx==1 else 99.5})' in fp
  for i,bank in enumerate('XYZ'):
   for j in range(8):
    ident=bank+str(j+1)
    ln=next(x for x in fp.splitlines() if '(pad "'+ident+'"' in x)
    assert f'(net {i*8+j+1} "{ident}")' in ln and float(ln.split('(at ')[1].split()[0])==[10,35.25,60.5][i]+2.5*j
 for m in ms:
  assert len(m['pads'])==24*m['boards']
  if m['key'] in extras:assert [d['name'] for d in m['dev'] if not d['part']]==[r.split(':')[1] for r in extras[m['key']]]
  assert len({(p['board'],p['pad']) for p in m['pads']})==len(m['pads'])
  for d in m['dev']:
   a=d['type']
   p=[x for x in m['pads'] if x['ref']==d['id']]
   assert len(p)=={'V':0,'A':0,'B':0,'P':3,'W':3,'D':6,'H':4,'S':3,'N':3,'K':7,'R':5,'E':3,'Q':5}.get(a,2)
   if a in 'EQDKR':
    for i in range(2 if a=='D' else 1):
     first,second=d['route'][2*i:2*i+2]
     assert first[:5]==second[:5] and int(first[5:])%2 and int(second[5:])==int(first[5:])+1
   if a=='V':assert {o['path'] for o in m['out'] if o['ref']==d['id']}=={'Physical','Screen'}
   if a=='B':assert not p and not d['route']
  for p in m['pads']:
   if p['ref']=='—':
    assert p['endpoint']==p['color']=='—' and p['terminal']=='OPEN'
    continue
   assert p['endpoint'] not in nets and p['port']!='—'
   nets.add(p['endpoint'])
   if 'A6' in p['port']:assert p['pad'][0]=='Z' and int(p['pad'][1])<=6
   if p['color']=='Blue':
    extra=m['pads'][m['pads'].index(p)+1]
    assert extra['terminal']=='OPEN' and extra['port'].split()[0]==p['port'].split()[0]
  for o in m['out']:
   if o['channel'][0] in 'SL':
    assert o['channel'] not in unique
    unique.add(o['channel'])
  assert all(b['qty']>0 for b in m['bom'])
 return len(nets),len(unique)
def build():
 ms=[]
 for i,p in enumerate(panels):
  m={a:p[a] for a in ['key','w','h','rows','region','name','air','source','mounts','shape']}
  m.update(number=f'R{i+1:02}',family=families[m['air']],location=positions[m['region']],page=i+2)
  m['dev'],m['special'],m['verify']=devices(p)
  assign(m)
  outputs(m)
  split(m)
  bom(m)
  ms.append(m)
 return ms

def link(url,label):return f'<a target="_blank" rel="noopener" href="{esc(url)}">{esc(label)} ↗</a>'
def img(svg,alt,cl=''):
 raw=svg if isinstance(svg,bytes) else svg.encode()
 return '<img class="'+cl+'" alt="'+esc(alt)+'" src="data:image/svg+xml;base64,'+base64.b64encode(raw).decode()+'">'
def htmltable(cols,items,cls=''):
 return f'<table class="{cls}"><thead><tr>'+''.join('<th>'+a+'</th>' for a in cols.split('|'))+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+str(a)+'</td>' for a in row)+'</tr>' for row in items)+'</tbody></table>'
def box(title,body,extra=''):
 return f'<div class="note {extra}"><b>{title}</b><div>{body}</div></div>'
def tiles(items):return '<div class="tiles">'+''.join(f'<div><small>{a}</small><strong>{b}</strong></div>' for a,b in items)+'</div>'
def steps(seq,start):
 return ''.join(f'<label class="step"><input type="checkbox" data-id="{i}"><span>{i:02}</span><div><b>{label}</b> {body}</div></label>' for i,(label,body) in enumerate(seq,start))
def numface(m):
 w=m['w'];h=m['h']
 r=max(w,h)*.035
 pts=' '.join(f'{x},{y}' for x,y in m['shape'])
 z=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 {w+4} {h+4}"><polygon points="{pts}" fill="#e8eff1" stroke="#4e626e" stroke-width=".9"/>'
 for a in m['zones']:
  x,y,x1,y1=a['rect']
  z+=f'<rect x="{x}" y="{y}" width="{x1-x}" height="{y1-y}" fill="#c6e3e4" stroke="#0f8181" stroke-width=".5" stroke-dasharray="2 1"/>'
 for x,y,u in m['mounts']:z+=f'<circle cx="{x}" cy="{y}" r="1.75" fill="#fff" stroke="#334655" stroke-width=".6"/>'
 for i,d in enumerate(m['dev'],1):
  c=d['part']
  if not c:continue
  x,y=c['x'],c['y']
  a,b=c['hole'][0],c['hole'][-1]
  z+=f'<rect x="{x-a/2}" y="{y-b/2}" width="{a}" height="{b}" rx="{a/2 if len(c["hole"])==1 else 1}" fill="#fff" stroke="#76939b" stroke-width=".55"/>'
 for i,d in enumerate(m['dev'],1):
  c=d['part']
  if not c:continue
  x,y=c['x'],c['y']
  others=[t['part'] for t in m['dev'] if t['part'] and t['part']!=c]
  size=min(r,min([math.dist((x,y),(p['x'],p['y']))*.465 for p in others]+[r]))
  fill='#0a7377' if d['type']=='V' else '#9b4e20' if d['type'] in 'AIJ' else '#183547'
  z+=f'<circle cx="{x}" cy="{y}" r="{size}" fill="{fill}"/><text x="{x}" y="{y+size*.36}" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="{size*1.03}" fill="white">{i}</text>'
 return img(z+'</svg>','Front opening index, left to right as viewed by the pilot')
def boardimage(pads):
 z='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 90 24"><rect width="88" height="22" rx="1.6" fill="#103f47"/>'
 for x in [4,84]:z+=f'<circle cx="{x}" cy="11" r="1.6" fill="white"/>'
 for y,label in [(7.5,'J1'),(14.5,'J2')]:z+=f'<text x="2.3" y="{y+.7}" font-size="2.1" font-family="Arial" fill="white">{label}</text>'
 for i,a in enumerate(pads):
  x=[10,35.25,60.5][i//8]+2.5*(i%8)
  fill='#536f75' if a['ref']=='—' else '#f6c35f' if 'A6' in a['port'] else '#a7f4e9'
  z+=f'<path d="M{x} 7.5v7" stroke="{fill}" stroke-width=".55"/>'
  for y in [7.5,14.5]:
   z+=f'<rect x="{x-1}" y="{y-1}" width="2" height="2" rx="{1 if i%8 else 0}" fill="{fill}"/><circle cx="{x}" cy="{y}" r=".48" fill="#103f47"/>'
  z+=f'<text x="{x}" y="5" font-size="1.5" font-family="Arial" fill="white" text-anchor="middle">{a["pad"]}</text>'
  if i%8==0:
   label=a['port'].split()[0]
   z+=f'<text x="{x+8.75}" y="19.4" fill="white" font-family="Arial" font-size="2.2" text-anchor="middle">{label if label!="—" else "OPEN"}</text>'
 return img(z+'</svg>','SP24-A component side with matching J1 and J2 paths','board')
def bomtable(rows,alt=False):
 body=[]
 for a in rows:
  name=link(a['link'],a['item']) if a['link'] else esc(a['item'])
  body.append([a['qty'],name,a['ref'],a['path']])
 return htmltable('Qty|Part or assembly · supplier leads where linked|Location|Set',body,'bom')
def pages(m):
 seq=[]
 def add(head,title,subtitle,body,tag='common'):
  seq.append((head,title,subtitle,body,tag))
 k=m['key'];w=m['w'];h=m['h'];num=m['number'];keys=m['dev']
 side=bool(m['rows'])
 active=[p for p in m['pads'] if p['ref']!='—']
 core=[o for o in m['out'] if o['path']=='Core']
 L=link(m['source'],'Cockpit reference')
 count=len([d for d in keys if d['part']])
 add('Start here',esc(m['name']),f'{m["family"]} pilot &nbsp; / &nbsp; {m["location"]} &nbsp; / &nbsp; {k}',
 tiles([('Face · 3 mm thick',dim([w,h])),('Mount',str(m['rows'])+' rows' if side else 'Front cradle'),('SP24-A',str(m['boards'])+' boards' if m['boards']>1 else '1 board'),('Signal loom',str(len(m['ports']))+' plugs')])+
 '<div class="figs"><figure>'+img(patterns.read('Artwork/'+k+'-view.svg'),'Pilot view of '+m['name'])+'<figcaption>01 &nbsp; Pilot view · illustrative</figcaption></figure><figure>'+numface(m)+'<figcaption>02 &nbsp; C01–C'+f'{count:02}'+' · front, from top left</figcaption></figure></div>'+
 box('Before buying parts',m['special'])+
 '<h3>Prepare the mockup</h3>'+
 steps([('Compare the original.',L+' · Confirm variant, controls, placards and surrounding panels. The figures show proposed geometry. '+link(site+'planner/SnapPanel-Templates.pdf#page='+str(m['page']),'Print the pattern')+' at 100%. Measure the 100 mm bar.'),
 ('Print one face.',f'Load {k}.3mf or the STL in millimeters. Retain 3 mm thickness. Use the flat back on the bed. Try a 0.4 mm nozzle and 0.2 mm layers. Check size, bridging, slot edges and cracks on the first print.'),
 ('Prove the support.',('Print four rail pads. Turn each relief toward the rail. Trial tap the 2.5 mm pilots for M3. Check the screws and 6.9 mm bore with a spare pad. Allow 149 mm fitted width. Support the panel independently.' if side else 'Make a cardboard case and bezel to actual component depth. Mark cable exits. Support the case on a separate cradle. Keep the full front beam intact. Try the full pedal and stick sweep.'))],1)+
 '<p class="warn">Bench draft · Follow steps 01–12 with power off. Then run step 13, your chosen A or B checks during step 14, and steps 15–17. Verify all fit and simulator behavior.</p>')
 rows=[]
 for d in keys:
  targets=', '.join(d['route']) or ('See options' if d['type']=='V' else 'None')
  rows.append([d['id'],esc(d['name']),d['hole'],d['method'],targets])
 extra=' Any B-numbered controls belong to a separate rear or bezel bracket. Leave IDENT unbound in DCS.' if len(keys)>count else ''
 add('Controls','Control and simulator map','Use the pilot view on the first sheet. Confirm the suggested function in the installed simulator.',
 htmltable('Ref|Function to find|Opening|Device|Host endpoint',rows,'functions')+
 box('Read the control order','Two positions use one closed state and one open state. Three positions read first throw, neither, last throw. Spring controls return to center. NO means normally open. Mark the actual contact with a meter. A lever can close the opposite lug.'+extra)+
 '<h3>Fit and identify</h3>'+
 steps([('Check the panel hardware.', 'Place each actual part on the print. Measure thread engagement, washers, shaft height, bezel lip and body depth. Build a rear bracket if the bushing does not clear. Test springs and guards before soldering.'),
 ('Mark both ends.', 'Use the module ID, control ID, board copy and port on every sleeve. Label E devices by serial number. They are shared BU0836X controllers on the rig. Reserve their assigned inputs or reissue the map after moving the panel.'),
 ('Prepare the profile.', 'Match each input by function. Configure encoder pairs in the host utility. Use separate press and release events or a state translator for maintained switches. Check neutral explicitly. Confirm each export in the installed version.')],4)+
 box('Acceptance test',m['verify'],'amber'))
 add('Parts','Bill of materials','Buy Core once per module. Reuse Shared devices by ID across the rig. Lighting is optional.',
 bomtable([a for a in m['bom'] if a['path'] in ['Core','Shared','Lighting']])+
 box('Order after the dry fit','Links identify families, specifications or supplier searches. Match measured shafts, threads, actuator travel, voltage and contact action before ordering. The kit includes face solids, artwork and the board design. Budget for custom caps, carriers, guards and linkages.')+
 '<p>Have calipers, a meter, wire strippers, a temperature-controlled iron, fume extraction, eye protection, a magnifier and an isolated current-limited test fixture available. Check the WAGO strip length and conductor range against the exact purchased part.</p>')
 for b in range(1,m['boards']+1):
  pads=[a for a in m['pads'] if a['board']==b]
  rows=[]
  for p in pads:
   path=p['pad']
   rows.append([path,p['ref'],p['terminal'],f'<i class="{p["color"]}"></i>'+p['color'],path,p['port'],p['endpoint']])
  first=next(a for a in pads if a['ref']!='—')
  add('Wiring',f'SP24-A · board {b} of {m["boards"]}','Component side up · J1 takes control leads · J2 takes plug tails · square pad starts each bank',
   boardimage(pads)+'<div class="legend">Teal &nbsp; D8 contact &nbsp; / &nbsp; Gold &nbsp; A6 axis &nbsp; / &nbsp; Gray &nbsp; leave empty &nbsp; / &nbsp; Diagram is not a drill template</div>'+
   htmltable('J1|Ref|Control terminal|Wire|J2|Plug · pin|BU0836X',rows,'pads')+
   box('Trace one circuit',f'{first["ref"]} {first["terminal"]} → J1.{first["pad"]} → copper trace → J2.{first["pad"]} → {first["port"]} → {first["endpoint"]}. Read the panel male mating face with tool openings up and logical pin 1 at left. Mirror the harness mating face. Confirm markings by continuity.')+
   '<p>OPEN means no conductor at either pad, plug or host terminal. Each encoder or three-way switch uses only its listed common. Match A/B and C by datasheet. Keep analog ends and wiper on their own axis. No 12 V or lamp connections on this PCB.</p>')
 plugrows=''
 for current in sorted(m['ports']):
  pins=[p for p in m['pads'] if p['port'].startswith(current+' ')]
  assert len(pins)==(6 if current.startswith('A6') else 8)
  def plugview(pinlist):
   return ''.join('<div class="pin '+('empty' if a['ref']=='—' else 'used')+'"><b>'+a['port'].split()[-1]+'</b><span>'+('OPEN' if a['ref']=='—' else a['ref']+' '+a['pad'])+'</span></div>' for a in pinlist)
  plugrows+='<div class="plug"><b>'+num+' / '+current+' &nbsp; · &nbsp; PCB '+str(pins[0]['board'])+' &nbsp; / &nbsp; '+pins[0]['endpoint'].split()[0]+'</b><div class="face"><strong>Panel</strong>'+plugview(pins)+'</div><div class="face"><strong>Host</strong>'+plugview(pins[::-1])+'</div></div>'
 add('Harness','Match each plug to its mate','Looking into both mating faces separately, tool openings up. Pin numbers are logical loom labels.',
  plugrows+box('Read across the two faces','Keep the panel and host codes identical. Each cell shows pin number, control and pad. The host row is mirrored to show the same physical contact when mated. Confirm with a meter. The board sheets give the exact terminal and host destination.')+
  '<h3>Check before inserting wire</h3><p>Mark pin 1 on both shells. Use a dedicated physical key or guard at every connector. Verify full engagement and release without load on the cable. Reject offset insertion or any key combination that allows a wrong mate. Tag each run on the cut list.</p>'+
  '<p>For optional B4 use panel order 1 +12 V, 2 white −, 3 green −, 4 red −. Read 4, 3, 2, 1 on the facing host connector. Keep this circuit on a separate, protected key. Leave P2 out.</p>')
 if m['zones']:
  zones=m['zones']
  options=[a for a in m['bom'] if a['path'] in ['Physical','Screen']]
  s='The single bounding box crosses '+m['clash']+'. Use the separate zones below. ' if m['clash'] else 'Try a common rear surface across the listed openings. '
  add('Instruments','Choose one instrument set','Add one option to the core parts. Keep all panel inputs and independent indicator lamps.',
  bomtable(options)+box('Shared hardware','Order each L or S device and its supply only once per host ID, including devices in the core list. A shared controller may serve other panels. Check its entire installed load. A linked monitor is a controller example. Match the actual active area and case.')+
  '<h3>Screen option · image map</h3>'+
  htmltable('Image|Openings|Left / top|Minimum active span',[[a['id'],a['refs'],a['origin'],a['size']] for a in zones])+
  '<p>'+s+'Dimensions are active image bounds relative to the front top left. Allow additional depth for shafts, plugs, electronics and ventilation. A small window may require a larger recessed image, folded viewing path or a custom display.</p>'+
  steps([('A1 · Fit the mask.', 'Use the case drawing before cutting. Test a white border image. Confirm the full bezel and controls clear at the seat. Mount the controller and retain the cable.'),
  ('A2 · Wire by image ID.', 'Run one factory HDMI Type A path per image from the labeled GPU output to its video input. Use the supplied power adapter. Record resolution, rotation and refresh rate. Keep native power outside the WAGO loom.'),
  ('A3 · Check each crop.', 'Use the window origins in Outputs.csv to locate the image. Start with a grid, then compare the actual exported indication. Verify power cycling, glare and readability.')],101))
  opts=[a for a in m['out'] if a['path']=='Physical']
  servos=sum(o['channel'].startswith('S') for o in opts)
  for start in range(0,len(opts),23):
   chunk=opts[start:start+23]
   add('Instruments','Physical option · channel map',f'Items {start+1}–{start+len(chunk)} of {len(opts)} · host ID before the dot, zero-based channel after it.',
    htmltable('Ref|Instrument|Drive|Element|Destination',[[a['ref'],esc(keys[int(a['ref'][1:])-1]['name']),a['kind'],a['load'],a['channel']] for a in chunk],'physical')+
    box('Fit the movement',m['advice'])+
    ('<p>Each S output uses a separate movement. Confirm available case depth, test a single linkage and reserve the full sweep before duplicating it. These are functional substitutes with trial scales. Digit order runs left to right, or top to bottom on vertical masks.</p>' if servos else '<p>Use the independent L circuits on the service sheet. A video channel uses the native HDMI and power route described for the screen option. A blank or passive item has no electrical connection.</p>')+
    '<p>Keep the simulated data source separate from the electrical driver. Match the current simulator export to each element and log unsupported states. Never infer motion or lamp state from the input switch alone.</p>','physical')
  if servos:
   add('Instruments','Physical option · drive setup',f'{servos} positional drives on this panel · prototype mechanics and calibration',
   tiles([('Drive','FS0307'),('Controller','Maestro 24'),('Test rail','4.8 V DC'),('Stall sum',fmt(servos*.4)+' A')])+
   '<h3>Wire the external servo supply</h3><div class="flow">Host USB → Maestro processor &nbsp; → &nbsp; S channel signal → servo signal<br>Protected 4.8 V distribution → servo positive and return<br>Distribution return → Maestro GND for signal reference</div>'+
   '<p>Use a keyed breakout. The positive servo leads bypass the Maestro. Leave the board’s servo positive rail, 5 V output and VIN disconnected. Take each motor return straight to its supply. Confirm plug orientation and keep the control reference with its own supply. The stall sum uses 400 mA per FS0307 at 4.8 V for this module only. Verify peak current, cable ratings and protection for the entire supply group before purchase.</p>'+
   steps([('B1 · Set limits without load.', 'Clamp one motor. Remove the horn. Disable unused channels and automatic startup motion. Start at 1500 µs, 50 Hz with speed limited. Move a small increment each way and check direction. Stop for noise, current rise or binding.'),
   ('B2 · Attach the mechanism.', 'Isolate power before fitting the horn at midscale. Use an adjustable rod for a pivot or flag and a captured return for a tape. Provide independent stops outside the permitted travel. Guard pinch points.'),
   ('B3 · Establish scale.', 'For a sector use angle travel in radians × drive radius for arc length. A 100° trial arc at 18 mm radius moves about 31 mm. A ten-position strip at 3 mm pitch needs 27 mm from first to last center. Adjust gearing or use a smaller arc after measuring.'),
   ('B4 · Calibrate each channel.', 'Start at center and approach each end slowly. Stay inside the measured safe range and the nominal 900–2100 µs device range. Check five positions and return. Log limits, direction, linkage ratio, units and stop margin in Calibration.csv.'),
   ('B5 · Exercise the group.', 'Repeat with all installed channels moving under observation. Verify brownout recovery and signal loss with motion guarded. Define a safe park position or disable outputs on disconnect. Do not hold a stalled servo.')],201)+
   box('Limits of this trial','A restricted-angle servo cannot turn continuously. Test wraps, carry, gear lash, stacked pointers and fast changes with a disconnected profile first. Use the screen set for behavior the mechanism cannot reproduce. A driven cassette needs its own measured CAD and endurance test.','amber')+
   '<p>'+link(sources['limits'],'Servo data')+' &nbsp; '+link(sources['drive'],'Controller pinout')+' &nbsp; '+link(sources['drv'],'Maestro 24')+'</p>','physical')

 lighttable=htmltable('Ref|Indicator|Driver · channel',[[o['ref'],o['load'],o['channel']] for o in core]) if core else '<p>No direct indicator is required on the core loom. Check the chosen instrument map for any additional L outputs.</p>'
 if len(core)>6:
  lampdata=[[o['ref'],o['load'],o['channel']] for o in core]
  if len(lampdata)%2:lampdata.append(['','',''])
  half=len(lampdata)//2
  lighttable=htmltable('Ref|Indicator|Driver|Ref|Indicator|Driver',[a+b for a,b in zip(lampdata[:half],lampdata[half:])],'paired')
 countwire=Counter(a['color'] for a in active)
 add('Service loom','Connect the panel','Work with all USB and DC cables disconnected. Keep power, lighting and video outside the passive board.',
 '<div class="flow">Contact → J1 &nbsp; | &nbsp; SP24-A trace &nbsp; | &nbsp; J2 → WAGO male ⇄ female → E input</div>'+
 steps([('Mock up every connector.',f'Allow for {len(m["ports"])} signal plugs plus selected options. Seat the dummy boards on insulated supports, 80 mm between fixing centers. Leave room to unplug the harness by hand. Keep movement and tail clearance on both sides.'),
 ('Prepare the conductors.',f'Measure each run with a service loop. Make {len(active)} sets of three labeled wires. The color counts per run are '+', '.join(f'{k.lower()} {n}' for k,n in countwire.items())+'. Match wire to the spring clamp and 1.1 mm PCB drill. Use labels if colors differ.'),
 ('Solder J1 and J2.', 'Follow each board sheet from top to bottom. Solder and insulate the control terminal. Terminate its lead on J1 and a separate tail on the same J2 number. Inspect both sides for bridges. Anchor both bundles and keep strain off the lands.'),
 ('Terminate the WAGO pairs.', 'Strip to the maker’s length, open the spring and insert clean, untinned wire. Confirm no exposed strand. Tug gently, code both halves uniquely and verify wrong, partial and offset plugs cannot mate. Leave all OPEN contacts empty.')],7)+
 '<h3>Optional B4 · one isolated lighting branch</h3>'+
 htmltable('Pin|Color|Panel|Rig or splice',m['b4'])+
 '<p>Join the three rated strip positives to B4.1. Route the three negatives individually to the corresponding host sinks. Verify each channel ≤250 mA and total ≤750 mA at 12 V. Protect the DC feed at its source. These limits do not specify a fuse. Omit the entire B4 branch when unlit. P2 is unused.</p>'+
 '<h3>Dedicated annunciators · core</h3>'+lighttable+
 '<p>For each L output, use its own 1032 cable pair. Red goes to the anode, black to the cathode. Never join lamp returns. Use the native adapter and USB lead. Set the driver voltage and current limit from the exact LED data before testing one channel at minimum brightness. '+link(sources['led'],'Phidgets guide')+'</p>')
 add('Acceptance','Bench and installed checks','Record readings by module, option and host. A tick here records work on this device only.',
 steps([('Ring out all paths.', f'Disconnect the host. Test all {len(active)} used paths end to end with a meter. Check each neighbor, all empty pads and both plug orientations. Operate every throw, encoder phase and end stop. Isolate pots when checking for shorts.'),
 ('Check the analog and power boundaries.',('Measure about 10 kΩ end to end per pot. Sweep the wiper to each end and verify the correct axis supply and return.' if any(t.startswith('A6') for t in m['ports']) else 'No A6 is assigned. Verify that no 5 V supply enters a contact pair.')+' Verify isolation from every 12 V circuit. Keep USB disconnected whenever attaching or removing an axis.'),
 ('Test the controller by itself.', 'With other supplies off, connect the verified panel to the unpowered host, then connect USB. Check each position in the game controller utility. Verify single encoder steps in both directions, switch releases, neutral and state after reconnect.'),
 ('Bring up one output branch at a time.', 'After verifying polarity, protection and current limits, test each fitted output on its own supply. Check unwanted illumination, noise, heat, stalled movement and backfeed. Stop for any abnormal reading. Record peak and steady current separately.'),
 ('Compare with the simulator.',m['verify']+' Log the simulator build, binding or export name and observed result per row. Leave missing actions unassigned.'),
 ('Install and check with a seated pilot.',('Secure the loaded panel on a rated carrier. Check lifted and lowered travel with HOTAS moved through its range. Keep the service loop off pivots, latch and entry path.' if side else 'Mount the supported group without drilling the beam. Check line of sight, glare, case depth, knees, pedals and stick travel. Keep connectors accessible from the service side.')+' Check reach with shoulders supported, both exits and gloved operation.'),
 ('Repeat independently.', 'Isolate power before removal. Inspect cable retention and solder joints, reseat and repeat the row test. Record failures, corrections and retest evidence. Keep installed fit, electrical and simulator results separate.')],11)+
 '<h3>Workshop record &nbsp; / &nbsp; '+num+'</h3><div class="record">Builder &nbsp; ___________________ &nbsp; Date &nbsp; ___________ &nbsp; Rig &nbsp; _______________ &nbsp; Revision &nbsp; _________<br>Option &nbsp; __________________ &nbsp; Host IDs &nbsp; __________________ &nbsp; Peak current &nbsp; __________ mA<br>Fit and wiring findings &nbsp; ________________________________________________________________<br>Test reference and retest &nbsp; ______________________________________________________________</div>'+
 '<p>'+link(site+'roadmap/#test=SP-03&part='+k+'&stage=Inputs','Report a result')+' &nbsp; '+link(site+'interface.html','Panel standard')+' &nbsp; '+link(sources['bu'],'Controller')+' &nbsp; '+link(sources['solder'],'Solder fume control')+'</p>'+
 '<p class="fine">Trial W2 · Home simulator only. DCS actions are functional targets. Binding files, host export software, driven mechanisms, mounted clearance and physical testing remain open. Des proposed the common soldered board.</p>')
 result=[]
 for i,(head,title,subtitle,body,tag) in enumerate(seq,1):
  result.append(f'<section class="sheet {tag}" data-section="{head}"><div class="stripe"><b>SNAP<span>PANEL</span> &nbsp; / &nbsp; REPLICA WORKSHOP</b><b>{num} &nbsp; {m["family"]} &nbsp; / &nbsp; {head}</b></div><h2>{title}</h2><div class="sub">{subtitle}</div><div class="content">{body}</div><footer><b>{num} &nbsp; / &nbsp; {esc(m["name"])}</b><span>W2 &nbsp; · &nbsp; Bench draft &nbsp; / &nbsp; {i:02} of {len(seq):02}</span></footer></section>')
 return result
def csvs(ms):
 combined=defaultdict(list)
 heads={}
 for m in ms:
  k=m['key']
  def dump(name,head,rows):
   rows=list(rows)
   table('modules/'+k+'/'+name,head,rows)
   heads[name]='ID|Aircraft|Key|'+head
   combined[name].extend([[m['number'],m['family'],k]+list(row) for row in rows])
  def exportbom(name,data):
   dump(name,'Set|Qty|Item|Positions or shared ID|Candidate source',([b['path'],b['qty'],b['item'],b['ref'],b['link']] for b in data))
  exportbom('BOM',m['bom'])
  for opt in ('Physical','Screen'):
   if m['zones']:
    exportbom('BOM-'+opt,[a for a in m['bom'] if a['path'] in ['Core','Shared','Lighting',opt]])
  dump('Pads','SP24-A copy|Ref|Terminal|Wire|Solder from|Solder to|WAGO panel pin|Host endpoint|Check',([p['board'],p['ref'],p['terminal'],p['color'],'J1.'+p['pad'],'J2.'+p['pad'],p['port'],p['endpoint'],'Pending'] for p in m['pads']))
  dump('Cut-list','Board|Ref|Terminal|Color|Pin|Panel to J1 mm|J2 to plug mm|Harness mm|Gauge|Measured',([p['board'],p['ref'],p['terminal'],p['color'],p['port'],'','','','',''] for p in m['pads'] if p['ref']!='—'))
  dump('Controls','Ref|Face label|Function to check|Device|Action|Input or core lamp|Opening|X mm|Y mm|Source|Simulator build|Binding or export|Result',([d['id'],d['part']['n'] if d['part'] else 'Bracket',d['name'],d['method'],d['action'],', '.join(d['route']),d['hole'],fmt(d['part']['x']) if d['part'] else '',fmt(d['part']['y']) if d['part'] else '',m['source'],'','','Pending'] for d in m['dev']))
  dump('Lighting','Optional B4 pin|Wire|Net|To',m['b4'])
  def outs():
   for o in m['out']:
    d=m['dev'][int(o['ref'][1:])-1]
    x,y,x1,y1=bbox(d['part'])
    z=next((v for v in m['zones'] if v['id']==o['channel']),None)
    wiring={'LED':'1032 red to anode / black to cathode','Blank':'No wires','Video':'GPU HDMI + native supply','Mask':'GPU HDMI + native supply','Passive':'No wires'}.get(o['kind'],'Signal to Maestro channel / 4.8 V and return to protected distribution')
    yield [o['path'],o['ref'],d['name'],o['kind'],o['load'],o['channel'],wiring,fmt(x),fmt(y),fmt(x-z['rect'][0]) if z else '',fmt(y-z['rect'][1]) if z else '',fmt(x1-x),fmt(y1-y),z['size'] if z else '','','Pending']
  dump('Outputs','Set|Ref|Instrument|Kind|Element|Channel|Harness|Left mm|Top mm|Image X mm|Image Y mm|Opening width mm|Opening height mm|Image span|Export|Check',outs())
  for opt in ('Physical','Screen'):
   if m['zones']:
    dump('Wiring-'+opt,'Set|Ref|Element|Channel|Wiring|Left mm|Top mm|Image X mm|Image Y mm|Width mm|Height mm|Span|Result',([row[0],row[1],row[4],*row[5:14],'Pending'] for row in outs() if row[0] in [opt,'Core']))
  dump('Calibration','Ref|Element|Servo|Direction|Ratio|Units|Min us|25% us|Mid us|75% us|Max us|Stop margin|Stall protection|Result',([o['ref'],o['load'],o['channel']]+['']*10+['Pending'] for o in m['out'] if o['channel'].startswith('S')))
  dump('Tests','Check|Status|Builder|Revision|Date|Rig|Option|Expected|Observed|Evidence|Fix and retest',([a,'Pending','','','','','',b,'','',''] for a,b in [('Reference','Check source, scale, actuator feel and placards'),('Print','Measure face and fastening trial'),('Carrier','Verify clearance, support and retention'),('Unpowered','Check every net, isolation and keying'),('Host','Verify contacts, axes and releases'),('Outputs','Test each installed option and record peak current'),('Simulator',m['verify']),('Pilot','Check reach, sight, controls and exits'),('Service','Reseat and retest'),('Independent','Second builder repeats')]))
 for name,rows in combined.items():table('register/'+name,heads[name],rows)
 table('register/Index','ID|Aircraft|Key|Name|Location|Boards|D8|A6|Optional B4|Screen zones|Alternative servos|Status|Guide',([m['number'],m['family'],m['key'],m['name'],m['location'],m['boards'],sum(x.startswith('D8') for x in m['ports']),sum(x.startswith('A6') for x in m['ports']),1,len(m['zones']),sum(o['channel'].startswith('S') for o in m['out']),'Design only',site+'workshop/#'+m['key']] for m in ms))
def run():
 ms=build()
 print('Connected conductors, independent outputs',validate(ms))
 csvs(ms)
 summary=[]
 for m in ms:
  k=m['key']
  pageset=pages(m)
  summary.append(dict(key=k,title=m['name'],number=m['number'],family=m['family'],location=m['location'],zones=len(m['zones']),pages=len(pageset)))
  write('web/'+k+'.html',''.join(pageset))
  for name in patterns.namelist():
   if name.split('/')[-1] in (k+'.stl',k+'.3mf',k+'.step',k+'.svg',k+'-view.svg'):
    write('modules/'+k+'/Face/'+name.split('/')[-1],patterns.read(name))
   if 'rail-pad.' in name:write('shared/'+name.split('/')[-1],patterns.read(name))
 for name in ('SP24-A.kicad_pcb','SP24-A.step','SP24-A.pdf','SP24-A-fit.stl','drc.rpt'):
  write('shared/'+name,(PCB/name).read_bytes())
 write('shared/SnapPanel-Templates.pdf',patterns.read('SnapPanel-Templates.pdf'))
 write('shared/Read-me.md',Path('README.md').read_text())
 write('shared/Workshop.json',json.dumps(summary,ensure_ascii=False,indent=2))
 print('Sheets',sum(m['pages'] for m in summary))
if __name__=='__main__':run()
