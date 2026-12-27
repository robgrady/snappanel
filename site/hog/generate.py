"""A-10C II B3 passive fit trials. Run from a clean scratch directory."""
import sys,json
from pathlib import Path
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src.parent/'b2'))
import make as g
from catalog import *
from solids import *
from collections import Counter
expected=read(site.parent/'quality/a10cii-controls.json')['controls']
ed='https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/'
def trial(key,name,bay,group,note,w=194,h=204):
 m=start('pilot-HG-'+key,'A-10C II',name,bay,w,h,note+' Static fit study. New pattern and loom. Do not combine B2 and B3 parts.',ed)
 m.update(code='HG-'+key,group=group,kind='B3',mounts=[[x,y,3.5] for x in [10-w/2,w/2-10]for y in [9-h/2,h/2-9]])
 return m
def add(m,key,x,y,name='',cap='',kind='K',hor=False,**kw):
 ctrl(m,kind,x,y,name or key,cap or name or key)
 c=m['controls'][-1]
 c.update(kw,bios=m['group']+'_'+key,hor=hor)
 if kind=='S':c['positions']=['LEFT','RIGHT']if hor else ['UP','DOWN']
 if kind=='R':c['positions']=['DAY','OFF']
def mfcd(side):
 m=trial('X1'if side=='L'else 'X5',side+' MFCD','X1'if side=='L'else 'X5',side+'MFD','ED fig. 82. Five rockers and a center-night selector. Check ADJ by page. Leave CON, DSP and SYM unbound pending simulator verification.')
 win(m,0,0,127,127,m['name'])
 for i in range(20):
  j=i%5;d=(j-2)*22
  x,y,t=[(d,79,'↓'),(79,-d,'←'),(-d,-79,'↑'),(-79,d,'→')][i//5]
  add(m,'%02d'%(i+1),x,y,'OSB %02d'%(i+1),t)
  if not i%5 or i%5==4:label(m,x+(12 if x==79 else -12 if x==-79 else 0),y+(12 if y==79 else -12 if y==-79 else 0),str(i+1),6,2.7)
 for key,x,y in [('ADJ',-79,68),('CON',-79,-68),('DSP',79,68),('BRT',79,-68),('SYM',65,-90)]:
  add(m,key,x,y,kind='S',hor=key=='SYM')
 add(m,'PWR',-66,-89,kind='R')
 for x,y,t in [(-78,-84,'OFF'),(-66,-76,'NT'),(-54,-85,'DAY')]:label(m,x,y,t,8,2.3)
 return m
def cdu():
 m=trial('A4','CDU','Right console • independent','CDU','ED fig. 134. Scaled right-console study. Use a separate support above the AAP to preserve both MFCDs. Check the envelope, cable exits and entry clearance. X5 is occupied by the right MFCD.')
 win(m,0,58,110,55,'CDU')
 for n,x,y,hor in [('BRT',61,16,1),('PG',-74,-76,0),('SCROLL',-6,-84,1),('DATA',69,-76,0)]:add(m,n,x,y,kind='S',hor=hor)
 for side,x,t in [('L',-70,'→'),('R',70,'←')]:
  for i in range(4):
   k=str(3+2*i)+side;add(m,'LSK_'+k,x,78-14*i,'LSK '+k,t,flat=True)
 for i,k in enumerate('SYS NAV WP OSET FPM PREV'.split()):add(m,k,-78+i*21,16)
 for i,k in enumerate('1 2 3 4 5 6 7 8 9 POINT 0 SLASH'.split()):add(m,k,-80+i%3*18,-4-i//3*16,cap={'POINT':'.','SLASH':'/'}.get(k,k),round=k.isnumeric())
 for i,k in enumerate('ABCDEFGHIJKLMNOPQRSTUVWX'):add(m,k,-17+i%6*18,-4-i//6*16)
 for x,k in zip([-55,-37,-17,1,19,37],'NA1 NA2 BCK SPC Y Z'.split()):add(m,k,x,-68,blank=k.startswith('NA'))
 for x,k in [(-44,'MK'),(26,'CLR'),(44,'FA')]:add(m,k,x,-84)
 return m
def ufc():
 m=trial('A3','Up front controller','Independent wide support','UFC','ED fig. 205 with six ARC-210 positions. Wide two-bay study. A single X3 slot cannot take this face. Reserve adjacent clearance and a separate crossbar. Master caution key is unlit.',246,66)
 for k,x,y in [('STEER',-111,0),('DATA',68,8),('SEL',86,8),('DEPR',110,0),('INTEN',78,-17)]:add(m,k,x,y,kind='S',hor=k=='INTEN')
 for i,k in enumerate('1 2 3 HACK FUNC ENT 4 5 6 10 LTR MK 7 8 9 SPC CLR ALT_ALRT'.split()):
  x=-91+i%6*17;y=20-i//6*19
  add(m,k,x,y,'0'if k=='10'else 'ALT ALRT'if k=='ALT_ALRT'else k,cap='ALT'if k=='ALT_ALRT'else '',round=k in ('FUNC','LTR'))
  second=['SYS','NAV','WP','POS','','','OSET','FPM','PREV','STEER','','','FPLAN','MARK','MSN','WAYPT','','ALRT'][i]
  if second:label(m,x,y-8.2,second,13,2.1)
 for i,k in enumerate('COM1 COM_SEC IFF COM2 ECCM IDM'.split()):add(m,k,12+i%3*17,1-i//3*18,k.replace('_',' '))
 add(m,'MASTER_CAUTION',29,20,'MASTER CAUTION',wide=True)
 return m
def custom(c):
 t,ref,x,y=c['type'],c['ref'],c['x'],c['y']
 if t=='R':return False
 key=c['bios'].split('_',1)[1];col='gray';a=C()
 if t=='S':
  hor=c['hor'];w,h=(24,12)if hor else (12,21)
  cap=rect(w,h,r=2)
  if key!='SCROLL':
   if key=='BRT'and c['bios']=='CDU_BRT':a=g.mark('DIM',9,2.8,-6,0)+g.mark('BRT',9,2.8,6,0)
   elif key=='INTEN':a=g.mark('INTEN',11,2.6)+g.mark('←',4,3,-9,0)+g.mark('→',4,3,9,0)
   elif hor:a=g.mark(key,11,2.6)+g.mark('-',3,2,-9,0)+g.mark('+',3,3,9,0)
   else:
    a=g.mark('+'if key not in ['PG','STEER','DEPR','SEL']else '↑',4,4,0,6.6)+g.mark('-'if key not in ['PG','STEER','DEPR','SEL']else '↓',4,4,0,-6.6)
    if key!='DATA'or c['bios']!='CDU_DATA':a+=g.mark(key,10,2.6)
  n='Rocker-'
 elif key=='COM_SEC':
  cap=rect(11.5,11.5,r=1.7);a=g.mark('COM',9,2.5,0,2.2)+g.mark('SEC',9,2.5,0,-2.2);n='Key-';c['sub']='COM SEC'
 elif c.get('wide'):
  cap=rect(32,12,r=1.7);a=g.mark('MASTER',23,3,0,2.4)+g.mark('CAUTION',23,3,0,-2.4);n='Key-';col='gold'
 elif c.get('blank'):
  cap=rect(11.5,11.5,r=1.7);n='Spare-'
 elif c.get('round')or c.get('flat')or key=='POINT':
  cap=disc(5.8)if c.get('round')else rect(11.5,8.2 if c.get('flat')else 11.5,r=1.4)
  a=disc(1.5)if key=='POINT'else g.mark(c['sub'],8.6,5 if len(c['sub'])==1 else 2.7);n='Key-'
 else:return False
 obj=up(disc(c['bore']/2-.25),4)+up(cap,4.6,3.9)
 if not a.is_empty():obj+=up(a,.5,8.4)
 g.add(n+ref,obj,ref,x,y,-.3,'Static fit plug. Remove it to trial a real switch and its actuator.',2,col,8.5 if not a.is_empty()else '')
 return True
def run():
 models=[mfcd('L'),mfcd('R'),cdu(),ufc()]
 cs=[c for m in models for c in m['controls']]
 assert len(cs)==145 and {c['bios']:{'S':'RockerSwitch','R':'3PosTumbA10','K':'PushButton'}[c['type']]for c in cs}==expected
 for m in models:
  k=m['id'];g.m=m;g.stack=[];m.update(parts={},poses=[])
  g.route(m)
  assert len(m['wires'])-1==8*len({r[5].split()[0] for r in m['wires'][1:]})
  g.face();g.controls(custom);g.instruments();g.service()
  signals=[r[6] for r in m['wires'][1:]if r[2]not in ('OPEN','COM')]
  assert len(signals)==len(set(signals))==dict(LMFD=32,RMFD=32,CDU=67,UFC=35)[m['group']]
  for c in m['controls']:
   nets=[r for r in m['wires'][1:]if r[1]==c['ref']and r[2]!='OPEN']
   assert [r[2]for r in nets]==([c['positions'][0],'COM',c['positions'][1]]if 'positions'in c else ['NO','COM'])
   assert len({r[6].split()[0]for r in nets})==1
   assert any(r[8]==c['ref']and r[1:3]==[c['x'],c['y']]for r in m['poses'])
  print(g.plates.make(m,(m['parts'],{n:Path('mesh',p['hash']+'.stl').read_bytes() for n,p in m['parts'].items()}),'B3'),flush=True)
  (g.out/(k+'.json')).write_text(json.dumps(m,ensure_ascii=False))
if __name__=='__main__':run()
