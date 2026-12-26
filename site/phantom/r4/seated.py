"""Check intersections in the static print assembly. Excludes donor mechanisms and cables."""
from check import *
import sys
def seated(k,m):
    group={}
    ix={r[1]:r for r in m['parts']}
    def place(n,x,y,z,rx=0,ry=0,rz=0,label=None):
        t=solid(ix[n][2])
        if k=='FP-04':t=t.translate((0,0,-t.bounding_box()[2]))
        group[label or n]=t.rotate((rx,ry,0)).translate((x,y,z)).rotate((0,0,rz))
    top=-5 if k=='FP-04'else -3
    bottom=top-3
    back=bottom-m['depth']-3
    place('11-BayAdapter'if k=='FP-04'else 'R4-face',0,0,top)
    place('Rear-bridge',0,0,back)
    if not m['rail']:place('Panel-receiver',0,0,bottom)
    else:
        for i,(x,y) in enumerate(m['holes']):
            place('R4-wing',0,0,bottom,rz=180 if x>0 else 0,label='wing'+str(i))
            group['wing'+str(i)]=group['wing'+str(i)].translate((x,y,0))
        for i,x in enumerate(sorted(set(x for x,y in m['studs']))):place('Rail-witness',x,0,bottom-3,label='rail'+str(i))
    for i,(x,y) in enumerate(m['holes']):
        group['hardware'+str(i)]=up(disc(3,x,y),2.5)+up(disc(1.5,x,y),-back,back)+up(disc(3,x,y),m['depth'],back+3)+up(disc(3,x,y),2.5,back-2.5)
    r=m['rotate']
    if m['edge']:
        place('Edge-angle',-8,-12,back,-90,0,r)
        place('Edge-board-sled',-11,0,back,0,90,r)
        place('SP24-A-fit',-20.6,0,back-62,0,90,r)
    else:
        for i in range(m['boards']):place('SP24-A-fit',0,((m['boards']-1)/2-i)*26,back-9.6,0,0,r,'board'+str(i))
    if k=='FP-04':
        for n,z in [('01-Flange',1.5),('03-Tunnel',-8.5),('04-SlipPocket',-14.5),('05-BankMask',-22.5),('08-TrimPlate',7.5),('09-TrimWheel',10.5),('10-TrimStripe',22.6)]:
            place(n,0,0,z)
        for n,rx in [('06-Globe-N',-90),('07-Globe-S',90)]:place(n,0,3,-51.5,rx)
        for x in [0,112]:
            for y in [0,112]:place('12-Post-1',x,y,0,label='post'+str(x)+'-'+str(y))
        for y in [0,-94]:place('17-Saddle-1',0,y,-59.5,label='saddle'+str(y))
    if k in ('WS-09','FP-30'):
        x,y=(0,0)if k=='FP-30'else (-38,1)
        for n,z in [('A1-adapter',0),('A2-face',1),('A3-sleeve',-34.6),('A5-rim',2.8)]:place(n,x,y,z)
        place('A6-crown',x-21.2,y-21.2,11,180)
        place('A7-pusher',x+21.2,y+21.2,10.2,180)
    for n,pose in m['poses'].items():
        if n.startswith('C')and ix[n][4]in ['Dial','Detail']:place(n,*pose)
    bounds={n:z.bounding_box()for n,z in group.items()}
    errors=[]
    for n,t in combinations(group,2):
        a,b=bounds[n],bounds[t]
        if any(min(a[i+3],b[i+3])-max(a[i],b[i])<.001 for i in range(3)):continue
        v=(group[n]^group[t]).volume()
        if v>.001:errors.append((k,n,t,round(v,3)))
    return errors
if __name__=='__main__':
    errors=[]
    for k in sys.argv[1:]or records:
        for error in seated(k,records[k]):print(*error,flush=True);errors.append(error)
    print(len(errors),'intersections')
    assert not errors
