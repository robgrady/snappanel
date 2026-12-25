"""Fit stacks with the front surface at Z = 0 mm. Does not model bought hardware."""
import os,json,cadquery as cq
from pathlib import Path
w=Path(os.environ['W'])
for p in json.loads((w/'data.json').read_text()):
 k=p['key']
 a=cq.Assembly(name=k+'-fit')
 def put(name,x,y,z,shape=None):
  part=shape if shape is not None else cq.importers.importStep(str(w/'kit'/(name+'.step'))).val()
  part=part.translate((x,y,z))
  a.add(part,name=name)
  return part
 x,y=-p['w']/2,-p['h']/2
 face=put(k,x,-y,-3)
 if p.get('dial'):
  n=str(p['w'])
  put('Fit-Lip-'+n,0,0,0)
  put('Fit-Barrel-'+n,x,y,-21)
  put('Clear-insert',0,0,-4,cq.Solid.makeCylinder((p['w']-9.2)/2,1))
  if p['dial'] not in ['DSCG','RWR']:put('Fit-Drive-'+n,x,y,-24)
 elif k!='FP-62':
  pivot=k in ('FP-31','FP-38')
  rim=put('Fit-Case-'+k,x,y,-39 if pivot else -27)
  if pivot:
   c=p['controls'][0]
   u,v=x+c['x'],-y-c['y']
   plate=put('Fit-Pivot-'+k[-2:],x,y,-43)
   yoke=put('Fit-Yoke',u-11.5,v-18,-39)
   arm=cq.importers.importStep(str(w/'kit/Fit-Lever.step')).val().translate((-12,-6,-3)).rotate((0,0,0),(0,1,0),-90)
   for deg in range(-20,21,5):
    test=arm.rotate((0,0,0),(1,0,0),deg).translate((u,v,-21))
    for b in [rim,yoke,face,plate]:assert test.intersect(b).Volume()<1e-5,(k,deg)
   put('Fit-Lever',u,v,-21,arm)
   name='Fit-GearWheel' if k=='FP-31' else 'Fit-HookGrip'
   grip=cq.importers.importStep(str(w/'kit'/(name+'.step'))).val()
   if k=='FP-38':grip=grip.translate((-19.5,-8.5,0))
   put(name,u+3.5,v,40,grip.rotate((0,0,0),(0,1,0),90))
 target=Path(os.environ['STAGE'])/'modules'/k/'Fit.step'
 a.export(str(target))
 result=cq.importers.importStep(str(target)).val()
 assert result.isValid() and len(result.Solids())==len(a.children),k
 print(k,flush=True)
