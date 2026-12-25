"""Front Panel FP0.1. Five upper bays and four lower stations. Simulator envelopes only.
Run python bridge.py with cadquery 2.7.0. Uses the same origin as the cockpit.
"""
import cadquery as cq
from pathlib import Path
from itertools import product
def box(x,y,z,w,l,h,r=0,ax='Z'):
    s=cq.Workplane().box(w,l,h)
    if r:s=s.edges('|'+ax).fillet(r)
    return s.val().translate((x,y,z))
def cyl(x,y,z,r,l,ax='Z'):
    return cq.Solid.makeCylinder(r,l,(x,y,z),{'X':(1,0,0),'Y':(0,1,0),'Z':(0,0,1)}[ax])
def tubeX(start,end,y,z,w,h,t=2):
    return box((start+end)/2,y,z,end-start,w,h).cut(box((start+end)/2,y,z,end-start+2,w-2*t,h-2*t))
def bridge(add,layout='glass'):
    add('Forebeam',tubeX(-607,607,800,327,56,76,3))
    for s in (-1,1):
        add('Front_post',box(464*s,800,-5.5,52,52,589,4),'marine','simfab')
        add('Host_rail',box(464*s,711.5,-316,43,229,32,2,'Y'),'marine','simfab')
        add('Front_tab',box(452*s,589,-292,56,52,16,2),'marine','simfab')
    for j,x in enumerate([-406,-203,0,203,406]):
        key='X'+str(j+1)
        def face(n,v,col):add(n,v,col,'display',key)
        face('Display_base',box(x,744,350,194,56,204,10,'Y'),'panel')
        if layout=='steam' or layout=='hybrid' and 0<j<4:
            for z in (301,399):
                face('Gauge_ring',cyl(x,705,z,44,11,'Y').cut(cyl(x,704,z,39,13,'Y')),'dark')
                face('Gauge_glass',cyl(x,707,z,39,9,'Y'),'glass')
                for k in (-1,1):
                    face('Instrument_screw',cyl(x+k*62,712,z,3,4,'Y'),'silver')
        elif j!=2:
            face('MFD_glass',box(x,713,350,148,6,148,4,'Y'),'glass')
            for a in [-1,1]:
                for i in [-2,-1,0,1,2]:
                    face('MFD_keys',[box(x+a*85,711,350+i*29,12,10,16,2,'Y'),box(x+i*29,711,350+a*86,16,10,12,2,'Y')],'alloy')
        else:
            face('UFC_glass',box(x,713,410,156,6,40,3,'Y'),'glass')
            for r,k in product(range(4),range(5)):
                face('UFC_key',box((k-2)*32,710,374-r*31,27,12,23,3,'Y'),'alloy')
    add('Lower_beam',tubeX(-377,377,767,196,34,68,3))
    for x in (-337,337):add('Lower_ear',box(x,789,242.5,35,10,93))
    for j,x in enumerate([-279,-93,93,279]):
        key='F'+str(j+1)
        def ft(n,v,col):add(n,v,col,'display',key)
        ft('Front_module',box(x,726,190,181,48,102,5,'Y'),'panel')
        for s,k in product([-1,1],repeat=2):ft('Stud',cyl(x+s*68.135,698,190+k*33.3375,4,4,'Y'),'silver')
        if j==2:ft('RWR',cyl(x,696,181,31,6,'Y'),'glass')
        elif j==1:
            ft('Jettison',cyl(x,691,181,17,11,'Y'),'red')
            ft('Guard',[box(x+s*23,693,181,5,18,50) for s in (-1,1)],'orange')
        else:
            ft('Handle',box(x,687,183,9,30,9,2),'silver')
            ft('Handle_cap',cyl(x-18,672,183,13,36,'X'),'ivory' if j==0 else 'dark')

if __name__=='__main__':
    root=Path(__file__).resolve().parent
    colors={'dark':'242C30','silver':'A3B6B7','alloy':'788B8F','marine':'405F70','glass':'0A242B','panel':'344247','ivory':'E0E7DC','orange':'F5A539','red':'D55245'}
    for layout in ('glass','hybrid','steam'):
        a=cq.Assembly(name='Front_Panel_'+layout)
        pieces=[]
        def collect(name,b,color='marine',role='front',tag=''):
            if role=='simfab' or name=='Front_post':return
            if isinstance(b,list):b=cq.Compound.makeCompound(b)
            assert b.isValid()
            key=str(len(pieces))+'_'+tag+'_'+name
            hx=colors[color]
            a.add(b,name=key,color=cq.Color(*[int(hx[j:j+2],16)/255 for j in (0,2,4)]))
            pieces.append((key,b))
        bridge(collect,layout)
        for i,(k,b) in enumerate(pieces):
            q=b.BoundingBox()
            for n,o in pieces[:i]:
                if k.endswith("_Handle_cap") and n.endswith("_Handle") and k.split("_")[1]==n.split("_")[1]: continue # cap surrounds stem
                r=o.BoundingBox()
                if all(min(getattr(q,d+'max'),getattr(r,d+'max'))-max(getattr(q,d+'min'),getattr(r,d+'min'))>.001 for d in 'xyz'):
                    assert b.intersect(o).Volume()<.001,(k,n)
        file=str(root/('FP_'+layout+'.step'))
        a.export(file)
        assert cq.importers.importStep(file).val().isValid()
        print(layout,len(pieces),'groups | STEP readback and nominal intergroup intersection checks passed')
