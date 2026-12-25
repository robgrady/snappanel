"""Parametric FP 0.1 instrument apertures and switch fascia build."""
from sides import *
from dash import layout
from collections import Counter
from html import escape
import csv,math
import shapely as sh
from inserts import art as insert
spec={**d.PARTS,'K':('Momentary micro pushbutton',8.2,12,14,20)}
def pattern(p):
 n=p['station'][0]; w,h=p['width'],p['height']
 move=(68.135,33.3375,6.6) if n=='F' else (87,h/2-10,3.5)
 x,y,diam=move
 p['mounts']=[[i,j,diam] for i,j in product([-x,x],[-y,y])]
 holes=[(i,j,diam,diam,0) for i,j,_ in p['mounts']]
 controls=p['controls']
 for j,c in enumerate(controls):
  desc,bore,dia,keep,rear=spec[c['type']]
  c.update(bore=bore,diameter=dia,keep=keep,rear=rear,ref='C'+str(j+1))
  holes.append((c['x'],c['y'],bore,bore,0))
 for v in p['windows']:
  holes.append((v['x'],v['y'],v['w'],v['h'],0 if v['shape']=='round' else 2))
 return holes
def legend(p):
 n=p['station'][0];h=p['height']
 title=p['kind'].upper()
 y=h/2-8
 ink=[st.text(p['code'], -37 if n=='F' else -56,y,3.4,27,.69),
      st.text(title,17 if n=='F' else 18,y,4.1,67 if n=='F' else 100,.75)]
 for c in p['controls']:
  x,y=c['x'],c['y']
  if c['type']=='K':
   ink.append(st.text(c['label'],x,y+8.85,2.8,24 if len(c["label"])>5 else 15,.59))
  else:
   ink.append(st.text(c['label'],x,y+13.7,3.4,27,.66))
   if c['sub']:ink.append(st.text(c['sub'],x,y-13.7,3,27,.59))
  if c['type']=='E':
   for theta in range(-120,121,40):
    r=math.radians(theta)
    ink.append(st.mark([(x+t*math.sin(r),y+t*math.cos(r)) for t in [10.4,11.15]],.58))
 for v in p['windows']:
  x,y,w,h=v['x'],v['y'],v['w'],v['h']
  if v['shape']=='round':
   ink.append(f.disk(x,y,w/2+1.28).difference(f.disk(x,y,w/2+.65)))
   if w==48:ink.append(st.text(v['name'],x,y+28.6,2.7,43,.56))
   elif w==66:ink.append(st.text(v['name'],x,y+38,3.1,52,.6))
  else:
   ink.append(f.roundbox(w+2.8,h+2.8,3.4,x,y).difference(f.roundbox(w+1.4,h+1.4,2.7,x,y)))
 return union_all(ink).simplify(.012,preserve_topology=True)
def shape_front(p):
 holes=pattern(p)
 w,h=p['width'],p['height']
 code=p['code'];r=10 if h==204 else 5
 base=f.roundbox(w,h,r);taken=[];cuts=[]
 for i,(x,y,a,b,rad) in enumerate(holes):
  geom=f.roundbox(a,b,rad,x,y) if rad else f.disk(x,y,a/2,36)
  if 4<=i<4+len(p['controls']):env=f.disk(x,y,p['controls'][i-4]['keep']/2)
  elif i<4:env=f.disk(x,y,5.5 if p['station'][0]=='F' else 4)
  else:env=geom
  assert base.contains(env) and base.boundary.distance(geom)>2.5,(code,i,'edge')
  for j,g in enumerate(taken):assert env.distance(g)>=1.4,(code,i,j,env.distance(g))
  taken.append(env);cuts.append(geom)
 a=base.difference(union_all(cuts));b=legend(p)
 assert a.contains(b) and a.boundary.distance(b)>.39,(code,'ink',a.boundary.distance(b),b.difference(a).bounds)
 for c in p['controls']:
  assert b.distance(Point(c['x'],c['y']))>c['diameter']/2+.35,(code,c)
 return a,b,holes,r
def picture(p,a,b,inlay=False):
 w,h=p['width'],p['height']
 defs=art.svg.__globals__.get('dummy','')
 s=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}mm" height="{h}mm" viewBox="{-w/2} {-h/2} {w} {h}">'
 s+='<defs>'+''.join(f'<linearGradient id="{name}" x2=".9" y2="1"><stop stop-color="{c}"/><stop offset="1" stop-color="{v}"/></linearGradient>' for name,c,v in [('skin','#363f42','#192327'),('rim','#e3e6e3','#728387'),('metal','#b6c8c8','#879393'),('knob','#596369','#151b20'),('button','#728384','#303a40')])+'</defs>'
 if inlay:s+=f'<rect x="{-w/2+.12}" y="{-h/2+.12}" width="{w-.24}" height="{h-.24}" stroke="#889999" stroke-width=".24" rx="{10 if h==204 else 5}" fill="#182126"/>'
 for v in p['windows']:
  name=v['name']
  s+=f'<g transform="translate({v["x"]} {-v["y"]})">'+insert(name,v['w'],v['h'],v['shape'])+'</g>'
 if not inlay:
  s+='<path fill-rule="evenodd" fill="url(#skin)" d="'+art.path(a)+'"/><path fill-rule="evenodd" fill="#f6f4dd" d="'+art.path(b)+'"/>'
 for x,y,dia in p['mounts']:
  if inlay:s+=f'<circle cx="{x}" cy="{-y}" r="{dia/2}" fill="white"/>'
  else:s+=f'<g transform="translate({x} {-y})"><circle r="3.5" fill="url(#rim)"/><path d="M-2 2L2 -2" stroke="#202c30" stroke-width="1.3"/></g>'
 for c in p['controls']:
  if inlay:s+=f'<circle cx="{c["x"]}" cy="{-c["y"]}" r="{c["bore"]/2+.7}" fill="white"/>'
  elif c['type']=='K':s+=f'<g transform="translate({c["x"]} {-c["y"]})"><circle r="6" fill="#7b898e"/><circle r="5.1" fill="#11191c"/><circle r="4.4" fill="#485155"/></g>'
  else:s+=art.control(c)
 return s+'</svg>'
def route(p):
 # Reserve F1 through F4 contacts on the existing front controller.
 slot=p['station'];front=slot.startswith('F')
 buses=[];j=0
 for c in sorted(p['controls'],key=lambda c:c['type'] not in ('S','E')):
  c['wiring']=[]
  for i,pin in enumerate({'E':['A','B'],'S':['up','down'],'T':['up'],'B':['press'],'K':['press']}[c['type']]):
   port='D8-'+chr(65+j//4)
   if port not in buses:buses.append(port)
   sig=(j%4)*2+1
   if front:
    board=['F','F-EXT','F-EXT2'][j//4];ch=(int(slot[1])-1)*4+j%4+1
   else:board=slot+'-USB'+str(1+j//32);ch=j%32+1
   c['wiring'].append([port,str(sig)+'/'+str(sig+1),pin+(' / even open' if i else ' / common'),board,'D'+str(ch)])
   j+=1
 p['ports']=buses;p['digital']=j;p['analog']=0
def write_panels(k,geometry=True):
 path=folders(k);arr=layout(k)
 f.out=path/'Front'
 frames=[];pickup=[['Code','Station','Installed','Item','Quantity','Details']]
 ww=[['Panel','Station','Ref','Legend','Positions','Part','X mm','Y mm','Bore mm','Block','Pins','Action','Board','Channel']]
 for p in arr:
  a,b,holes,r=shape_front(p);route(p)
  code=p['code']
  print(code,p['kind'],flush=True)
  if geometry:
   solid=f.solid(a,3)+f.solid(b,.4,3)
   frames.append(f.export(code,solid,len(holes)))
   part=cq.Workplane('XY').box(p['width'],p['height'],3).edges('|Z').fillet(r).val().translate((0,0,1.5))
   cutters=[cq.Workplane('XY').box(w,h,7).edges('|Z').fillet(cr).val().translate((x,y,1.5)) if cr else cyl(x,y,-2,w/2,7) for x,y,w,h,cr in holes]
   step(part.cut(*cutters),f.step/(code+'.step'))
  (path/'Images'/(code+'.svg')).write_text(picture(p,a,b))
  if p['windows']:(path/'Inserts'/(code+'.svg')).write_text(picture(p,a,b,True))
  for c in p['controls']:
   for pair in c['wiring']:ww.append([code,p['station'],c['ref'],c['label'],c['sub'],spec[c['type']][0],c['x'],c['y'],c['bore']]+pair)
  def line(title,count,details):
   if count:pickup.append([code,p['station'],'yes' if p['active'] else 'swap',title,count,details])
  line('Fascia',1,'Print '+code+' flat. 3 mm base plus 0.4 mm raised type.')
  line('Static insert',int(bool(p['windows'])),'Use actual-size card on thin backing. Leave key holes free.')
  if p['station'][0]=='F':line('Front stud',4,'Match existing FP 0.1 receptacles and actual grip. Bore 6.6 mm.')
  else:line('M3 fastener',4,'Custom M3 pattern for a measured backer. Match grip to support.')
  for typ,q in Counter(c['type'] for c in p['controls']).items():
   name,bore,dia,keep,rear=spec[typ]
   line(name,q,f'Bore {bore} mm. Bezel up to {dia} mm. Body including terminals up to {keep} mm across and {rear} mm deep before wire bend. Check 3 mm thread grip.')
  line('WAGO 231-608 / 231-108/037-000',len(p['ports']),'One keyed pair per four contacts. Support harnesses on the rig.')
  line('USB input allocation',p['digital'],'One slot per contact, including both directions. See Front-Wiring.csv.')
 records.write('Front-Wiring.csv',ww);records.write('Front-Parts.csv',pickup)
 (path/'front.json').write_text(json.dumps(arr,indent=1)+'\n')
 if geometry:(path/'front-checks.json').write_text(json.dumps(frames,indent=1)+'\n')
if __name__=='__main__':
 for k in sys.argv[1:] or families:write_panels(k,not os.getenv('ART_ONLY'))
