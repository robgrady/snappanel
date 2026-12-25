"""Hand-drafted simulator study. Coordinates in mm from upper left.
References describe equipment and relative location. No extracted art or model data.
"""
from math import sin,cos,radians
PC=[
 "https://pcflights.com/f-14-tomcat-volume-tacan-command-panel-home-cockpit/",
 "https://pcflights.com/f14-tomcat-external-environmental-control-panel/",
 "https://pcflights.com/f-14-tomcat-inlet-ramps-throttle-control-panel/",
 "https://pcflights.com/f-14-tomcat-air-conditioning-control-panel-home-cockpit/",
 "https://pcflights.com/f-14-tomcat-ara-63-control-panel/",
 "https://pcflights.com/f-14-tomcat-displays-control-panel-flight-sim-part/",
 "https://pcflights.com/f-14-tomcat-landing-gear-control-panel/",
 "https://pcflights.com/f14-tomcat-ics-control-panel-home-cockpit-module/",
 "https://pcflights.com/f14-tomcat-master-light-control-panel-flight-sim-parts/",
 "https://pcflights.com/f14-tomcat-master-test-panel-home-cockpit-part/"
]
OTHER=[
 "https://f4.manuals.heatblur.se/cockpit/pilot/right_console/front_section.html",
 "https://grinnellidesigns.github.io/f-100d-manual/ARN-72%20TACAN/tacan.html",
 "https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-warthog_2_flight_manual_en/",
 "https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-viper_early_access_manual_en/"
]
pages=dict(L='left_console',R='right_console',LV='left_vertical_console',RV='right_vertical_console',C='center_panel',LF='left_instrument_panel',RF='right_instrument_panel',LK='left_knee_panel',RK='right_knee_panel')
panels=[]
def panel(key,name,region,anchor,ids,rows,description,pc=-1,shape=None,mount=None):
 global p
 w,h=(146,round(rows*9.525-.6,2)) if type(rows)==int else rows
 rail=type(rows)==int
 aircraft=key.split('-')[0] if '-' in key else 'BU'
 source=anchor if anchor.startswith('https') else 'https://f14.manuals.heatblur.se/f14bu/cockpit/pilot/'+pages[region]+'.html#'+anchor
 p=dict(key=key,name=name,air=aircraft,region=region,source=source,codes=[aircraft+'-'+q for q in ids.split()],w=w,h=h,rows=rows if rail else 0,note=description,scale=PC[pc] if pc>=0 else '',shape=shape or [(0,0),(w,0),(w,h),(0,h)],controls=[],art=[],mount=mount or ([1,rows-2] if rail else []))
 panels.append(p)
def text(x,y,s,f=3.6,m=0,c='#e8e6d6',rot=0):
 p['art'].append(['t',x,y,s,f,m,c,rot])
def line(*pts,c='#d9dbce',d=.52):
 p['art'].append(['l',pts,c,d])
def rect(x,y,w,h,c='#22282a',r=1):
 p['art'].append(['b',x,y,w,h,c,r])
def band(x,y,w,s):
 f=3.8;a=min(len(s)*1.36+2,w/2-3)
 line(x-w/2,y+1,x-w/2+1,y,x-a,y)
 line(x+a,y,x+w/2-1,y,x+w/2,y+1)
 text(x,y,s,f,w-9)
def dial(x,y,r,labels,a,b,fs=3.1):
 for i,s in enumerate(labels):
  t=radians(a+(b-a)*i/max(len(labels)-1,1))
  dx,dy=sin(t),-cos(t)
  line(x+(r-4)*dx,y+(r-4)*dy,x+(r-1)*dx,y+(r-1)*dy)
  if s:text(x+(r+3)*dx,y+(r+3)*dy,s,fs,12)
def put(t,x,y,name,w=11,h=0,b=6.5,a=0,s=''):
 p['controls'].append(dict(t=t,x=x,y=y,n=name,w=w,h=h or w,b=b,a=a,s=s))
def tog(x,y,n,a=-1,t='bat'):put(t,x,y,n,11,0,6.5,a)
def knob(x,y,n,w=17,a=0,t='knob'):put(t,x,y,n,w,0,7.4,a)
def btn(x,y,n,w=10,t='push'):put(t,x,y,n,w,0,min(w-1.5,7.3))
def led(x,y,n,s='amber'):put('light',x,y,n,7,0,5.2,s=s)
def wheel(x,y,n,w=32,s='0 1 2 3'):put('wheel',x,y,n,w,12,[w-2,10],s=s)
def win(x,y,n,w,h,s='',t='window'):put(t,x,y,n,w,h,[w-4,h-4],s=s)
def stack(x,y,s,step=4,f=3.2,w=16):
 for i,v in enumerate(s.split('|')):text(x,y+i*step,v,f,w)
def vol(x,y,n):
 text(x,y-15,n,3.6,26);line(x-11,y-6,x-8,y-10,x-4,y-12,x+4,y-12,x+8,y-10,x+11,y-6,x+8,y-7)
 knob(x,y,n,18,18)
panel('uhf','AN/ARC-159 · UHF 1','L','uhf-1-anarc-159-radio','01',14,
 'Four manual frequency switches sit under the readout. The selector bank and 20-channel card stay together. The small switches use trial slots. Check the real switch travel and display before cutting.')
knob(24,33,'Volume',12,28);text(24,23,'VOL')
tog(40,21,'Squelch',1,'bare');text(40,11,'SQL');text(40,31,'OFF')
win(83,21,'Frequency / channel',62,18,'243.000','red');text(83,8,'FREQ. / (CHAN)',3.8)
btn(120,25,'Read',7,'dark');text(121,18,'READ',3,12)
knob(130,39,'Brightness / test',10,20);text(130,30,'BRT',3);text(130,48,'TEST',3)
for i,x in enumerate([42,68,91,113]):
 line(62+12*i,32,64+12*i,32,x,42)
 put('digit',x,48,'Frequency '+str(i+1),8,10,[6,8])
stack(8,47,'U|H|F',5,4.5)
for x,n in [(54,'TONE'),(105,'LOAD')]:
 btn(x,63,n,7,'dark');text(x,56,n,3.1)
knob(31,84,'Mode',25,125,'selector');stack(54,77,'GUARD|MANUAL|PRESET',7,3.8,18)
knob(82,84,'Channel select',19,0,'star');text(82,66,'CHAN SEL',3.8);line(70,70,94,70,96,70,96,98,51,98,51,95)
stack(105,75,'ADF|BOTH|MAIN|OFF',6,3.5,13);knob(123,84,'Function',23,-112,'selector')
rect(22,102,102,25,'#bcc5bc')
for j in range(4):
 x=22+25.5*j
 for i in range(5):
  y=102+i*5
  text(x+3,y+2.5,str(j*5+i+1).zfill(2),2.9,5,'#233039');line(x,y,x+25.5,y,c='#4e5e61',d=.28)
 for dx in [0,6]:line(x+dx,102,x+dx,127,c='#4e5e61',d=.28)
panel('dfcs','DFCS · Autopilot','L','dfcs-control-panel','04 03 12',11,
 'The B(U) has a fault display with DEC and INC beside three stability switches. Four autopilot switches share the lower bank. VEC/PCD and ACL share a lever. The solenoid release is outside this fit study.')
text(73,7,'DFCS',5.3)
for x,n in zip([32,54,76],['PITCH','ROLL','YAW']):
 text(x,16,n,3.9);tog(x,27,n,1);text(x+9,20,'ON',3);text(x+9,36,'OFF',3)
band(54,46,54,'STAB AUG')
stack(109,6,'FAULT|DISPLAY',4.5,3.7,20);win(107,27,'Fault display',34,17,'','fault')
for x,n in [(96,'DEC'),(122,'INC')]:btn(x,47,n,12);text(x,57,n,3.8)
band(73,63,105,'AUTOPILOT')
for i,(x,n,b) in enumerate([(27,'VEC/PCD','ACL'),(56,'ALT',''),(89,'HDG','GT'),(119,'ENGAGE','')]):
 text(x+6,71,n,3.8,20);tog(x,82,n,-1,'paddle' if i!=3 else 'bat')
 text(x+11,82,'OFF',3.4)
 if b:text(x+9,94,b,3.7)
panel('tacan','TACAN · Channel & mode','L','tacan-control-panel','02',9,
 'The two channel selectors share one shaft and a vertical counter. BIT, status, inverse, X/Y, volume and mode are separate. The command lamp lives on the audio strip. Verify the concentric shaft size.')
stack(8,31,'T|A|C|A|N',6,4.1);text(43,7,'STATUS')
for x,n,c in [(35,'GO','green'),(50,'NO-GO','amber')]:led(x,15,n,c);text(x,22,n,3.1)
btn(71,21,'BIT',15,'dark');text(71,9,'BIT')
text(45,28,'CHAN');win(45,40,'Channel',11,18,'0|4|2','counter')
knob(45,59,'Channel · dual rotary',22,40,'dual')
stack(91,8,'MODE|INVERSE',8,3.4);tog(91,26,'Mode inverse',1,'bare');text(91,37,'NORMAL',3.3)
text(91,49,'Y');tog(91,60,'Band X/Y',-1,'bare');text(91,72,'X')
vol(118,24,'VOL');knob(119,60,'Function',24,-65,'selector')
dial(119,60,16,['OFF','REC','T/R','A/A','BCN'],-84,84)
panel('volume','Volume & TACAN command','L','volumetacan-command-panel','02 13 84',6,
 'Three receiver levels and one split TCN / EGI indicator. Keep the steering source off the channel selector.',0)
text(63,7,'VOLUME',4.7)
for x,n in [(28,'ALR-67'),(62,'SW'),(93,'V/UHF 2')]:vol(x,31,n)
line(107,6,107,51);stack(121,9,'TACAN|CMD',4,3.5)
win(118,30,'Command switch',16,16,'TCN|EGI','command')
panel('ics','ICS · Intercom','L','ics-control-panel','13 84',6,
 'Amplifier selection sits between the volume knob and the three-position ICS switch.',7)
vol(30,31,'VOL');knob(79,29,'Amplifier',19,0,'selector')
dial(79,29,14,['B/U','NORM','EMER'],-48,48)
tog(121,28,'ICS function');stack(115,8,'RADIO|OVERRIDE',4,3,20);text(105,28,'HOT MIC',3.2,16);text(114,43,'COLD MIC',3.2,18);text(131,28,'ICS',3,10,rot=90)
panel('lights','Master light','R','master-light-control-panel','05 11',21,
 'One continuous panel carries all five numbered wheels, the position switches, hook bypass, taxi paddle and green NVG dial. The exterior master stays on the throttle. Reserve two adjacent outer bays.',8)
text(73,7,'MASTER LIGHT',4.7)
line(8,136,47,136,47,13);text(34,15,'POSITION',3.6,21)
for y,n in [(39,'WING'),(81,'TAIL')]:
 text(36,y-16,n);stack(18,y-10,'BRT|OFF|DIM',10);tog(35,y,n,-1,'paddle')
tog(35,121,'Flash / steady');stack(19,112,'FLASH|STEADY',15,3.3)
stack(34,145,'ANTI|COLLISION',4,3.6,22);tog(34,166,'Anti collision');stack(19,157,'ON|OFF',15)
for i,(y,n) in enumerate(zip([34,73,111,149,185],['ACM','INDEXER','INSTRUMENT','CONSOLE','FORMATION'])):
 text(69,y-14,n,3.7,29);text(69,y-9,'▼',3.1);wheel(69,y,n,34,'7 8 9 10' if i<2 else '0 1 2 3')
 if i<4:text(87,y-9,'BRT',2.9,8)
text(112,22,'HOOK BYPASS',3.3,26);stack(101,31,'FIELD|CARRIER',14,3,16)
tog(118,38,'Hook bypass',1);text(120,62,'TAXI');tog(114,76,'Taxi',0,'taxi');stack(99,69,'ON|OFF',13)
text(112,98,'WHITE FLOOD',3.5,30);stack(101,105,'BRT|OFF|DIM',8);tog(116,113,'White flood',0)
rect(93,137,39,36,'#202e2f');text(112,142,'NVG  FLOOD',3.9,34);knob(112,158,'Green flood',19,36);text(101,169,'DIM');text(125,169,'BRT')

panel('engine','ASYM limiter & engine mode','L','asym-limiterengine-mode-select','06',5,
 'The left and right engine mode switches stay together. Crank and backup ignition move to the throttle panel.')
put('guard',29,23,'ASYM limiter',15,33);stack(46,8,'ASYM|LIMITER|OFF||ON',6,3.2)
line(57,3,57,43);text(92,8,'ENG MODE SELECT',4)
for x,n in [(73,'L'),(110,'R')]:
 text(x,16,n+' ENG');tog(x,28,n+' engine mode');stack(x+12,23,'SEC|PRI',10,3.1)
panel('ramp','Inlet ramps & throttle','L','inlet-rampsthrottle-control-panel','14 06 19 82',20,
 'Separated engine crank, throttle and start functions. The nearby flap lever belongs to the throttle quadrant. Its path and the grip switches need a separate mechanical mockup.',2)
band(55,12,61,'INLET RAMPS');tog(31,30,'L ramp',1);tog(80,30,'R ramp',1)
stack(55,25,'STOW|AUTO',12);line(17,52,90,52)
text(55,60,'ENG CRANK');tog(55,70,'Crank',0);text(39,70,'L');text(71,70,'R')
band(73,89,112,'THROTTLE')
for x,n,s in [(38,'MODE','AUTO|BOOST|MAN'),(93,'TEMP','HOT|NORM|COLD')]:
 text(x,101,n);tog(x,118,n,0,'bat' if x==38 else 'paddle');stack(x+16,109,s,9)
line(23,148,23,181,71,181,71,148,c='#d9d6be',d=2)
text(41,149,'AIRSTART');tog(39,163,'Backup ignition');stack(56,157,'ON|NORM',12)
text(103,149,'RUDDER   TRIM');put('trim',103,165,'Rudder trim',18,16,7.4);text(87,165,'L');text(119,165,'R')
panel('ara','AN/ARA-63 · ICLS','R','ara-63-control-panel','08',5,
 'A single 20-position selector, BIT control, power switch and indicator make up the receiver. It is distinct from ACL steering.',4)
stack(25,6,'A|R|A|-|6|3',6,4);stack(32,7,'C|O|N|T|R|O|L',5.5,3.6)
knob(57,24,'Channel',16,180,'selector');dial(57,24,16,[str(i) if i%2 else '' for i in range(1,21)],-180,162)
stack(79,6,'C|H|A|N|N|E|L',5.6,3.2);btn(91,24,'BIT',11,'dark');text(91,12,'BIT');text(91,36,'PRESS')
led(104,17,'Power indicator','green');tog(119,25,'Power',1);text(117,10,'POWER');text(119,38,'OFF')
panel('gen','Master generator','R','master-generator-control-panel','10',6,
 'The two generator switches flank their shared position labels. Emergency power has a separate red guard.')
text(70,9,'MASTER GEN',4.8)
for x,n in [(28,'L'),(63,'R')]:tog(x,29,n+' generator',1)
stack(46,19,'NORM|OFF / RESET|TEST',11,3.3,18)
line(90,47,90,18,106,18,c='#e2af48',d=2.3);text(100,12,'EMERG')
stack(101,24,'NORM|OFF /|RESET',8,3.1,14);put('guard',120,29,'Emergency generator',15,33)
panel('compass','Compass control','R','compass-control-panel','17',7,
 'Heading push control, sync flag, mode selector and latitude control with a separate hemisphere switch.')
stack(9,20,'C|O|M|P',7,4)
knob(34,42,'Heading / push',18,-35,'silver');text(34,56,'PUSH');text(34,27,'HDG')
win(76,13,'Sync indicator',25,12,'│','fault');text(54,13,'SYNC');text(96,13,'IND')
knob(76,44,'Mode',25,0,'silver');dial(76,44,17,['COMP','SLAVED','DG'],-79,79)
tog(110,13,'Hemisphere',0,'bare');text(101,13,'N');text(120,13,'S')
knob(116,41,'Latitude',17,10,'silver');text(116,57,'LAT');text(116,28,'10   20   30',3.4)
panel('ecs','Air conditioning','R','air-conditioning-control-panel','18',12,
 'The temperature wheel returns under three switches and a vertical five-button air source bank.',3)
text(70,8,'AIR CONDITION',4.5)
for x,n,s in [(28,'TEMP','MAN|AUTO'),(56,'CABIN PRESS','DUMP|NORM'),(82,'RAM AIR','INCR|DECR')]:
 text(x,24,n,3.6,24);tog(x,41,n,-1,'paddle' if x==82 else 'bat');stack(x-11,34,s,14,3,9)
wheel(55,92,'Temperature');text(55,74,'TEMP');text(55,81,'COOL     ▼     WARM',3.2,37)
text(111,16,'AIR SOURCE',3.6)
for i,n in enumerate(['RAM','L ENG','R ENG','BOTH ENG','OFF']):
 btn(114,29+i*17,n,14,'key');text(97,29+i*17,n,3,14)
panel('test','Master test','R','master-test-panel','12',8,
 'The real selector combines pull, turn and push. Fault recall buttons belong to DFCS. Guarded emergency flight hydraulics stay to the right.',9)
text(56,8,'MASTER TEST',4.6);win(56,18,'Test result',48,10,'GO     NO GO','lamp')
knob(56,49,'Master test',23,210,'selector')
for x,y,s in [(56,28,'MACH LEV'),(34,33,'EMERG GEN'),(29,40,'OBC'),(28,47,'INST'),(29,54,'FIRE DET/EXT'),(39,63,'LTS'),(56,69,'OFF'),(74,63,'DFCS IBIT'),(82,55,'D/L RAD'),(83,48,'FLT GR UP'),(83,41,'FLT GR DN'),(78,34,'WG SWP')]:text(x,y,s,3.1,22)
line(97,6,97,69);put('guard',120,42,'Emergency flight hydraulics',16,34);stack(109,7,'EMERG|FLT HYD',5);stack(105,34,'HIGH|LOW|AUTO|(LOW)',7,3,11)
panel('env','External environment','R','external-environmental-control-panel','18',6,'Windshield and probe heat are separate from cabin air.',1)
text(73,8,'EXT ENVIRONMENT',4.4)
for x,n,s in [(54,'WIND SHIELD','RAIN REPEL|AIR|OFF'),(111,'ENG / PROBE ANTI-ICE','ORIDE|AUTO|OFF')]:
 text(x-7,19,n,3.4,39);stack(x-17,27,s,8,3.3,21);tog(x,35,n,-1,'bat' if x<70 else 'paddle')
panel('caution','Caution & advisory bank','R','caution---advisory-indicator','A2',16,
 'Four annunciator strips. Confirm the exact placard revision against the donor cockpit. The trial uses separate rectangular openings and static lenses.')
for i,col in enumerate(['PITCH SAS,CS CAUTION,FLAP,HZ TAIL AUTH,L INLET,L RAMPS,L GEN,L OIL HOT,L FUEL PRES,,TRANS/REC,INTER TRIM,ENG FIRE L','ROLL DGR,PRI DGR,,RUDDER AUTH,R INLET,R RAMPS,R GEN,R OIL HOT,R FUEL PRES,WING SWEEP,MACH TR,,R FIRE EXT','YAW DGR,PRI/SAS OUT,SPOILERS,AUTO PILOT,OIL PRESS,L ENG SEC,CANOPY,CADC,L FUEL LOW,RATS,WSHLD HOT,AHRS,','EMERG JETT,LADDER,START VALVE,INLET ICE,BLEED DUCT,R ENG SEC,BINGO,HYD PRESS,R FUEL LOW,,LAUNCH BAR,,']):
 win(34+26*i,76,'Annunciator strip '+str(i+1),25,126,col,'bank')
# Vertical console geometry follows the sloped edges. Width varies with height.
panel('pdcp','Pilot display control','RV','pilot-display-control-panel-pdcp','09 16 20 83 03 F3 F4',(199,181),
 'The left column selects modes. Five steering keys run below the display power row. The edge relief allows for a shaft in the reference cockpit. Verify the entire shaft sweep and switch depth.',5,
 [(0,0),(152,0),(159,34),(144,34),(138,39),(136,47),(139,55),(145,60),(166,60),(199,181),(0,181)])
text(74,8,'DISPLAYS',4.3);text(34,17,'MODE')
for i,s in enumerate(['T.O.','CRUISE','A/A','A/G','LDG']):
 y=29+18*i;text(15,y,s,3.6,15);btn(34,y,s,14,'key')
for y,s,l,r in [(32,'HUD','ANLG|DGTL','BARO|RDR'),(63,'MODE','VIDEO|VDI','DAY|NIGHT'),(94,'HSD','NAV|TID|ECM','ORIDE|OFF')]:
 band(89,y-15,72,s)
 for x,lab in [(72,l),(113,r)]:
  tog(x,y,s+' '+lab,1,'paddle' if y==94 else 'bare');stack(x-15,y-6,lab,9,3.2,16)
band(81,116,107,'POWER')
for x,n in [(34,'VDI'),(72,'HUD'),(113,'HSD / ECMD')]:
 text(x,124,n);tog(x,134,n+' power',1);stack(x-12,129,'ON|OFF',10,3.4)
band(76,151,102,'STEER CMD')
for i,s in enumerate(['TACAN','DEST','AWL/PCD','VEC','MAN']):
 text(34+i*20,157,s,3.1,17);btn(34+i*20,169,s,14,'key')
text(158,147,'TEST STEP');knob(158,165,'Test step',18,140,'silver');text(173,156,'BRT',3.3)
panel('hook','Hook & rounds counter','RV','arresting-hook-panel','15 F4',(162,112),'The striped release marking, slot and counter sit on their own tapered face above the PDCP. The lever is a visual mockup.',-1,[(0,0),(123,0),(162,112),(0,112)])
text(66,13,'HOOK',5);led(79,24,'Transition','red');win(54,58,'Hook lever',18,72,'','handle')
rect(15,28,26,44,'#a58433');rect(17,30,22,40);stack(28,37,'EMERG|DOWN|PULL|TURN',8,3.8)
text(37,18,'UP');text(37,92,'DN');text(93,43,'ROUNDS');win(93,57,'Rounds',30,16,'676','counter');knob(120,57,'Reset',11,0,'silver')
panel('fuel','Fuel management','LV','fuel-management-panel','07',(196,166),'Fuel and probe controls share the panel with the control surface indicator, engine record, anti-skid and reset. The irregular perimeter needs a dedicated carrier.',-1,[(27,0),(196,0),(196,166),(0,118),(0,81)])
win(72,36,'Surface positions',68,56,'SPOILER','surface');put('guard',119,32,'Feed',15,40);stack(137,11,'FEED|FWD|NORM|AFT',8)
text(162,11,'FUEL',4.2);text(166,25,'WING/EXT TRANS',3.2);tog(161,42,'Transfer');stack(177,33,'ORIDE|AUTO|OFF',9)
btn(24,89,'Engine record',12);text(24,76,'ENG REC');win(55,91,'Quantity',21,39,'','rocker');text(81,75,'QTY SEL');stack(79,84,'WING|FEED|EXT',10)
led(120,70,'Probe','green');text(115,80,'REFUEL   PROBE');tog(119,95,'Probe');stack(137,86,'ALL|FUS|RET',9)
tog(163,86,'Dump',0,'taxi');text(160,101,'DUMP');text(117,110,'ANTI SKID / SPOILER BK',3.2);tog(119,124,'Anti-skid');stack(135,116,'BOTH|OFF|SP BK',8,3.2);text(164,117,'MASTER RESET');btn(164,134,'Reset',13)
panel('gear','Landing gear & brake','LV','landing-gear-control-panel','15 F1',(167,174),'Tapered gear panel with transition light, emergency jettison, position window, nose strut switch and brake. Verify travel before making any moving part.',6,[(46,0),(167,0),(167,174),(0,174)])
win(113,40,'Wheels and flaps',83,62,'SLATS     FLAPS','wheels');btn(54,48,'Emergency jettison',18,'redcap');stack(55,22,'EMERG|STORES JETT',6,3.5,22)
text(111,82,'LDG GEAR');win(111,127,'Gear handle',20,69,'','gear');led(138,85,'Transition','red');text(145,97,'DOWN LOCK',3);btn(145,106,'Override',9)
text(60,87,'NOSE STRUT');tog(61,101,'Nose strut');stack(80,94,'KNEEL|OFF|EXTD',7,3)
win(38,139,'Brake',35,16,'BRAKE','brake');tog(80,139,'Hydraulic isolation');text(78,121,'HYD ISOL');text(81,153,'OFF')

# Front groupings have no SnapPanel studs. These are tracing and dry-fit patterns.
def gauge(x,y,n,d,kind):put('dial',x,y,n,d,0,d-7,s=kind)
panel('left','Pilot flight instruments','LF','left-instrument-panel','X2 G1 F4',(213,251),
 'AOA occupies the tall outboard strip. Vertical velocity and airspeed sit above radar altitude and the barometric altimeter. Compare bezels and full case depth before ordering instruments.',-1,[(0,219),(66,112),(123,49),(164,32),(178,0),(213,0),(213,251),(0,251)])
win(195,49,'AOA',28,84,'AOA','scale');win(150,66,'Left fuel shutoff',41,16,'PULL','brake')
gauge(101,124,'Vertical velocity',62,'VVI');gauge(173,130,'Airspeed / Mach',72,'KNOTS')
gauge(73,207,'Radar altimeter',79,'RAD ALT');gauge(165,207,'Altitude',79,'ALT')
panel('right','Standby & navigation','RF','right-instrument-panel','X4 A2',(237,251),
 'Preserve the sweep scale, standby attitude, two remote radio readouts, BDHI, RWR and the angled canopy handle. Check variant and instrument bezels.',-1,[(0,0),(40,0),(53,27),(135,65),(200,134),(237,238),(237,251),(0,251)])
win(18,47,'Wing sweep',28,83,'WING','scale');win(63,57,'Right fuel shutoff',44,15,'PULL','brake')
gauge(40,132,'Standby attitude',69,'ATT');win(113,115,'UHF 1',70,24,'243.000','green');win(113,144,'V/UHF 2',70,24,'121.500','green')
gauge(47,208,'BDHI',79,'BDHI');gauge(135,208,'ALR-67',79,'RWR')
put('stripe',184,169,'Canopy jettison',15,72,[9,65]);stack(199,219,'TAKEOFF|CHECK',6,3.2,24)
panel('vdi','VDIG-R · VDI','C','vertical-display-indicator-vdi','X3 F2 F3',(206,157),
 'VDI and HSD are two full instruments in a vertical stack. The VDI has brightness knobs on the left and three missile buttons on the right. The screen is an illustrative insert.')
win(102,76,'VDI',127,135,'VDI','screen');win(21,49,'Cautions',26,76,'','slats');win(185,36,'Status',24,53,'','slats')
for i,n in enumerate(['HUD','VDI']):
 text(20,95+i*28,n+' BRT',3.4,24);knob(20,108+i*28,n+' brightness',16,20,'silver')
for i,n in enumerate(['SW COOL','MSL PREP','MSL MODE']):win(185,81+i*25,n,25,20,n,'lamp')
panel('hsd','Horizontal situation display','C','horizontal-situation-display-indicator-hsd','X3 F3',(189,167),
 'HSD below the VDI. Heading and brightness controls sit to the left. Course, test and BIT sit to the right. Test spacing as a stack before making a support.',-1,[(0,0),(189,0),(179,167),(10,167)])
win(94,82,'HSD',130,144,'HSD','screen')
for x,y,n in [(16,29,'BRT'),(17,63,'HDG'),(172,28,'CRS')]:text(x,y-13,n);knob(x,y,n,14,22,'silver')
btn(171,62,'TEST');text(171,49,'TEST');led(170,84,'BIT');text(170,95,'BIT')
panel('acm','ACM · Brow & caution','C','air-combat-maneuver-panel','F2 F3 A2 X2',(218,98),
 'Master arm and ACM cover flank the central sight base. Master caution and turn/slip are under the HUD. The center opening reserves room for the sight base.',-1,[(0,0),(35,0),(35,35),(183,35),(183,0),(218,0),(218,98),(0,98)])
put('guard',17,27,'Master arm',15,33);text(17,51,'MASTER ARM',3.3,30);tog(17,67,'HUD cage',0,'bare');text(17,81,'HUD CAGE',3.1)
put('guard',200,26,'ACM cover',18,35);text(200,50,'ACM JETT');btn(200,61,'Jettison',11,'redcap')
for i,s in enumerate(['SEAM LOCK','COLLISION','HOT TRIG']):win(200,73+i*9,s,25,8,s,'lamp')
win(73,68,'Master caution',29,20,'MASTER|CAUTION','lamp');win(125,68,'Turn / slip',57,22,'◀    ▌    ▶','fault')
for x,n in [(19,'L FIRE'),(161,'R FIRE')]:win(x,90,n,23,9,n,'lamp')
panel('hud','HUD · Combiner outline','C','heads-up-display','G1',(206,161),
 'This template studies the sight line and masked area only. Check the eye point, overhead monitor and combiner rake in the rig. It is not an optical prescription.',-1,[(0,49),(38,0),(168,0),(206,49),(172,139),(147,161),(59,161),(34,139)])
win(103,69,'Clear aperture trial',125,107,'HUD','screen');win(103,143,'Sight base',72,19,'','fault')
panel('eig','Engine instrument group','LK','engine-instrument-group','X1',(147,185),
 'Three paired vertical tapes restore the engine instrument block. Check case dimensions and glass before setting the openings.')
for x,s in zip([28,73,118],['RPM','EGT','FF']):win(x,92,s,40,157,s,'tape')
panel('utility','Hydraulics, oil & nozzles','LK','hydraulic-pressure-indicator','A1 X5',(102,206),
 'The three dedicated two-engine indicators sit on the left knee. This trial uses instrument outlines. Confirm mounting centers from a straight-on photo.')
for i,s in enumerate(['HYD','OIL','NOZ']):gauge(51,35+i*68,s,62,s)
panel('quantity','Fuel quantity','RK','fuel-quantity-indicator','X5 A2',(115,179),
 'Bingo, total, independent tank counters and the two feed tapes stay on the same gauge. Static values are examples.')
for x,y,n,s in [(54,23,'BINGO','04000'),(54,52,'TOTAL','16200'),(22,96,'L','1800'),(93,96,'R','1800')]:
 text(x,y-12,n,4.2);win(x,y,n,31 if y==96 else 48,15,s,'counter')
text(55,69,'FUEL    QTY',5);win(57,122,'Feed',34,91,'FUS','tape');knob(92,28,'Bingo',15)
panel('clock','Accelerometer & clock','RK','clock','X5',(90,157),'Right knee instrument study. Check placement against the fuel block and verify the donor clock.')
gauge(45,41,'Accelerometer',71,'G');gauge(45,119,'Clock',65,'CLOCK')
panel('pressure','Cabin & brake pressure','C','emergency-brake-pressure-indicator','A1 X5 X2',(140,74),'Center pressure instruments. Confirm their installed separation and mounts before committing a backing plate.')
gauge(37,37,'Cabin',61,'CABIN');gauge(103,37,'Brake',61,'BRAKE')
# Other aircraft keep their own face shapes and functions.
panel('PH-tacan','TACAN · Channel & band','R',OTHER[0],'02',7,
 'F-4E pilot. Preserve the offset counter, test control, separate digit knobs and combined band control. The T/R mode knob sits below the volume dial.')
stack(9,23,'T|A|C|A|N',5,3.5);text(50,6,'CHANNEL')
win(50,20,'Channel',43,19,'105X','counter');knob(28,46,'Tens',16,-31,'selector');knob(69,46,'Units and X/Y',18,-74,'selector')
btn(48,51,'Test',10,'redcap');text(48,61,'TEST');led(48,39,'Test lamp','red')
knob(92,17,'Volume',13,-33);text(92,6,'VOL');knob(112,46,'Mode',22,170,'selector')
dial(112,46,17,['OFF','REC','T/R','A/A REC','A/A T/R'],-72,72)
panel('HU-tacan','AN/ARN-72 · TACAN','R',OTHER[1],'02',8,
 'F-100D pilot. The nested selector and counter occupy the left half. Mode and volume are stacked on the right. Check the long pointer against the counter.')
stack(8,25,'T|A|C|A|N',6,4)
text(50,6,'CHAN');win(50,19,'Channel',17,17,'04','counter')
knob(50,39,'Channel · concentric',22,48,'dual')
knob(114,22,'Mode',17,-130,'selector')
stack(95,9,'A/A|T/R|REC|OFF',7,3.4,13);vol(113,56,'VOL')
panel('HG-tacan','TACAN · Navigation','R',OTHER[2]+'#page=198','02',8,
 'A-10C II pilot, figure 129. Two selectors flank the test button and lamp below the channel counter. Keep the band on the units control. The compact carrier needs a new fit check.')
stack(9,26,'T|A|C|A|N',6,3.5);text(51,6,'CHANNEL');win(51,20,'Channel',44,19,'000X','counter')
for x,n in [(29,'Tens'),(77,'Units and band')]:
 knob(x,51,n,16,0,'selector');line(47 if x==29 else 58,31,x,41)
btn(51,46,'Test',9,'dark');text(51,54,'TEST',3);led(51,61,'Test lamp','red')
knob(98,18,'Volume',12);text(98,8,'VOL');knob(113,50,'Mode',21,118,'selector')
dial(113,50,16,['OFF','REC','T/R','A/A REC','A/A T/R'],-78,78,2.9)
panel('VP-misc','MISC · Forward left','LF',OTHER[3]+'#page=47','04',(82,234),
 'F-16C Block 50 pilot. Page 47 shows the full MISC panel. ROLL and PITCH belong at its base. ADV MODE is a blank. This is a front study and cannot be added as a replica side remote.',-1,
 [(31,0),(82,0),(82,195),(76,215),(76,234),(0,234),(0,195),(10,176),(21,15)])
tog(57,31,'RF',1);text(57,13,'RF');text(57,20,'NORM');text(57,47,'SILENT');text(73,30,'QUIET',3.1,19,rot=90)
led(59,72,'ECM','green');text(59,60,'ECM');stack(36,69,'LASER|ARM',5);tog(36,90,'Laser arm');text(36,102,'OFF')
line(50,46,50,85,73,85);btn(60,106,'ALT REL',10,'redcap');text(60,94,'ALT REL')
text(48,131,'MASTER ARM');tog(48,144,'Master arm');text(63,144,'OFF');text(48,156,'SIMULATE')
line(13,162,76,162);rect(31,168,23,20,'#303639');stack(64,174,'ADV|MODE',5)
for x,n,a,b,c in [(17,'ROLL','HDG SEL','ATT HOLD','STRG SEL'),(52,'PITCH','ALT HOLD','A/P OFF','ATT HOLD')]:
 text(x,198,n);text(x,205,a,3.3);tog(x,217,n);text(x+14,217,b,3,13);text(x,229,c,3.3)
text(5,217,'MISC',3.5,19,rot=90)

# F-4E DSCG pilot edition. The mechanical and electrical indices share one definition.
links=dict(lf='left_console/front_section',lc='left_console/center_section',la='left_console/aft_section',lw='left_console/wall',rf='right_console/front_section',rc='right_console/center_section',ra='right_console/aft_section',rw='right_console/wall',fd='flight_director_group',ds='dscg_controls',rm='right_main_panel',ls='left_sub_panel',wm='weapon_management',rs='right_sub_panel',oh='overhead_indicators',pg='pedestal_group')
def ph(k,name,ref,ids,dim,build,test,region='',shape=None):
 panel('PH-'+k,name,region or ref[0].upper(),'https://f4.manuals.heatblur.se/cockpit/pilot/'+links[ref]+'.html',ids,dim,build,shape=shape)
 p['shop']=dict(types=[],lamps={},drives={},check=test,extra=[],guards=[])
def aux(code,name):p['shop']['extra'].append(code+':'+name)
def label(x,y,s,width=32):text(x,y,s,3.5,width)
def ctl(x,y,code,s,n='',ends='',style='',diam=17):
 idx=len(p['controls'])+1
 name=n or s
 p['shop']['types'].append(code)
 if code in ('A','I'):p['shop']['lamps'][idx]=name
 if style=='guard':
  put('guard',x,y,name,14,28);p['shop']['guards'].append(idx)
 elif code in 'TSN':tog(x,y,name,0 if code!='T' else 1,style or 'bat')
 elif code=='M':btn(x,y,name,10,style or 'dark')
 elif code=='A':led(x,y,name,style or 'amber')
 elif code=='I':win(x,y,name,21,16,s,'lamp');return
 elif code=='F':put('brake',x,y,name,32,15,[26,10])
 else:knob(x,y,name,diam,-28,style or ('dual' if code=='D' else 'selector' if code in 'EQ' else 'knob'))
 if s:label(x,y-(18 if style=='guard' else 13 if code in 'EQDP' else 10),s)
 if ends:label(x,y+(19 if style=='guard' else 12),ends,33)
def seq(y,xs,fields):
 for x,d in zip(xs,fields,strict=True):ctl(x,y,*d)
def read(x,y,w,h,n,legend,drives,style='counter'):
 if h==0:gauge(x,y,n,w,legend)
 else:win(x,y,n,w,h,legend,style)
 p['shop']['types'].append('V')
 p['shop']['drives'][len(p['controls'])]=drives
def dialph(x,y,w,n,legend,items):read(x,y,w,0,n,legend,items)
def dg(n):return 'D '+','.join('Digit '+str(i+1) for i in range(n))
x3=[34,73,112];x4=[29,58,88,117];x2=[43,103]
ph('comm','UHF · Communications','rf','01',16,'Fit the COMM and NAV illuminated plungers first. Keep all five frequency shafts below the main digits. Stack the preset and auxiliary controls on the right.','Change radio and navigation ownership separately. Check both lamps against seat authority. A and T positions and TONE have no simulated function in the cited manual.')
ctl(34,23,'I','COMM|CMD','COMM priority');ctl(68,23,'I','NAV|CMD','NAV priority')
ctl(96,22,'T','SQL','Squelch','ON / OFF');ctl(120,27,'P','VOL','UHF level',diam=14)
read(60,50,77,16,'Manual frequency','243.000',[dg(6),'L Decimal'])
seq(73,[26,43,60,77,94],[('E','',name,'','selector',13) for name in ['A-3-2-T','Tens MHz','Units MHz','Tenths MHz','Fine tune']])
label(26,86,'A 3 2 T',18);read(120,51,21,15,'Comm channel','01',[dg(2)])
ctl(120,73,'E','','Comm channel select',diam=15)
ctl(32,106,'T','PRESET','Preset/manual','MANUAL');ctl(61,106,'M','SET','Store preset');ctl(87,106,'M','TONE')
read(120,99,22,14,'Aux channel','12',[dg(2)])
ctl(118,119,'E','','Aux select',diam=14);ctl(52,134,'E','','Function',diam=19);label(29,135,'OFF',16);label(73,133,'T/R+G',17)
ctl(90,135,'P','AUX VOL','Aux level',diam=15)
ph('vor','VOR / ILS receiver','lc','06',8,'Mount the inner fractional and outer whole MHz shafts concentrically. Couple the NAV control to a separate power cam at its left stop.','Verify that minimum volume trips the cam. Check marker volume independently and compare each dial with its frequency field.')
read(74,18,53,17,'VOR frequency','110.30',[dg(5),'L Decimal'])
ctl(33,48,'P','NAV VOL');ctl(72,49,'D','','Fraction / whole MHz',diam=25);ctl(110,49,'P','MB VOL')
ctl(115,18,'M','TEST','VOR and marker test');aux('T','C02 NAV power cam')
ph('afcs','AFCS · Stability and hold','lc','04',8,'Install yaw, roll and pitch above the two mode switches. Keep the trim disconnect on the grip. Use a manual reset in place of magnetic release.','Verify each stability channel independently. Reconcile both lower switches after a simulated disconnect.')
band(73,7,102,'STAB AUG')
seq(28,x3,[('T',s,s+' augmentation','ON / OFF') for s in ('YAW','ROLL','PITCH')])
seq(59,x2,[('T','AFCS','AFCS engage','ENGAGE / OFF'),('T','ALT HOLD','Altitude hold','ON / OFF')])
ph('fuel','Fuel control and refueling','lc','08 15 82',12,'Fit the refueling cover first. Protect the travel of the two pump check switches. Retain release on the stick.','Check that both pump contacts release independently. Check the external selector center and compare the receptacle switch with the simulator.')
band(73,7,94,'INTERNAL WING')
seq(29,x2,[('T','DUMP','Wing dump','DUMP / NORM'),('T','TRANSFER','Wing transfer','STOP / NORM')])
ctl(32,64,'T','A/R SEL','Refuel tanks','ALL / INT ONLY','guard')
ctl(73,63,'T','AIR REFUEL','Receptacle','EXT / RET');ctl(112,63,'S','EXT TRANS','External transfer','CTR OFF OUT')
seq(98,[57,91],[('M','L BOOST','Left pump check'),('M','R BOOST','Right pump check')])
ph('inboard','Inboard engine controls','lf','07 16 81',11,'Fit paired locking master switches with a fixed separator. Use a spring-return starter and trim. The CADC switch needs a momentary reset side.','Check that the two master signals remain independent. Verify the starter springs to center and the correction cutout can remain selected.')
seq(26,x3,[('S','CONTRAST','Target contrast'),('N','ENG START','Left/rest/right'),('S','CADC','Reset/normal/off','RESET NORM OFF')])
band(51,47,73,'ENGINE MASTER');line(51,54,51,90,d=2)
seq(70,[32,70,111],[('T','LEFT','Left master','ON / OFF'),('T','RIGHT','Right master','ON / OFF'),('N','RUD TRIM','Left/rest/right','L    R')])
ph('outboard','Outboard engine controls','lf','07 10',7,'Set anti-ice ahead of antenna selection. Keep the unused equipment switches as labeled positions. Leave both ignition buttons on the throttle.','Test four distinct closures. Record unsupported LCOSS and DVST positions as unbound.')
seq(29,x4,[('T','ENG ICE','Engine de-ice','ICE / NORM'),('T','COMM ANT','Antenna','UPR / LWR'),('T','LCOSS'),('T','DVST')])
ph('oxygen','Oxygen regulator and quantity','lf','14',11,'Use dummy levers only. Fit the flow flag between the two instruments. Leave clearance for the three colored paddles and separate test button.','Check the three pressure positions and observe flow and quantity independently. This is an electrical simulator panel with no gas connections.')
dialph(40,32,43,'Quantity','OXY',['P Liters']);dialph(106,32,43,'Pressure','PSI',['P Pressure'])
read(73,25,18,14,'Flow','FLOW',['F Flow']);ctl(73,48,'M','','Quantity test');label(73,58,'TEST')
seq(80,x3,[('S','EMERGENCY','Emergency/normal/test','EMER NORM TEST','paddle'),('T','DILUTER','Oxygen mix','100% / NORM','paddle'),('T','SUPPLY','Supply','ON / OFF','paddle')])
ph('anti','Left utility · Anti-skid','lf','09 14',6,'Route the inoperative lamp clear of the toggle and isolate the warning volume pot from its housing.','Sweep the warning level and check the anti-skid switch. Confirm the lamp follows fault feedback.')
seq(28,x3,[('T','ANTI SKID','Anti-skid','ON / OFF'),('A','INOP','Anti-skid inoperative'),('P','WARN VOL','Canopy and low altitude')])
ph('ics','Intercom system','la','10',7,'Set the amplifier pointer to normal. Place the microphone lever on its own center detent and leave the throttle microphone control on the grip.','Verify backup, normal and emergency selection and three distinct microphone states. Check volume without keying a radio.')
seq(32,x3,[('P','ICS VOL'),('E','AMPLIFIER','Amplifier','B/U NORM EMER'),('S','FUNCTION','Cold/hot/override','COLD HOT OVR')])
ph('ale','AN/ALE-40 programmer','la','21 22',13,'Keep the six rotary controls in paired interval and count rows. Use independent lamp wells and leave the dispense button on the grip.','Check all six encoders independently and verify both indicators against simulator feedback. Confirm the legend revision before engraving.')
for x,s in zip(x3,['CHAFF BURST','CHAFF SALVO','FLARE BURST']):
 label(x,9,s,35)
 ctl(x,35,'E','INTERVAL',s+' interval')
 ctl(x,72,'E','COUNT',s+' count')
seq(102,x3,[('A','POWER','Power on','','green'),('T','SELECT','Flare select'),('A','FLARES','Flare lamp')])
ph('erect','Gyro and tone controls','la','10 20',6,'Mount the fast-erect contact on a spring actuator. The boarding step element is an indicator only.','Verify the contact opens on release and the weapon tone axis is independent of the intercom.')
seq(28,x3,[('M','FAST ERECT'),('P','AURAL TONE'),('A','STEPS','Boarding step status')])
ph('slats','Slats and flaps · Left wall','lw','09',9,'Use a gated lever with three stops. Fit the override cover toward the wall. Keep the emergency handle independently supported and clear of the throttle.','Check the center reads OUT, both endpoints operate separately and the override does not move the primary lever.')
ctl(39,40,'S','SLATS / FLAPS','Normal/out/out-down','','paddle');stack(65,31,'NORM|OUT|OUT DN',9)
ctl(106,38,'T','OVERRIDE','Slats override','IN / NORM','guard');ctl(71,71,'F','EMERGENCY','Emergency slats pull')
ph('canopy','Canopy and camera · Left wall','lw','09',9,'Use a low-force simulator pull on a separate bracket. Keep access to the release and the raised console unobstructed.','Cycle the canopy and camera switches separately. Prove that entering the seat cannot operate the dummy handle.')
seq(25,x3,[('T','CANOPY','Close/open'),('M','EXTRA PIC'),('T','GUN CAMERA')])
ctl(43,60,'F','CANOPY JETT','Canopy pull');ctl(105,60,'T','SAFETY OVR','Armament override')
ph('utility','Right utility and generators','rf','11 18',14,'Place the altitude gauge above the electrical bank. Use an unloaded vent pull and a rotary pot as a defog lever substitute.','Check both generators independently, verify the reset releases and confirm that defog travels without moving either heat switch.')
dialph(47,38,55,'Cabin altitude','CABIN',['P Altitude'])
ctl(104,21,'M','CNI RESET');ctl(103,52,'F','EMER VENT','Emergency vent')
ctl(41,80,'P','DEFOG','Defog and foot heat',diam=15)
ctl(81,80,'T','RAIN RMV');ctl(115,80,'T','PITOT HEAT')
seq(112,x2,[('T','L GEN','Left generator','ON / OFF'),('T','R GEN','Right generator','ON / OFF')])
ph('iff','IFF transponder','rc','12',16,'Keep the two Mode 1 and four Mode 3/A wheels in separate groups. Add detents or host limits. Use an asymmetric return for IDENT.','Check each wheel changes only its own field. Confirm the centered selectors release. Leave unavailable DSCG functions unassigned.')
seq(25,x3,[('E','MASTER'),('E','MODE 4','Mode 4 function'),('S','RAD TEST','Test/monitor/out')])
seq(57,x4,[('S',s,s+' test/on/out') for s in ['MODE 1','MODE 2','MODE 3/A','MODE C']])
for i,x in enumerate([25,42,66,83,100,117]):ctl(x,92,'E','',('Mode 1 digit '+str(i+1) if i<2 else 'Mode 3/A digit '+str(i-1)),diam=13)
label(34,76,'MODE 1');label(92,76,'MODE 3/A')
seq(123,x4,[('T','MODE 4'),('S','IND','Audio/out/light'),('S','IDENT','Ident/out/mic'),('A','REPLY','Mode 4 reply')])
ph('climate','Cockpit temperature','rc','18 83',7,'Set the dial and switch independently. Select a manual contact arrangement that matches the donor. Verify the actual sector stops.','Confirm the center is off. Check automatic temperature command independently from the manual range.')
seq(30,x2,[('P','TEMPERATURE','Cold to hot'),('S','CONTROL','Auto/off/manual','AUTO OFF MAN')])
ph('lighting','Cockpit lighting','rc','05',9,'Install both dimmer controls with the same rotation sense. Keep the simulated white flood command electrically separate from the real B4 lighting.','Test the red flood levels and compass position. Check the two dimmers independently with warning test released.')
seq(24,x3,[('T','WHITE FLOOD','White flood'),('P','INST PANEL'),('S','CONSOLE FLD','Bright/medium/dim','BRT MED DIM')])
seq(61,x2,[('S','WARN LT TEST','Test/off/standby','TEST OFF COMP'),('P','CONSOLE')])
ph('compass','Compass reference','ra','17',9,'Use a push contact and a centered heading control. The incremental encoder substitutes for the spring drive. Align the sync needle at rest.','Check push and heading direction separately. Confirm the hemisphere selection and latitude value before checking the sync indication.')
ctl(33,32,'Q','SET HDG','Heading and press');read(78,23,31,13,'Sync','SYNC',['P Sync error'])
ctl(113,28,'E','MODE');ctl(54,61,'T','HEMISPHERE','Hemisphere','N / S');ctl(97,60,'E','LATITUDE')
ph('exterior','Exterior lighting','ra','13',8,'Orient the four switch bats along the same axis. Keep the flasher distinct from the three brightness selectors.','Verify the flasher center against the donor legend. Check all three brightness selectors individually.')
seq(34,x4,[('S',s,s+' level','BRT OFF DIM') if s!='FLASHER' else ('S',s,'Flash/off/steady','FLASH OFF STD') for s in ['FUSELAGE','FLASHER','TAIL','WING']])
ph('formation','Formation and indexer','rw','19 84',7,'Use a spring return only at MOM. Fit a stepped formation control and a separate smooth indexer knob.','Confirm MOM returns to off and ON latches. Check all five intensity steps and indexer travel.')
seq(32,x3,[('S','FORMATION','Momentary/off/on','MOM OFF ON'),('E','LEVEL','Formation level'),('P','INDEXER','Indexer level')])
ph('intensity','Flight instrument intensity','rw','23',9,'Bundle the six axes into three keyed A6 pairs. Label both ends before loading the face. Keep the global brightness control at the instrument panel.','Sweep each pot separately. Check current simulator support for each instrument and leave unavailable axes unassigned.')
for j,n in enumerate([['AOA','AIRSPEED','HSI'],['ATTITUDE','VVI','ALTIMETER']]):seq(25+35*j,x3,[('P',s,s+' level') for s in n])
ph('flood','Emergency floods and audio','rw','20 23',7,'Keep warning audio and launch audio as separate axes. Route the standby attitude dimmer away from the flood switch.','Check the three analog channels one at a time. Verify the flood switch has a distinct neutral.')
seq(32,x4,[('P','STALL WARN'),('P','STBY AI'),('S','INST FLOOD'),('P','ML AUDIO')])


# Forward inserts. Each can retain its own service loom and be front removed.
def front(k,title,ref,ids,w,h,region,fit,test,shape=None):
 ph(k,title,ref,ids,(w,h),fit,test,region,shape)
def lamp(x,y,s,n='',w=29,h=12):
 win(x,y,n or s,w,h,s,'lamp');p['shop']['types'].append('A');p['shop']['lamps'][len(p['controls'])]=n or s
front('speed','Airspeed and radar altitude','fd','X1',171,98,'LF','Fit the radar and airspeed bezels side by side. Mount the control tabs outside the openings. Keep the threshold and index controls distinct.','Check both pointers and the low altitude flag. Test radar power and BIT separately from the airspeed index.')
dialph(42,48,73,'Radar altitude','RAD ALT',['P Height,Threshold','L Low altitude,OFF'])
dialph(126,48,83,'Airspeed and Mach','KNOTS',['P Speed,Mach,Index'])
aux('Q','Radar threshold and BIT');aux('T','Radar power stop');aux('E','Speed index')
front('director','Attitude director and HSI','fd','X2 X3',126,232,'LF','Align both centers vertically. Fit the trim and heading controls to the removable bezel. Leave room for the full card sweep behind the lower instrument.','Check bank, pitch and steering bars. Turn heading and course separately and verify range digits. Use video for continuous card rotation if needed.')
dialph(63,56,99,'Attitude director','ATT',['P Bank,Turn','T Pitch,Slip,Vertical bar,Horizontal bar,Glide slope','L Flag'])
dialph(63,172,106,'Horizontal situation','BDHI',['P Compass,Bearing,Course,Heading bug','T Deviation','D Range 1,Range 2,Range 3,Course 1,Course 2,Course 3','F To-from'])
aux('E','Pitch trim');aux('E','Heading select');aux('E','Course set')
front('alt','Altimeter and vertical velocity','fd','X2',103,200,'LF','Place the pressure altimeter over the VVI. This 3 mm mask is for shallow inserts. Use the separate PH-X2B carrier for the full-depth OpenPhantom pair.','Check pressure setting and the RESET return. Compare climb, level and descent signs. Verify the uncut support beam behind both cases.')
dialph(51.5,49,89,'Barometric altitude','ALT',['P Hundreds','D Tens of thousands,Thousands,Hundreds,Baro 1,Baro 2,Baro 3,Baro 4','L Standby'])
dialph(51.5,148,78,'Vertical velocity','VVI',['P Vertical speed'])
aux('E','Baroset');aux('N','Reset/neutral/standby')
front('standby','AOA and standby attitude','fd','X1 X3',155,112,'LF','Support the two instrument faces independently. Place the reference switch above the gap and mask the marker lamp below.','Check angle of attack and standby trim independently. Confirm marker and reference changes do not operate the cage switch.')
dialph(37,56,61,'Angle of attack','AOA',['P AOA'])
dialph(110,56,73,'Standby attitude','ATT',['P Bank','T Pitch','L OFF'])
ctl(73,15,'T','REF','Primary/alternate');lamp(70,101,'MARKER')
aux('R','Standby trim and cage')
front('nav','Navigation function selector','fd','F3',148,69,'LF','Keep bearing and distance on the left. Fit a concentric or push substitute for the inset FD switch on the right.','Step each source independently. Confirm the FD press changes only bar visibility. Verify the VOR lamp from feedback.')
ctl(33,36,'E','BRG DIST','Bearing source',diam=21);ctl(112,36,'Q','MODE','Mode and FD press',diam=22);ctl(72,38,'A','VOR','VOR indication','','green')
front('dscg','Digital scan converter','ds','X4 F3',182,201,'C','Place the video mask above the two nested display controls. Keep the source switch on the pedestal. Use a matte removable hood with no sharp edges.','Check all four corner targets and each brightness control. Verify clearance for both adjustment shafts at the lower bezel.')
read(91,80,149,144,'DSCG image','DSCG',['G DSCG raster'],'screen')
ctl(40,178,'D','OPR ERS / CONT','Erase and contrast',diam=22)
ctl(141,178,'D','BRT / HORIZ','Brightness and horizon',diam=22)
ctl(78,180,'T','INT');ctl(105,180,'T','RED')
front('sight','Sight and reticle controls','ds','G1 F3',184,143,'C','Try a rounded passive sight outline first. Keep all reticle controls below the sight line. A screen is a mock view only.','Check the outside view through the full head box. Verify shutter travel, mode, depression and separate brightness channels.')
read(92,47,114,80,'Sight aperture','SIGHT',['X Passive sight outline'],'window')
seq(112,[25,70,113,158],[('D','INT / SCALE','Reticle and scale'),('T','SHUTTER'),('E','DEPR','Reticle depression'),('E','MODE','Sight mode')])
front('rwr','RWR · Azimuth indicator','rm','X4',100,100,'RF','Use the 67 mm trial opening with a rear centering mask. Keep the cable clear of the neighboring display. Check the separate RW-01 target before purchasing the screen.','Check orientation and centering with four quadrant markers. Compare brightness in daylight and with the glare shield fitted.')
dialph(50,50,74,'RWR display','RWR',['G Azimuth raster'])
front('fire','Fire and caution indications','rm','X5 F4',172,69,'RF','Divide each warning well in two. Put fire test above the lower row. Keep the separate caution reset on the right console.','Test all four warning cells in isolation. Verify both overheat legends are independent of the master caution bulb.')
lamp(34,23,'L FIRE');lamp(34,45,'L OVRHT');lamp(138,23,'R FIRE');lamp(138,45,'R OVRHT')
lamp(86,17,'MASTER|CAUTION','Master caution',38,19);ctl(86,49,'M','TEST','Fire test')
front('fuelqty','Fuselage and total fuel','rm','X5',97,120,'RF','Set the white tape above the counter and label the two values separately. Allow room for digit carry and tape return behind the face.','Run a counter carry and an independent full tape sweep. Check the fuel total and fuselage indications do not share a data source.')
read(48.5,41,73,48,'Fuselage fuel','FUSELAGE',['T Fuselage'],'window')
read(48.5,83,58,23,'Internal total','06800',[dg(5)])
front('engines','Engine instruments','rm','X5',148,246,'RF','Align the paired engine gauges in four rows. Place the left engine on the pilot’s left throughout. Offset the actuator brackets away from the beam.','Set different values on the two engines. Test eight movements independently and check that all lower legends remain readable.')
for j,(n,s) in enumerate([('Fuel flow','FF'),('Tachometer','RPM'),('Exhaust temperature','EGT'),('Nozzle position','NOZ')]):
 for x,a in [(39,'Left'),(109,'Right')]:dialph(x,31+j*61,56,a+' '+n,s,['P '+a+' '+s])
front('los','Azimuth and elevation','rm','X4',88,88,'RF','Use a small cross-slide with independent axes. Allow space behind the mask for both drives.','Run a horizontal sweep and a vertical sweep. Verify that zero places both cues at the fiducial.')
read(44,44,69,69,'Line of sight','AZ   +   EL',['T Azimuth,Elevation'],'window')
front('gear','Landing gear and configuration','ls','F1',164,174,'LV','Install the lever pivot on the cradle with positive end stops. Isolate the gear warning light. Keep emergency controls on independent cam contacts.','Check UP and DOWN with neither endpoint active mid-stroke. Exercise all three gear flags and compare the two configuration indicators.')
read(49,45,72,55,'Gear flags','GEAR',['F Left gear,Nose gear,Right gear'],'wheels')
read(123,44,55,47,'Slats and flaps','SLATS|FLAPS',['F Slats,Flaps'],'window')
put('gear',47,119,'Gear handle',22,74,[16,67]);p['shop']['types'].append('H')
ctl(86,90,'A','GEAR','Gear warning','','red');ctl(128,92,'S','LIGHTS','Landing/off/taxi')
ctl(85,126,'M','EMER REL','Emergency release',style='redcap');ctl(128,143,'F','BRAKE','Emergency brake')
front('trim','Clock, trim and boost pressure','ls','F1 X1',149,158,'LV','Set the clock at upper left. Mount a separate trim scale and arrange both pump gauges under it. Fit the clock control on its bezel.','Check the clock setting and elapsed time reset. Verify trim direction and separate pressure needle movement.')
dialph(42,41,66,'Eight-day clock','CLOCK',['P Hour,Minute,Seconds'])
read(111,42,43,53,'Stabilator trim','TRIM',['T Stabilator'],'window')
for x,s in [(39,'Left'),(110,'Right')]:dialph(x,116,60,s+' boost','PSI',['P '+s+' pressure'])
aux('R','Clock wind and set');aux('M','Clock timer')
front('hook','Hook and right service','rs','F4',143,147,'RV','Use a supported two-stop hook lever. Place the three generator indicators along the top. Isolate the plain and cipher lenses.','Verify both travel contacts, three electrical warnings and two mode indications independently. Check the feed test releases.')
for x,n in zip([27,71,115],['LH GEN OUT','BUS TIE OPEN','RH GEN OUT']):lamp(x,17,n,w=40)
put('handle',101,86,'Hook handle',21,85,[15,78]);p['shop']['types'].append('H')
label(101,35,'UP');label(101,135,'DN');ctl(41,57,'M','FEED TANK','Feed tank check')
lamp(30,91,'P','Plain',16);lamp(56,91,'C','Cipher',16)
front('tele','Telelight annunciator','rs','A3',151,161,'RV','Use three isolated lamp columns. Black out blank positions. This provisional legend order needs comparison with the donor placard before engraving.','Sweep left to right one cell at a time. Check dark positions, isolation and master caution reset separately.')
for x,a in zip([29,75,121],['ALT ENCODER,IFF,CANOPY,AP PITCH TRIM,L EXT FUEL,FUEL LOW,L ANTI ICE,L AUX AIR,WIND TEMP,SLATS IN,INS OUT,OXY LOW,',',DC BUS,HOOK DOWN,AP DISENGAGE,CTR EXT FUEL,CHK FILTERS,R ANTI ICE,R AUX AIR,DUCT TEMP,PITCH AUG,TANK 7,FIRE SYS,',',,,,R EXT FUEL,RADAR COOL,STATIC CORR,SPEEDBRAKE,CHK HYD,CABIN TURB,,,']):
 read(x,80,44,142,'Column '+str((x-29)//46+1),a,['L '+','.join(v for v in a.split(',') if v)],'bank')
front('stores','Station and mode selectors','wm','F2',186,127,'C','Fit six separate selection keys. Partition the upper and lower lamps for every key. Keep the master switch guard independent of adjoining knobs.','Use an offline input viewer. Confirm independent key presses and upper and lower lamp feedback with the simulator disconnected.')
for i,n in enumerate(['LO','LI','CTR','RI','RO','GUN']):
 ctl(22+28*i,23,'I',n,'Station '+n)
 p['shop']['lamps'][i+1]=n+' selection,'+n+' status'
seq(59,[29,91,155],[('S','FUZING','Nose/both/tail'),('E','MODE','Delivery mode'),('E','SELECT','Selector')])
ctl(43,99,'T','MASTER','Master switch','','guard');ctl(100,100,'E','DIMMER','Panel brightness');ctl(153,102,'E','JETT','Selector')
front('interval','Interval and quantity unit','wm','F2',150,68,'C','Check the dial and selector spacing on a paper mask before building concentric drive sleeves.','Turn the two encoders individually and meter the center contact state. Keep all checks in an offline input viewer.')
seq(35,[30,75,120],[('E','INTERVAL'),('T','RANGE'),('E','QUANTITY')])
front('remote','Remote channel and flight data','wm','A2',173,84,'C','Align the three readouts across the upper strip. Bring the master instrument light control out below the mask.','Verify range, radio channel and true airspeed use separate sources. Check that dimming does not change the data.')
for x,s,n in [(31,'RANGE',3),(86,'UHF',2),(141,'TAS',3)]:
 label(x,10,s);read(x,28,45,21,s,'0'*n,[dg(n)])
ctl(86,65,'E','FLT INST','Instrument brightness')
front('status','Status indicator strip','wm','A2 F2',181,84,'C','Separate the two rows of status lenses with black partitions. Keep the two switches and the lamp bank wired independently.','Run a lamp chase with the host profile disconnected. Check that every dark cell stays dark when its neighbor is on.')
for i in range(4):
 for j,s in enumerate(['RDR','HEAT']):lamp(23+34*i,17+20*j,s+' '+str(i+1))
lamp(158,17,'TANK');lamp(158,37,'REC')
ctl(43,66,'T','RADAR PWR');ctl(121,66,'T','INTERLOCK')
front('pedestal','Pedestal pressure instruments','pg','A1',184,138,'LK','Arrange the paired oil gauges by engine. Use independent PC-1 and PC-2 movements in the same lower-left hydraulic face.','Check nine independent pointers and the peak reset button. Verify lower clearance with the stick fully forward.')
for i,(n,s,a) in enumerate([('Acceleration','G','Live,Peak high,Peak low'),('Left oil','OIL','Left oil'),('Right oil','OIL','Right oil'),('Flight hydraulics','HYD','PC-1,PC-2'),('Utility hydraulics','HYD','Utility'),('Pneumatic','PSI','Air pressure')]):
 dialph(33+i%3*59,35+i//3*67,53,n,s,['P '+a])
aux('M','Peak reset')
front('source','Pedestal source and counter','pg','A1',147,119,'RK','Retain the screen source on the pedestal. Keep the three position spring lever clear of the counter window and pedal adjuster.','Verify the video source independently of the display knobs. Check digit alignment and return to center in the host utility.')
seq(25,x3,[('T','SCREEN','Screen source'),('T','RATE'),('T','AUTO CLR')])
read(72,57,52,19,'Rounds counter','0640',[dg(4)])
seq(89,x2,[('N','TGT / MSL','Reject lever'),('E','BAND')])
front('bow','Bow and refueling indicators','oh','G1',211,82,'C','Mock the bow arc in card before placing the five separate lamp wells. This straight test strip uses a removable bracket below the monitor.','Check five bow lamps and each refueling flag independently. Verify glare and scan from the pilot eye point.')
for i in range(5):lamp(24+40*i,24-3*min(i,4-i),'SHOOT','Bow '+str(i+1))
for i,n in enumerate(['READY','DISENG','L FULL','CTR FULL','R FULL','PULL UP']):lamp(21+34*i,56,n)
front('index','AOA indexers and standby compass','oh','G1',176,94,'C','Use separate side light wells around the compass. Treat the flat strip as a sight-line jig before splitting the housings around the sight.','Check left and right cue colors and brightness. Confirm that the compass scale does not obscure the outside view.')
dialph(88,46,68,'Standby compass','BDHI',['P Magnetic card'])
for x,s in [(23,'Left'),(153,'Right')]:
 for j,(n,col) in enumerate([('HIGH','green'),('ON','amber'),('LOW','red')]):ctl(x,25+24*j,'A',n,s+' '+n,'',col)
front('reset','Master caution reset','rf','11 F4',65,57,'RV','Position this small reset satellite immediately forward of the right console. Recess the momentary contact to avoid an accidental press.','Verify the button releases and only the simulated warning state changes. Check reach from the normal seat position.')
ctl(32,30,'M','CAUTION','Master caution reset',style='redcap');label(32,44,'RESET')
