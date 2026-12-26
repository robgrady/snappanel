from verify import *
for name in sorted(Path('mesh').glob('Hinge-*-body.stl')):
 k=name.stem
 h=int(k.split('x')[-1].split('-')[0])
 case=loadraw(k).translate((0,0,2))
 lid=loadraw(k[:-4]+'lid').rotate((180,0,0)).translate((0,0,26.4))
 a=(0,h/2-1.45,22.8)
 vols=[(deg,(case^lid.translate(tuple(-v for v in a)).rotate((-deg,0,0)).translate(a)).volume())for deg in range(0,101,5)]
 assert all(v<=.002 for _,v in vols),(k,vols)
 print(k,'peak',max(vols,key=lambda p:p[1]),'first',next((d for d,v in vols if v>.002),None))
