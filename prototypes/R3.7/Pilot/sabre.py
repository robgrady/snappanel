"""F-100D simulator control adaptations. Documented controls with compact travel."""
base='https://grinnellidesigns.github.io/f-100d-manual/'
def register(panel,row,low,REFERENCES):
 def add(i,bay,name,face,foot,ref,note,upper,lower):
  refs=[]
  for r in ref.split('|'):
   u=base+r.replace(' ','%20')+'.html'
   if u not in REFERENCES:REFERENCES.append(u)
   refs.append(REFERENCES.index(u))
  def parse(s):return [tuple(c.split(':')) for c in s.split(',')]
  panel('HU-%02d'%i,'F-100D',name,face,foot,bay,refs,note,row(*parse(upper)),low(*parse(lower)))
 left='Introduction/cockpit-left'
 right='Introduction/cockpit-right'
 light='Lighting System/lighting-control-panel'
 add(1,'LO1','Command radio','ARC-34','UHF','ARC-34 Command Radio/command-radio',
 'Compact preset radio. Mode and channel are separate. Leave manual frequency digits in the simulator.',
 'S:SELECT:MNL P G,E:PRESET:DEC INC,P:VOL:MIN MAX','E:FUNCTION:STEP,B:TONE:PUSH')
 add(2,'RO1','TACAN','ARN-72','TACAN','ARN-72 TACAN/tacan',
 'Two encoders stand in for the inner and outer channel knobs. The POWER encoder steps OFF, REC, T/R and A/A.',
 'E:OUTER:DEC INC,E:INNER:DEC INC','E:POWER:STEP,P:VOLUME:MIN MAX')
 add(3,'RO2','Radio compass','ARN-6','APPROACH','ARN-6 Radio Compass/radio-compass',
 'CW and voice selection stay on screen. The dashboard TACAN ILS light is inoperative in the model. Use a center-return switch for LOOP.',
 'E:FUNCTION:STEP,E:BAND:STEP,P:VOLUME:MIN MAX','E:TUNE:DEC INC,S:LOOP:L OFF R')
 add(4,'LO2','Damping and trim','FLIGHT CTRL','DAMPER',left+'|Introduction/stick-and-throttle',
 'Pitch and yaw damping plus trim controls. No altitude or heading autopilot is implied. Use momentary trim and disconnect actions.',
 'T:PITCH YAW:ON OFF,T:G LIMIT:ON OFF,B:DISCON:PUSH','B:TO TRIM:PUSH,S:RUD TRIM:L OFF R,T:ALT RUD:ON OFF')
 add(5,'RO3','Instrument lighting','LIGHTING','INTERIOR',light,
 'Console and instrument light levels with indicator dimming, test and utility light proxy. Map test as momentary.',
 'P:INST:MIN MAX,P:CONSOLE:MIN MAX','S:INDICATOR:BRT N DIM,B:LAMP TEST:PUSH')
 add(6,'LO3','Engine controls','ENGINE','START',left,
 'The latch and travel of the original controls are represented by ordinary simulator switches. Air start uses a push input.',
 'T:MASTER:ON OFF,B:AIR START:PUSH','T:REGULATOR:NORM ALT,T:SHUTOFF:OPEN SHUT')
 add(7,'LO4','Fuel and hydraulics','FUEL','TRANSFER',left+'|Fuel/fuel|Introduction/cockpit-right',
 'The drop tank selector becomes incremental. Pump and hydraulic checks use momentary inputs. Use the simulator for indications.',
 'E:DROP TANK:STEP,T:REFUEL:ON OFF','B:DC BOOST:TEST,B:HYD SYS:TEST,T:ANTI SKID:ON OFF')
 add(8,'LO5','Seek Silence','SEEK SILENCE','COMM','Seek Silence System/seek-silence',
 'Optional radio equipment. Function is an encoder. Use only supported simulator bindings. Zeroize has no real device connection.',
 'T:POWER:ON OFF,E:FUNCTION:STEP','T:RETRANS:ON OFF,B:ZEROIZE:PUSH')
 add(9,'LO6','Stores switches','STORES','SIM INPUTS','Weapon_System/armament-control-panels|Introduction/cockpit-left',
 'Abstract station remotes for the simulator. Match any available simulator commands. All wiring terminates at the input controller.',
 'T:LEFT OUT:SEL OFF,T:LEFT IN:SEL OFF,T:CENTER:SEL OFF','T:RIGHT IN:SEL OFF,T:RIGHT OUT:SEL OFF,B:AUX REL:PUSH')
 add(10,'RO4','Electrical controls','ELECTRICAL','POWER','Electrical/electrical|Introduction/cockpit-right',
 'Separate AC and DC generator contacts, battery and standby inverter switches. Resets and bus protection stay in the simulation.',
 'T:AC GEN:ON OFF,T:DC GEN:ON OFF','T:BATTERY:ON OFF,T:INV:STBY NORM')
 add(11,'RO5','J-4 compass','J-4 COMPASS','DIRECTION','DirectionGyroCompass/direction-gyro-and-compass',
 'The two correction knobs are incremental controls. Keep the direction indications on the instrument panel.',
 'E:SYNC:DEC INC,E:FUNCTION:STEP','E:LATITUDE:DEC INC')
 add(12,'RO6','Cockpit air','COCKPIT AIR','ECS','ECS/ecs',
 'Lever travel becomes a pair of axes. The master temperature control uses incremental input. Bind to steps only where supported.',
 'E:PRESSURE:STEP,E:TEMP MODE:STEP','P:TEMP:COLD HOT,P:DEFROST:MIN MAX')
 add(13,'RO3','Exterior lighting','EXT LIGHTS','FLOOD',light,
 'Interchangeable exterior bank. Includes the storm rheostat from the main lighting panel.',
 'T:BEACON:ON OFF,T:FLOOD:ON OFF,P:STORM:MIN MAX','T:POSITION:ON OFF,T:DIMMER:BRT DIM,T:PROBE:ON OFF')
 add(14,'RO5','Identification','APX-72','IFF','APX-72 IFF/iff',
 'Mode selectors and ID control for the simulation. Numeric entry stays on screen.',
 'E:MASTER:STEP,T:MODE 1:ON OFF,T:MODE 2:ON OFF','T:MODE 3:ON OFF,T:MODE C:ON OFF,B:IDENT:PUSH')
 add(15,'RO6','Oxygen controls','OXYGEN','REGULATOR','Oxygen System/oxygen',
 'Toggle substitutes for regulator levers. No breathing equipment connects to this simulator panel.',
 'T:SUPPLY:ON OFF,T:DILUTER:NORM 100','S:EMERGENCY:EM N TEST')
 add(16,'LO5','Camera control','CAMERA','SIM INPUTS','Introduction/cockpit-left|Gun Camera/gun_camera',
 'Camera timer encoder and simulator camera remote. Hardware does not include a camera.',
 'E:TIMER:DEC INC','B:CAMERA:PUSH,T:POWER:ON OFF')
