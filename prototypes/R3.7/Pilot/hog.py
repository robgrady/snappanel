"""A-10C II pilot console studies. First 12 fill two six-bay outer rows.

Eagle Dynamics, DCS A-10C II Tank Killer Flight Manual, English. See page
numbers on the individual faces and the store page for the ARC-210 update.
"""
def register(panel, row, low, REFERENCES):
    def ref(url):
        if url not in REFERENCES:
            REFERENCES.append(url)
        return REFERENCES.index(url)

    ed = ref('https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/')
    ii = ref('https://www.digitalcombatsimulator.com/en/shop/modules/tank_killer/')
    arc = ref('https://www.youtube.com/watch?v=3JikH67lSfY')

    panel('HG-01','A-10C II','Radio','ARC-210','VHF / UHF','LO4',[ed,ii,arc],
        'Preset remote for the updated ARC-210. The three encoders step the operating mode, channel and frequency mode. Keep the display and digit wheels in DCS. See ED figure 111, p. 167.',
        row(('T','SQL','ON / OFF'),('B','ENTER','PUSH')),
        low(('E','OPER MODE','STEP'),('E','CHANNEL','DEC INC'),('E','FREQ MODE','STEP')))
    panel('HG-02','A-10C II','TACAN','TACAN','NAVIGATION','RO5',[ed],
        'Separate channel encoders and X/Y switch replace the combined selectors. MODE steps five positions. Read channel and test indications in DCS. ED pp. 198–199.',
        row(('E','HIGH','DEC INC'),('E','LOW','DEC INC'),('P','VOL','MIN MAX')),
        low(('T','BAND','X / Y'),('B','TEST','PUSH'),('E','MODE','STEP')))
    panel('HG-03','A-10C II','ILS approach','ILS','LOCALIZER','RO6',[ed],
        'The two concentric controls split into four. MHz and fraction encoders change frequency. Read the window in DCS. Keep navigation selection on the NMSP. ED pp. 199–200.',
        row(('T','POWER','PWR / OFF'),('P','VOL','MIN MAX')),
        low(('E','MHZ','DEC INC'),('E','FRACTION','DEC INC')))
    panel('HG-04','A-10C II','Autopilot','LASTE','LAAP','LO3',[ed],
        'LAAP mode is PATH, ALT/HDG at center and ALT down. Bind center on release. The separate button toggles engagement. Check EAC switch position after automatic disarm. ED pp. 165–166.',
        row(('T','EAC','ARM / OFF'),('T','RDR ALTM','NRM / DIS')),
        low(('B','AUTOPILOT','ENG / DIS'),('S','PATH','ALT/HDG ALT')))
    panel('HG-05','A-10C II','Lighting','LIGHTING','COCKPIT','RO3',[ed],
        'Flight and console levels use pots. Engine, auxiliary and flood use step bindings. Confirm support in DCS. The flood storm detent stays virtual. ED pp. 192–195.',
        row(('E','ENG INST','DIM BRT'),('P','FLT INST','OFF BRT'),('E','AUX INST','DIM BRT')),
        low(('T','SIGNAL','BRT / DIM'),('E','FLOOD','DIM BRT'),('P','CONSOLE','OFF BRT')))
    panel('HG-06','A-10C II','Fuel pumps','FUEL','BOOST PUMPS','LO1',[ed],
        'Each left and right pump has its own maintained input. Crossfeed and tank gate are independent. External tanks and the receiver door use the refueling face. ED pp. 158–159.',
        row(('T','L MAIN','ON / OFF'),('T','XFEED','ON / OFF'),('T','R MAIN','ON / OFF')),
        low(('T','L WING','ON / OFF'),('T','TK GATE','OP / CL'),('T','R WING','ON / OFF')))
    panel('HG-07','A-10C II','Engine controls','ENGINES','THROTTLE BASE','LO2',[ed],
        'Each ENG OPER switch selects IGN, NORM at center or MOTOR. Return to NORM manually. Keep throttle levers and friction hardware on the HOTAS. ED pp. 161–163.',
        row(('T','L FLOW','NORM OVR'),('T','APU','START OFF'),('T','R FLOW','NORM OVR')),
        low(('S','L OPER','I N M'),('B','L/G WARN','SILENCE'),('S','R OPER','I N M')))
    panel('HG-08','A-10C II','UHF radio','ARC-164','UHF PRESET','LO5',[ed],
        'Use one encoder per dial. Frequency mode selects manual, preset or guard. Manual digit wheels, the LOAD cover and repeater stay in the simulator. ED pp. 168–170.',
        row(('E','CHANNEL','01 20'),('B','LOAD','PUSH'),('B','SQUELCH','PUSH')),
        low(('E','FUNCTION','STEP'),('P','VOL','MIN MAX'),('E','FREQ MODE','STEP')))
    panel('HG-09','A-10C II','Stability and trim','SAS','AUGMENTATION','LO6',[ed],
        'Each SAS channel uses one switch. Match any dropouts in DCS. Yaw trim uses a stepped encoder and takeoff trim a pushbutton. Use the virtual trim lamp. ED pp. 176–178.',
        row(('T','L PITCH','ENG OFF'),('B','T/O TRIM','HOLD'),('T','R PITCH','ENG OFF')),
        low(('T','L YAW','ENG OFF'),('E','YAW TRIM','L / R'),('T','R YAW','ENG OFF')))
    panel('HG-10','A-10C II','Electrical power','ELECTRICAL','GENERATORS','RO1',[ed],
        'Inverter positions are STBY, OFF and TEST. Return from TEST by hand. The generator down positions represent OFF/RESET. All connections are simulator inputs. ED pp. 187–188.',
        row(('T','APU GEN','PWR RST'),('S','INVERTER','S OFF T'),('T','EMER FLD','ON OFF')),
        low(('T','L AC GEN','PWR RST'),('T','R AC GEN','PWR RST'),('T','BATTERY','PWR OFF')))
    panel('HG-11','A-10C II','Canopy and heat','CANOPY','AIR / HEAT','RO2',[ed],
        'Separate hold buttons move the canopy. Release stops movement. The pitot, windshield and bleed air switches move here from the environment panel. ED pp. 186–190.',
        row(('B','OPEN','HOLD'),('B','CLOSE','HOLD')),
        low(('T','PITOT','HEAT OFF'),('T','WINDSHLD','HEAT OFF'),('T','BLEED AIR','ON OFF')))
    panel('HG-12','A-10C II','Auxiliary avionics','AAP','EGI / CDU','RO4',[ed],
        'Page and steerpoint source use encoders. PREV and NEXT replace the spring-loaded steer rocker. The CDU screen and keypad stay separate. ED pp. 203–205.',
        row(('E','PAGE','STEP'),('T','CDU','ON OFF'),('T','EGI','ON OFF')),
        low(('E','STEER PT','STEP'),('B','PREV','PUSH'),('B','NEXT','PUSH')))

    # Additional panel families share the same mechanical interface.
    panel('HG-13','A-10C II','VHF FM radio','ARC-186','VHF FM 2','LO5',[ed],
        'FM preset controls with separate function and frequency selectors. Keep the four manual frequency knobs and receiver display in the simulator. ED pp. 171–172.',
        row(('P','VOL','MIN MAX'),('T','SQL','ON OFF'),('E','CHANNEL','01 20')),
        low(('E','FREQ SEL','STEP'),('B','LOAD','PUSH'),('E','FUNCTION','STEP')))
    panel('HG-14','A-10C II','Intercom','INTERCOM','AUDIO','LO6',[ed],
        'The selector is stepped. Two-position toggles stand in for push-push controls. Monitor radios and navigation separately on the audio monitor face. ED pp. 182–183.',
        row(('P','VOL','MIN MAX'),('T','HOT MIC','ON OFF'),('T','INT','ON OFF')),
        low(('T','AIM','ON OFF'),('E','SELECT','STEP')))
    panel('HG-15','A-10C II','Receiver monitors','MONITORS','INTERCOM','LO5',[ed],
        'Receiver audio monitor switches from the intercom panel. Each toggle substitutes for the corresponding latch. Individual receiver volume knobs remain in DCS. ED pp. 182–183.',
        row(('T','FM','ON OFF'),('T','VHF','ON OFF'),('T','UHF','ON OFF')),
        low(('T','ILS','ON OFF'),('T','TCN','ON OFF')))
    panel('HG-16','A-10C II','Refueling','REFUEL','EXTERNAL TANKS','LO1',[ed],
        'The receiver door toggle closes up and opens down. External tank transfer uses individual switches. The pot controls the refueling flood. Tank fill cutouts stay virtual. ED pp. 159–160.',
        row(('T','WING EXT','ON OFF'),('T','FUS EXT','ON OFF')),
        low(('T','RCVR','CLOSE OPEN'),('P','EXTERIOR','DIM BRT')))
    panel('HG-17','A-10C II','Exterior lights','EXT LIGHTS','FORMATION','RO3',[ed],
        'Position lights select FLASH, OFF and STEADY. The throttle master light switch stays on the HOTAS. The compass switch includes the accelerometer lamp. ED pp. 191–194.',
        row(('S','POSITION','FL OFF ST'),('P','FORMATION','OFF BRT'),('T','ANTI COLL','ON OFF')),
        low(('T','NOSE ILLUM','ON OFF'),('T','ACCEL COMP','ON OFF')))
    panel('HG-18','A-10C II','Auxiliary lights','AUX LIGHTS','TEST / INDEXER','LO4',[ed],
        'The indexer pot also dims refueling status. The HARS/SAS switch selects override or normal. The manual lists NVIS and weapon station dimming as inactive. ED pp. 175–176.',
        row(('P','INDEXER','DIM BRT'),('T','HARS/SAS','OVR NORM')),
        low(('B','LAMP TEST','HOLD'),('B','FIRE / BLEED','TEST')))
    panel('HG-19','A-10C II','Warnings and brake','WARNINGS','STALL / BRAKE','LO6',[ed],
        'Two pots control the separate stall warning tones. A switch substitutes for the remote emergency brake handle. Confirm axis and brake bindings. ED pp. 174, 183–184.',
        row(('P','STALL','MIN MAX'),('P','PEAK PRFM','MIN MAX')),
        low(('T','EMER BRAKE','PULL STOW')))
    panel('HG-20','A-10C II','Emergency flight','EMER FLIGHT','REVERSION','LO2',[ed],
        'The trim and flight-control switches use their lower override positions. Left/right disengage switches use center for normal. Lever guards remain virtual. ED pp. 180–181.',
        row(('T','TRIM','NORM OVR'),('T','SPD BK','RETR NORM'),('T','FLAP','RETR NORM')),
        low(('S','AILERON','L NORM R'),('S','ELEVATOR','L NORM R'),('T','FLT CONT','NORM REV')))
    panel('HG-21','A-10C II','Environment','CABIN AIR','ECS','RO2',[ed],
        'Two dials control canopy defog and flow level. Use the upper pressure position for NORM, center DUMP and lower RAM. Verify active simulator functions. ED pp. 189–191.',
        row(('P','DEFOG','OFF MAX'),('P','FLOW','MIN MAX')),
        low(('S','TEMP PRESS','NORM DMP RAM'),('T','MAIN AIR','ON OFF')))
    panel('HG-22','A-10C II','Oxygen','OXYGEN','REGULATOR','RO2',[ed],
        'Switches substitute for the oxygen levers. The test button is momentary. Keep emergency mask test, flow indication, pressure and quantity in DCS. ED pp. 189–190.',
        row(('T','SUPPLY','ON OFF'),('T','DILUTION','100 NORM')),
        low(('B','OXY TEST','HOLD')))
    panel('HG-23','A-10C II','Helmet and heading','HMCS / HARS','SCORPION','RO6',[ed,ii],
        'HMCS selects ON, OFF or BAT. Heading adjustment and sync push are separate. This combines two control groups. Confirm HARS controls on your installed variant. ED pp. 200–201.',
        row(('S','HMCS','ON OFF B'),('T','HARS','SLAVE DG'),('B','SYNC','PUSH')),
        low(('E','HEADING','L R'),('T','HEMIS','N S'),('P','LAT','MIN MAX')))
    panel('HG-24','A-10C II','CDU function keys','CDU','PAGE KEYS','RO4',[ed],
        'These are the six function keys below the CDU screen. Keep the line keys, keyboard and display separate. Select OTHER on the AAP for page access. ED pp. 205–208.',
        row(('B','SYS','PUSH'),('B','NAV','PUSH'),('B','WP','PUSH')),
        low(('B','OSET','PUSH'),('B','FPM','PUSH'),('B','PREV','PUSH')))
    panel('HG-25','A-10C II','CMSP systems','CMSP','SYSTEM SELECT','RO3',[ed],
        'Each toggle selects MENU, ON and OFF. Return manually to ON after using MENU. The display and edit controls stay separate. ED pp. 491–495.',
        row(('S','MWS','MENU ON OFF'),('S','JMR','MENU ON OFF')),
        low(('S','RWR','MENU ON OFF'),('S','DISP','MENU ON OFF')))
    panel('HG-26','A-10C II','CMSP controls','CMSP','MODE / EDIT','RO4',[ed],
        'Mode steps the simulated selector. SET 1 is top right. SET 2 to 4 fill the lower row. RTN saves and returns. Use the simulator rocker for value changes. ED pp. 491–495.',
        row(('E','MODE','STEP'),('B','RTN','PUSH'),('B','SET 1','PUSH')),
        low(('B','SET 2','PUSH'),('B','SET 3','PUSH'),('B','SET 4','PUSH')))
    panel('HG-27','A-10C II','IFF reference','IFF / SIF','SIM RESERVE','LO3',[ed],
        'Optional replica controls. The cited manual lists the IFF panel as inactive. Check current bindings before buying controls. Code wheels and reply lamps stay virtual. ED pp. 178–180.',
        row(('E','MASTER','STEP'),('T','M-1','ON OFF'),('T','M-2','ON OFF')),
        low(('T','M-3/A','ON OFF'),('T','M-C','ON OFF'),('T','M-4','ON OFF')))
    panel('HG-28','A-10C II','Voice reference','KY-58','SIM RESERVE','LO5',[ed],
        'Optional replica controls. The cited manual lists this panel as inactive. Use only with supported simulator bindings. Omit guarded functions. ED pp. 173–174.',
        row(('T','POWER','ON OFF'),('E','MODE','STEP')),
        low(('E','RADIO','STEP'),('E','PRESET','STEP')))
