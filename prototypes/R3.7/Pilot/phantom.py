"""F-4E front-seat console expansion. PH-07 through PH-13 fill the seven open bays."""

def register(panel, row, low, REFERENCES):
    def ref(path):
        url = 'https://f4.manuals.heatblur.se/cockpit/pilot/' + path + '.html'
        if url not in REFERENCES:
            REFERENCES.append(url)
        return REFERENCES.index(url)

    lf = ref('left_console/front_section')
    lc = ref('left_console/center_section')
    la = ref('left_console/aft_section')
    lw = ref('left_console/wall')
    rf = ref('right_console/front_section')
    rc = ref('right_console/center_section')
    ra = ref('right_console/aft_section')
    rw = ref('right_console/wall')
    ss = ref('stick_seat')

    panel('PH-07','F-4E','Engine controls','ENGINES','MASTER / IGN','LO1',[lf],
        'Left and right master switches flank the de-ice selector. The two ignition buttons move here from the throttle grips. The master guards and lever locks are omitted.',
        row(('T','L MASTER','ON / OFF'),('T','ANTI ICE','ICE/NORM'),('T','R MASTER','ON / OFF')),
        low(('B','L IGNITION','HOLD'),('B','R IGNITION','HOLD')))
    panel('PH-08','F-4E','Fuel transfer','FUEL','TRANSFER','LO4',[lc],
        'External fuel selects center tank, off or outboard tanks. The wing switch stops internal wing transfer. The spring-return boost pump checks use momentary buttons. Refueling has a separate face.',
        row(('T','WING','STOP/NORM'),('S','EXT TANK','C/OFF/OUT'),('T','FUEL DUMP','DUMP/NORM')),
        low(('B','L BOOST','PUMP TEST'),('B','R BOOST','PUMP TEST')))
    panel('PH-09','F-4E','Slats and canopy','SLATS / FLAPS','LEFT WALL','LO5',[lw,lf],
        'The three flap positions are normal, out and out-and-down. Map the center to OUT. The separate slat override omits its guard. The canopy switch and anti-skid share the lower row. Emergency handles stay in the simulator.',
        row(('S','SLATS/FLAPS','NORM OUT D/N'),('T','SLAT OVRD','IN / NORM')),
        low(('T','CANOPY','CLOSE / OPEN'),('T','ANTI SKID','ON / OFF')))
    panel('PH-10','F-4E','Intercom','INTERCOM','CREW AUDIO','LO6',[la,lf],
        'The amplifier uses backup, normal and emergency. The microphone selector uses cold, hot and radio override. The antenna switch comes from the left outboard panel. Check the simulator audio bindings for each seat.',
        row(('S','AMPLIFIER','B/U NRM EMER'),('S','MIC','COLD HOT OVR')),
        low(('P','ICS VOL','MIN   MAX'),('T','COMM ANT','UPR / LWR')))
    panel('PH-11','F-4E','Generators and heat','ELECTRICAL','RIGHT UTILITY','RO3',[rf],
        'Each generator uses a separate two-position switch. External power remains a simulator condition. The center button resets CNI cooling. Rain removal and pitot heat retain separate inputs.',
        row(('T','L GEN','ON / OFF'),('B','CNI COOL','RESET'),('T','R GEN','ON / OFF')),
        low(('T','RAIN REMOVAL','ON / OFF'),('T','PITOT HEAT','ON / OFF')))
    panel('PH-12','F-4E','IFF modes','IFF','TRANSPONDER','RO5',[rc],
        'The master encoder steps five positions. Mode switches retain ON and OUT. IDENT becomes a momentary button. Code wheels, MIC and test positions stay on screen. Heatblur documents limited DCS effects and exposure to external tools.',
        row(('E','MASTER','MODE STEP'),('B','IDENT','PUSH')),
        low(('T','MODE 1','ON / OUT'),('T','MODE 3/A','ON / OUT'),('T','MODE C','ON / OUT')))
    panel('PH-13','F-4E','Exterior lighting','EXT LIGHTS','POSITION','RO6',[ra],
        'Three independent brightness selectors use bright, off and dim in this compact layout. The flasher selects flash, off and steady. Map both switch releases to the center. All eight inputs are simulator commands.',
        row(('S','FUSELAGE','BRT/O/DIM'),('S','TAIL','BRT/O/DIM'),('S','WING','BRT/O/DIM')),
        low(('S','FLASHER','FLASH OFF STD')))

    # Additional stations share the same rails and replace the stated default.
    panel('PH-14','F-4E','Oxygen regulator','OXYGEN','SUPPLY / TEST','LO5',[lf],
        'Two toggles represent the supply and diluter levers. The pressure selector uses emergency, normal and mask test. The pushbutton tests the quantity indication. Flow and pressure instruments stay on screen.',
        row(('T','SUPPLY','ON / OFF'),('T','DILUTER','100 / NORM')),
        low(('S','PRESSURE','EMR NRM TEST'),('B','OXY QTY','TEST')))
    panel('PH-15','F-4E','Air refueling','AIR REFUEL','RECEPTACLE','LO4',[lc,ss],
        'The selector commands all tanks or internal only. The receptacle toggle represents the door switch. The release button moves from the stick to the lower row. The original switch cover is omitted.',
        row(('T','TANKS','ALL/INT ONLY'),('T','DOOR','EXTEND/RETR')),
        low(('B','A/R RELEASE','PUSH')))
    panel('PH-16','F-4E','Starter and trim','START / TRIM','INBOARD','LO1',[lf],
        'Paired momentary buttons replace the spring-return cartridge starter and rudder trim switches. CADC reset is momentary. The correction cutout switch represents CORR OFF and NORM. Prevent opposing button commands in the input profile.',
        row(('B','START L','CART'),('B','CADC','RESET'),('B','START R','CART')),
        low(('B','TRIM L','RUDDER'),('T','CADC CORR','OFF/NORM'),('B','TRIM R','RUDDER')))
    panel('PH-17','F-4E','Compass reference','COMPASS','AJB-7','RO5',[ra],
        'Select compass, directional gyro or slaved mode. SYNC is a separate momentary input. The azimuth encoder replaces the spring-loaded knob. The latitude and hemisphere controls share the lower row. The deviation display stays on screen.',
        row(('S','MODE','COMP DG SLV'),('B','SYNC','HOLD')),
        low(('E','AZIMUTH','DEC   INC'),('E','LATITUDE','DEC   INC'),('T','HEMIS','N / S')))
    panel('PH-18','F-4E','Cabin climate','CABIN TEMP','AIR / DEFOG','RO3',[rc,rf],
        'The temperature selector uses automatic, off and manual. A second rotary control represents the defog and foot heat lever. The pressure gauge and emergency vent stay in the simulator.',
        row(('P','TEMPERATURE','COLD   HOT'),('S','MODE','AUTO OFF MAN')),
        low(('P','AIR DISTRIBUTION','DEFOG / FOOT HEAT')))
    panel('PH-19','F-4E','Formation lights','FORMATION','INDEXER','RO6',[rw],
        'The five-step level encoder spans off through join-up. The MOM command uses a separate button. The maintained switch selects on or off. The indexer knob changes AoA indexer brightness.',
        row(('E','LEVEL','STEP 1-5'),('P','AOA INDEXER','DIM   BRT')),
        low(('B','MOM','HOLD'),('T','FORMATION','ON / OFF')))
    panel('PH-20','F-4E','Warning audio','WARN AUDIO','FLOOD / SAI','RO4',[rw,lw],
        'The two volumes control stall warning and missile launch tones. The red instrument flood switch has a medium center. The encoder represents standby attitude lighting on the left wall. The obsolete right-wall standby knob is omitted.',
        row(('P','STALL WARN','MIN   MAX'),('P','ML AUDIO','MIN   MAX')),
        low(('S','INST FLOOD','BRT MED DIM'),('E','SAI LIGHT','DEC   INC')))
    panel('PH-21','F-4E','Chaff programmer','ALE-40','CHAFF','LO6',[la],
        'Four encoders step the burst and salvo count and interval selectors of the pilot programmer. This face contains only the chaff portion. The rear-seat control unit and indicator lamps stay in the simulator.',
        row(('E','BURST COUNT','DEC   INC'),('E','BURST INT','DEC   INC')),
        low(('E','SALVO COUNT','DEC   INC'),('E','SALVO INT','DEC   INC')))
    panel('PH-22','F-4E','Flare programmer','ALE-40','FLARES','LO5',[la],
        'The two knobs represent the flare burst count and interval. The lower switch selects flares or normal. The rear-seat control unit, status lamps and throttle button remain separate.',
        row(('E','BURST COUNT','DEC   INC'),('E','BURST INT','DEC   INC')),
        low(('T','SELECT','FLARES / NORM')))
    panel('PH-23','F-4E','Instrument lighting','INST LIGHTS','RESERVED','RO4',[rw],
        'Six brightness adjustments combine two pots and four encoders on one face. Heatblur marks the individual intensity controls as future functionality. Reserve the inputs until bindings are verified. The master brightness control remains on the front panel.',
        row(('E','AOA','DEC   INC'),('E','IAS MACH','DEC   INC'),('P','HSI','DIM   BRT')),
        low(('P','ADI','DIM   BRT'),('E','VVI','DEC   INC'),('E','ALT','DEC   INC')))
