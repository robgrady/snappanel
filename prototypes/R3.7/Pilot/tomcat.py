"""SnapPanel F-14B(U) pilot-side modules for the Heatblur simulator.

BU-01..12 fill one pair of six-bay banks. BU-13..20 are substitutions.
The pilot controls are condensed for 12 rail positions per module.
"""
def register(panel,row,low,REFERENCES):
    base='https://f14.manuals.heatblur.se/f14bu/'
    def source(path):
        url=base+path+'.html'
        if url not in REFERENCES:
            REFERENCES.append(url)
        return REFERENCES.index(url)
    left=source('cockpit/pilot/left_console')
    right=source('cockpit/pilot/right_console')
    lv=source('cockpit/pilot/left_vertical_console')
    rv=source('cockpit/pilot/right_vertical_console')
    center=source('cockpit/pilot/center_panel')
    dfcs=source('systems/dfcs/digital_flight_control_system')
    nav=source('systems/nav_com/cdnu/control_display_navigation_unit')
    changes=source('dcs/training_lessons/lesson01')
    family='F-14B(U)'

    panel('BU-01',family,'Radio','UHF 1','ARC 159 PRESETS','LO1',[left],
          'Pilot ARC-159 preset subset. The function encoder steps the power selector. Mode is guard, manual or preset. Tune manual digits and load presets in the simulator.',
          row(('E','FUNCTION','STEP'),('E','CHAN SEL','01 TO 20'),('P','VOL','MIN MAX')),
          low(('T','SQL','ON / OFF'),('B','READ','HOLD'),('S','MODE','G MAN PRE')))
    panel('BU-02',family,'TACAN','TACAN','TCN / EGI','LO2',[left,nav,changes],
          'The B(U) command button cycles between TACAN and EGI steering. Two encoders split the concentric channel dial. The pilot reads the selected source and runs BIT in the simulator.',
          row(('E','CH HIGH','DEC INC'),('T','BAND','X / Y'),('E','CH LOW','DEC INC')),
          low(('E','MODE','STEP'),('B','NAV CMD','TCN / EGI'),('P','VOL','MIN MAX')))
    panel('BU-03',family,'ACLS','ACL STEER','DFCS / PDCP','LO3',[left,rv,center],
          'Custom landing remote. LDG and AWL/PCD are display selections. DFCS remote positions are VEC/PCD, OFF and ACL. REF and PLM also have other roles. Data link and cues remain in DCS.',
          row(('B','MODE','LDG'),('B','STEER CMD','AWL / PCD')),
          low(('B','AP REF','NWS'),('S','VEC / PCD','OFF / ACL'),('B','PLM','PUSH')))
    panel('BU-04',family,'Autopilot','DFCS','DUAL CHANNEL','LO4',[left,dfcs,changes],
          'The top row commands digital stability augmentation. Heading select uses HDG, OFF and GT. The simulator can drop switches automatically. Resync after a dropout. See BU-12 for fault review.',
          row(('T','PITCH','ON / OFF'),('T','ROLL','ON / OFF'),('T','YAW','ON / OFF')),
          low(('T','ENGAGE','ON / OFF'),('S','HDG','OFF / GT'),('T','ALT','ON / OFF')))
    panel('BU-05',family,'Lighting','MASTER LTS','NVG FLOOD','RO4',[right],
          'The B(U) uses a green NVG flood dial. Instrument and console pots replace thumbwheels. Set white flood to OFF at center. The encoders require step bindings. Lighting commands only.',
          row(('P','INST','0 TO 14'),('E','NVG GREEN','DIM BRT'),('P','CONSOLE','0 TO 14')),
          low(('E','ACM','DIM BRT'),('S','WHITE','BRT O DIM'),('E','AOA INDEX','DIM BRT')))
    panel('BU-06',family,'Engines','ENG MODE','START CONTROL','LO5',[left],
          'Combines engine mode and start controls. Two hold buttons replace the crank selector. Bind release to neutral and prevent both crank commands at once. Throttle detents remain on the throttle.',
          row(('T','L ENG','PRI / SEC'),('T','ASYM LIM','ON / OFF'),('T','R ENG','PRI / SEC')),
          low(('B','CRANK L','HOLD'),('T','B/U IGN','ON / OFF'),('B','CRANK R','HOLD')))
    panel('BU-07',family,'Fuel and probe','FUEL MGMT','TRANSFER / AAR','LO6',[lv],
          'Hold WING or EXT to read that quantity and release for FEED. Transfer center is AUTO. Probe positions are all tanks, fuselage and retract. The guarded feed selector stays in DCS.',
          row(('B','WING QTY','HOLD'),('S','TRANSFER','OVR A OFF'),('B','EXT QTY','HOLD')),
          low(('T','DUMP','DUMP OFF'),('S','PROBE','ALL F RET'),('B','CADC','RESET')))
    panel('BU-08',family,'ICLS receiver','ARA-63','ICLS RECEIVER','RO1',[right,rv],
          'Independent ICLS receiver. The encoder steps the 20 channels. BIT is momentary. The mechanical power lock and indicator remain in DCS. Use BU-03 for separate ACL steering selections.',
          row(('E','ICLS CHAN','01 TO 20')),
          low(('T','POWER','ON / OFF'),('B','BIT','PUSH')))
    panel('BU-09',family,'Display formats','PDCP','VDIG-R FORMAT','RO2',[rv,center,changes],
          'The B(U) HUD and VDI share the replacement display group. The HSD selector reads NAV, TID and ECM. TID repeats the rear display. Landing steering may override VDI video selection.',
          row(('T','HUD FMT','ANLG DGTL'),('T','HUD ALT','RDR BARO'),('T','HUD','DAY NIGHT')),
          low(('T','VDI','TV NORM'),('S','HSD','NAV T ECM'),('T','ECM OVR','ON / OFF')))
    panel('BU-10',family,'Generators','MASTER GEN','AC POWER','RO3',[right],
          'Map both generator centers to OFF/RESET and the lower throws to TEST. The emergency generator selects NORM or OFF/RESET. This unguarded face is for simulator inputs only.',
          row(('S','LEFT GEN','NORM OFF TST'),('S','RIGHT GEN','NORM OFF TST')),
          low(('T','EMERG GEN','NORM / RESET')))
    panel('BU-11',family,'Exterior lights','EXT LIGHTS','POSITION / FORM','RO5',[right,left],
          'Combines the throttle exterior master with the right console controls. The formation pot replaces a thumbwheel. The position switch selects steady or flashing lights.',
          row(('T','EXT MSTR','ON / OFF'),('T','ANTI COLL','ON / OFF'),('P','FORMATION','0 TO 14')),
          low(('T','TAIL POS','BRT DIM'),('T','POS MODE','STD FLASH'),('T','WING POS','BRT DIM')))
    panel('BU-12',family,'DFCS checkout','MASTER TEST','DFCS LOG','RO6',[right,left,dfcs],
          'The test encoder and separate pull and push inputs replace the selector. DFCS log buttons move here from the left panel. Read codes on the simulated panel with weight on wheels.',
          row(('B','SELECT','PULL'),('E','TEST','STEP'),('B','START','PUSH')),
          low(('B','DFCS DEC','PREVIOUS'),('B','DFCS INC','NEXT')))

    # Additional alternatives for specific simulator layouts.
    panel('BU-13',family,'Intercom and audio','CREW AUDIO','ICS / RECEIVERS','LO1',[left],
          'Pilot mixer alternative for the radio bay. ICS selects radio override, hot mic or cold mic. AMP selects backup, normal or emergency. The two tone encoders replace volume pots.',
          row(('P','ICS VOL','MIN MAX'),('S','ICS','OVR H C'),('S','AMP','BU N EMER')),
          low(('E','ALR-67','DEC INC'),('P','V/UHF 2','MIN MAX'),('E','SW TONE','DEC INC')))
    panel('BU-14',family,'Throttle and ramps','THROTTLE','RAMPS / TRIM','LO5',[left],
          'Throttle mode is auto, boost or manual. Temperature is hot, normal or cold. Hold either trim button for the corresponding rudder input. The throttle grips remain separate.',
          row(('T','L RAMP','STOW AUTO'),('S','MODE','AUT BST M'),('T','R RAMP','STOW AUTO')),
          low(('B','TRIM L','HOLD'),('S','TEMP','HOT N CLD'),('B','TRIM R','HOLD')))
    panel('BU-15',family,'Gear and hook','GEAR / HOOK','FIELD / CARRIER','LO6',[lv,rv,right],
          'Combines the vertical consoles and light panel. Buttons replace spring-return strut commands. Hook bypass changes the indexer logic. Emergency handles and mechanical interlocks stay in DCS.',
          row(('T','GEAR','UP DOWN'),('T','HOOK','UP DOWN'),('T','HOOK BYP','FLD CARR')),
          low(('B','STRUT','EXTEND'),('T','PARK BRK','SET REL'),('B','STRUT','KNEEL')))
    panel('BU-16',family,'Display modes','PDCP MODE','FLIGHT PHASE','RO2',[rv],
          'Five momentary inputs represent the mutually exclusive mode selectors. These keys control HUD and VDI presentation. The pilot checks the selected mode on screen.',
          row(('B','TAKEOFF','TO'),('B','CRUISE','CRUISE'),('B','LANDING','LDG')),
          low(('B','AIR TO AIR','A/A'),('B','AIR TO GND','A/G')))
    panel('BU-17',family,'Compass','COMPASS','AHRS','RO1',[right],
          'Mode selects compass, slaved or directional gyro. Heading rotation and push are separate controls. Check the simulated sync indicator when testing combined press and rotation.',
          row(('T','HEMISPH','N / S'),('E','LAT','0 TO 90'),('S','MODE','CMP SL DG')),
          low(('E','HDG','DEC INC'),('B','HDG PUSH','HOLD')))
    panel('BU-18',family,'Cabin climate','CABIN AIR','TEMPERATURE','RO6',[right],
          'A temperature pot replaces the thumbwheel. Two buttons replace the spring-return ram-air switch. The cabin lock and mutually exclusive bleed-source buttons stay in the simulator.',
          row(('T','TEMP','AUTO MAN'),('P','TEMP SET','COOL WARM'),('T','CABIN','NORM DUMP')),
          low(('B','RAM AIR','INCREASE'),('B','RAM AIR','DECREASE')))
    panel('BU-19',family,'Wing and flap','WING SWEEP','FLAPS / BRAKE','LO5',[left],
          'Three buttons command forward, auto and aft sweep. The flap pot covers normal travel. Release the brake buttons for hold. Fixed-sweep mode and the guarded sweep handle stay in DCS.',
          row(('B','SWP FWD','HOLD'),('B','AUTO','PUSH'),('B','SWP AFT','HOLD')),
          low(('B','SPD BRK','EXTEND'),('P','FLAPS','UP DOWN'),('B','SPD BRK','RETRACT')))
    panel('BU-20',family,'Display power','DISPLAY PWR','VDIG-R / HSD','RO3',[rv,center],
          'The three switches send display power commands. Two pots substitute for the upper HUD and VDI brightness rotaries. The encoder represents VDI contrast. Barometric setting stays on the VDI.',
          row(('T','HUD','ON / OFF'),('T','VDI','ON / OFF'),('T','HSD ECM','ON / OFF')),
          low(('P','HUD BRT','MIN MAX'),('P','VDI BRT','MIN MAX'),('E','VDI CONT','DEC INC')))
