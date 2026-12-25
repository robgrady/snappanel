"""Aircraft instrument inventory for SnapPanel pilot stations.
Coordinates use the plate center. Y is up when looking at the installed front.
"""
from sides import flight,families
def layout(k):
 a=[]
 def panel(slot,title,items,ref,note='',alt=None):
  n=alt or slot;code=k+'-'+n
  base=flight[k]
  urls=[base] if k=='HG' else [base+page+'.html' for page in ref.split(',')]
  b=slot[0]
  p=dict(code=code,family=families[k][0],station=slot,active=not alt,kind=title,
   width=181 if b=='F' else 194,height={'F':102,'X':204,'G':120}[b],refs=urls,
   note=(ref+'. ' if k=='HG' else '')+note,controls=[],windows=[])
  for item in items:
   (p['controls'] if 'type' in item else p['windows']).append(item)
  a.append(p)
 def window(n,x,y,w,h=None,shape=None):
  return dict(name=n,x=x,y=y,w=w,h=h or w,shape=shape or ('round' if not h else 'screen'))
 def strip(n,x,y,w,h=13):return window(n,x,y,w,h,'strip')
 def key(n,x,y,t='B',s=''):
  return dict(label=n,x=x,y=y,type=t,sub=s)
 def grid(s):
  names=s.split('|');n=len(names)
  return [window(nm,(-43,43)[i%2],([46,-40] if n==4 else [60,2,-56])[i//2],66 if n==4 else 48) for i,nm in enumerate(names)]
 def controls(slot,title,upper,lower,ref,note=''):
  items=[]
  for y,line in [(19,upper),(-19,lower)]:
   parts=line.split('|')
   for i,part in enumerate(parts):
    typ,n,*sub=part.split(':')
    items.append(key(n,(i-(len(parts)-1)/2)*min(36,99/max(1,len(parts)-1)),y,typ,sub[0] if sub else ''))
  panel(slot,title,items,ref,note)
 def top(title,s,ref):
  panel('G1',title,[window(s,0,4,104,73),strip('AOA',-72,5,21,43),strip('CAUTION',72,5,21,43)],ref,
   'Optional separate sight fascia above X3. Static sight card with no optical projection. Provide its own support and check monitor clearance.')
 def mfcd(side):
  items=[window(side+' MFCD',0,0,128,126)]
  for i in range(5):
   j=25*(i-2)
   for x,y,n in [(j,78,1+i),(78,-j,6+i),(-j,-78,11+i),(-78,j,16+i)]:
    items.append(key('%02d'%n,x,y,'K'))
  panel('X1' if side=='L' else 'X5',side+' MFCD',items,'ED pp. 113-155',
   'Twenty option buttons, numbered clockwise. Reserve a separate USB device or five D8 blocks. Adjustments and page selection outside the keys stay in DCS.')
 if k=='PH':
  l='left_sub_panel';r='right_main_panel';g='flight_director_group';w='weapon_management';ped='pedestal_group'
  panel('X1','Left group',grid('RAD ALT|AOA|CLOCK|BOOST|TRIM|G')+[strip('GEAR  /  FLAPS',0,-89,119,11)],g+','+l+','+ped)
  panel('X2','Flight director',grid('IAS MACH|ALT|STBY ATT|VVI')+[strip('MARKER',0,-87,98)],g)
  panel('X3','Flight reference',[window('ADI',0,46,75),window('HSI',0,-40,75),strip('NAV    /    COURSE',0,-89,116,10)],g)
  panel('X4','DSCG / warning',[window('RADAR',0,41,110,81),window('RWR',-42,-47,67),window('FUEL',42,-47,67),strip('FIRE L       CAUTION       FIRE R',0,-90,140,10)],'dscg_controls,'+r,
    'The radar repeater, azimuth display and fuel indicator share one bay. The scope card is static.')
  panel('X5','Engine pair',grid('L RPM|R RPM|L EGT|R EGT|L FLOW|R FLOW')+[strip('LEFT   /   RIGHT',0,-89,115,11)],r)
  controls('F1','Gear / landing','T:GEAR:UP DN|S:LIGHT:LD OFF TX|B:WARN:CUT','B:EMER:PUSH|T:BRAKE:ON OFF|B:TEST:PUSH',l,'The gear handle is a toggle proxy. Emergency and test inputs are simulator remotes.')
  controls('F2','Stores panel','T:MASTER:ON OFF|E:SELECT:STEP|B:JETT:PUSH','B:LEFT:PUSH|B:CENTER:PUSH|B:RIGHT:PUSH',w,'Selector and station keys represent a compact subset of the pilot panel.')
  controls('F3','Scope / NAV','E:BRIGHT:DEC INC|E:CONTRAST:DEC INC|T:SHUTTER:ON OFF','E:COURSE:DEC INC|E:HEADING:DEC INC|E:MODE:STEP','dscg_controls,'+g)
  controls('F4','Right service','T:GEN L:ON OFF|B:FEED:CHECK|T:GEN R:ON OFF','T:HOOK:UP DN|B:LIGHT:TEST|B:RESET:PUSH','right_sub_panel,'+r)
  top('Sight / indexer','SIGHT','overhead_indicators,dscg_controls')
  panel('X5','Pedestal systems',grid('L OIL|R OIL|HYD|PNEU|L NOZZLE|R NOZZLE')+[strip('ROUNDS     /     SOURCE',0,-89,128,11)],ped+','+r,'Alternate engine and pedestal cluster.', 'A1')
  panel('X1','Remote indicators',grid('TAS|RANGE|COMPASS|AZ EL')+[strip('UHF   07      /      REFUEL',0,-87,131)],w+',overhead_indicators,'+r,'Pilot repeaters. Rotary ranges and status are illustrative.','A2')
  panel('X4','Telelight bank',[strip('TELELIGHT',0,68,139,20)]+[strip(n,0,39-i*23,139,17) for i,n in enumerate(['FUEL     /     TRANSFER','HYD      /     PRESS','GEN      /     BUS','AIR      /     TEMP','OXY      /     CANOPY','TEST     /     RESET'])],'right_sub_panel','Grouped status card for the warning lamp bank.','A3')
 elif k=='BU':
  c='center_panel';l='left_instrument_panel';r='right_instrument_panel';ll='left_knee_panel';rr='right_knee_panel'
  panel('X1','Left knee',grid('L RPM|R RPM|L EGT|R EGT|L FLOW|R FLOW')+[strip('LEFT    /    RIGHT',0,-89,124,11)],ll)
  panel('X2','Pilot flight',grid('IAS MACH|ALT|RAD ALT|VSI|AOA|TURN')+[strip('CAUTION      /      BRAKE',0,-89,130,11)],l+','+c)
  panel('X3','VDIG-R',[window('VDI',0,43,115,81),window('HSD',0,-48,115,81)],c,'Pilot VDI and HSD repeaters. RIO equipment stays aft.')
  panel('X4','Right flight',grid('STBY ATT|WING|BDHI|RWR')+[strip('UHF   01      VHF   06',0,-87,128)],r)
  panel('X5','Fuel / services',grid('FUEL|G|CLOCK|CABIN|L OIL|R OIL')+[strip('HYD     /     BRAKE',0,-89,112,11)],rr+','+ll+','+c)
  controls('F1','Gear / brake','T:GEAR:UP DN|S:LIGHT:LD OFF TX|B:WARN:CUT','T:BRAKE:ON OFF|B:DUCT:TEST|B:EMER:PUSH','left_vertical_console','Toggle and momentary substitutes for levers and test actions. Check available simulator commands.')
  controls('F2','ACM panel','T:MASTER:SAFE ARM|B:COVER:TOGGLE|B:JETT:PUSH','T:ACM:ON OFF|B:PREP:PUSH|B:MODE:PUSH',c,'B(U) pilot ACM adaptation. The cover is an input. Confirm binding polarity before use.')
  controls('F3','Steering / data','E:COURSE:DEC INC|E:HDG:DEC INC|B:CAUTION:RESET','B:VDI:MODE|B:HSD:MODE|B:BIT:PUSH',c+',right_vertical_console','Pilot display and steering remote. Modes are simulator shortcuts.')
  controls('F4','Carrier recovery','T:HOOK:UP DN|T:FIELD:FLD CV|B:TEST:PUSH','E:BARO:DEC INC|E:RAD ALT:DEC INC|B:RESET:PUSH','right_vertical_console,'+l,'Compact hook toggle plus pilot altimeter remotes.')
  top('VDIG-R HUD','HUD',c)
  panel('X1','Engine utilities',grid('HYD|BRAKE|L NOZZLE|R NOZZLE')+[strip('EMERGENCY     /    PRESS',0,-87,130)],ll+','+c,'Alternate nozzle and pressure cluster.','A1')
  panel('X5','Advisories',[strip(n,0,69-i*25,144,18) for i,n in enumerate(['MASTER CAUTION','ADVISORY     /     LAMPS','WING     /     SWEEP','FUEL     /     FEED','ENG     /     HYD','CABIN     /     OXY','TEST     /     RESET'])],c+','+rr,'Grouped status insert for pilot review.','A2')
 elif k=='HU':
  i='instrument-panel';l='cockpit-left';r='cockpit-right'
  panel('X1','Left indicators',grid('CLOCK|STBY ATT|AC LOAD|DC LOAD|HDG|RANGE')+[strip('ARC-34     /     CH 04',0,-89,125,11)],i)
  panel('X2','Flight instruments',grid('IAS MACH|ALT|TURN|VVI')+[strip('PUSH VGI ERECT',0,-87,115)],i)
  panel('X3','Flight reference',[window('ADI',0,46,75),window('RMI',0,-40,75),strip('CAUTION',0,-89,102,10)],i)
  panel('X4','Course / systems',grid('COURSE|LABS|G|HYD|OIL|CABIN')+[strip('FIRE    /    OVERHEAT',0,-89,128,11)],i+','+r)
  panel('X5','Engine / fuel',grid('RPM|EGT|EPR|FLOW|FWD FUEL|TOT FUEL')+[strip('BOOST PUMP',0,-89,119,11)],i)
  controls('F1','Landing gear','T:GEAR:UP DN|S:LIGHT:LD OFF TX|B:WARNING:CUT','B:JETT:PUSH|B:FIRE:TEST|B:CHUTE:PULL',l+',glare-shield','Gear and drag chute are simulator switches.')
  controls('F2','Sight selectors','E:SIGHT:MODE|T:SELECT:GUN MSL|B:CHECK:PUSH','E:RANGE:DEC INC|B:VGI:ERECT|B:CAUTION:RESET',i+','+l)
  controls('F3','Radio navigation','E:COURSE:DEC INC|E:HEADING:DEC INC|B:SYNC:PUSH','E:BARO:DEC INC|B:RESET:PUSH|B:CLOCK:START',i,'Compact remote for pilot reference instruments. The TACAN ILS lamp is inoperative.')
  controls('F4','Pressure / test','E:HYD:SELECT|B:G METER:RESET|B:PUMP:TEST','B:LAMP:TEST|T:INVERTER:STBY NORM|B:IC:PUSH',i+','+r)
  top('A-4 sight','SIGHT','glare-shield,'+i)
  panel('X1','Service indicators',grid('COMPASS|OXY|SUPPLY|CABIN')+[strip('RADIO   /   CHANNEL',0,-87,120)],r+',glare-shield','Optional glare-shield and regulator repeaters.','A1')
  panel('X4','Caution panel',[strip(n,0,69-i*25,145,18) for i,n in enumerate(['FIRE    /    OVERHEAT','AC GEN    /    DC GEN','PUMP    /    DROPS','CANOPY    /    OXY','HYD    /    PRESS','LABS    /    RELEASE','TEST    /    DIM'])],'lights-overview','Grouped window illustrations. No indicator drive.','A2')
 else:
  ref='ED pp. 113-155'
  mfcd('L')
  panel('X2','Left instruments',grid('RWR|IAS MACH|STBY ATT|AOA|CLOCK|G')+[strip('UHF    /    GUN    /    NWS',0,-89,142,11)],ref)
  panel('X3','Flight reference',[window('ADI',0,46,75),window('HSI',0,-40,75),strip('CMSC    /    STATUS',0,-89,130,10)],ref)
  panel('X4','Right instruments',grid('VVI|ALT|FUEL|HYD|L FAN|R FAN')+[strip('MARKER    /    CANOPY',0,-89,124,11)],ref)
  mfcd('R')
  controls('F1','Landing / flaps','T:GEAR:UP DN|S:LIGHT:LD OFF TX|B:WARNING:CUT','T:ANTI SKID:ON OFF|B:JETT:PUSH|B:TEST:PUSH',ref,'The gear switch substitutes for the lever. Use the inboard flap remote alongside this face.')
  controls('F2','AHCP','S:MASTER:ARM S TRN|S:GUN:ARM S PAC|S:LASER:ARM S TRN','S:HUD:DAY A NT|T:TGP:ON OFF|T:CICU:ON OFF','ED pp. 129-132','Six compact simulator selectors. Use the cockpit to confirm each center position.')
  controls('F3','NMSP','B:HARS:PUSH|B:EGI:PUSH|B:STR PT:PUSH|B:TACAN:PUSH','B:ILS:PUSH|B:ANCHR:PUSH|B:TISL:PUSH|B:PTR:PUSH',ref,'Two D8 blocks. Only map actions supported by the installed module.')
  controls('F4','Fire / CMSC','B:ENG L:PULL|B:APU:PULL|B:ENG R:PULL|S:AGENT:L OFF R','B:JMR:PUSH|B:MWS:PUSH|B:MODE:PUSH|B:ACK:PUSH',ref,'Simulator pushbuttons replace three pull handles. Agent selector uses two contacts.')
  top('HUD / indexer','HUD',ref)
  panel('X4','Engine instruments',grid('L CORE|R CORE|L ITT|R ITT|L FLOW|R FLOW')+[strip('LEFT    /    RIGHT',0,-89,119,11)],ref,'Alternate engine monitor group.','A1')
  panel('X2','Oil / APU',grid('L OIL|R OIL|APU RPM|APU EGT|COMPASS|FLAPS')+[strip('AIR REFUEL',0,-89,110,11)],ref,'Accessory and glare-shield group.','A2')
  u=[]
  for j,line in enumerate(['1 2 3 MK CLR HACK','4 5 6 SPC ALT ENT','7 8 9 0 LTR FUNC']):
   for i,n in enumerate(line.split()):u.append(key(n,(i-2.5)*26,67-j*34,'K'))
  for i,n in enumerate(['DATA','SEL','STEER','INTEN','DEPR']):u.append(key(n,(i-2)*31,-43,'S','UP N DN'))
  u.append(key('CAUTION',0,-76,'K'))
  panel('X3','UFC',u,'ED pp. 303-308','Reformatted for a square bay. ALT represents ALT ALRT. Five center-return rockers and master caution complete the keypad.','A3')
  cd=[window('CDU',0,52,118,63)]
  for i in range(4):
   for j,s in [(-1,'L'),(1,'R')]:cd.append(key(s+str(3+2*i),j*73,78-18*i,'K'))
  for j,line in enumerate(['SYS NAV WP OSET FPM PREV FA CLR SPC BCK','A B C D E F G H I J','K L M N O P Q R S T','U V W X Y Z DOT SL MK PG','0 1 2 3 4 5 6 7 8 9']):
   for i,n in enumerate(line.split()):cd.append(key(n,(i-4.5)*17,0-j*20,'K'))
  panel('X5','CDU',cd,'ED pp. 205-209','Eight line keys flank the static window. DOT and SL stand for decimal and slash. Use the inboard page rocker. Remaining rocker functions stay in DCS.','A4')
  panel('X2','Caution bank',[strip(n,0,69-i*25,146,18) for i,n in enumerate(['CAUTION    /    WARNING','ENGINE     /     FUEL','HYD      /      SAS','ELEC     /     BUS','OXY      /      AIR','FLIGHT    /    NAV','TEST     /     ACK'])],ref,'Grouped indicator labels for the mockup.','A5')
 return a
