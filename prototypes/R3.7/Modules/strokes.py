"""Small open single-line faceplate alphabet. Paths use a 4 by 6 design grid."""
import math
from shapely import LineString, Point, box, union_all
from shapely.geometry import Polygon
font={
 'A':'00 04 26 44 40/03 43','B':'00 06 36 45 44 33 03/33 42 41 30 00','C':'45 36 16 05 01 10 30 41',
 'D':'00 06 26 44 42 20 00','E':'46 06 00 40/03 33','F':'46 06 00/03 33','G':'45 36 16 05 01 10 30 41 43 23',
 'H':'00 06/03 43/40 46','I':'06 46/26 20/00 40','J':'06 46 41 30 10 01','K':'00 06/01 46/13 40',
 'L':'06 00 40','M':'00 06 23 46 40','N':'00 06 40 46','O':'10 01 05 16 36 45 41 30 10',
 'P':'00 06 36 45 44 33 03','Q':'10 01 05 16 36 45 42 20 10/22 40','R':'00 06 36 45 44 33 03/23 40',
 'S':'45 36 16 05 04 13 33 42 41 30 10 01','T':'06 46/26 20','U':'06 01 10 30 41 46',
 'V':'06 04 20 44 46','W':'06 00 23 40 46','X':'06 40/00 46','Y':'06 23 46/23 20','Z':'06 46 00 40',
 '1':'15 26 20/00 40','2':'05 16 36 45 44 00 40','3':'06 46 23 33 42 41 30 00','4':'36 02 42/36 30',
 '5':'46 06 03 33 42 41 30 00','6':'46 16 05 01 10 30 41 42 33 03','7':'06 46 10',
 '8':'13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33','9':'03 33 45 36 16 05 03/45 41 30 10',
 '0':'10 01 05 16 36 45 41 30 10/01 45','-':'03 43','/':'00 46','+':'03 43/20 26',' ':''
}
def mark(points,width=.65):
    return LineString(points).buffer(width/2,quad_segs=2,join_style='round')
def text(t,x,y,h=3.4,w=29,sw=.60):
    t=t.upper()
    lengths=[3.7 if c==' ' else 6.8 for c in t]
    total=sum(lengths)-2.8
    sx=min(h/6,(w-sw)/total)
    # Keep the spaces between adjacent letters printable.
    if sx<.327:raise ValueError(('Caption too tight',t,w))
    start=x-total*sx/2;out=[]
    for c,a in zip(t,lengths):
        for path in font[c].split('/'):
            if not path:continue
            out.append(mark([(start+int(v[0])*sx,y+(int(v[1])-3)*h/6) for v in path.split()],sw))
        start+=a*sx
    return union_all(out)
def dial(x,y,pot):
    out=[]
    for deg in range(-120,121,30):
        r=math.radians(deg)
        end=12.5 if deg%60==0 else 11.75
        out.append(mark([(x+math.sin(r)*a,y+math.cos(r)*a) for a in [10.85,end]],.63))
    if pot:
        out.append(mark([(x+10.92*math.sin(math.radians(deg)),y+10.92*math.cos(math.radians(deg))) for deg in range(-120,121,4)],.54))
    return out
def legends(p):
    tom=p['family']=='F-14B'
    # Small caps, one continuous white layer change, no loose glyphs.
    out=[text(p['family'],-37.5,47.5,3.55,20,.67),text(p['face'],12.5,47.5,5,63,.83),
         mark([(-50,39),(50,39)],.79),mark([(-24.8,43.5),(-24.8,51.5)],.71),
         text(p['footer'],0,-48.2,3.2,52,.64),mark([(-49,-48.2),(-29,-48.2)],.75),
         mark([(29,-48.2),(49,-48.2)],.75)]
    if p['id']=='VP04':
        out.append(mark([(0,31),(0,-37)],.7))
        for x,t,a,b,d in [(-25,'ROLL','HDG SEL','ATT HOLD','STRG SEL'),(25,'PITCH','ALT HOLD','A/P OFF','ATT HOLD')]:
            out.extend([text(t,x,29,4.5,32,.75),mark([(x-17,23),(x+17,23)],.64),text(a,x,15,3.4,31),text(b,x+10,-3,3,20),text(d,x,-22,3.4,31)])
            for sign in [-1,1]:
                out.append(mark([(x-10,sign*9-3),(x-6,sign*9-3)],.72))
        return union_all(out)
    if tom:
        for a in [-1,1]:
            out.append(mark([(a*44,-1.9),(a*49,-1.9),(a*49,2)],.64))
            out.append(mark([(a*44,-1.9),(a*49,-1.9),(a*49,-6)],.64))
        out.append(mark([(-44,-1.9),(44,-1.9)],.58))
    else:
        out.append(mark([(-49,-1.9),(49,-1.9)],.7))
    for c in p['controls']:
        x,y,k=c['x'],c['y'],c['type']
        count=sum(d['y']==y for d in p['controls'])
        width={1:60,2:43,3:30}[count]
        out += [text(c['label'],x,y+15.8,3.44,width,.65),text(c['sub'],x,y-14.3,3.05,width,.59)]
        if k in 'EP':out.extend(dial(x,y,k=='P'))
        if k in 'TS':
            for s in [-1,1]:
                out.append(mark([(x+7*s,y-7),(x+9*s,y-7),(x+9*s,y+7),(x+7*s,y+7)],.67))
                if k=='S':out.append(mark([(x+7*s,y),(x+9*s,y)],.67))
        if k=='B':
            out.append(Point(x,y).buffer(10.1,quad_segs=32).difference(Point(x,y).buffer(9.42,quad_segs=32)))
        if count==1:
            for sign in [-1,1]:
                out.append(mark([(sign*24,y-9),(sign*36,y-9),(sign*36,y+9),(sign*24,y+9)],.72))
    return union_all(out).simplify(.016,preserve_topology=True)
