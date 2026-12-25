"""Original static print inserts for SnapPanel simulator mockups.

art(name, w, h, shape) returns an SVG group centered at (0, 0) in mm,
positive Y down. The parent document supplies the SVG root and viewBox.
Indications are decorative examples, with simplified scales and symbology.
"""
from html import escape
from math import cos, sin, radians

INK, FACE, EDGE, STEEL = '#070d11', '#151c20', '#37444a', '#859399'
IVORY, PALE, GOLD, RED = '#f6f1db', '#c7d1ca', '#ffc261', '#f8634e'
GLASS, DIM, GREEN, MINT = '#061611', '#347e59', '#75ed92', '#b4ffb6'
SKY, SOIL = '#365f70', '#86543b'


def _n(n):
    return f'{n:.3f}'.rstrip('0').rstrip('.') if abs(n) > .0005 else '0'


def _pt(deg, r, x=0, y=0):
    """Clockwise from the index at twelve o'clock."""
    a = radians(deg)
    return x + r * sin(a), y - r * cos(a)


class _Drawing:
    """Simple inline vector primitives. Repeated inserts share no SVG IDs."""
    def __init__(self):
        self.elements = []

    def put(self, s):
        self.elements.append(s)

    def begin(self, x=0, y=0, angle=0, scale=1):
        self.put(f'<g transform="translate({_n(x)} {_n(y)}) rotate({_n(angle)}) scale({_n(scale)})">')

    def end(self):
        self.put('</g>')

    def path(self, d, ink, sw=.6, fill='none'):
        self.put(f'<path d="{d}" fill="{fill}" stroke="{ink}" stroke-width="{_n(sw)}"/>')

    def line(self, pts, ink=IVORY, sw=.7, fill='none', close=False):
        d = 'M' + ' '.join(f'{_n(x)},{_n(y)}' for x, y in pts)
        self.path(d + ('Z' if close else ''), ink, sw, fill)

    def poly(self, pts, fill, ink='none', sw=.6):
        self.line(pts, ink, sw, fill, True)

    def disk(self, x, y, r, fill='none', ink='none', sw=.6):
        self.put(f'<circle cx="{_n(x)}" cy="{_n(y)}" r="{_n(r)}" fill="{fill}" '
                 f'stroke="{ink}" stroke-width="{_n(sw)}"/>')

    def box(self, x, y, w, h, fill='none', ink='none', sw=.6, r=0):
        self.put(f'<rect x="{_n(x-w/2)}" y="{_n(y-h/2)}" width="{_n(w)}" height="{_n(h)}" '
                 f'rx="{_n(r)}" fill="{fill}" stroke="{ink}" stroke-width="{_n(sw)}"/>')

    def text(self, x, y, label, size=6, ink=IVORY, mono=False, anchor='middle'):
        family = 'Menlo,Consolas,monospace' if mono else 'Arial,Helvetica,sans-serif'
        self.put(f'<text x="{_n(x)}" y="{_n(y + size*.35)}" text-anchor="{anchor}" '
                 f'font-family="{family}" font-weight="700" font-size="{_n(size)}" '
                 f'fill="{ink}" stroke="none">{escape(str(label))}</text>')

    def arc(self, r, start, end, ink, sw=.7, x=0, y=0):
        x0, y0 = _pt(start, r, x, y)
        x1, y1 = _pt(end, r, x, y)
        self.path(f'M{_n(x0)} {_n(y0)}A{_n(r)} {_n(r)} 0 {int(abs(end-start)>180)} '
                  f'{int(end>start)} {_n(x1)} {_n(y1)}', ink, sw)

    def tick(self, angle, inner, outer, ink=IVORY, sw=.75, x=0, y=0):
        self.line([_pt(angle, inner, x, y), _pt(angle, outer, x, y)], ink, sw)

    def scale(self, count, major, start=0, end=360, ri=39, ro=45, ink=IVORY):
        for i in range(count + int(abs(end-start) < 360)):
            long = i % major == 0
            self.tick(start+(end-start)*i/count, ri if long else ro-(ro-ri)*.45,
                      ro, ink if long or ink != IVORY else PALE, 1.25 if long else .64)

    def needle(self, angle, length=39, width=2.1, ink=IVORY, tail=8):
        self.begin(angle=angle)
        self.poly([(-width,tail),(-width*.56, -length+6),(0,-length),
                   (width*.56, -length+6),(width,tail)], ink, INK, .6)
        self.box(0, tail*.4, width*1.32, tail*.75, EDGE)
        self.end()

    def cap(self, s=1):
        self.disk(0, 0, s*4.3, INK, STEEL, .8)
        self.disk(0, 0, s*2.4, EDGE)
        self.disk(-s*.6, -s*.6, s*.85, PALE)

    def plane(self, ink=IVORY, sw=1.5, s=1):
        self.line([(0,-9*s),(0,8*s)], ink, sw)
        self.line([(-8*s,-1*s),(8*s,-1*s)], ink, sw)
        self.line([(-3*s,6*s),(3*s,6*s)], ink, sw)

    def index(self, deg=0, r=46, ink=GOLD, half=3.4, depth=5):
        self.begin(angle=deg)
        self.poly([(-half,-r),(half,-r),(0,-r+depth)], ink, INK, .5)
        self.end()


def _attitude(d, standby):
    # The sphere perimeter itself forms each horizon edge. No clipping needed.
    d.disk(0, 0, 36.5, INK, EDGE, 1.5)
    d.begin(angle=-8 if standby else -12)
    d.disk(0, 0, 35, SKY if standby else '#405e6d')
    d.path('M-35 0A35 35 0 0 0 35 0Z', 'none', 0, SOIL if standby else '#775139')
    d.line([(-35,0),(35,0)], IVORY, 1.3)
    for side in (-1,1):
        for i in range(1,6):
            y = side*i*5.2
            a = 11 if i%2 == 0 else 5
            d.line([(-a,y),(a,y)], IVORY, .85 if a==11 else .65)
            if a == 11:
                for j in (-1,1):
                    d.text(16.4*j, y, i*5, 5.1)
    d.index(0, 35, IVORY, 3, 5)
    d.end()
    for angle in (-90,-60,-45,-30,-20,-10,10,20,30,45,60,90):
        major = angle % 30 == 0
        d.tick(angle,38,45 if major else 41.6,IVORY,1.35 if major else .85)
    d.index(0, 45, GOLD, 3.6, 6.5)
    for side in (-1,1):
        wing = [(side*31,0),(side*8,0),(side*8,3.8)]
        d.line(wing, INK, 4.1)
        d.line(wing, GOLD, 2.4)
    d.disk(0,0,2.4,GOLD,INK,1)
    if not standby:
        for j in (-2,-1,1,2):
            d.disk(j*6,32,.95,IVORY,INK,.55)
            d.disk(31,j*6,.95,IVORY,INK,.55)
        d.line([(-18,-4),(18,-4)], INK, 2.2)
        d.line([(-18,-4),(18,-4)], IVORY, 1.1)
        d.line([(4,-16),(4,16)], INK, 2.2)
        d.line([(4,-16),(4,16)], IVORY, 1.1)
    d.arc(41,154,206,PALE,1.2)
    for a in (171,189):
        d.tick(a,38.6,43.3)
    d.disk(0,41,2.65,IVORY,INK,.7)


def _compass(d, mode):
    d.disk(0,0,45,INK,EDGE,.9)
    d.disk(0,0,27.5,FACE,EDGE,.8)
    heading = 15
    d.scale(72,3,-heading,360-heading,39.6,44)
    for i, label in enumerate(('N','3','6','E','12','15','S','21','24','W','30','33')):
        d.begin(angle=i*30-heading)
        d.text(0,-34.4,label,7.6 if i%3 == 0 else 6.7)
        d.end()
    d.index(0,47,GOLD,3.2,5)
    for i in range(1,8):
        d.tick(i*45,44.4,47.7,PALE,1.5)
    if mode in ('HSI','BDHI'):
        d.box(0,-17,19.5,8.4,INK,STEEL,.6,.7)
        d.text(0,-17,'028',6,IVORY,True)
    if mode=='HSI':
        d.begin(angle=44)
        d.line([(0,-27),(0,-10)], GOLD,2)
        d.poly([(-4,-22),(0,-29),(4,-22)], GOLD,INK,.5)
        d.line([(0,10),(0,26)], GOLD,2)
        for x in (-20,-10,10,20):
            d.disk(x,0,1.45,'none',IVORY,.78)
        d.line([(5,-9),(5,9)],GOLD,2.2)
        d.end()
        d.plane()
    elif mode in ('RMI','BDHI'):
        # Respect the distance window on the BDHI.
        angle = -57 if mode=='BDHI' else -32
        d.begin(angle=angle)
        d.poly([(-1,29),(-1,-20),(-4,-20),(0,-29),(4,-20),(1,-20),(1,29)],GOLD,INK,.55)
        d.end()
        d.begin(angle=59)
        d.line([(-1.25,23),(-1.25,-18),(-4,-18),(0,-27),(4,-18),
                (1.25,-18),(1.25,23),(4,27),(-4,27),(-1.25,23)],IVORY,1)
        d.end()
        d.cap(.9)
    else:
        d.plane(IVORY,2,1.8)
        d.text(0,22,'HDG',5.2,PALE)


def _course(d):
    d.scale(72,3,ri=39.6,ro=44)
    for i, label in enumerate(('N','3','6','E','12','15','S','21','24','W','30','33')):
        d.begin(angle=i*30)
        d.text(0,-34.5,label,7.2 if i%3==0 else 6.4)
        d.end()
    d.index(0,47,GOLD,3.2,5)
    d.disk(0,0,27,INK,EDGE,.76)
    d.text(0,-20,'CRS',5.4,PALE)
    d.box(0,-12,20,8,INK,STEEL,.65,.5)
    d.text(0,-12,'000',6.2,IVORY,True)
    for j in (-2,-1,1,2):
        d.disk(9*j,2,1.55,'none',PALE,.78)
    d.disk(0,2,3.3,'none',IVORY,.98)
    d.line([(-5.5,-6),(-5.5,13)],GOLD,1.8)
    d.text(0,19,'TO',5.9,IVORY)


def _clock(d):
    d.scale(60,5,ri=40)
    for i in range(12):
        d.text(*_pt(i*30,34),i or 12,7.8)
    d.begin(0,16)
    d.disk(0,0,9.6,INK,STEEL,.6)
    for i in range(12):
        d.tick(i*30,6.3 if i%3==0 else 7.4,8.7,IVORY,.62)
    d.line([(0,0),(4,4)],GOLD,1)
    d.disk(0,0,1.3,IVORY)
    d.end()
    d.needle(-55,23,2.6)
    d.needle(48,34,2)
    d.tick(109,-7,41,GOLD,1)
    d.cap(.78)


def _altimeter(d):
    d.scale(50,5)
    for i in range(10):
        d.text(*_pt(i*36,33),i,8.6)
    d.text(0,-20,'ALT',6.5)
    d.box(-1,-10,30,10,INK,STEEL,.8,.6)
    d.box(6.8,-10,13,9.2,IVORY)
    d.text(-7.6,-10,'012',7.7,IVORY,True)
    d.text(6.8,-10,'40',7.7,INK,True)
    d.box(0,17,23,8.6,INK,STEEL,.55)
    d.text(0,17,'29.92',6.4,IVORY,True)
    d.text(0,25,'IN HG',4.9,PALE)
    d.needle(86.4,40,2.1)
    d.cap()


def _vertical(d, climb):
    # Zero at nine o'clock, climb clockwise, descent counterclockwise.
    for side in (-1,1):
        d.scale(30,5,-90,-90+side*157)
        for i,n in enumerate((0,1,2,3,4,5,6)):
            if side==1 or i:
                d.text(*_pt(-90+side*i*157/6,33.5),n,7.5)
    d.text(0,-16,'UP',6.5)
    d.text(0,16,'DOWN',6.5)
    d.text(21,-4,'FT/MIN',5.2)
    d.text(21,4,'x1000',5.2,PALE)
    d.line([(12,0),(30,0)],STEEL,.58)
    d.needle(-75 if climb else -103,40)
    d.cap()


def _airspeed(d):
    d.scale(70,10,-150,150,39.3,45)
    for i in range(8):
        d.text(*_pt(-150+i*300/7,33),i or '0',8)
    d.text(0,-14,'KNOTS',6.2)
    d.text(0,-7.5,'x100',5.1,PALE)
    d.arc(23,-143,143,STEEL,.7)
    for i in range(15):
        d.tick(-143+i*286/14,20 if i%2==0 else 21.5,23.3,STEEL,.66)
    d.text(0,13,'MACH',5.7,PALE)
    d.box(0,23,17.8,9.5,INK,STEEL,.65,1)
    d.text(0,23,'.44',7.5,IVORY,True)
    d.needle(-45,40)
    d.cap()


def _turn(d):
    d.arc(38,-62,62,STEEL,.85)
    for a in (-43,0,43):
        d.tick(a,33,43,IVORY,2.5)
    for a in (-26,26):
        d.tick(a,37,41,PALE,1.3)
    for j,label in ((-1,'L'),(1,'R')):
        d.text(33*j,-15,label,8)
    d.text(0,-25,'TURN',5.6)
    d.begin(angle=7)
    d.poly([(-35,-1),(-8,-2),(-2,-2),(-1,-10),(1,-10),(2,-2),(8,-2),
            (35,-1),(35,1),(4,2),(2,4),(-2,4),(-4,2),(-35,1)],IVORY,INK,.6)
    d.disk(0,0,3.1,GOLD,INK,.6)
    d.end()
    d.path('M-29 13Q0 23 29 13L29 23Q0 33 -29 23Z',STEEL,1,PALE)
    for j in (-6,6):
        d.line([(j,18),(j,27)],INK,1)
    d.disk(-.6,22.8,4.2,INK)
    d.disk(-2,21.2,1,STEEL)
    d.text(0,36,'SLIP',5.7,PALE)


def _gear(d):
    d.text(0,-36,'GEAR',6.4)
    d.line([(0,-17),(-24,16),(24,16),(0,-17)],STEEL,1.2)
    for x,y,label in [(0,-17,'N'),(-24,16,'L'),(24,16,'R')]:
        d.disk(x,y,11,INK,EDGE,1)
        d.disk(x,y,8.1,GREEN,DIM,.85)
        d.text(x,y,label,8.7,INK)
    d.text(0,33,'DOWN',6.8)


def _wing(d):
    d.text(0,-39,'SWEEP',5.4)
    d.arc(43,20,74,PALE,1.25)
    d.arc(43,-74,-20,PALE,1.25)
    for j in (-1,1):
        for i in range(20,71,5):
            d.tick(j*i,39 if i%10 else 37,44,IVORY,1 if i%10 else 1.6)
            if i in (20,40,60):
                d.text(*_pt(j*i,30.5),i,5.9)
    d.begin(0,-6)
    d.poly([(0,-21),(3,-11),(3,-5),(26,8),(26,12),(3,6),(2,17),(8,21),
            (8,24),(0,22),(-8,24),(-8,21),(-2,17),(-3,6),(-26,12),
            (-26,8),(-3,-5),(-3,-11)],IVORY)
    d.end()
    for j in (-1,1):
        d.index(28*j,47,GOLD,3,7.5)
    d.text(0,26,'AUTO',5.5,PALE)
    d.text(0,35,'28°',7.7,GOLD,True)


# Outer tick labels, unit caption, illustrated pointer location as a fraction
# of the sweep. Colored arcs are decorative, never operating limits.
_DIALS = {
    'RAD ALT': ('0 1 2 5 10 15 20 25', 'FT x100', .357),
    'AOA': ('0 5 10 15 20 25 30', 'UNITS', .29),
    'G': ('-3 -2 -1 0 1 2 3 4 5 6 7 8 9', 'ACCEL', 4/12),
    'OIL': ('0 20 40 60 80 100', 'PSI', .68),
    'HYD': ('0 1 2 3 4', 'PSI x1000', .695),
    'CABIN': ('0 5 10 15 20 25 30 35', 'FT x1000', .21),
    'NOZZLE': ('0 20 40 60 80 100', '% OPEN', .29),
    'RPM': ('0 20 40 60 80 100', 'PERCENT', .851),
    'FAN': ('0 20 40 60 80 100', 'RPM %', .716),
    'ITT': ('0 2 4 6 8 10', '°C x100', .563),
    'EGT': ('0 2 4 6 8 10', '°C x100', .654),
    'EPR': ('1.0 1.2 1.4 1.6 1.8 2.0', 'RATIO', .697),
    'FUEL': ('0 2 4 6 8 10 12', 'LB x1000', .599),
    'FLOW': ('0 2 4 6 8 10', 'LB/H x1000', .283),
    'AC LOAD': ('0 20 40 60 80 100', 'PERCENT', .331),
    'BOOST': ('0 1 2 3 4', 'PSI x1000', .70),
    'PNEU': ('0 1 2 3 4', 'PSI x1000', .68),
    'TAS': ('0 1 2 3 4 5 6 7', 'KT x100', .36),
    'RANGE': ('0 10 20 30 40 50 60', 'NM', .437),
    'BRAKE': ('0 1 2 3 4', 'PSI x1000', .63),
    'OXY': ('0 20 40 60 80 100', 'QTY %', .741),
    'SUPPLY': ('0 100 200 300 400', 'PSI', .66),
    'CORE': ('0 20 40 60 80 100', 'RPM %', .862),
    'FLAPS': ('UP 10 20 30 DN', 'DEG', .073),
    'FWD FUEL': ('0 1 2 3 4 5 6', 'LB x1000', .559),
    'TOT FUEL': ('0 2 4 6 8 10 12', 'LB x1000', .599),
    'APU RPM': ('0 20 40 60 80 100', 'PERCENT', .942),
    'APU EGT': ('0 2 4 6 8 10', '°C x100', .349),
    'DC LOAD': ('0 20 40 60 80 100', 'PERCENT', .268),
}


def _dial(d, name):
    labels, units, value = _DIALS[name]
    ticks = labels.split()
    angle = -135 + 270*value
    # Alternating minor tick weights keep the smallest faces readable.
    steps = 4 if len(ticks)>8 else 5
    d.scale((len(ticks)-1)*steps,steps,-135,135,39,44)
    for i, label in enumerate(ticks):
        d.text(*_pt(-135+270*i/(len(ticks)-1),32.5),label,
               6.2 if len(label)>=3 or len(ticks)>10 else 7.4)
    d.arc(46,-135,135,STEEL,.67)
    d.arc(46,-135,angle,GOLD if name in ('AOA','G') else '#63c597',1.7)
    d.text(0,17,name,7.6 if len(name)<6 else 6.7)
    d.text(0,26,units,5.45,PALE)
    if name in ('RPM','FAN','CORE','ITT','EGT','FUEL','FLOW'):
        value_text = f'{value*100:.1f}' if name in ('RPM','FAN','CORE') else str(round(
            value * {'ITT':1000,'EGT':1000,'FUEL':12000,'FLOW':10000}[name]))
        x = (-10 if angle>0 else 10) if abs(angle)<54 else 0
        d.box(x,-15,21.8,9,INK,STEEL,.7,.6)
        d.text(x,-15,value_text,6.8,IVORY,True)
    if name=='G':
        for j in (-79,-11):
            d.tick(j,7,26,GOLD,1.25)
            d.index(j,27,GOLD,2.5,6)
    if name in ('HYD','OIL'):
        d.needle(angle-(35 if name=='OIL' else 18),35,1.83,GOLD,6)
    if name=='RAD ALT':
        d.index(-102,46,GOLD,3,7)
    d.needle(angle,27 if name=='G' else 39,2.1)
    d.cap()


def _warning(d):
    d.disk(0,0,46,GLASS,DIM,.8)
    for r in (12,26,40):
        d.disk(0,0,r,'none',DIM,.68)
    for i in range(36):
        d.tick(i*10,40 if i%9==0 else 43,45,GREEN if i%9==0 else DIM,.8)
    for a in (0,90,180,270):
        d.tick(a,10,14,GREEN,.9)
        d.tick(a,25,27.5,GREEN,.85)
    d.plane(MINT,1.05,.68)
    for x,y,label in ((-13,-23,'A'),(24,-7,'S'),(-18,17,'U')):
        d.disk(x,y,6,GLASS)
        d.text(x,y,label,7.5,GREEN,True)
    d.line([(-13,-31),(-5,-23),(-13,-15),(-21,-23),(-13,-31)],MINT,.83)
    d.line([(20,-12),(24,-15),(28,-12)],GREEN,.8)
    d.line([(-22,22),(-18,25),(-14,22)],GREEN,.8)
    d.text(0,34,'RWR',5.1,GREEN,True)


def _radar(d):
    # Simple range arcs and phosphor returns for both the round and CRT versions.
    d.disk(0,0,46,GLASS,DIM,.85)
    for r in (16,32,48,64):
        d.arc(r,-39,39,DIM,.8,0,27)
    for a in (-39,-20,0,20,39):
        d.tick(a,2,64,DIM,.67,0,27)
    for i in range(-8,9):
        d.tick(i*4.875,61 if i%4==0 else 62.5,64,GREEN,.75,0,27)
    d.poly([(0,27), _pt(-19,63,0,27),_pt(-12,63,0,27)],'#154128')
    d.tick(-12,0,63,GREEN,.83,0,27)
    for x,y in ((-24,-16),(-11,-25),(17,-7),(21,-12),(-5,8)):
        d.box(x,y,6,2.7,DIM)
        d.box(x,y,4.6,1.15,MINT)
    for j in (-1,1):
        d.line([(17+3*j,-11),(17+5*j,-11),(17+5*j,-3),(17+3*j,-3)],MINT,.8)
    d.text(0,35,'RANGE  40',5.6,GREEN,True)


def _cross_pointer(d, name):
    d.disk(0,0,41,INK,EDGE,1)
    d.disk(0,0,26,FACE,STEEL,.75)
    d.text(0,-33,name,6.4,IVORY)
    d.text(0,33,{'LABS':'ROLL','AZ EL':'AZ','TRIM':'PITCH'}[name],5.75,PALE)
    for i in (-1,1):
        d.text(33*i,0,'L' if i<0 else 'R',6)
        for j in range(1,5):
            d.disk(i*j*5.2,0,.9,PALE)
            d.disk(0,i*j*5.2,.9,PALE)
    d.disk(0,0,3.4,'none',GOLD,1)
    x,y={'LABS':(-7,8),'AZ EL':(12,-8),'TRIM':(0,-3.4)}[name]
    d.line([(x,-26),(x,26)],IVORY,1.35)
    d.line([(-26,y),(26,y)],IVORY,1.35)
    d.disk(x,y,2.4,GOLD,INK,.65)


def _standby_compass(d):
    d.box(0,0,76,38,INK,STEEL,.75,4)
    d.text(0,-29,'MAG',6.1,PALE)
    for i in range(-4,5):
        x=i*8
        d.line([(x,-15),(x,-6 if abs(i)%3==0 else -10)],IVORY,.87)
    for i,label in enumerate(('3','N','33')):
        d.text((i-1)*24,3,label,9.8)
    d.line([(5,-17),(5,17)],GOLD,1.1)
    d.text(0,30,'COMPASS',6.1,PALE)


def _round(d, name):
    d.disk(0,0,50,INK)
    d.disk(0,0,48.7,FACE,EDGE,.8)
    d.disk(0,0,47,FACE,INK,1.3)
    if name in ('ADI','STBY ATT','ATT','ARTIFICIAL HORIZON'):
        _attitude(d,name!='ADI')
    elif name in ('HSI','HDG','BDHI','RMI','HEADING'):
        _compass(d,name)
    elif name=='COMPASS':
        _standby_compass(d)
    elif name in ('LABS','TRIM','AZ EL'):
        _cross_pointer(d,name)
    elif name=='COURSE':
        _course(d)
    elif name in ('VSI','VVI'):
        _vertical(d,name=='VSI')
    elif name in _DIALS:
        _dial(d,name)
    elif name in ('IAS MACH','IAS','AIRSPEED'):
        _airspeed(d)
    elif name=='CLOCK':
        _clock(d)
    elif name=='TURN':
        _turn(d)
    elif name=='GEAR':
        _gear(d)
    elif name=='WING':
        _wing(d)
    elif name in ('ALT','ALTIMETER'):
        _altimeter(d)
    elif name=='RWR':
        _warning(d)
    elif name=='RADAR':
        _radar(d)
    else:
        d.scale(40,5,-130,130)
        d.text(0,20,name[:10],6)
        d.needle(54)
        d.cap()


def _vdi(d):
    d.box(0,-23,94,46,'#0b271d')
    d.box(0,23,94,46,'#133d29')
    for i in range(-6,7):
        x=i*5
        d.line([(x,-35),(x,-32 if i%3==0 else -33.4)],GREEN,.6)
        if i%3==0:
            d.text(x,-40,f'{(15+i*5)%360:03}',4.9,GREEN,True)
    d.poly([(-2,-30),(2,-30),(0,-33)],MINT)
    d.line([(-46,0),(-11,0)],MINT,.8)
    d.line([(11,0),(46,0)],MINT,.8)
    for i in (-3,-2,-1,1,2,3):
        y=i*8.6
        for s in (-1,1):
            x=s*(15 if abs(i)%2==0 else 11)
            d.line([(s*4,y),(x,y),(x,y+(1.8 if i<0 else -1.8))],GREEN,.78)
            if abs(i)==2:
                d.text(21*s,y,10,5,GREEN,True)
    for s in (-1,1):
        d.line([(s*14,-3),(s*7,-3),(s*4,0)],MINT,1.1)
        d.box(35*s,-11,20,8,GLASS,GREEN,.66)
        d.text(35*s,-11,('245' if s<0 else '1240'),5.7,MINT,True)
    d.disk(0,0,2.1,'none',MINT,.8)
    d.text(-34,39,'NAV',5.6,GREEN,True)
    d.text(34,39,'+600',5.6,GREEN,True)
    d.line([(-22,33),(-12,33),(-12,36),(12,36),(12,33),(22,33)],GREEN,.8)
    d.line([(0,33),(0,39)],MINT,.8)


def _hsd(d):
    d.disk(0,0,38,'none',DIM,.8)
    for i in range(72):
        a=i*5-15
        d.tick(a,34 if i%3==0 else 36,38,GREEN,.84 if i%3==0 else .52)
        if i%6==0:
            d.begin(angle=a)
            d.text(0,-30,('N','3','6','E','12','15','S','21','24','W','30','33')[i//6],5.6,GREEN,True)
            d.end()
    d.disk(0,0,18.4,'none',DIM,.7)
    d.index(0,41,MINT,3,5.5)
    d.plane(MINT,1.15,.8)
    d.line([(-19,9),(-6,15),(12,-12),(18,-31)],GREEN,.81)
    d.disk(12,-12,3.2,GLASS,MINT,.9)
    d.disk(-6,15,2.2,GLASS,GREEN,.85)
    d.text(-33,-42,'NAV',5.7,GREEN,True)
    d.text(33,-42,'015',5.7,GREEN,True)
    d.text(-32,42,'TCN',5.7,GREEN,True)
    d.text(28,42,'28 NM',5.7,GREEN,True)


def _map(d):
    # A fictional coastal chart with terrain contours, a river and a course line.
    d.box(0,0,81,77,'#182f21')
    d.poly([(-40,-38),(-14,-38),(-23,-27),(-19,-16),(-26,-7),(-11,8),
            (-11,17),(-24,23),(-36,38),(-40,38)],'#142d3b')
    d.line([(-14,-38),(-23,-27),(-19,-16),(-26,-7),(-11,8),(-11,17),
            (-24,23),(-36,38)],'#719dab',.72)
    d.line([(-25,-8),(-11,-14),(-5,-12),(7,-18),(11,-27),(30,-38)],'#719dab',1)
    for dx,dy,scale in ((21,6,1.1),(4,-29,.62),(-1,27,.72)):
        d.begin(dx,dy,25,scale)
        for s in (.45,.72,1):
            d.begin(scale=s)
            d.path('M-11 -9Q-8 -20 4 -16Q18 -10 11 1Q10 16 -1 17Q-13 18 -8 8Q-5 0 -11 -9Z',
                   '#526442',.9/s,'#31442c')
            d.end()
        d.end()
    for r in (15,29):
        d.disk(0,7,r,'none',GREEN,.59)
    route = [(-19,31),(0,7),(-3,-21),(24,-29)]
    d.line(route,INK,2.4)
    d.line(route,GOLD,1.05)
    for x,y in route:
        d.disk(x,y,2.1,GLASS,GOLD,.88)
    d.begin(0,7)
    d.plane(IVORY,1.7,.94)
    d.end()
    d.text(5,-16,'03',5.4,MINT,True)
    d.text(-31,-29,'N',5.75,MINT,True)
    d.line([(-31,-15),(-31,-24),(-33,-20)],MINT,.86)
    d.line([(-31,-24),(-29,-20)],MINT,.86)
    d.box(27,30,23,8,GLASS)
    d.text(27,30,'10 NM',5.3,MINT,True)


def _video(d):
    # Simplified grayscale camera image. All perspective lines stay in-bounds.
    d.box(0,0,81,77,'#737e79')
    d.box(0,-27,81,23,'#acb9b4')
    d.poly([(-40,-18),(-27,-27),(-23,-24),(-9,-28),(6,-19),(13,-24),
            (24,-21),(33,-29),(40,-25),(40,-13),(-40,-13)],'#65736f')
    d.poly([(-40,-14),(-16,-17),(-4,-13),(21,-19),(40,-14),(40,-8),
            (-40,19)],'#505f5b')
    d.poly([(-40,5),(-9,-9),(11,-9),(40,15),(40,38),(-40,38)],'#737e79')
    d.poly([(-4,-9),(3,-9),(15,38),(-19,38)],'#303b38')
    d.line([(-3,-9),(-17,38)],PALE,.8)
    d.line([(2,-9),(13,38)],PALE,.8)
    for x,y,l in ((-.5,-8,1.8),(-.7,-4,2.2),(-.9,2,3.4),(-1.3,10,5),(-1.8,21,8)):
        d.line([(x,y),(x-.12,y+l)],IVORY,1)
    for i in range(4):
        d.box(12+i*6,-2+i*4,5+i,3+i,'#34433f')
        d.box(12+i*6,-3+i*4,5+i,1.2,PALE)
    for k in range(4):
        d.begin(angle=90*k)
        for ink,sw in ((INK,2),(MINT,.85)):
            d.line([(-10,-5),(-10,-10),(-5,-10)],ink,sw)
            d.line([(0,-14),(0,-24)],ink,sw)
        d.end()
    d.disk(0,0,1.45,GLASS,MINT,.75)
    d.box(-27,-31,19,8,GLASS)
    d.text(-27,-31,'TV',5.4,MINT,True)
    d.box(26,30,22,8,GLASS)
    d.text(26,30,'WIDE',5.3,MINT,True)


def _mfcd(d, left):
    (_map if left else _video)(d)
    d.box(0,0,81.5,77.5,'none',DIM,.65)
    for i,label in enumerate(('NAV','TAD' if left else 'TGP','A10')):
        if i==1:
            d.box(0,-44,20,8,GREEN)
        d.text((i-1)*32,-44,label,5.35,GLASS if i==1 else GREEN,True)
    for i,label in enumerate(('CDU','TAD','TGP','SMS','MSG')):
        x=(i-2)*19
        if i==(1 if left else 2):
            d.box(x,44,16,7.5,'none',GREEN,.68)
        d.text(x,44,label,5,GREEN,True)
    for s in (-1,1):
        for y in (-32,-16,0,16,32):
            d.line([(44*s,y),(48*s,y)],GREEN,.85)


def _cdu(d, width, height):
    s=min(height/7.2,width/14)
    y = height/8.5
    x = width*.445
    d.text(0,-3.15*y,'NAV   1/2',s,MINT,True)
    d.line([(-x,-2.37*y),(x,-2.37*y)],DIM,.65)
    for i,(caption,data) in enumerate([('WAYPT','03'),('IDENT','COAST'),('HDG','015'),
            ('DIST','28 NM'),('ETA','10:17:30')]):
        d.text(-x,(i-1.7)*y,caption,s*.81,GREEN,True,'start')
        d.text(x,(i-1.7)*y,data,s*.81,MINT,True,'end')
    d.line([(-x,3.15*y),(x,3.15*y)],DIM,.62)


def _sight(d, hud, w):
    # Static combiner artwork for a rectangular card with no projection.
    d.box(0,-22,w-5,50,'#102a27')
    d.box(0,25,w-5,44,'#0d211b')
    if hud:
        edge=min(54,w/2-13)
        for s in (-1,1):
            d.line([(s*11,3),(s*36,3)],GREEN,.85)
            for i in (-3,-2,-1,1,2,3):
                y=i*9+3
                x=16 if abs(i)%2==0 else 11
                d.line([(s*4,y),(s*x,y),(s*x,y+(1.6 if i<0 else -1.6))],GREEN,.7)
                if abs(i)==2:
                    d.text(s*22,y,10,5.5,GREEN,True)
            d.box(s*edge,-9,19.6,9,GLASS,GREEN,.72)
            d.text(s*edge,-9,'245' if s<0 else '1240',6,MINT,True)
        d.disk(0,3,3,'none',MINT,.88)
        d.line([(-8,3),(-3,3)],MINT,.8)
        d.line([(3,3),(8,3)],MINT,.8)
        d.line([(0,0),(0,-3)],MINT,.8)
        for i in range(-6,7):
            d.line([(i*5,-36),(i*5,-32 if i%3==0 else -34)],GREEN,.78)
            if i%3==0:
                d.text(i*5,-41,f'{(15+i*5)%360:03}',4.9,GREEN,True)
        d.poly([(-2,-29),(2,-29),(0,-32)],MINT)
        d.text(-edge,39,'NAV',5.4,GREEN,True)
        d.text(edge,39,'03',5.4,GREEN,True)
        d.text(0,39,'015',5.55,GREEN,True)
    else:
        d.disk(0,0,22,'none',GOLD,1.25)
        for i in range(24):
            d.tick(i*15,17.8 if i%6==0 else 20,26.6 if i%6==0 else 24,GOLD,.9)
        d.disk(0,0,1.4,GOLD)
        for a in (0,90,180,270):
            d.tick(a,8,14,GOLD,.82)
            d.tick(a,29,38,GOLD,.88)
        for a in (45,135,225,315):
            d.arc(32,a-16,a+16,GOLD,.88)


def _screen(d, name, w, h):
    d.box(0,0,w,h,GLASS)
    d.box(0,0,w-2,h-2,'none','#244436',.64)
    if name in ('SIGHT','HUD'):
        _sight(d,name=='HUD',w)
    elif name=='VDI':
        _vdi(d)
    elif name=='HSD':
        _hsd(d)
    elif name in ('L MFCD','R MFCD'):
        _mfcd(d,name.startswith('L'))
    elif name=='CDU':
        _cdu(d,w,h)
    elif name=='RWR':
        _warning(d)
    elif name=='RADAR':
        _radar(d)
    else:
        label=name[:32]
        size=min(h*.57, w*1.3/max(len(label),1))
        d.text(0,0,label,size,MINT,True)


def art(name, w, h, shape):
    """Return a self-contained, centered SVG group in the supplied mm aperture.

    Valid shapes are round, screen or strip. Strips display the literal name.
    """
    w,h=float(w),float(h)
    if not (w>0 and h>0 and shape in ('round','screen','strip')):
        raise ValueError('Use positive dimensions with round, screen or strip')
    name=' '.join(str(name).split()).upper()
    title=escape(name or 'Display',quote=True)
    scale=min(w,h)/100
    d=_Drawing()
    d.put(f'<g role="img" aria-label="{title}" stroke-linejoin="round" '
          'stroke-linecap="butt" stroke="none" letter-spacing="0" font-style="normal">')
    d.put(f'<title>{title}</title>')
    d.put(f'<g transform="scale({scale:.10g})">')
    if shape=='round':
        _round(d,name[2:] if name.startswith(('L ','R ')) else name)
    elif shape=='strip':
        d.box(0,0,w/scale,h/scale,GLASS)
        d.text(0,0,name,min(55,1.35*w/scale/max(1,len(name))),MINT,True)
    else:
        _screen(d,name,w/scale,h/scale)
    d.end()
    d.end()
    return ''.join(d.elements)
