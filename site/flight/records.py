"""Tomcat T1 layout data. Source drawings remain in the Heatblur manual.
Each station has the variant-specific URL and an independent simulator design in mm."""
import json, re, math, copy, pathlib
from shapely.geometry import Polygon,Point,box
from shapely.ops import nearest_points
here=pathlib.Path(__file__).resolve().parent
rep=here.parents[1]/'prototypes/R3.7/Pilot/Replica'
allpanels={}
def register(p):
    assert p['key'] not in allpanels
    allpanels[p['key']]=p
    return p
common=['B','BU']
for item in json.loads((rep/'data.json').read_text()):
    if item['air']!='BU':continue
    item.update(station='Pilot',use=['BU'] if item['key'] in ['pdcp','dfcs','hud','vdi','acm'] else common,original=True)
    register(item)
def module(key,name,w,h,file,anchor,use=common,seat='Pilot',region='C',shape=None):
    global p
    p=register(dict(key=key,name=name,w=w,h=h,station=seat,use=use,region=region,rows=0,controls=[],art=[],mounts=[],
        shape=shape or [[0,0],[w,0],[w,h],[0,h]],source='https://f14.manuals.heatblur.se/'+('f14bu' if 'BU' in use else 'f14ab')+'/cockpit/'+seat.lower()+'/'+file+'.html#'+anchor))
    return p
def text(x,y,s,size=3,width=26):
    p['art'].append(['t',x,y,s,size,width,'#ece5d4',0])
def ctl(t,x,y,n,w=12,h=None,s='',title=False):
    h=h or w
    if t=='dial':hole=[w-7]
    elif t in ['knob','silver','dual','selector','star']:hole=[7.4]
    elif t in ['bat','guard','paddle','bare']:hole=[6.5]
    elif t in ['key','push','redcap','dark','light']:hole=[min(7.3,w-2)]
    else:hole=[w-3,h-3]
    p['controls'].append(dict(t=t,x=x,y=y,n=n,w=w,h=h,hole=hole,b=hole[0] if len(hole)==1 else hole,s=s,a=0))
    if title:text(x,y-h/2-3,n,2.8,max(16,w+6))
def row(t,y,x,step,names,w=10):
    for i,n in enumerate(names.split('|')):ctl(t,x+step*i,y,n,w,s=n,title=t!='key')
def dial(x,y,n,w,s):ctl('dial',x,y,n,w,s=s)
def screen(x,y,w,h,name,label):ctl('screen',x,y,name,w,h,label)
def tag(k,name,w,h,file,anchor,x,y,t='knob',labels=None):
    module(k,name,w,h,file,anchor);ctl(t,x,y,name,15,title=True)
p=allpanels['hsd']
p['name']='Horizontal situation display · H1'
p['shape']=[[16,0],[173,0],[173,22],[189,22],[189,70],[174,167],[15,167],[0,70],[0,22],[16,22]]
p['controls']=[];p['art']=[]
screen(94.5,80.5,121,135,'HSD','HSD')
for x,y,n in [(13,77,'BRT'),(12,33,'HDG'),(177,33,'CRS')]:ctl('silver',x,y,n,13)
ctl('push',175,77,'TEST');ctl('dark',174,95,'BIT reset',10)
for c,h in zip(p['controls'],[[121,135],[7.5],[7.5],[7.5],[7.5],[9.5]]):c['hole']=h
p['note']='H1 uses the tapered face with HDG above BRT, CRS above TEST and a rotating BIT witness. Replace the entire W2 pattern.'
p['fix']=[[22,6],[22,160],[167,6],[167,160]]
module('b-vdi','VDI · analog trim and filter',206,143,'center_panel','vertical-display-indicator-vdi',['B'])
screen(103,63,119,114,'VDI','BVDI')
ctl('bank',24,46,'Approach',29,60,'ADJ A/C|LANDING CHK|ACL READY|A/P CPLR|CMD CONTROL|10 SECONDS| |VOICE| |AUTO THRO|A/R REF')
ctl('bank',182,33,'Warnings',29,33,'WAVE OFF|WING SWEEP|REDUCE SPD|ALT LOW| ')
for x,y,n in [(17,91,'HUD BRT'),(17,116,'VDI BRT'),(38,131,'VDI CONT'),(188,91,'HUD TRIM'),(188,116,'VDI TRIM')]:
    ctl('silver',x,y,n,13);text(x+13 if x==17 else x-14 if x==188 else x+19,y,n,2.7,13 if x!=38 else 22)
ctl('paddle',187,66,'FILTER',12,title=True)
ctl('lamp',22,8,'L stall',26,7,'L STALL');ctl('lamp',184,8,'R stall',26,7,'R STALL')
module('b-hud','HUD · windscreen projection study',209,159,'center_panel','heads-up-display',['B'],shape=[[0,35],[34,0],[175,0],[209,35],[209,123],[174,159],[35,159],[0,123]])
screen(104.5,77,153,122,'HUD','HUD-B')
ctl('fault',104,146,'Reticle projector',49,9,'DATUM')
module('b-acm','ACM · F-14B brow',218,105,'center_panel','air-combat-maneuver-panel',['B'])
ctl('guard',17,34,'ACM JETT',20);ctl('guard',201,30,'MASTER ARM',19)
for x,n in [(86,'GUN RATE'),(109,'SW COOL'),(132,'MSL PREP'),(167,'MODE / STP')]:
    ctl('lamp',x,26 if x!=167 else 52,n,17,17,n,title=True)
for y,n in [(35,'SEAM LOCK'),(44,'COLLISION'),(53,'HOT TRIG')]:ctl('lamp',57,y,n,26,7,n)
ctl('lamp',111,48,'Master caution',34,9,'MASTER CAUTION')
ctl('fault',111,69,'Turn and slip',46,20,'SLIP')
for i,x in enumerate([20,37,55,72,146,163,181,198]):ctl('lamp',x,75,'Station flag '+str(i+1),10,6,str(i+1))
for x,n in [(29,'L FIRE'),(187,'R FIRE')]:ctl('lamp',x,94,n,33,8,n)
module('b-afcs','AFCS · stability and autopilot',146,104,'left_console','afcs-control-panel',['B'],region='L')
text(73,8,'AFCS',4);text(73,18,'STAB AUG',3.2)
row('bat',33,30,43,'PITCH|ROLL|YAW',11)
text(73,54,'AUTOPILOT',3.2)
row('paddle',76,25,32,'VEC / PCD|ALT|HDG|ENGAGE',12)
for x,n in [(25,'ACL'),(57,'OFF'),(89,'GT')]:text(x,89,n)
module('b-displays','Displays control panel',192,193,'right_vertical_console','displays-control-panel',['B'],region='RV')
text(86,8,'DISPLAYS',4)
for i,n in enumerate(['T.O.','CRUISE','A/A','A/G','LDG']):
    ctl('key',34,27+18*i,n,13,s=n);text(16,27+18*i,n,2.7,15)
for i,(a,b) in enumerate([('DECLUTTER','AWL'),('MODE','AWL'),('MODE','ECM ORIDE')]):
    y=30+32*i
    text(92,y-16,['HUD','VDI','HSD'][i])
    ctl('paddle' if i==2 else 'bat',75,y,a,title=True);ctl('bat',111,y,b,title=True)
text(85,116,'POWER');row('paddle',133,42,36,'VDI|HUD|HSD / ECM')
text(74,154,'STEER CMD');row('key',173,26,23,'TACAN|DEST|AWL|VEC|MAN',14)
ctl('knob',158,169,'PITCH LAD',17,title=True)
module('lox','Liquid oxygen quantity',110,58,'right_console','liquid-oxygen-quantity-indicator',region='R')
dial(44,29,'Liquid oxygen',46,'LOX');text(87,29,'LITERS')
module('lead','Elevation lead',122,57,'right_vertical_console','elevation-lead-panel',region='RV')
ctl('counter',43,19,'Lead',37,11,'000');text(43,8,'ELEV LEAD');text(76,19,'MILS');ctl('silver',43,40,'Adjust',13)
module('launch','Launch bar abort',66,78,'left_vertical_console','launch-bar-abort-panel',region='LV')
ctl('guard',27,40,'Launch bar',19);text(28,17,'LAUNCH BAR',3,36);text(50,29,'ABORT',2.6,15);text(50,53,'NORM',2.6,15)
module('oxy','Oxygen and vent',112,58,'left_console','oxygen-vent-airflow-control-panel',region='L')
ctl('knob',30,32,'VENT AIR',21,title=True);ctl('bat',80,32,'OXYGEN',title=True)
module('b-video','HUD camera',74,54,'right_console','hud---video-control-panel',['B'],region='R')
ctl('bat',37,30,'HUD VIDEO',title=True)
module('b-spoiler','Spoiler override',104,54,'right_console','spoiler-failure-override',['B'],region='R')
row('guard',31,31,42,'INBD|OUTBD',15)
module('pump','Hydraulic transfer pump',89,52,'right_console','hydraulic-transfer-pump-switch',region='R')
ctl('bat',45,32,'TRANSFER PUMP',title=True)

# RIO station. A shared record has its own source link and harness namespace per host.
def rio(k,name,w,h,file,anchor,use=common,reg='C',shape=None):
    module('rio-'+k,name,w,h,file,anchor,use,'RIO',reg,shape)
def slab(k,name,area,anchor,rows,use=common,w=146):
    lines=[z.split('|') for z in rows]
    rio(k,name,w,len(rows)*30+18,area+'_console',anchor,use,area[0].upper())
    text(w/2,7,name.upper(),3.3,w-24)
    for i,line in enumerate(lines):
        for j,item in enumerate(line):
            t,n=item.split(':');x=12+(w-24)*(j+.5)/len(line);y=30+i*30
            t={'t':'bat','g':'guard','p':'push','k':'knob','l':'light','s':'selector','d':'dark','n':'wheel','w':'key','r':'redcap','a':'paddle','c':'counter'}[t]
            if t in ('wheel','counter'):ctl(t,x,y,n,min(36,(w-24)/len(line)-4),11,'0 1 2' if t=='wheel' else '000',True)
            else:ctl(t,x,y,n,15 if t in ('knob','selector') else 10,s=n if t=='key' else 'amber' if t=='light' else '',title=t!='key')
rio('flight','RIO flight group',190,192,'left_instrument_panel','servopneumatic-altimeter',reg='LF')
dial(48,49,'Airspeed / Mach',76,'KNOTS');dial(141,49,'Altitude',81,'ALT')
dial(51,141,'Standby attitude',79,'ATT');ctl('green',138,132,'UHF remote',72,23,'243.000');text(138,111,'UHF');ctl('silver',125,164,'BARO',12,title=True)
for b in [False,True]:
    rio('b-right' if b else 'right','RIO navigation and warnings',203,209,'right_instrument_panel','bearing-distance-heading-indicator-bdhi',['B' if b else 'BU'],'RF')
    dial(48,43,'Clock',67,'CLOCK');dial(137,44,'Fuel totalizer',68,'TOTAL')
    dial(51,131,'BDHI',80,'BDHI')
    if b:dial(139,131,'ALR-67',78,'RWR')
    else:ctl('fault',139,131,'RWR blanking plate',71,71,'BLANK')
    for i,n in enumerate(['SAM','AAA','AI','MASTER CAUT']):ctl('lamp',28+43*i,188,n,38,11,n)
    ctl('stripe',188,117,'Canopy jettison',12,87,'PULL')
rio('ddd','Detail data display',251,119,'center_panel','detail-data-display-panel')
screen(125,64,52,53,'DDD','DDD')
row('bare',22,13,19,'TGT|MLC|AGC|PARAM',9)
row('key',12,95,13,'5|10|20|50|100|200',9)
ctl('counter',125,27,'Range',23,10,'050')
for x,y,n in [(88,37,'VIDEO'),(163,37,'BRT'),(89,104,'GAIN'),(161,104,'ERASE'),(24,48,'PD'),(47,48,'PULSE'),(22,79,'JAM'),(45,79,'ACM'),(184,30,'IR'),(201,30,'VOL'),(192,52,'GAIN')]:ctl('knob',x,y,n,11,title=True)
ctl('scale',66,69,'Elevation',13,69,'ELEV');ctl('bare',89,69,'ASPECT',10,title=True);ctl('bare',162,70,'VC',10,title=True)
row('key',102,15,18,'ADP|PD|JAT',11)
row('wheel',32,223,14,'TX|MSL',10)
for i,r in enumerate(['PD|PULSE|TV','TWS|PDS|RWS|PS','STT|ACM|BRS|MAN']):row('key',68+15*i,184,17,r,11)
rio('tid','TID · circular tactical indicator',246,244,'center_console','tactical-information-display-tid',['B'])
dial(123,109,'Tactical display',155,'TID')
ctl('counter',123,16,'Readout drum',29,10,'NAV')
for x,y,n in [(20,66,'NAV MODE'),(224,66,'DEST'),(63,28,'CONT'),(182,28,'BRT'),(84,226,'STEER'),(162,226,'RANGE')]:ctl('selector',x,y,n,16,title=True)
for x,n in [(22,'INS'),(222,'STEER')]:ctl('lamp',x,20,n,25,12,n)
for x,n in [(22,'OFFSET'),(222,'CLSN')]:ctl('key',x,99,n,15,s=n)
row('key',198,76,16,'DATA|D/L|SYM|LINK|ALT|JAM|CV',12)
rio('ptid','PTID · programmable tactical display',253,253,'center_console','programmable-tactical-information-display-ptid',['BU'])
screen(126.5,124,206,206,'PTID','PTID')
for x,n in [(25,'NAV'),(92,'BRT'),(161,'CONT'),(227,'PWR')]:ctl('silver' if n!='PWR' else 'bat',x,11,n,12);text(x+13,11,n,2.6,10)
for i in range(6):
    for x,n in [(12,'L'),(241,'R')]:ctl('key',x,42+i*31,n+str(i+1),12,s='→' if x<100 else '←')
    ctl('key',60+i*26,240,'B'+str(i+1),12,s='↑')
slab('ptidaux','PTID auxiliary','left','sensor-control-panel',['t:TCS|t:JAM STROBE|p:LAUNCH ZONE'],['BU'])
p.update(region='C',source='https://f14.manuals.heatblur.se/f14bu/cockpit/rio/center_console.html#programmable-tactical-information-display-ptid')
for b in [False,True]:
    rio('b-ecmd' if b else 'ecmd','ECMD · '+('repeat display' if b else 'RWR and repeat display'),176,173,'right_vertical_console','electronic-countermeasures-display-ecmd',['B' if b else 'BU'],'RV')
    screen(88,76,148,137,'ECMD','ECMDB' if b else 'ECMD')
    ctl('silver',34,157,'BRT',13);text(50,157,'BRT');ctl('push',84,157,'TEST',9);text(103,157,'TEST')
rio('ddi','Digital data indicator',146,110,'right_console','digital-data-indicator-ddi',reg='R')
for i,n in enumerate(['WAVE OFF|LAND CHK|ACLS RDY|ACL RDY|A/P CPLR|10 SEC|ADJ A/C|VOICE','TILT|CMD CH|MON CH|MAN|MANUAL|SPD CH|MON SPD|CMD CTR','CHG CH|AUX CH|CANC RPY| |FWD VEC|AFT VEC|CCW VEC|NO MSG','10 WAY|HANDOVER|ORBIT|CHALNGE|ARM 1|ARM 2|ARM 3|NOT CMD','FIRE LAN|DISAGE|ABORT|TAC ON|SEAC DIS|DROP|FRE ACK|DET BASE']):
    ctl('bank',32+23*i,55,'Data column '+str(i+1),22,87,n)
ctl('dark',12,21,'BIT',10)
rio('caution','RIO caution and advisory',118,148,'right_knee_panel','caution-advisory-panel',['B'],'RK')
for x,n in [(35,'CD HOT| |FUEL LOW|CANOPY|RDR ENABLED|COOLING AIR|MSL COND| |TLM LOW| '),(83,' |CABIN PRESS|OXY LOW|FUZE HY| | |AWG 9 COND|NAV COMP|IMU|AHRS')]:ctl('bank',x,74,'Cautions',42,120,n)
p=copy.deepcopy(p);p.update(key='rio-bu-caution',use=['BU'],source='https://f14.manuals.heatblur.se/f14bu/cockpit/rio/footwells.html#right-footwell');register(p)
rio('cdnu','CDNU · navigation unit',149,194,'left_console','control-display-navigation-unit-cdnu',['BU'],'L')
screen(74,45,88,66,'CDNU','CDNU')
for i in range(4):
    for x,n in [(16,'L'),(133,'R')]:ctl('key',x,21+i*14,n+str(i+1),10,s='→' if x==16 else '←')
for x,n in [(16,'BRT'),(133,'PWR')]:ctl('knob',x,77,n,13)
for i,labels in enumerate(['F1 F2 F3 F4 F5 F6 F7 MENU','1 2 3 A B C D E F','4 5 6 G H I J K L','7 8 9 M N O P Q R','. 0 + S T U V W X','- CLR ↑ / ← ↓ → Y Z','ENT RTN NAV PROG DIR EXEC']):
    row('key',94+14*i,13,15.2,'|'.join(labels.split()),10)
rio('cap','Computer address panel',146,250,'left_console','computer-address-panel-cap',reg='L')
for i,labels in enumerate(['CLEAR|+|−|ENTER','LAT 1|ALT 2|RNG 3|T 4|N 5','LON 6|SPD 7|BRG 8|H 9|E 0']):
    row('key',20+20*i,25,23,labels,15)
text(73,79,'MESSAGE',4,40)
ctl('bank',73,134,'Message drum',54,91,'NAV|TAC|DATA|TEST|D/L|WCS|INS|ECM')
for x in [28,118]:
    for i in range(5):ctl('dark',x,95+i*20,'Message '+str(i+1+(5 if x>55 else 0)),11)
ctl('selector',73,215,'CATEGORY',21,title=True);ctl('key',24,216,'Restart',14,s='RESTART');ctl('key',122,216,'Tape',14,s='TAPE')
rio('arc','V/UHF 2 · ARC-182',146,69,'left_console','vuhf-2-anarc-182-radio',['B'],'L')
ctl('green',80,18,'Frequency',59,15,'121.500');row('bare',38,55,12,'1|2|3|4|5',8)
ctl('knob',21,20,'VOL',13,title=True);ctl('bat',36,20,'SQL',10,title=True)
ctl('knob',121,20,'BRT',13,title=True);ctl('selector',27,50,'CHAN',17,title=True);ctl('selector',119,50,'MODE',17,title=True)
ctl('push',44,49,'LOAD',8)
p=copy.deepcopy(p);p.update(key='rio-bu-arc',use=['BU'],region='R',source='https://f14.manuals.heatblur.se/f14bu/cockpit/rio/right_console.html#uhf-2-control-panel');register(p)
rio('ale47','ALE-47 display unit',144,219,'right_console','anale-47-digital-control-display-unit-dcdu',['BU'],'R')
ctl('green',88,20,'Inventory',84,12,'  48   60');ctl('guard',23,41,'JETT',16,title=True)
for i,n in enumerate(['1|2|3|4','5|6|7|8']):row('key',38+i*15,51,21,n,10)
row('selector',78,57,31,'MODE|MAN',16);ctl('lamp',118,78,'Status',25,13,'RDY|NO GO')
ctl('knob',30,117,'BRT',15,title=True);ctl('guard',87,120,'GND TEST',18,title=True)
ctl('fault',72,177,'Programmer cover',105,48,'ALE-47   /   PROGRAMMER')
slab('sensor','Sensor control','left','sensor-control-panel',['t:STAB|k:AZ CTR|k:EL CTR|t:VSL','k:AZ SCAN|k:BARS|k:AZ TRIM|k:EL TRIM','t:SLAVE|t:ACQ|t:FOV|s:AVTR'])
slab('comm','Communications','left','communication--tacan-command-panel',['t:XMTR|t:ANT|a:CMD|k:UHF 1|t:KY'])
slab('beacon','Radar beacon','left','radar-beacon-control-panel',['s:MODE|p:ACLS|t:PWR'])
slab('ky58','KY-58','left','ky-58-control-panel',['g:ZERO|s:MODE|t:RADIO'],['BU'])
slab('ky28','KY-28','left','ky-28-control-panel',['g:ZERO|s:MODE|t:RADIO'],['B'])
slab('cool','Liquid cooling','left','liquid-cooling-control-panel',['t:AWG-9|t:MSL'])
slab('roxy','Oxygen and vent','left','oxygen-vent-airflow-control-panel',['k:VENT AIR|t:OXYGEN'])
slab('eject','Eject command witness','left','eject-command-lever',['g:COMMAND'])
slab('lcp','LANTIRN controls','left','lantirn-control-panel-lcp',['t:POWER|t:MODE|l:BIT|l:FAIL','t:VIDEO|p:IBIT|g:ARM|l:ARMED'],['BU'])
slab('ics','Intercom','right','ics-control-panel',['k:ICS VOL|s:AMP|t:FUNC'],['BU'])
slab('b-ics','Intercom','left','ics-control-panel',['k:ICS VOL|s:AMP|t:FUNC'],['B'])
slab('rwr','RWR control','right','radar-warning-receiver-panel',['t:POWER|s:DISPLAY|t:MODE|t:TEST|k:VOL'])
slab('ecm','ECM display control','right','ecm-display-control-panel',['t:MODE|t:ORIDE|t:OPTION|t:RING'],['BU'])
slab('decm','DECM','right','decm-control-panel',['l:STBY|s:DECM|k:AUDIO'])
slab('link','Data link','right','data-link-control-panel',['t:XMIT|n:FREQ 1|n:FREQ 2|t:POWER'])
slab('reply','Reply and antenna','right','data-link-reply-and-antenna-control-panel',['t:ANT|t:REPLY|s:MODE|n:ADDR'])
slab('r-light','Interior lights','right','interior-light-control-panel',['n:INST|t:FLOOD|n:CONSOLE|t:NVG'])
slab('aai','AAI control','right','aai-control-panel',['t:M4 OVR|t:CC|l:CHAL|l:FAULT','n:1|n:2|n:3|n:4'])
slab('iff','IFF transponder','right','iff-transponder-control-panel',['t:M4|t:AUDIO|s:CODE|l:REPLY|l:TEST','s:MASTER|t:M1|t:M2|t:M3|t:MC','a:RAD TEST|a:IDENT|n:M1|n:M3A'])
slab('iffant','IFF antenna and test','right','iff-antenna-control--test-panel',['t:ANT|p:DDI BIT|t:GND COOL|l:L|l:R'])
slab('ale39','ALE-39 control','right','anale-39-control-panel',['c:CHAFF|c:FLARE|c:JAM','s:POWER|g:SALVO|t:MODE','p:CHAFF|p:FLARE|p:JAM'],['B'])
slab('program','ALE-39 programmer','right','anale-39-programmer',['n:JAM|n:CHAFF|n:FLARE','n:LOAD 1|n:LOAD 2|t:RESET'],['B'])
slab('fti','FTI remote','right','the-fast-tactical-imaging-control-panel',['w:SEL|w:MENU|w:UP|w:DOWN|w:ENT'],['BU'])
slab('b-power','Power test','right','electrical-power-system-test-panel',['l:GEN|p:TEST|l:TR'],['B'])
slab('power','Power test','left','power-system-test-panel',['l:GEN|p:TEST|l:TR'],['BU'])
slab('adf','Data / ADF','right','data--adf-switch',['t:DATA / ADF'],['B'])
slab('arm','Armament selectors','left_vertical','armament-panel',['s:WPN TYPE|s:ATTACK|s:FUSE|t:GUN','n:QTY 1|n:QTY 2|n:INT 1|n:INT 2','t:STN 6|g:A/A|t:GATE|t:DLVY','t:1|t:2|t:3|t:4','t:5|t:6|t:7|t:8'],w=173);p['region']='LV'
slab('chaff','Dispense switches','right','radar-warning-receiver-panel',['a:CHAFF|a:FLARE'],w=96)
p.update(region='C',source='https://f14.manuals.heatblur.se/f14bu/cockpit/rio/center_panel.html#chaffflare-dispense-switches')
slab('hcu','HCU control base','left','sensor-control-panel',['t:IR / TV|l:HOT|p:LT TEST|l:RESET|p:RESET','l:STATUS|s:POWER|p:MRL|p:OFFSET|k:ELEV'],w=170)
p.update(region='C',source='https://f14.manuals.heatblur.se/f14bu/cockpit/rio/center_console.html#hand-control-unit-hcu')
p=copy.deepcopy(allpanels['tacan']);p.update(key='rio-tacan',name='RIO TACAN',station='RIO',use=['B'],source='https://f14.manuals.heatblur.se/f14ab/cockpit/rio/left_console.html#tacan-control-panel',original=False);register(p)
# Shared mounting pattern for near-rectangular instrument and readout groups.
# Prioritize usable lands. Side wings on the earlier pilot consoles keep their own datums.
def cut(c):
    x,y=c['x'],c['y'];q=c['hole']
    return Point(x,y).buffer(q[0]/2,quad_segs=24) if len(q)==1 else box(x-q[0]/2,y-q[1]/2,x+q[0]/2,y+q[1]/2)
def bounds(c):
    return Point(c['x'],c['y']).buffer(c['w']/2) if c['t']=='dial' else box(c['x']-c['w']/2,c['y']-c['h']/2,c['x']+c['w']/2,c['y']+c['h']/2)
for m in allpanels.values():
    w,h=m['w'],m['h'];key=m['key']
    if key in ['hsd','vdi']:continue
    if not m.get('perimeter'):m['perimeter']=[list(v) for v in Polygon(m['shape']).buffer(-2).buffer(2,quad_segs=5).exterior.coords]
    area=Polygon(m['perimeter'])
    if m['mounts']: m['fix']=[z[:2] for z in m['mounts']]
    else:
        available=area.buffer(-5)
        for c in m['controls']:available=available.difference(bounds(c).buffer(4))
        for a in m['art']:
            if a[0]=='t':available=available.difference(Point(a[1],a[2]).buffer(4))
        m['fix']=[]
        for x,y in [(0,0),(w,0),(0,h),(w,h)]:
            node=nearest_points(available,Point(x,y))[0]
            m['fix'].append([round(node.x,1),round(node.y,1)])
            available=available.difference(node.buffer(13))
    holes=[Point(x,y).buffer(1.75) for x,y in m['fix']]
    for i,c in enumerate(m['controls']):
        a=cut(c)
        if not area.contains(a) or min(hh.distance(a) for hh in holes)<.89:raise ValueError(key,i,c['n'],a.bounds,min(hh.distance(a) for hh in holes))
        holes.append(a)
    if not m.get('note'):m['note']='Proportional simulator study. Verify control travel and the four mounting points against the selected panel before drilling.'
if __name__=='__main__':
    print(len(allpanels),'designs')
    for seat in ['Pilot','RIO']:
        for v in common:
            print(seat,v,len([m for m in allpanels.values() if m['station']==seat and v in m['use']]))
