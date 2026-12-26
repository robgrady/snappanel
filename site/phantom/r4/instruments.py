from solids import *
def drum(put,name,w,h,s):
    s=s.replace(' ','')
    step=(w-.6)/len(s)
    for j,d in enumerate(s):
        plate=rect(step-.32,h-.45,r=.32)
        mark=word(d,step-.87,h*.69)if d!='.'else disc(.45,0,-h*.27)
        put(name+'-digit-'+str(j+1)+'-'+(d if d.isalnum()else 'mark'),relieved(plate,1.4,mark),-7.5,'Static number tile. Keep the digits in the marked order.','Option',step*(j-(len(s)-1)/2),0)
    put(name+'-tray',up(rect(w+2,h+2,r=.74),1.2)+up(rect(w+2,h+2,r=.74)-rect(w,h),1.55,1.12),-8.7,'Lipped tray for the individual digit tiles. Use clear sheet over the window.','Option')
def dial(k,q,id,put):
    kind=q['s']
    r=q['hole'][0]/2
    if kind=='ADI':
        # Accessory overlays for the independent ADI trial.
        put('Fixed-wing',up(rect(44,1.35,0,0,.4)+rect(1.64,12,0,0,.5)+disc(2.4),1.2),3,'Fit over the trial glass with removable adhesive. Check the horizon datum.','Option')
        for name,angle in [('Pitch-bar',0),('Bank-bar',90)]:
            put(name,up((rect(53,1.7,0,0,.46)+disc(2.55,-25,0)-disc(1.1,-25,0)).rotate(angle),1),4,'Separate director bar on a trial pin. Set the vertical stack by hand.','Motion')
        put('Failure-flag',relieved(rect(16,7,r=.6),1,word('OFF',12,4)),4,'Loose flag over the display. Check travel and mechanism.','Motion')
        return
    if kind=='CLOCK':
        mask=relief(k+'-'+id,47.625,47.625,disc(23.31))
        full=relief(k+'-'+id+'-full',47.625,47.625,disc(23.41))
        put('Static-watch',relieved(disc(23.8),1.4,full+disc(.78)),1,'Raised static time, numeral and chronograph pattern. Use instead of the flat decal blank.','Dial')
        put('Hour-numerals',relieved(disc(23.8)-disc(1.1),1.4,mask^disc(18.84)),1,'Alternative to A4. Raised hour figures on the 47.6 mm dial.','Option')
        put('Minute-chapter',relieved(ring(23.78,19.13),1,mask^ring(23.41,19.35)),2.4,'Separate timing track. Check hand and glass height before use.','Option')
        put('Arbor-cap',lathe([(1.16,0),(2.65,0),(2.65,1.55),(1.8,2.14),(0,2.14),(0,1.25),(1.16,1.25)]),4,'Cap for the trial center pin. No movement supplied.','Option')
        return
    # Shallow, removable instrument cartridge with a three-level retaining lip.
    thick=5 if k.startswith('WS-') else 4
    R=r+min(3,(q['w']-2*r)/2-.18)
    lip=lathe([(r-1.15,0),(R,0),(R,thick-.16),(R-.7,thick+.6),(r+.18,thick+.6),(r+.18,thick+.15),(r-.63,thick+.15),(r-1.15,thick-.24)])
    put('Turned-bezel',lip,0,'Set the wide shoulder on the face. Seat a clear sample before bonding the bezel.')
    put('Retaining-land',tube(r+.04,r-.86,.8),thick+.17,'Locate on the inner lip as a trim sample. Check glass thickness.','Option')
    cell=lathe([(r-1.85,0),(r-.3,0),(r-.3,13),(r-1.85,13),(r-1.85,4.4),(r-3.2,4.4),(r-3.2,3),(r-1.85,3)])
    put('Dial-cell',cell,-13,'Feed from the rear. Seat the dial on the inner step, facing outward. Check the aperture before bonding.')
    art=relief(k+'-'+id,r*2,r*2,disc(r-2.34))
    # A dial with a supported rear shoulder. One profile for each instrument source.
    stud=disc(1.1)if kind not in ('RWR','DSCG','ATT','STBY','LOS') else C()
    surface=disc(r-2.05)-stud
    put('Relief-'+kind,relieved(surface,1.4,art^(surface.offset(-.18))),-8.6,'Raised R3 scale on a trial seat. Use SVG artwork for fine strokes. The center hole, if present, is for a gauge pin.','Dial')
    put('Rear-stop',up(ring(r-2.1,max(3.25,r-4.6)),1.8),-13,'Rear retaining ring. Secure after checking bore and orientation.','Dial')
    if kind in ['ALT','HSI','ILS','BDHI','FUEL']:
        for i,(v,w,h)in enumerate({'ALT':[('01',34,26),('0',13,32),('2992',36,15)],'HSI':[('090',24,15),('229',24,15)],'ILS':[('230',30,19)],'BDHI':[('000',24,15)],'FUEL':[('0590',72,29)]}[kind]):
            drum(put,'Counter'+str(i+1),w*r/100,h*r/100,v)
    if kind in ('STBY','ATT'):
        # Two halves display a static pitch ladder for the combined rear instrument.
        R=r*.71
        for sign,name in [(1,'Sky'),(-1,'Ground')]:
            half=disc(R)^rect(R*2,R-.16,0,sign*R/2)
            lines=combine(rect(R*(.77 if j%2==0 else .36),.54,0,sign*j*R*.123)for j in range(1,7))
            put('Horizon-'+name,relieved(half,1.5,lines),-6.46,'Static pitch overlay. Use with a fixed attitude presentation.','Option')
        put('Aircraft-datum',up(poly([(-.71*r,1),(-2.7,1),(0,-1),(2.7,1),(.71*r,1),(.71*r,-.6),(3,-.6),(0,-2.85),(-3,-.6),(-.71*r,-.6)]),1.06),-3,'Apply to the inside of a clear sample.','Option')
    if kind=='KNOTS':
        # The Mach graduation rides on the inner moving scale.
        inner=r*.39;outer=r*.65
        scale=ring(outer,inner)
        put('Mach-ring',relieved(scale,1.15,art^ring(outer-.23,inner+.23)),-5.7,'Loose moving scale for the Mach drive. Compare alignment against the base before choosing the motion route.','Motion')
    if kind in ('BDHI','HSI','ILS'):
        put('Heading-index',up(poly([(-3,2.4),(0,-2.4),(3,2.4)]),1.4),-3.25,'Fixed index, align over the compass rose.','Option',0,r-5)
        put('Course-bar',up(rect(1.4,.42*r,r=.39),1.2),-3.9,'Separate deviation bar. Verify travel behind the reference mark.','Motion')
        if kind=='HSI':
            plane=rect(1.8,r*.41)+rect(r*.36,1.7,0,r*.045)+rect(r*.17,1.6,0,-r*.15)
            put('Aircraft-symbol',up(plane,1.1),-2.35,'Fixed aircraft symbol over the moving course card.','Option')
    if kind=='ILS':put('Marker-bezel',tube(9.25,5.5,3),0,'Fit around a separate marker lens.','Option',.81*r,.81*r)
    if kind=='RADAR':put('Low-altitude-test',tube(5.35,3.82,4.8),6,'Check warning lens and test pushpiece.','Option',.72*r,-.76*r)
    if kind=='TURN':
        put('Slip-channel',up(rect(31,9,r=3.5)-rect(28,6,r=2.85),1.65),-5,'Seat over the turn scale. Check a 5 mm ball sample.','Option',0,-.39*r)
    if kind in ('DSCG','RWR'):
        put('Glare-tube',lathe([(r-.78,0),(R-.3,0),(R-.5,1.7),(r+1.8,2.5),(r+1.3,11),(r-.4,11)]),thick+.6,'Optional shroud. Fit instead of extra trim. Check the sight line.','Screen')
def window(k,q,id,put):
    w,h=q['hole'];kind=q['t']
    if k=='FP-62':
        put('Edge-clamp',up(rect(4,101,r=.85),1.5)+up(rect(1.5,101,-1.25,0,.45),4.8,1.36),.1,'Mirror the pair on the two vertical edges. Use purchased clear sheet.','Mount',-66,0,0,2)
        put('Optical-pattern',up(ring(21.85,20.95)+around(22.6,12,rect(.98,2.8)),1.05),3.7,'Reticle placement check only. Remove this opaque gauge from the optical path.','Gauge')
        return
    if kind=='screen':
        put('Flexible-eyecup',scope(),0,'Continuous closed shell from the R3 hood profile. Check a soft material sample before use. PLA test is dimensional only.')
        put('Cursor-frame',up(rect(8.5,10,r=1.35)-rect(6.2,7.9,r=.4),.9),-4,'Loose trace cursor for the static presentation.','Option',18,12)
    else:
        put('Window-rim',clamp(w,h,2.65),0,'Locate at the opening. Allow for the clear window behind it.')
    field=rect(w-.62,h-.62,r=.62)
    ink=relief(k+'-'+id,w,h,field.offset(-.23))
    put('Readout',relieved(field,1.6,ink),-4.9,'Unpowered readout sample. Omit when fitting a working display.','Dial')
    put('Rear-mask',up(rect(w+2.4,h+2.4,r=1.2)-rect(w-.46,h-.46,r=.63),2.4),-5.4,'Mask the display edge. Check the active area and route cables independently.','Screen')
