"""Layout 03. Deck x right, y down, z toward seat in mm. Front of the flight group at the origin."""
from pathlib import Path
import os,sys,json
R=Path(__file__).resolve().parents[2]
sys.path[:0]=[str(R/'Pilot/Replica'),str(R/'Modules'),str(R/'Source')]
import panels as a, solids as make
a.panels.clear()
make.root=Path(os.environ['W'])
urls=['flight_director_group','dscg_controls','right_main_panel','left_sub_panel','right_sub_panel','pedestal_group','overhead_indicators']
def start(code,title,g,x,y,w,h,tip,check,z=0,variant='Both'):
 global p
 zone=['LF','C','RF','LV','RV','C','C'][g]
 a.panel('FP-'+code,title,zone,'https://f4.manuals.heatblur.se/cockpit/pilot/'+urls[g]+'.html',code,(w,h),tip)
 p=a.p
 p.update(shop=dict(types=[],lamps={},drives={},extra=[],guards=[],check=check),seat='Pilot',rev='03',place=[x,y,z],group=g,variant=variant)
def aux(seq):
 for s in seq:a.aux(s[0],s[1:])
def dial(code,title,g,x,y,w,s,path,check,extra=[],z=0):
 start(code,title,g,x,y,w,w,'Index twelve o’clock before fitting the optical stack. Keep adjustment shafts outside the lens seat. Allow a removable rear loom.',check,z)
 p['dial']=s
 a.dialph(w/2,w/2,w-5,title,s,path)
 aux(extra)
def ctl(x,y,s,w=25):
 k=s[0];name=s[1:].replace('_',' ')
 if k=='A':a.lamp(x,y,name,w=w,h=11)
 elif k=='V':a.read(x,y,w,15,name,'000',[a.dg(3)])
 elif k=='H':
  a.put('gear' if 'GEAR' in name else 'handle',x,y,name,20,62,[15,58]);p['shop']['types'].append('H')
 else:a.ctl(x,y,k,'',name,style='redcap' if 'JETT' in s else '')
 if k not in 'AH':a.text(x,y-(13 if k in 'DPQEV' else 10),name,3.3,w)
def bank(code,title,g,x,y,w,h,rows,check,z=0,variant='Both'):
 start(code,title,g,x,y,w,h,'Allow tool access from the rear. Check the full switch sweep and each lamp partition before fitting adjacent inserts.',check,z,variant)
 for j,row in enumerate(rows.split('/')):
  row=row.split()
  for i,s in enumerate(row):
   ctl(round(w*(i+.5)/len(row),1),round(h*(j+.5)/len(rows.split('/'))+(0 if s[0]=='A' else 2),1),s,min(57,round(w/len(row)-6)))
dial('01','Radar altimeter',0,-214,50,96,'RADAR',['P Height,Threshold','L Low altitude,OFF'],'Sweep terrain altitude and the warning bug separately. Check the low flag and test return.',['QThreshold and test','TPower stop'])
dial('02','Airspeed and Mach',0,-111,50,100,'KNOTS',['P Speed,Mach,Index'],'Drive airspeed and Mach independently. Align the reference index with the inner card.',['EIndex set'])
bank('03','Reference and marker',0,-43,50,31,94,'SREF/AMKR','Test reference throws and lamp return without coupling them.')
dial('04','Attitude director',0,48,76,146,'ADI',['P Bank,Turn','T Pitch,Slip,Vertical bar,Horizontal bar,Glide slope','F Attitude,Course'],'Check roll direction, pitch ladder and trim zero. Cross both deviation bars and drop the flags.',['EPitch trim'])
dial('05','Horizontal situation',0,48,230,146,'HSI',['P Compass,Bearing,Course,Heading bug','T Deviation','D Range 1,Range 2,Range 3','F To from,Off'],'Wrap heading through north. Test course, range and bearing independently of the heading bug.',['EHeading bug','ECourse set'])
dial('06','Angle of attack',0,-69,136,72,'AOA',['P Angle of attack','F Off'],'Check the pointer against the bow indexer and blank the flag on loss of data.')
dial('07','Barometric altimeter',0,171,47,90,'ALT',['P Hundreds','D High,Middle,Low,Baro 1,Baro 2,Baro 3,Baro 4','F Standby'],'Compare the pressure counter and pointer through a carry. Check standby and return.',['EBaroset','NReset neutral standby'])
dial('08','Vertical velocity',0,171,140,84,'VVI',['P Vertical speed'],'Center the pointer at the left zero. Confirm opposite deflections for climb and descent.')
dial('09','Standby attitude',0,171,225,78,'STBY',['P Bank','T Pitch','F Off'],'Test independent pitch and roll. Check the pulled cage position and release.',['RTrim and cage'])
for k,v,t in [('10','DSCG','TAC'),('11','DMAS','APR')]:
 bank(k,v+' navigation',0,171,325,94,110,'AVOR/EBRG QMODE','Check both rotary channels and the inset FD push substitute. Verify the legend order against a donor.',0,v)
bank('12','Course display',0,46,365,145,36,'ELEFT VCOURSE ERIGHT','Check separate slew inputs and carry through north. Late location is provisional.',0,'DMAS')
dial('13','DSCG radar display',1,0,-75,139,'DSCG',['G Radar image'],'Check full raster corners behind the circular mask and adjust contrast from the seat.',[],24)
bank('14','Scan converter controls',1,-134,-76,122,137,'DRET_INT TSHTR/AIN_RANGE PINT/QOPR_ERS DBRT_HOR','Test intensity and horizon pairs, OPR push, INT pot and shutter. Confirm no adjacent knob motion.',24)
bank('15','Sight mode and depression',1,134,-76,122,137,'VRANGE TRED/VMILS EMILS/AHOLD_ALT EMODE','Compare displayed depression with the encoder, then check range, hold and mode indications.',24)
bank('16','Wheels indicator',1,-299,-67,118,41,'AWHEELS','Confirm the single wheels legend dims with the pilot warning light bank.')
dial('17','RWR azimuth',2,262,-92,110,'RWR',['G RWR raster'],'Compare image center with the brightness knob fitted and check all quadrants.',['PBrightness'],18)
dial('18','Azimuth and elevation',2,362,-91,80,'LOS',['P Azimuth','F High,Middle,Low'],'Test the single roll pointer and three elevation flags individually.',[],18)
bank('19','RWR controls',2,284,-18,167,33,'PVOL PCONT ESEL MTEST MDIM','Test the audio and contrast axes, selector and two switch substitutes.',18)
dial('20','Fuel quantity',2,341,37,70,'FUEL',['T Fuselage','D Total 1,Total 2,Total 3,Total 4,Total 5'],'Advance the total counter without moving the vertical fuselage tape.')
bank('21','Fire and caution',2,262,37,82,71,'ICAUT MTEST/AL_FIRE AR_FIRE/AL_OVHT AR_OVHT','Check four isolated fire windows. Test master caution press and lamp separately.')
for i,(s,name) in enumerate([('FLOW','Fuel flow'),('RPM','Tachometer'),('EGT','Exhaust temperature'),('NOZZLE','Nozzle position')]):
 for j,side in enumerate(['Left','Right']):
  dial(str(22+2*i+j),side+' '+name.lower(),2,260+77*j,113+i*76,72,s,['P '+side+' '+s]+(['P '+side+' vernier'] if i==1 else []),'Drive only the '+side.lower()+' engine. Compare the other pointer at idle and sweep all marked values.')
dial('30','Eight-day clock',3,-411,47,76,'CLOCK',['P Hour,Minute,Second,Elapsed'],'Check time setting and elapsed timer start, stop and reset.',['RWind and set','MTimer'])
start('31','Landing gear lever',3,-321,65,94,122,'Support the pivot on the case. Do not use the face as a bearing.','Confirm neither endpoint is closed in transit. Check the handle warning separately.')
ctl(45,61,'HGEAR');ctl(77,22,'AWARN',23);ctl(76,88,'MLOCK',24);a.text(17,22,'UP');a.text(19,102,'DN')
start('32','Gear and surfaces',3,-365,170,172,80,'Allow separate light-tight pockets for all five indications.','Move each wheel flag independently and confirm the slat and flap positions.')
for i,n in enumerate(['LEFT','NOSE','RIGHT']):a.read(30+i*56,23,44,25,n,n,['F '+n],'window')
for x,n in [(45,'SLATS'),(127,'FLAPS')]:a.read(x,60,66,21,n,n,['F '+n],'window')
for i,(s,n) in enumerate([('TRIM','Stabilator trim'),('BOOST','Left boost pressure'),('BOOST','Right boost pressure')]):
 dial(str(33+i),n,3,-421+55*i,241,52,s,['P '+n],'Check '+n.lower()+' independently of the adjoining two gauges.')
bank('36','External controls',3,-365,322,172,102,'SLIGHTS MJETT MARI/FBRAKE MREC','Test taxi and landing throws, the protected release, breaker substitute and brake pull independently.')
bank('37','Generator and KY-28',4,439,64,115,120,'AL_GEN ABUS AR_GEN/MFEED ACODE APLAIN/MCANOPY','Separate three generator flags, the two mode lights, feed check and simulated canopy release.')
start('38','Arresting hook',4,489,192,42,125,'Use a separate lever cradle with two positive stops.','Record up and down contact closure and an open center.')
ctl(21,62,'HHOOK');a.text(21,14,'UP');a.text(21,111,'DN')
bank('39','Lighting breakers',4,489,318,42,116,'MINST/MWARN','Switch inputs only. These are simulated breaker caps and provide no circuit protection.')
cols=['ALT ENC,IFF,CANOPY,AP TRIM,L EXT,FUEL LO,L ICE,L AUX,WIND,SLATS,INS OUT,OXY LOW',',DC BUS,HOOK,AP OFF,C EXT,FILTER,R ICE,R AUX,DUCT,PITCH,TANK 7,FIRE SYS',',,,,R EXT,RDR COOL,STATIC,SPD BRK,HYD,CABIN,,']
for i,col in enumerate(cols):
 start(str(40+i),'Telelight column '+str(i+1),4,390+30*i,253,29,246,'Keep masked cells opaque. Compare the provisional legend order against the installed variant.','Chase populated cells from the top. Confirm blanks stay dark and adjacent legends do not glow.')
 for j,t in enumerate(col.split(',')):
  if t:ctl(14.5,13+j*20,'A'+t.replace(' ','_'),21)
dial('43','Accelerometer',5,-74,443,94,'G',['P Current,Maximum,Minimum'],'Check both peak hands and reset without disturbing live G.',['MReset'],118)
for i,s in enumerate(['OIL','HYD']):
 for j,side in enumerate(['Left','Right']):
  title=side+' oil pressure' if not i else ['PC-1 and PC-2','Utility pressure'][j]
  dial(str(44+i*2+j),title,5,22+61*j,420+61*i,56,s,['P '+('PC1,PC2' if i and not j else title)],'Indicate each pressure circuit separately and check the paired indications.',[],118)
dial('48','Pneumatic pressure',5,35,546,64,'AIR',['P Pneumatic pressure'],'Check pressure units against the source before setting the sweep.',[],118)
bank('49','Source and rate',5,-150,460,51,143,'TSOURCE/TRATE/TCLEAR','Confirm source changes only the intended display. Check the rate and clear switches independently.',118)
bank('50','Rounds counter',5,-72,512,91,35,'VROUNDS','Check all three digits at a carry and at zero.',118)
bank('51','Target and band',5,147,454,55,130,'STGT_MSL/SBAND','Confirm both selector directions and open centers.',118)
bank('52','Pedal adjuster',5,-33,562,56,54,'EADJUST','Simulated input only. Check direction and cable clearance through full crank rotation.',118)
dial('53','Standby compass',6,184,-302,102,'COMPASS',['P Heading'],'Check east and west against the reversed compass card. Verify north wraps without a jump.',[],-62)
bank('54','Refueling lights',6,-181,-336,125,56,'AREADY ADISC/AL ACTR AR','Check three tank lights independently and isolate disconnect from ready.',-62)
bank('55','Left angle indexer',6,-110,-240,42,82,'AHIGH/AON/ALOW','Match the two chevrons and center circle to the dial transitions.',-62)
for j,(x,y) in enumerate([(-430,-136),(-295,-321),(0,-395),(295,-321),(430,-136)]):
 bank(str(56+j),'Bow cue '+str(j+1),6,x,y,55,26,'ASHOOT','Check the individual cue lens at the seated eye point.',-30)
bank('61','Caution and pull-up',0,49,325,131,38,'ACAUTION/APULL_UP','Confirm the two isolated annunciators and test spill in dim light.')
start('62','Sight combiner',1,0,-237,151,119,'Passive clear sheet trial. Verify the eye box with a paper outline. Do not use printed plastic as an optical element.','Check the entire reticle at both eye limits. A projected image needs a separate optical design.',17)
a.read(75.5,59.5,135,102,'Combiner opening','SIGHT',['X Passive optical outline'],'window')
bank('63','Right angle indexer',6,110,-240,42,82,'AHIGH/AON/ALOW','Compare both indexers and confirm low and high cues independently. Test off state.',-62)
for q in a.panels:
 a.p=q
 if q['key'] in ['FP-10','FP-11']:
  a.text(47,49,'VOR   TAC   ADF   NAV',3.2,81)
  a.text(47,101,'CMPTR    NAV    APR' if q['key']=='FP-11' else 'TAC    NAV    ILS',3.2,79)
  a.text(70,95,'FD',3.2,16)
 if q['key']=='FP-15':
  a.text(92,131,'OFF STBY CAGE A/G A/A BIT1 BIT2',2.6,59)
 if q['key']=='FP-14':
  for item in q['art']:
   item[2]={'RET INT':6.8,'SHTR':8,'BRT HOR':98,'OPR ERS':99,'INT':53}.get(item[3],item[2])
  a.text(30,43,'SCALE',3.2,44)
  a.text(30,131,'CONTR',3.2,40)
if __name__=='__main__':
 make.emit()
