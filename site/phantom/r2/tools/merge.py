from inputs import *
import hashlib,zlib,base64,struct,re
stats=collections.Counter()
catalog=[]
for p in allp:
 k=p['key'];a=k=='FP-04';ws=k.startswith('WS');side=k.startswith('PH')
 load=lambda n:table(read(k,n+'.csv'))[1:]
 refs=[r[:9] for r in load('Controls')]
 pads=table(adi.read('Electrical/Pads.csv'))[1:] if a else load('Pads')
 keys={r[0] for r in refs}
 assert len(keys)==len(refs)
 assert len(pads)%24==0
 used=set()
 for i,r in enumerate(pads):
  key='XYZ'[(i//8)%3]+str(1+i%8)
  assert r[0]==str(i//24+1) and r[4]=='J1.'+key and r[5]=='J2.'+key,(k,r)
  if r[2]=='OPEN':continue
  assert r[1] in keys and r[6] not in used and r[7]!='—',(k,r)
  used.add(r[6])
 if a:
  refs[0][6:]=['111 mm glass','73','70']
  bom=[['Common' if row[0].lower() in ('common','mount') else mode,*row[1:],''] for mode,name in [('Physical','Mechanical'),('Screen','Screen')] for row in table(adi.read('BOM-'+name+'.csv'))[1:] if mode=='Physical' or row[0].lower() not in ('common','mount')]
  outputs=[[mode,'C01','Attitude','Study',r[0],'—',r[1]+' · '+r[2]] for mode,name in [('Physical','Mechanical'),('Screen','Screen')] for r in table(adi.read('Electrical/'+name+'.csv'))[2:]]
  trials=[[r[0],int(next(b[1]for b in bom if b[2]==r[0])),r[1]] for r in table(adi.read('Parts.csv'))[1:] if r[2]=='Print']
  p['note']='Use the ADI R1 adapter and trim assembly. The mechanical fit trial has a single free spindle. The display route uses an active-area mask. Driver, gimbals and screen retention remain open.'
  cad=[]
 else:
  bom=load('BOM')
  outputs=[row[:7] for row in load('Outputs')]
  rows=load('Fit-parts') if not side else []
  trials=([[r[2],int(r[3]),r[4]] for r in rows] if ws else [[k,1,'Face'],['rail-pad',len(p['mounts']),'Trial pad']] if side else [[r[2],int(r[1]),r[3]] for r in rows])
  cad=json.loads(Path('cad/'+k+'.json').read_text())
  if ws:placed=[r for r in rows if r[5]]
  for j,row in enumerate(cad):
   if side:row[0]=k
   if ws:
    row[0]=row[0].split('-',1)[-1];assert row[0]==placed[j][2]
   origin=placed[j][1] if ws else 'C01' if (p.get('dial') and j or row[0] in ['Fit-Yoke','Fit-Lever','Fit-HookGrip','Fit-GearWheel']) else 'Face'
   raw=zlib.decompress(base64.b64decode(row[2]));n=row[1]
   vs=struct.unpack('<'+'i'*(n*3),raw[:n*12])
   extent=[round((max(vs[d::3])-min(vs[d::3]))/100,1) for d in range(3)]
   row.extend([origin,extent])
  assert cad[0][0]==k
 assert all(r[1] in keys for r in outputs),k
 assert all(any(r[1]==ref for r in pads+outputs) for ref in keys),(k,keys)
 active=[r[:8] for r in pads if r[2]!='OPEN']
 stats.update(assemblies=1,features=len(refs),faces=len(p['controls']),paths=len(active),pcb=len(pads)//24,outputs=len(outputs),cad=len(cad),brackets=len(refs)-len(p['controls']))
 entry={n:p[n] for n in ['key','name','variant','note','w','h','controls','art','bolts','mounts','source','dial','region','depth','web'] if n in p}
 entry.update(refs=refs,pads=active,outputs=outputs,bom=bom,cad=cad,trials=trials,lighting=[] if a else load('Lighting'))
 catalog.append(entry)
print(stats)
path=env('XF')/'r2'
(path/'assemblies.json').write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+'\n')
(path/'inventory.json').write_text(json.dumps(dict(stats),indent=2)+'\n')
