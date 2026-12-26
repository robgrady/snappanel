from solids import *
# Parts are flat on z=0. Assemble stacked trim outwards from the control center.
def controls(k,p,r,q,put):
    t=q['t'];ref=r[0];role=r[3];w,h=q['w'],q['h'];b=q['hole'][0]
    small=ref.startswith('B')
    s=q.get('s') or q['n']
    if t=='cam':
        put('Switch-cam',up((disc(5.5)+rect(4.2,7,0,4.6,.9))-disc(3.15),2),-7,'6.3 mm test bore. Check switch throw on the shared shaft.','Motion')
    elif t in ('knob','selector','dual'):
        outer=min(w*.47,8.25) if not small else 5.25
        concentric=t=='dual'
        deep=7.2 if small or concentric else 11.6
        fin=t=='selector' and w>=16
        a,c=knob(outer,deep,4.15 if concentric else 3.15,fin)
        put('Shaft-spacer',tube(4.85,3.83,1.6),0,'Under the switch nut. Check threaded length on the donor.')
        put('Outer-grip' if concentric else 'Fluted-grip',a,3.2,'8.3 mm sleeve trial.' if concentric else '6.3 mm shaft trial. Use a measured insert for torque. Align the removable cap.')
        if concentric:
            put('Outer-index',relieved(ring(outer-.4,4.15),1.2,rect(1.2,outer-5.3,0,(outer+3.9)*.5,.25)),3.2+deep,'Set the outer index before fitting the inner hub.')
            d,e=knob(outer*.71,7.4,1.75,False)
            put('Inner-grip',d,12.2,'3.5 mm inner bore trial. Check concentric shafts and free rotation.')
            put('Inner-cap',e,19.6,'Bond to the upper rim after calibration.')
        else:put('Selector-fin' if fin else 'Index-cap',c,3.2+deep,'Align the raised witness at the chosen detent. Bond to the rim only.')
        if k=='WS-07D':
            crank=rect(30,8,10,0,3)+disc(7)+disc(5,22,0)-disc(3.15)-disc(1.8,22,0)
            put('Crank-arm',up(crank,3),2,'22 mm pitch. Use an M3 pin and check travel.','Motion')
            put('Crank-roller',tube(4.1,1.8,8),5.3,'Slip over the trial M3 pin.','Motion',22,0)
    elif t in ('bat','guard','paddle'):
        put('Toggle-escutcheon',lathe([(3.4,0),(5,0),(5,1.0),(4.6,1.5),(3.4,1.5)]),0,'6.8 mm trial clearance for the threaded toggle bushing.')
        put('Boot',lathe([(1.9,0),(3.5,0),(3.5,.9),(2.7,1.1),(3.05,1.6),(3,2.15),(2.45,2.4),(2.55,3),(2.05,3.6),(1.9,3.6)]),2.4,'Flexible sleeve sample for the toggle. Check full travel.','Gauge')
        if t=='paddle':
            bat=rect(7.7,5,r=1)-disc(1.53)
            cap=up(bat,7)+up(rect(7.7,5,r=1),1,6.9)
        else:cap=lathe([(1.51,0),(2.5,0),(2.63,1),(2.43,6.6),(2.15,7.5),(1.25,8.18),(0,8.31),(0,6.2),(1.51,6.2)])
        put('Paddle-tip'if t=='paddle' else 'Bat-sleeve',cap,11.5,'3 mm trial stem opening. Check donor before fitting. Do not restrict switch throw.')
        if t=='guard':
            # Print open side up. A separate purchased guard is required for functional retention.
            shell=up(rect(13.8,23,r=1.5),1.6)
            for side in (-1,1):
                shell+=up(rect(1.45,21,side*6.05,0,.46),15,1.48)
            hinge=up(disc(2.2),13.5,-6.75).rotate((0,90,0)).translate((0,9,16))
            bore=up(disc(1.1),19,-9.5).rotate((0,90,0)).translate((0,9,16))
            put('Hinged-cover',(shell+hinge)-bore,22,'Print on outer lid. Check a 2 mm trial pin. Use a purchased guard for positive locking.','Gauge',0,0,180)
        if k in ('PH-inboard','FP-36') and ('master'in q['n'].lower() or q['n']=='JETT'):
            put('Finger-fence',up(rect(1.6,13,r=.45),10),0,'Pair beside the switch after checking adjacent labels.','Gauge',0,0,0,2)
    elif t in ('dark','redcap'):
        key=k=='WS-keyer' and q['n']!='STEER'
        size=11.5 if key else 8.2
        cross=rect(size,size,r=1.8)if key else disc(size/2)
        face=legend(s,size-1.4,6.8) if key else (ring(3.25,2.55) if t=='redcap' else disc(1.8))
        cap=up(cross-disc(1.8),4.6)+relieved(cross,1.95,face).translate((0,0,4.48))
        put('Marked-key' if key else 'Plunger-cap',cap,3.2,'3.6 mm test plunger. Confirm release and full return before bonding.')
        put('Button-collar',tube(4.9,3.8,2),0,'7.6 mm test opening. Check button shoulder.')
    elif t=='light':
        put('Lamp-collar',lathe([(2.55,0),(3.6,0),(3.6,1.8),(3.15,2.35),(2.55,2.35)]),0,'Align with the 5.2 mm light aperture.')
        put('Domed-lens',lathe([(0,0),(2.28,0),(2.28,6),(1.85,7.1),(.9,7.8),(0,7.96)]),-4,'Translucent test piece. Compare with a purchased light pipe.')
    elif t=='lamp':
        a,d=q['hole']
        if k in ['WS-index','FP-55','FP-63']:
            high=s=='HIGH'
            shape=ring(2.5,1.35)if s=='ON'else poly([(-5,2),(0,-.65),(5,2),(5,.42),(0,-2.3),(-5,.42)]).rotate(0 if high else 180)
        else:shape=legend(s,a-1.85,min(6.1 if '|' not in s else 10,d-1.55))
        if k=='WS-04B' and s=='KY-28':shape=shape.offset(.05).simplify(.04)
        push=role=='Lit key'
        put('Legend-lens',relieved(rect(a-.55,d-.55,r=.68),1.6,shape),1.25 if not push else 3.3,'Diffuse stock for a lamp or a loose cap for a lit switch. Paint the raised legend. Verify release.')
        put('Lamp-frame',clamp(a,d,2.5),0,'Bond to the face outside the cutout. Keep the lens removable.')
        put('Light-well',up(rect(a+2,d+2,r=.78)-rect(a-.2,d-.2,r=.42),9),-12,'Opaque separator behind the face. Check wire and push travel.')
    elif t=='brake':
        cmd=k=='WS-command'
        if cmd:
            plate=disc(18)-disc(3.2)-around(14,4,disc(1.63)).rotate(45)
            put('Selector-base',up(plate,2.4),0,'Rotating simulator variant. Fit temporarily over the original rectangular window.')
            shape=rect(13,73,r=3.1)
            bars=combine(rect(22,3.7,0,0).rotate(35).translate((0,v))for v in range(-36,37,9))
            grip=relieved(shape-disc(3.15),6.4,(shape.offset(-.6)-disc(3.65))^bars)
            put('Striped-rotor',grip,5.7,'6.3 mm nominal bore. Check sweep and end stops. R2 pull parts do not apply.')
            put('Hub',tube(6,3.15,3.3),2.4,'Capture between the rotor and base.')
        else:
            put('T-grip',relieved(rect(31,10,r=2)-disc(2.1),6.4,word(s[:14],22,3.2).translate((0,2.8))^(rect(30,9)-disc(2.55))),9,'4.2 mm stem hole. Secure to the measured pull rod with appropriate hardware.')
            put('Pull-guide',up(rect(28.4,13,r=1.1)-rect(24,6.6,r=.7),2.3),0,'Locate around the pull window.')
    elif t in ('gear','handle'):
        put('Lever-gate',up(rect(19,63,r=1.4)-rect(15.5,58.5,r=.67),2.3),0,'Check full travel of the existing lever. Keep the purchased pivot pin.')
        if t=='gear':
            put('Wheel-hub',lathe([(2.7,0),(10,0),(10,1.4),(8.2,1.4),(8.2,2.1),(4,2.1),(4,2.7),(2.7,2.7)]),17,'Loose detail on the wheel. Verify the pin and wheel recess.','Gauge')
        else:put('Hook-badge',relieved(rect(23,8,r=1.6),1.2,word('HOOK',18,4.8)),12,'Overlay for the hook grip. Check lever travel.','Gauge')
    else:raise ValueError((k,t))
