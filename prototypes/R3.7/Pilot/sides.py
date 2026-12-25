"""Generate the full pilot side banks against the R3.7 geometry and port profile."""
from pathlib import Path
import io,sys,os,json,importlib,shutil
from itertools import product
from copy import deepcopy
home=Path(__file__).resolve().parent
src=home.parent/'Modules'
sys.path.extend([str(src),str(home.parent/'Source')])
import design as d, fabricate as f, strokes as st, art, plates, records
import numpy as np
from shapely import union_all,Point
from geometry import print_wing as wing,fascia,cyl
import cadquery as cq
out=Path(os.environ.get('ST','build')).resolve()
out.mkdir(exist_ok=True,parents=True)
families={'PH':('F-4E','phantom'),'BU':('F-14B(U)','tomcat'),'HU':('F-100D','sabre'),'HG':('A-10C II','hog')}
flight={'PH':'https://f4.manuals.heatblur.se/cockpit/pilot/','BU':'https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/','HU':'https://grinnellidesigns.github.io/f-100d-manual/Introduction/','HG':'https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/'}
compact={
'PH':[
 ('Starter / trim','START TRIM','left_console/front_section','S:START:L OFF R,B:TRIM:RESET'),
 ('Refueling','AIR REFUEL','left_console/center_section','T:RECEPT:OPEN SHUT,B:RELEASE:PUSH'),
 ('Cabin controls','CABIN','right_console/center_section','E:TEMP:DEC INC,T:AIR:NORM OFF'),
 ('Formation lights','FORMATION','right_console/wall','E:FORMATION:DEC INC,E:INDEXER:DEC INC')],
'BU':[
 ('Wing sweep remote','WING SWEEP','left_console','S:SWEEP:FWD N AFT,B:AUTO:PUSH'),
 ('Landing surfaces','FLAPS','left_console','S:FLAPS:UP N DN,T:BRAKE:EXT RET'),
 ('Display power','VDIG-R','right_vertical_console','T:HUD:ON OFF,T:VDI:ON OFF,T:HSD:ON OFF'),
 ('Pilot audio','ICS','left_console','E:ICS:DEC INC,E:UHF:DEC INC')],
'HU':[
 ('Flaps','FLAPS','cockpit-left','S:FLAPS:UP MID DN,T:EMERG:ON OFF'),
 ('Canopy and hook','CANOPY HOOK','cockpit-left','S:CANOPY:OP OFF CL,B:HOOK:RELEASE'),
 ('Oxygen regulator','OXYGEN','cockpit-right','T:SUPPLY:ON OFF,T:DILUTER:NORM 100,S:EMER:EM N TEST'),
 ('Anti-collision lights','EXT LIGHTS','cockpit-right','T:BEACON:ON OFF,T:FLOOD:ON OFF,T:POSITION:ON OFF')],
'HG':[
 ('Flight surfaces','FLAPS','', 'S:FLAPS:UP MVR DN,T:SPD BRK:EXT RET'),
 ('Emergency trim','EMER TRIM','', 'S:PITCH:UP N DN,S:ROLL:L N R'),
 ('Data entry','CDU SCROLL','', 'S:PAGE:UP N DN,B:CLR:PUSH,B:MK:PUSH'),
 ('Warning audio','WARNING','', 'E:STALL:DEC INC,E:PEAK PRFM:DEC INC')]}
def register(key):
 orig=deepcopy(d.PANELS)
 d.PANELS[:]=[p for p in orig if key=='PH' and p['family']=='F-4E']
 name,mod=families[key]
 importlib.import_module(mod).register(d.panel,d.row,d.low,d.REFERENCES)
 for i,(kind,title,page,controls) in enumerate(compact[key]):
  ref=flight[key]+(page+'.html' if page else '')
  d.REFERENCES.append(ref)
  d.panel(key+'-'+str(81+i),name,kind,title,'REMOTE',('LI1','LI2','RI1','RI2')[i],[len(d.REFERENCES)-1],
   'Inboard simulator remote. Confirm command availability and center actions. Use momentary returns for incremental commands. Encoders require step bindings.',
   d.row(*(tuple(c.split(':')) for c in controls.split(',')),y=0))
  d.PANELS[-1]['rows']=8 if i<2 else 10
 ans=deepcopy(d.PANELS);d.PANELS[:]=orig
 seen=set()
 for p in ans:
  assert p['family']==name,(name,p['family'])
  p['active']=p['station'] not in seen
  seen.add(p['station'])
  p['pilot']=key
  p['width']=149;p['height']=round(p['rows']*9.525-.6,2)
 assert len(seen)==16 and sum(p['active'] for p in ans)==16,seen
 return ans
st.font.update({'(':'36 15 11 30',')':'16 35 31 10'})
def markings(p):
 if p['rows']==12:
  return st.legends(p)
 h=p['height']/2
 g=[st.text(p['family'],-35,h-8,3.45,23,.64), st.text(p['face'],13,h-8,4.5,66,.77),
    st.mark([(-49,h-14),(49,h-14)],.65),st.mark([(-49,-h+9),(49,-h+9)],.65),
    st.text(p['code'],0,-h+5,3,27,.6)]
 for c in p['controls']:
  x,k=c['x'],c['type']
  g+=[st.text(c['label'],x,16,3.55,30,.67),st.text(c['sub'],x,-16,3.1,30,.62)]
  if k in 'EP':g+=st.dial(x,0,k=='P')
  if k=='B':g.append(f.disk(x,0,10).difference(f.disk(x,0,9.35)))
  if k in 'ST':
   for sign in (-1,1):g.append(st.mark([(x+sign*7,-6),(x+sign*9,-6),(x+sign*9,6),(x+sign*7,6)],.7))
 return union_all(g).simplify(.016,preserve_topology=True)
def shape(p):
 a=f.roundbox(122,p['height'],2)
 for x,y in screws(p):a=a.difference(f.disk(x,y,1.75))
 for c in p['controls']:a=a.difference(f.disk(c['x'],c['y'],c['bore']/2))
 b=markings(p)
 assert a.contains(b) and b.distance(a.boundary)>.49,p['code']
 bodies=[]
 for c in p['controls']:
  x,y=c['x'],c['y']
  assert b.distance(Point(x,y))>c['diameter']/2+.48,(p['code'],c)
  keep=f.disk(x,y,c['keep']/2)
  assert keep.bounds[0]>=-51 and keep.bounds[2]<=51 and c['rear']<34.7
  assert all(keep.distance(prev)>1 for prev in bodies)
  assert keep.distance(f.disk(0,p['height']/2-18.85,2.5))>=2
  bodies.append(keep)
 return a,b,f.solid(a,3)+f.solid(b,.4,3)
def screws(p):return list(product([-57,57],[-(p['rows']-3)*9.525/2,(p['rows']-3)*9.525/2]))
def folders(k):
 target=out/k
 f.root=plates.root=records.root=target
 f.out=target/'Print';f.step=target/'STEP'
 for folder in ['Print','STEP','Images','Plates','Front','Inserts']:(target/folder).mkdir(parents=True,exist_ok=True)
 return target
def step(item,path):
 assert item.isValid()
 cq.exporters.export(item,str(path))
 check=cq.importers.importStep(str(path)).val()
 assert check.isValid() and len(check.Solids())==1 and abs(item.Volume()-check.Volume())<.001
def mkwing(n):
 name='SP%d-Wing'%n
 w=wing(n).translate((-63.25,0,-65))
 step(w,f.step/(name+'.step'))
 vs,fs=w.tessellate(.02,.10)
 m=f.tm.Trimesh([v.toTuple() for v in vs],fs)
 return f.export(name,f.md.Manifold(f.md.Mesh(m.vertices.astype('float32'),m.faces.astype('uint32'))),4)
def patch(b,p):
 side=b[0];j=int(b[2]);n=(j-1)*4+(9 if 'O' in b else 1)
 return {'D8-A':(side,n),'D8-B':(side+'-EXT',n),'A6':(side+'-EXT',2*j-1) if j<=4 else (side,2*j-5)}
def make(k):
 pp=register(k)
 t=folders(k)
 audit=[mkwing(n) for n in (8,10,12)]
 for name in ['SP-Fit','SP-D6']:
  for e in ['.3mf','.stl']:shutil.copyfile(src/'Print'/(name+e),t/'Print'/(name+e))
  audit+= [r for r in json.loads((src/'checks.json').read_text()) if r['name']==name]
 for p in pp:
  code=p['code'];n=p['rows']
  print(code,p['station'],p['kind'],flush=True)
  a,b,body=shape(p)
  audit.append(f.export(code,body,4+len(p['controls'])))
  blank=fascia(n).translate((0,0,-68))
  for c in p['controls']:blank=blank.cut(cyl(c['x'],c['y'],-1,c['bore']/2,5))
  step(blank,t/'STEP'/(code+'.step'))
  art.face=lambda v:(a,b,body)
  s=art.svg(p).replace('113.7',str(p['height'])).replace('56.85',str(p['height']/2)).replace('42.8625',str((n-3)*9.525/2))
  (t/'Images'/(code+'.svg')).write_text(s)
  data=plates.plate(code,n)
  m=f.tm.load_mesh(io.BytesIO(data),file_type='3mf')
  assert m.is_volume and m.body_count==3 and np.allclose(m.extents,[181,p['height'],3.4],atol=.001)
  (t/'Plates'/(code+'-Kit.3mf')).write_bytes(data)
 records.PANELS=pp;records.board=lambda p:patch(p['station'],p)
 records.main()
 import csv
 path=t/'Parts.csv'
 table=list(csv.reader(path.open(encoding='utf-8-sig')))
 for r in table[1:]:
  if r[4]=='SP12-Wing':r[4]='SP%d-Wing'%next(p['rows'] for p in pp if p['code']==r[0])
 records.write('Parts.csv',table)
 for name,v in [('side',pp),('checks',audit)]:(t/(name+'.json')).write_text(json.dumps(v,indent=1)+'\n')
if __name__=='__main__':
 for k in sys.argv[1:] or families:make(k)
