"""Build the actual B2 plate population, assembly poses and service parts in a scratch folder."""
import sys,os,io,traceback,math
from wires import *
sys.path[:0]=[str(site/'phantom/r4'),str(site/'b1'),str(r/'Pilot')]
from solids import *
import plates,inserts as art,resvg_py
from functools import lru_cache
from pathlib import Path
out=Path('build');out.mkdir(exist_ok=True)
common=zipfile.ZipFile(site/'b1/data/parts.zip')
def as_solid(t):
 return M(md.Mesh(np.array(t.vertices,dtype=np.float32),np.array(t.faces,dtype=np.uint32)))
def add(n,obj,ref,x,y,z,note,stage=1,color='black',top='',angle=0,service=False):
 raw=obj if isinstance(obj,bytes)else binary(obj)
 geom=plates.mesh(raw);sha=store(raw)
 p=m['parts'].setdefault(n,dict(use='Trial',refs=[],qty=0,note=note,layer=top,hash=sha))
 assert p['hash']==sha,(n,p,ref)
 p['refs'].append(ref);p['qty']+=1
 pose=[n,x,y,z,angle,stage,color,top,ref,service]
 m['poses'].append(pose)
 b=as_solid(geom).rotate((0,0,angle)).translate((x,y,z));box=b.bounding_box()
 for prev,a,u,svc in stack:
  if svc!=service or any(min(box[i+3],u[i+3])-max(box[i],u[i])<.0001 for i in range(3)):continue
  overlap=(a^b).volume()
  if overlap>.002:raise ValueError(('intersection',n,ref,prev,round(overlap,3)))
 stack.append((n,b,box,service))
def mark(s,w,h,x=0,y=0):return word(s,w,h).translate((x,y))
def face():
 k=m['id'];w=m['w'];h=m['h']
 if m['kind']=='Compact':
  f=d/m['base']/('Print'if m['rows']else 'Front')/(m['code']+'.stl')
  raw=f.read_bytes()
 elif m['kind']=='W2':
  raw=(r/'Pilot/Replica/kit'/(k+'.stl')).read_bytes()
  t=plates.mesh(raw).copy();t.apply_translation([-w/2,h/2,0]);raw=binary(t)
 else:
  a=rect(w,h,r=4)
  for x,y,b in m['mounts']:a-=disc(b/2,x,y)
  for c in m['controls']:a-=disc(c['bore']/2,c['x'],c['y'])
  for v in m['windows']:
   x,y,dw,dh=[v[t]for t in 'xywh']
   a-=disc(dw/2,x,y)if v['shape']=='round'else rect(dw,dh,x,y,2)
  ink=combine(mark(s,l,j,x,y)for x,y,s,l,j in m['labels'])if m['labels']else C()
  if k=='rio-ptid':
   ink+=combine(rect(9,1.6,x,68-28*i,.6)for x in [-114,114]for i in range(6))
   ink+=combine(rect(1.6,9,x,-114,.6)for x in [-65,-39,39,65])
  raw=binary(relieved(a,3,ink,.4))
 add('Face',raw,'A01',0,0,0,'3 mm web. Highlight the raised legends where present.',0,'black',3 if plates.mesh(raw).extents[2]>3.1 else '')
 if m['rows']or k in ('HG-tacan','HU-tacan'):
  n='SP%d-Wing'%(m['rows']or 8)
  for i in [-1,1]:add(n,(d/'pilot/HG/Print'/(n+'.stl')).read_bytes(),'Left'if i<0 else 'Right',63.25*i,0,-3,'M3 pilots inward. Turn the left wing through 180°.',-1,'steel','',180 if i<0 else 0)
 if k=='VP-misc':
  for i in [-1,1]:
   a=rect(16,224,r=2)-combine(disc(1.8,3,y)for y in [-102,0,102])
   rail=up(a,3)+up(rect(9,224,3.5)-combine(disc(1.8,3,y)for y in [-102,0,102]),6.8)+up(rect(11,224,2.5)-combine(disc(1.8,3,y)for y in [-102,0,102]),2,6.6)
   add('Slide-rail',rail,'Rail'+str(i),42.4*i,0,-3,'Slide the face between the lips. Secure on a measured frame with end stops.',-1,'steel','',180 if i<0 else 0)
  m['buy'].append(['Mount',6,'M3 fastener set','Rails at 90.8 mm centers. Use two removable end stops.'])
  m['cut'].append(['Stops',2,'Retaining bar stock','Trial 100 × 8 × 3 mm. Fit across rail ends on the support, clear of edge controls.'])
def controls(custom=None):
 for c in m['controls']:
  if custom and custom(c):continue
  t,x,y,ref,bore,s=[c[z]for z in ('type','x','y','ref','bore','label')]
  def part(n,o,z,desc,stage=2,col='black',top=''):add(n,o,ref,x,y,z,desc,stage,col,top)
  if t in ('P','E','D','R'):
   dual=t=='D';rad=min(9, c.get('diameter',17)/2)
   d6=disc(2.95)^rect(7,5,0,-1)
   pin=up(disc(bore/2+.9),1.4)+up(disc(bore/2-.25),5)+up(d6,12 if not dual else 18)
   part(('Long-D6-'if dual else 'D6-pin-')+str(bore),pin,-1.4,'Seat from rear. 6 mm nominal D flat for unpowered fit only.',-1,'steel')
   socket=disc(3.2)^rect(7,5.4,0,-1)
   if dual:
    part('Outer-grip',up((disc(9)-around(9,20,disc(.62)))-disc(3.6),6),3.7,'Free ring around the trial stem. Match a real concentric shaft before fitting.',1,'steel')
    rad=6
   body=up(disc(rad)-around(rad,18,disc(.6)),10)-up(socket,7.15)
   body+=up(rect(1.3,rad-1,0,(rad-1)/2),.5,9.9)
   part('Index-'+str(rad),body,10 if dual else 3.7,'Blind D6 socket. Align the flat and paint the index.',3,'black',10)
  elif t=='H':
   loop=rect(85,36,r=14)-rect(67,18,r=8)
   loop+=rect(8,28)
   part('Inert-loop',up(loop-disc(3.3),7),3.6,'Visual prop only. Never attach to seat locks.',2,'gold')
   part('Loop-pin',up(disc(5),1.4)+up(disc(3),12),-1.4,'Insert through the face from behind. Retain the loop with removable film.',-1,'steel')
  elif t in ('S','T'):
   post=up(disc(bore/2-.23),4)+up(disc(5.6),2,3.9)+up(disc(2),13,5.8)+up(disc(2.6),4,18.7)
   part('Toggle-'+str(bore),post,-.3,'Static actuator. Replace the entire piece with a switch for live inputs.',2,'steel')
  else:
   small=t=='L';q=t=='K';size=11.5 if q else min(15,bore+3)
   legend=(c.get('sub')or s)if q else s if not small else ''
   pad=rect(size,size,r=1.7)if q else disc(size/2)
   stamp=mark(legend,size-2.1,6 if legend in '↑←↓→'else 2.6)if legend else C()
   key=up(disc(bore/2-.25),4)+up(pad,4.6,3.9)
   if not stamp.is_empty():key+=up(stamp,.5,8.4)
   part('Lens'if small else 'Key-'+ref,key,-.3,'Seat the stem in the face. For live use fit the switch and check travel with its own actuator.',2,'mint'if small else 'red'if t=='G'or s=='ALT REL'else 'gray',8.5 if legend else '')
   if t=='G':
    part('Guard',up(ring(13,11),11),3.6,'Retain around the control with film. Check full finger access.',1,'gold')
@lru_cache(None)
def artwork(name,w,h,shape):
 hands=[]
 if shape=='strip':return mark(' '.join(name.split()),w-3,min(4,h-2)),hands
 if name in ['PTID','DED','L MFD','R MFD','L DDI','R DDI','AMPCD']:
  if name=='DED':
   return combine(mark(s,134,6,0,18-12*i)for i,s in enumerate(['UHF   251.000    STPT 01','VHF   127.500    12:00','M1   3     C     A','TACAN     075 X'])),hands
  a=combine(ring(w*i*.09,w*i*.09-.6,0,-h*.28)^rect(w*.82,h*.75) for i in range(1,7))
  a+=combine(rect(.65,h*.6,0,h*.18).rotate(j).translate((0,-h*.18))^rect(w*.8,h*.76)for j in [-50,-25,0,25,50])
  a+=combine((rect(5,1)+rect(1,3,0,1)).translate((w*x,h*y))for x,y in [(.18,.21),(-.16,.12),(.07,-.18)])
  a+=mark(name+'    40',w*.4,4,0,h*.445)
  if name=='PTID':
   for i,s in enumerate(['MENU','CLSN','THLD']):a+=mark(s,11,3,-91,83-i*28)
   for i,s in enumerate(['DL','NTK','ALT','SYM']):a+=mark(s,9,3,92,83-i*28)
  return a,hands
 old=art._Drawing.needle;cap=art._Drawing.cap
 def take(self,angle,length=39,*a,**kw):hands.append((angle,length))
 art._Drawing.needle=take;art._Drawing.cap=lambda *a,**kw:None
 try:svg=art.art(name,w,h,shape)
 finally:art._Drawing.needle=old;art._Drawing.cap=cap
 scale=9
 doc=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-w/2} {-h/2} {w} {h}" width="{w*scale}" height="{h*scale}">{svg}</svg>'
 im=np.array(Image.open(io.BytesIO(resvg_py.svg_to_bytes(svg_string=doc))).convert('RGB'))
 mask=(im.max(axis=2)>174)
 curves=contourpy.contour_generator(z=np.pad(mask[::-1,:],1)).lines(.5)
 paths=[((v-.5)/scale-[w/2,h/2]).round(3)for v in curves if len(v)>5]
 ink=C.even_odd(paths).simplify(.09).offset(.11).simplify(.045) if paths else C()
 if ink.is_empty():ink=mark(name,w*.72,h*.12)
 return ink,hands
def instruments():
 for i,v in enumerate(m['windows'],1):
  name,x,y,w,h,shape=[v[t]for t in ('name','x','y','w','h','shape')]
  ref='W%02d'%i;round_=shape=='round'
  def form(d):return disc(w/2+d)if round_ else rect(w+2*d,h+2*d,r=max(.6,2.5+d))
  ink,hands=artwork(name,w,h,shape)
  a=form(-.42);ink=ink^form(-1.15)
  if hands:
   a-=disc(1.35);ink-=disc(3.6)
  lip=form(.95)-disc(1.35) if hands else form(.95)
  shape3=up(lip,1.2)+up(a,3.2,1.1)
  if not ink.is_empty():shape3+=up(ink,.5,4.2)
  add(ref+'-Scale',shape3,ref,x,y,-1.2,name+' • insert from rear. Highlight the raised pattern.',-1,'screen'if not round_ else 'black',4.3)
  if round_ or h>=20:
   depth=max(2,1.2+1.55*len(hands))
   add(ref+'-Rim',up(form(1.65)-form(-.7),depth),ref,x,y,3.5,'Center over '+name+' with thin mounting film. Leave room for pointer sweep.',1,'gray')
   m['cut'].append([ref,1,'Optional clear PET lens','Ø'+str(round(w+1,1))+' mm'if round_ else f'{w+1:g} × {h+1:g} mm. Round the corners to the rim.'])
  for j,(angle,length)in enumerate(hands):
   L=min(w*.425,w*length/100)
   ptr=disc(3.05)+poly([(-1.2,-3),(-.68,L-1),(0,L),(.68,L-1),(1.2,-3)])
   add(ref+'-Hand-'+str(j+1),up(ptr-disc(1.26),1.2),ref,x,y,3.95+j*1.55,name+' pointer. Hand '+str(j+1)+' from dial outward.',2+j,'ivory','',-angle)
  if hands:
   pinlen=5.25+1.55*len(hands)
   add(ref+'-Pivot',up(disc(3),1.2)+up(disc(1.03),pinlen+1.2),ref,x,y,-2.4,'Push from back and secure temporarily after fitting the hands.',-2,'steel')
   m['buy'].append(['Fit',len(hands),'Thin insulating shims',ref+' • Ø2.2 mm ID. Allow 0.35 mm between hands and 0.85 mm at the base. Check movement.'])
  v.update(ref=ref,hands=len(hands))
def service():
 for i in range(m['boards']):
  y=-44*i
  add('Remote-SP24',common.read('Remote-SP24.stl'),'PCB'+str(i+1),0,y,0,'Independent support at the rear of the module. Fit before dressing leads.',0,'steel','',0,True)
  for x in [-40,40]:add('Remote-post',common.read('Remote-post.stl'),'PCB'+str(i+1),x,y,3,'8 mm insulating post.',1,'ivory','',0,True)
 if m['rows']and m['boards']:
  ports={row[5].split(' · ')[0]for row in m['wires'][1:]if row[5].startswith(('D8','A6'))}
  n='SP12-Tray'if len(ports)>1 else '06_WAGO_tray'
  add(n,(d/'pilot/HG/Hardware'/(n+'.stl')).read_bytes(),'Tray',0,-44*m['boards']-48,0,'Support independently on the rig. Check the latch and service loop.',0,'gray','',0,True)
  m['cut'].append(['Tray',2,'Tray support bars','Trial 150 × 10 × 3 mm, 32 mm center spacing. Verify on rig.'])
  if m['kind']=='Layout':m['buy'].append(['Mount',4+len(ports)*3,'2.5 mm cable ties','Four bar ties and three per port.'])
def build(p):
 global m,stack
 stack=[];m=p;k=p['id']
 m.update(parts={},poses=[])
 route(m);face();controls();instruments();service()
 print(plates.make(m,(m['parts'],{n:Path('mesh',p['hash']+'.stl').read_bytes() for n,p in m['parts'].items()}),'B2'),flush=True)
 (out/(k+'.json')).write_text(json.dumps(m,ensure_ascii=False))
if __name__=='__main__':
 for p in catalog():
  if len(sys.argv)>1 and p['id']not in sys.argv[1:]:continue
  try:build(p)
  except Exception:
   print('FAILED',p['id'],flush=True);traceback.print_exc()
