from catalog import *
from collections import Counter
pcbs={a['key']:a for a in read(d/'pcb/allocations.json')}
def route(m):
 k=m['id'];s=m['wires']=[['PCB','Ref','Terminal','Solder in','Solder out','WAGO pin','Rig input','Check']]
 buy=m['buy']=[];m['cut']=[];m['boards']=0
 if m['kind']=='W2':
  with zipfile.ZipFile(d/'workshop'/(k+'.zip'))as z:
   for b,c,t,col,j1,j2,pin,host,_ in rows(z.read('Pads.csv'))[1:]:
    s.append([int(b),c,t,j1,j2,pin,host,'Pending'])
   for group,q,n,a,src in rows(z.read('BOM.csv'))[1:]:
    if any(x in n.lower()for x in ['3 mm face','sp24-a','standoff','insulated back carrier']):continue
    buy.append([group,q,n.replace(' + knob','').replace(' + caps',''),a])
  m['boards']=max(v[0]for v in s[1:])
 elif m['kind']=='Compact':
  for line in rows((d/'aircraft/files'/(k+'-Parts.csv')).read_bytes())[1:]:
   group,n,q,a=line[-4:];group=group if m['rows']else 'Inputs'
   if group.startswith('Print')or n in ('Fascia','Static insert')or 'knob'in n.lower():continue
   buy.append([group,q,n,a])
  if k in pcbs:
   obj=pcbs[k];m['boards']=len(obj['maps'])
   for p in obj['circuits']:
    b,pad,port,pin,c,t,board,host=[p[z]for z in ('copy','pad','port','pin','ref','role','board','input')]
    s.append([b,c,t,'J1.'+pad,'J2.'+pad,port+' · '+str(pin),' '.join([str(board),str(host)]).strip()or 'Open','Pending'])
 else:
  pt=k=='rio-ptid';aux=k=='rio-ptidaux';trial=m['kind']=='B3';bank=32 if trial else 20
  index=0
  for c in m['controls']:
   ref,t,name=c['ref'],c['type'],c['label']
   if t=='H':continue
   item={'S':'Momentary SPDT (ON)-OFF-(ON) rocker','T':'Maintained toggle','G':'Guarded NO pushbutton','B':'NO pushbutton','K':'Normally open momentary button','E':'Incremental A/B encoder','D':'Dual concentric A/B encoder','R':'Single-pole rotary • %d positions'%len(c.get('positions',[]))}[t]
   if trial and t=="R":item="Maintained SPDT ON-OFF-ON rotary, NT at center"
   buy.append(['Inputs',1,item,ref+' '+name+' • Ø'+str(c['bore'])+' mm trial hole. Confirm bushing, nut, actuator travel and 3 mm grip.'])
   groups=[['A','B'],['A','B']]if t=='D'else [c.get('positions',['A','B']if t=='E'else ['NO'])]
   for i,terms in enumerate(groups):
    prefix=('Outer 'if i==0 else 'Inner ')if t=='D'else ''
    for j,term in enumerate(terms):
     board=index//12+1;base='XYZ'[index//4%3];pin=1+2*(index%4);plug='D8-'+chr(65+index//4)
     host=m['code']if trial else 'PTID'if pt else 'AUX'if aux else m['bay']
     target=host+'-'+str(1+index//bank)+' IN%02d'%(index%bank+1)
     for a,role,endpoint in [(pin,prefix+term,target),(pin+1,prefix+'COM'if not j else 'OPEN',target+' return'if not j else 'OPEN')]:
      s.append([board,ref,role,'J1.'+base+str(a),'J2.'+base+str(a),plug+' · '+str(a),endpoint,'Pending'if endpoint!='OPEN'else 'Isolate'])
     index+=1
  m['boards']=(index+11)//12
  pairs=(index+3)//4
  if trial:
   for n in range(2*index,8*pairs):
    plug='D8-'+chr(65+n//8)
    pad='XYZ'[n//8%3]+str(1+n%8)
    s.append([n//24+1,'—','OPEN','J1.'+pad,'J2.'+pad,plug+' · '+str(1+n%8),'OPEN','Isolate'])
  if pairs:
   buy.extend([['Inputs',pairs,'WAGO 231-608 + 231-108/037-000','Matched D8 pairs. Unique coding, labels and strain relief per port.'],['Host',index,'Dry-contact input channels',f'Logical banks of {bank}. Provide a common return within each selector or encoder group. Assign actual board pins before power.']])
  if m['rows']:buy.extend([['Mount',4,'M3 low head screws','Try 6 mm. Check thread engagement.'],['Mount',4,'Stud + receptacle','Check Ø6.9 mm wing bores on coupon.']])
  else:buy.append(['Mount',4,'M3 hardware'if m['mounts'][0][2]<4 else 'Stud and receptacle','Use matching support. Measure grip on actual stack.'])
 if m['boards']:
  count=m['boards']
  buy.extend([['Inputs',count,'SP24-A bare solder board','One 88 × 22 mm board per PCB number. Verify its pad map before fabrication.'],['Mount',2*count,'M3 × 18 mm insulated through set','Board posts at 80 mm centers. Check grip.'],['Mount',4*count,'M3 fixing kit','Carrier to measured backboard.'],['Inputs',count*6,'Insulating ties','Strain relief each bank.'],['Inputs',1,'Insulated leads, solder and labels','Measure each route with slack at both ends.']])
  m['cut'].extend([['PCB',count,'Backboard drill pattern','Four Ø3.6 mm holes at 96 × 24 mm centers. Reserve 108 × 36 mm plus service space per board.'],['Loom','Fit','Insulated hook-up wire','One control lead and one tail per used through net. Measure with a string, include bends and label both ends.']])
  assert len(set((b,r)for b,_,_,r,*_ in s[1:]))==len(s)-1
 if m['windows']:
  buy.append(['Live option',len(m['windows']),'Display or movement kit','Optional substitute per window. Provide separate data, mounting and matched supply. Check envelope before buying.'])
