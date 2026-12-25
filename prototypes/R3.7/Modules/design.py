"""SnapPanel compact aircraft panels. Coordinates in mm, front view, +Y forward."""
from pathlib import Path
import json
REFERENCES=[
  "https://f4.manuals.heatblur.se/cockpit/pilot/right_console/front_section.html",
  "https://f4.manuals.heatblur.se/cockpit/pilot/left_console/center_section.html",
  "https://f4.manuals.heatblur.se/cockpit/pilot/right_console/center_section.html",
  "https://simworksstudios.com/docs/f-4bn-phantom-ii-manuals/automatic-carrier-landing-system/",
  "https://f4.manuals.heatblur.se/systems/nav_com/vor_ils.html",
  "https://f14.manuals.heatblur.se/f14ab/cockpit/pilot/left_console.html",
  "https://f14.manuals.heatblur.se/f14ab/cockpit/pilot/right_console.html",
  "https://f14.manuals.heatblur.se/f14ab/systems/flight_controls_gear/flight_controls.html",
  "https://f14.manuals.heatblur.se/f14ab/cockpit/pilot/center_panel.html",
  "https://f14.manuals.heatblur.se/f14ab/systems/nav_com/com/uhf.html",
  "https://f14.manuals.heatblur.se/f14ab/systems/nav_com/tacan.html"
]
# Bore, bezel/knob diameter, body keep-out diameter and rear depth budget in mm.
PARTS={
 'E': ('Quadrature encoder, no push',7.4,19,20,22),
 'P': ('Linear 10 kΩ potentiometer',7.4,19,20,22),
 'B': ('Momentary NO pushbutton',12.4,16,18,24),
 'T': ('Maintained two-position toggle',6.6,12,18,23),
 'S': ('ON-OFF-ON center-off toggle',6.6,12,18,23)
}
# Every control has a distinct position and function. Positions in a caption
# are upper then lower, or upper / center / lower for three-position toggles.
PANELS=[]
def row(*controls, y=18):
 xs={1:[0],2:[-25,25],3:[-33,0,33]}[len(controls)]
 return [dict(type=k,label=label,sub=lower,x=x,y=y) for x,(k,label,lower) in zip(xs,controls)]
def low(*controls):return row(*controls,y=-22)
def panel(code,family,kind,face,footer,bay,refs,note,*rows):
 ident=code.replace('-','')
 controls=sum(rows,[])
 line=0
 axis=0
 for i,c in enumerate(controls):
  k=c['type']
  c.update(ref='C'+str(i+1),bore=PARTS[k][1],diameter=PARTS[k][2],keep=PARTS[k][3],rear=PARTS[k][4])
  if k=='P':
   c['wiring']=['A6 '+('X' if not axis else 'Y')+' '+('1,2,3' if not axis else '4,5,6')]
   axis+=1
   continue
  c['wiring']=[]
 # Keep each encoder on an odd/even pair and preserve full two-throw groups.
 for kind0 in ['E','S','T','B']:
  for c in controls:
   if c['type']!=kind0:continue
   groups={'E':['A','B'],'S':['up','down'],'T':['up'],'B':['press']}[kind0]
   for term in groups:
    pos=line%4
    c['wiring'].append(f"D8-{'AB'[line//4]} {2*pos+1}/{2*pos+2} {term}")
    line+=1
 assert line<=8 and axis<=2
 PANELS.append(dict(id=ident,code=code,family=family,kind=kind,face=face,footer=footer,station=bay,
   rows=12,refs=[REFERENCES[i] for i in refs],note=note,controls=controls,digital=line,
   analog=axis,blocks=(line+3)//4,ports=['D8-A']+(['D8-B'] if line>4 else [])+(['A6'] if axis else [])))
panel('PH-01','F-4E','Radio','UHF COMM','PRESET TUNING','RO1',[0],
 'The preset channel and audio controls come from the front right console. Manual frequency wheels and the auxiliary channel selector stay in the simulator.',
 row(('E','COMM CH','DEC   INC'),('T','PRESET','MANUAL'),('B','COMM CMD','PUSH')),
 low(('P','COMM VOL','MIN   MAX'),('T','SQUELCH','ON / OFF'),('P','AUX VOL','MIN   MAX')))
panel('PH-02','F-4E','TACAN','TACAN','NAVIGATION','RO2',[0],
 'The TEST button sits between separate channel controls. The original outer X/Y ring becomes a toggle. The mode encoder steps through the five simulated functions.',
 row(('E','HUND TENS','DEC   INC'),('B','TEST','PUSH'),('E','UNITS','DEC   INC')),
 low(('E','FUNCTION','MODE STEP'),('T','BAND','X / Y'),('P','VOL','MIN   MAX')))
panel('PH-03','F-4N','ACLS','ACLS','NAVAL SIM','LO3',[3],
 'Naval simulator adaptation of the F-4N. ICLS power and channel share this face with the coupler. Data-link setup and navigation source selection remain in the simulator. The F-4E uses PH-06 for shore approaches.',
 row(('T','ICLS PWR','ON / OFF'),('E','ICLS CHAN','DEC   INC')),
 low(('T','COUPLER','ON / OFF')))
panel('PH-04','F-4E','Autopilot','AFCS','STAB AUG','LO2',[1],
 'The three augmentation channels follow the F-4E yaw, roll, pitch order. The two lower switches operate AFCS and altitude hold. Check the maintained switches after a simulated dropout.',
 row(('T','YAW','ENG / OFF'),('T','ROLL','ENG / OFF'),('T','PITCH','ENG / OFF')),
 low(('T','AFCS','ON / OFF'),('T','ALT HOLD','ON / OFF')))
panel('PH-05','F-4E','Lighting','LIGHTING','COCKPIT','RO4',[2],
 'Instrument and console intensity are two analog axes. Map the red flood center to MED. The warning test is a separate momentary input. The standby compass position stays in the simulator. This panel sends commands only.',
 row(('P','INST PNL','OFF   BRT'),('P','CONSOLES','OFF   BRT')),
 low(('T','WHITE FLD','ON / OFF'),('S','RED FLD','BRT MED DIM'),('B','WARN LT','TEST')))
panel('PH-06','F-4E','VOR / ILS','VOR / ILS','SHORE NAV','LO3',[4],
 'F-4E shore approach alternative for the PH-03 position. Two encoders step whole and fractional frequency. Map NAV VOL and marker audio separately. The power detent is omitted.',
 row(('E','MHZ','DEC   INC'),('E','FRACTION','DEC   INC')),
 low(('P','NAV VOL','MIN   MAX'),('B','VOR MKR','TEST'),('P','MB VOL','MIN   MAX')))
panel('TC-01','F-14B','Radio','UHF 1','ARC 159','LO1',[9,5],
 'Pilot preset controls for the AN/ARC-159. READ is a momentary button. The compact mode toggle selects GUARD, MAN and PRESET. The frequency rockers and power selector stay in the simulator.',
 row(('P','VOL','MIN   MAX'),('E','CHAN SEL','01    20'),('T','SQL','ON / OFF')),
 low(('B','READ','PUSH'),('S','MODE','G MAN PRE'),('B','LOAD','PUSH')))
panel('TC-02','F-14B','TACAN','TACAN','PILOT NAV','LO2',[5,10],
 'Two encoders replace the dual channel knob. BIT and X/Y sit below. MODE steps the simulated functions. The command transfer and GO / NO-GO lamps remain in the simulator.',
 row(('E','CH HIGH','DEC   INC'),('E','CH LOW','DEC   INC'),('P','VOL','MIN   MAX')),
 low(('T','BAND','X / Y'),('B','BIT','PUSH'),('E','MODE','MODE STEP')))
panel('TC-03','F-14B','ACLS','ACLS','REMOTE MODES','LO3',[5,7,8],
 'Simulator composite of the AFCS remote selector and controls normally on the grip and throttle. The selector reads VEC/PCD, OFF, ACL. VEC/PCD is a reserved position. REF/NWS and PLM have other functions by context. VDI indications stay on screen.',
 row(('S','VEC / PCD','OFF  /  ACL')),
 low(('B','AP REF','NWS'),('B','PLM','PUSH')))
panel('TC-04','F-14B','Autopilot','AFCS','AUTO PILOT','LO4',[5,7],
 'Legacy F-14B pilot AFCS. The upper row follows the pitch, roll, yaw order. HDG is up, OFF is center and GT is down. The remote selector is on TC-03. Resynchronize maintained switches after automatic disengagement.',
 row(('T','PITCH','ON / OFF'),('T','ROLL','ON / OFF'),('T','YAW','ON / OFF')),
 low(('T','ALT','ON / OFF'),('S','HDG','OFF  /  GT'),('T','ENGAGE','ON / OFF')))
panel('TC-05','F-14B','Lighting','MASTER LTS','FLOOD CONTROL','RO4',[6],
 'The INST and CONSOLE pots stand in for thumbwheels. White flood uses OFF at center. Red flood uses MED at center. Anti-collision and taxi are separate contacts. Mechanical pull locks and other lamps stay in the simulator.',
 row(('P','INST','0    14'),('T','ANTI COL','ON / OFF'),('P','CONSOLE','0    14')),
 low(('S','WHITE','BRT OFF DIM'),('T','TAXI','ON / OFF'),('S','RED','BRT MED DIM')))
REFERENCES.append('https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-viper_early_access_manual_en/')
panel('VP-01','F-16C','Radio','UHF BACKUP','PRESET CTRL','LO1',[11],
 'Backup UHF preset subset. MODE reads MNL, PRESET and GRD. C and I brings the separate backup selector here. Set the function and manual digits in the sim. See the Eagle Dynamics F-16C guide, pp. 62 and 260–262.',
 row(('T','C AND I','BUP / UFC'),('E','CHAN','DEC   INC'),('S','MODE','MNL PRE GRD')),
 low(('B','STATUS','PUSH'),('B','TEST','DISPLAY'),('T','SQL','ON / OFF')))
panel('VP-02','F-16C','TACAN','TACAN','ICP REMOTE','LO2',[11],
 'Custom remote for the shared T-ILS page. Bind 1, SEQ, data control down, 0 and ENTR to ICP inputs. Enter channel digits on the ICP. The volume pot represents AUDIO 2. See pp. 65–66 and 236–237.',
 row(('B','1 T-ILS','PAGE'),('B','DCS','SEQ'),('B','DCS','DOWN')),
 low(('P','TCN VOL','MIN   MAX'),('B','0 M-SEL','X / Y'),('B','ENTR','PUSH')))
panel('VP-03','F-16C','ILS approach','ILS APPR','T-ILS REMOTE','LO3',[11],
 'Shore ILS approach remote for the F-16C. The Viper has no carrier ACLS. Use the ICP for digits. The HSI course encoder changes the HSI setting. The ILS audio pot omits the power detent. See pp. 66, 232 and 242–243.',
 row(('P','ILS VOL','MIN   MAX'),('E','HSI CRS','DEC   INC')),
 low(('B','1 T-ILS','PAGE'),('B','DCS','DOWN'),('B','ENTR','PUSH')))
panel('VP-04','F-16C','Autopilot','AUTO PILOT','MISC','LO4',[11],
 'The two MISC-panel switches move to the side console. ROLL center is ATT HOLD. PITCH center is A/P OFF. Map releases to the center state and resynchronize after disengagement. See pp. 130–131.',
 row(('S','ROLL','HDG ATT STRG'),('S','PITCH','ALT OFF ATT'),y=-3))
for c in PANELS[-1]['controls']: c['x']-=8
panel('VP-05','F-16C','Lighting','INT LIGHTS','PRIMARY / FLOOD','RO4',[11],
 'Two pots represent primary console and instrument levels. DED and both flood knobs use incremental encoders to fit one A6 port. MAL and IND is a brightness switch. Confirm step bindings and detents in the sim. See p. 76.',
 row(('P','CONSOLES','PRIMARY'),('P','INST PNL','PRIMARY'),('E','DED','PRIMARY')),
 low(('E','CONSOLES','FLOOD'),('E','INST PNL','FLOOD'),('T','MAL IND','BRT / DIM')))

if __name__=='__main__':
 for p in PANELS:print(p['code'],p['family'],p['kind'],p['digital'],p['analog'],p['station'])
