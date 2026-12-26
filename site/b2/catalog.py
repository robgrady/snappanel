"""R3.7, pilot sets and W2 use different coordinate systems. Keep the originals intact."""
import os,json,csv,io,zipfile
from pathlib import Path
site=Path(__file__).resolve().parents[1]
r=site.parent/'prototypes/R3.7'
d=Path(os.environ['PRE'])
def read(f):return json.loads(Path(f).read_text())
def rows(s):return list(csv.reader(io.StringIO(s.decode('utf-8-sig'))))
def start(k,a,n,b,w,h,note,src='',rows=0):
 return dict(id=k,air=a,name=n,bay=b,w=w,h=h,rows=rows,note=note,source=src,controls=[],windows=[],mounts=[],labels=[],seat='Pilot',kind='Layout')
def ctrl(m,t,x,y,name,s='',bore=None):
 c=dict(ref='C%02d'%(len(m['controls'])+1),type=t,x=x,y=y,label=name,sub=s,bore=bore or dict(T=6.6,S=6.6,E=7.4,K=8.2,B=12.4,H=6.6,G=12.4,R=7.4,D=10.4)[t])
 m['controls'].append(c)
def win(m,x,y,w,h,name,shape='screen'):
 m['windows'].append(dict(name=name,x=x,y=y,w=w,h=h,shape=shape))
def label(m,x,y,s,w,h=3):m['labels'].append([x,y,s,w,h])
def ptid():
 source='https://f14.manuals.heatblur.se/f14bu/systems/ptid/programmable_tactical_information_display.html'
 m=start('rio-ptid','F-14B(U)','PTID · programmable tactical display','Center console',253,253,'Replaces the 18-key T1/B1 pattern. Seven keys per side and six along the bottom. Do not reuse the earlier carrier, bridge, loom or drilling pattern. The aperture targets 203.2 mm square. Measure glass, bezel and cable exit before selecting a display.',source)
 m.update(kind='PTID',seat='RIO',mounts=[[x,y,3.6] for x in [-120,120]for y in [-120,120]])
 win(m,0,-1,203.2,203.2,'PTID')
 for j in range(20):
  x,y,s=(114,82-j*28,'←')if j<7 else ([78,52,26,-26,-52,-78][j-7],-114,'↑')if j<13 else (-114,-86+(j-13)*28,'→')
  ctrl(m,'K',x,y,'PB%02d'%(j+1),s)
 for t,x,n in [('R',-88,'NAV MODE'),('D',-34,'RSTR / STRK'),('E',31,'CONT'),('R',88,'PWR')]:
  ctrl(m,t,x,113,n)
  label(m,x+16 if x<0 else x-16,113,n,13,2)
 m['controls'][20]['positions']='OFF GND CVA INS AHRS IMU'.split()
 m['controls'][-1]['positions']='OFF NIGHT AUTO DAY'.split()
 yield m
 m=start('rio-ptidaux','F-14B(U)','PTID auxiliary','Center console',126,46,'Separate control unit below the PTID. Use three individual momentary keys. The FAULT lens and status lights are passive mockups. Video and annunciator drivers are outside the contact harness.','https://f14.manuals.heatblur.se/f14bu/cockpit/rio/center_console.html#programmable-tactical-information-display-ptid')
 m.update(kind='PTID',seat='RIO',mounts=[[x,y,3.6] for x in [-56,56]for y in [-16,16]])
 for i,n in enumerate(['TCS','JAM STROBE','LAUNCH ZONE']):
  ctrl(m,'K',32*(i-1),-5,n,n.split()[0]);label(m,32*(i-1),6,n,26,2.6)
 win(m,0,15,18,6,'FAULT','strip')
 yield m
def layouts():
 l=read('layouts.json');stations={s['id']:s for s in read(r/'Source/stations.json')}
 bays='LI1 LI2 LO1 LO2 LO3 LO4 LO5 LO6 RI1 RI2 RO1 RO2 RO3 RO4 RO5 RO6'.split()
 for aid,f,air in [('f16c','f16','F-16C'),('fa18c','fa18','F/A-18C')]:
  vip=f=='f16';plan=l['starters'][f]['code'].split('.')
  for i,b in enumerate(bays+'X1 X2 X3 X4 X5 F1 F2 F3 F4 F5'.split()):
   k=aid+'-bay-'+b; a=plan[i]if i<16 else b
   s=stations.get(a)or l['aircraftControls'][a];nr=stations[b]['rows'];n=s.get('title',s['name'])
   w,h=(122,nr*9.525-.6)if nr else (194,204)if b[0]=='X'else (177,48)if b=='F5'else (181,102)
   m=start(k,air,n,b,w,h,'R3.7 starter adaptation for '+b+' • '+a+'. Functions and input numbers are proposed for this bay. Check the module you actually assigned before building. This shared layout uses simplified controls and is not a replica.','https://robgrady.github.io/snappanel/?aircraft='+f, nr)
   m['assigned']=a
   if nr:
    m['mounts']=[[x,y,3.5]for x in [-57,57]for y in [(nr-3)*9.525/2,-(nr-3)*9.525/2]]
    label(m,0,h/2-8,n.upper(),99,4)
    names={'LI1':'UP HOLD DOWN','LO1':'LEFT START RIGHT','LO2':'SELECT QTY','LO3':'DOOR PROBE RESET','LO4':'PANEL FLOOD','LO5':'NAV FLASH LAND','LO6':'OPEN HOLD CLOSE','RO5':'MODE CODE','RO6':'PWR MODE TEST','A02':'ICS VOL','A06':'BAT GEN-L GEN-R','A07':'TEMP FLOW','A09':'INLET PITOT WING','A10':'LEFT MAIN RIGHT','A11':'MMC MFD GPS','A12':'FLOW TEST','A13':'TEST ACK MUTE','A14':'TEST WARN LAMP','A15':'FCS RESET BIT','A16':'APU CRANK BLEED','A17':'MODE GAIN','A18':'LINK MODE RESET'}
    if s['icon']=='hat':
     for x,y,t in [(0,10,'UP'),(0,-20,'DOWN'),(-19,-5,'LEFT'),(19,-5,'RIGHT')]:ctrl(m,'K',x,y,t,dict(UP='↑',DOWN='↓',LEFT='←',RIGHT='→')[t])
    elif s['icon']=='radio':
     win(m,-18,0,59,22,'251.000','strip');ctrl(m,'E',33,0,'CH');ctrl(m,'B',-18,-28,'XFR');label(m,33,16,'CH',21)
    else:
     for x,t in zip([-28,28]if s['icon']=='knob'else [-32,0,32],names[a].split(),strict=True):
      ctrl(m,'E'if s['icon']=='knob'else 'B'if a in ('A13','A14','A15')else 'T',x,-5,t);label(m,x,12,t,26)
   elif b[0]=='X':
    m['mounts']=[[x,y,3.5]for x in [-87,87]for y in [-92,92]]
    if b=='X1':
     m['name']='Standby instruments'
     for y,t in [(44,'STBY ATT'),(-44,'ALT')]:win(m,0,y,66,66,t,'round');label(m,0,y+38,t,55)
    elif b=='X3':
     m['name']='ICP'if vip else 'UFC'
     label(m,0,90,m['name'],70,4);win(m,0,60,156,36,'COM 1     251.000','strip')
     for j,t in enumerate(('COM1 COM2 IFF LIST AA 1 2 3 ENT AG 4 5 6 RCL SEQ 7 8 9 0 RTN'if vip else 'AP IFF TCN ILS DL 1 2 3 CLR ON 4 5 6 ENT BC 7 8 9 0 EM').split()):ctrl(m,'K',32*(j%5-2),23-32*(j//5),t,t)
    elif b=='X5'and vip:
     m['name']='DED';win(m,0,12,155,60,'DED','screen');label(m,0,55,'DATA ENTRY DISPLAY',124,4)
    else:
     m['name']='AMPCD'if b=='X5'else ('L 'if b=='X2'else 'R ')+('MFD'if vip else 'DDI')
     win(m,0,0,142,142,m['name']);label(m,0,97,m['name'],60,3)
     for j in range(20):
      v=29*(j%5-2);x,y=[(v,84),(84,-v),(-v,-84),(-84,v)][j//5]
      ctrl(m,'K',x,y,'OSB%02d'%(j+1),['↓','←','↑','→'][j//5])
   elif b=='F5':
    m['mounts']=[[x,y,3.5]for x in [-81,81]for y in [-14,14]]
    ctrl(m,'H',-18,0,'INERT');ctrl(m,'T',55,-3,'ARM');label(m,55,13,'ARM',24)
   else:
    m['mounts']=[[x,y,6.9]for x in [-68.135,68.135]for y in [-33.3375,33.3375]]
    if b=='F3':win(m,0,0,62,62,'RWR','round')
    else:ctrl(m,'G'if b=='F2'else 'T',0,0,{'F1':'GEAR','F2':'JETT','F4':'HOOK'}[b]);label(m,0,34,n.upper(),96,4)
   yield m
def catalog():
 yield from ptid()
 yield from layouts()
 for prefix,folder in [('modules','modules/panels'),('pilot','pilot/HG/side'),('pilot','pilot/HG/front'),('pilot','pilot/HU/side'),('pilot','pilot/HU/front')]:
  for p in read(d/(folder+'.json')):
   if prefix=='modules'and p['family']not in ('F-16C','F-4N'):continue
   code=p['code'];k=prefix+'-'+code;nr=p.get('rows',0)
   m=start(k,p['family'],p['kind'],p['station'],p.get('width',122),p.get('height',nr*9.525-.6),p['note'],p['refs'][0]if p['refs']else '',nr)
   m.update(kind='Compact',code=code,active=p.get('active',True),base=folder.rsplit('/',1)[0],controls=p['controls'],windows=p.get('windows',[]),mounts=p.get('mounts',[]))
   yield m
 for p in read(r/'Pilot/Replica/data.json'):
  if p['air']not in ('HU','HG','VP'):continue
  k=p['key'];w=p['w'];h=p['h']
  m=start(k,{'HU':'F-100D','HG':'A-10C II','VP':'F-16C'}[p['air']],p['name'],p['region'],w,h,p.get('note',''),p['source'])
  m.update(kind='W2',mounts=[[x-w/2,h/2-y,3.5] for x,y,_ in p['mounts']])
  for i,c in enumerate(p['controls'],1):
   x=c['x']-w/2;y=h/2-c['y'];t=c['t']
   if t=='counter':win(m,x,y,*c['hole'],'075','strip');continue
   t=dict(dual='D',selector='E',knob='P',bat='T',redcap='B',dark='B',light='L')[t]
   ctrl(m,t,x,y,c['n'],'',c['hole'][0]);m['controls'][-1].update(ref='C%02d'%i,diameter=c['w'])
  yield m
if __name__=='__main__':
 from collections import Counter
 print(Counter(m['air']for m in catalog()))
