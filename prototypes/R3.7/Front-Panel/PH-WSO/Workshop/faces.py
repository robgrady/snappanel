"""PH-02 W1 simulator insert studies. Coordinates in mm, front origin upper left."""
from pathlib import Path
import sys,os,json
P=Path(__file__).resolve().parents[3]
D=P/'Pilot/Replica'
sys.path.insert(0,str(D))
import panels as a,make
a.panels.clear()
root=Path(os.environ['W']).resolve()
make.root=root
sys.path.extend([str(P/"Modules"),str(P/"Source")])
BASE='https://f4.manuals.heatblur.se/cockpit/wso/'
refs=dict(U='upfront_indicators',F='left_sub_panel',G='right_sub_panel',P='pedestal_group',S='stick_seat')
for s in ['L','R']:
 for i,n in enumerate(['front','center','aft']):
  refs[s+str(i)]=('left' if s=='L' else 'right')+'_console/'+n+'_section'
def begin(code,name,dim,ref,zone,fit,check):
 source=BASE+refs[ref]+'.html'
 if 'DMAS' in name:source='https://modelingmadness.com/review/viet/brownf4e.bak'
 a.panel('WS-'+code,name,zone if zone in ['L','R','C','LF','RF','LV','RV'] else 'C',source,code,dim,fit)
 p=a.p
 p.update(shop=dict(types=[],lamps={},drives={},extra=[],guards=[],check=check),seat='WSO',rev='W1')
 return p
def ctl(x,y,token,w=25):
 k=token[0];s=token[1:].replace('_',' ')
 if k=='V':
  a.read(x,y,w,15,s,'000',['D '+s+' hundreds,'+s+' tens,'+s+' units'])
  a.text(x,y-11,s,3.3,w)
 elif k=='A':a.lamp(x,y,s,w=w,h=11)
 else:
  a.ctl(x,y,k,'',s)
  a.text(x,y-(13 if k in 'DEPQ' else 10),s,3.4,w)
def g(x,y,d,s,drives,name=''):
 a.dialph(x,y,d,name or s,s,drives)
def controls(code,name,dim,ref,zone,rows,fit,check):
 p=begin(code,name,dim,ref,zone,fit,check)
 w=p['w'];h=p['h'];margin=25 if p['rows'] else 9
 for j,row in enumerate(rows.split('/')):
  tokens=row.split();dw=(w-2*margin)/len(tokens)
  for i,t in enumerate(tokens):ctl(round(margin+dw*(i+.5),1),round((j+.5)*h/len(rows.split('/'))+2,1),t,min(41,dw-4))
 return p
def build():
 begin('01A','Vertical speed and altitude',(210,130),'U','LF','Check both round flanges and the altimeter setting stem against the upper bezel.','Sweep climb and descent separately. Check the pressure setting and both altitude hands.')
 g(51,62,91,'VVI',['P Rate']);g(153,62,96,'ALT',['P Hundreds,Thousands','D Drum']);a.aux('E','Barometric setting')
 begin('01B','Attitude and airspeed',(190,130),'U','LF','Leave a separate cavity for the horizon behind the left dial. Check flag visibility.','Check roll, pitch, airspeed and Mach against independent indications.')
 g(52,62,95,'ATT',['P Pitch,Roll','F Warning']);g(143,62,78,'KNOTS',['P Speed,Mach']);a.aux('E','Cage reference')
 begin('02','Bearing and air data',(204,146),'U','C','Keep the bearing card free of the three readout cables. Align the right stack vertically.','Check the two needles independently. Compare each window with its own export.')
 g(56,73,98,'BDHI',['P Heading,Bearing one,Bearing two'])
 for j,n in enumerate(['GROUND SPEED','TRUE AIRSPEED','UHF CHAN']):ctl(155,32+j*42,'V'+n,71)
 controls('03A','Navigation mode',(156,60),'U','RF','EMODE SREF EHDG','Leave room above the collars for the engine bezels.','Check each navigation detent and both reference throws.')
 begin('03B','Twin tachometers',(156,80),'U','RF','Keep the left and right shafts independent.','Compare left and right RPM from different engine states.')
 for x,n in [(40,'Left'),(116,'Right')]:g(x,40,70,'RPM',['P '+n+' RPM'],n+' tachometer')
 controls('03C','Early navigation insert',(210,116),'U','RF','EBRG TTEST ECOURSE MRESET','Early trial insert. Do not install with 03D. Check the mode markings against the donor.','Check bearing, test, course and reset independently.')
 begin('03D','DMAS data insert',(210,116),'U','RF','Late alternative to 03C. Confirm the readout width, digit count and location before drilling.','Send a distinct sample to each field and check digit alignment.')
 for j,n in enumerate(['DATA','STEER / DIST']):a.read(105,32+53*j,178,30,n,'0 3   1 4 8 . 6' if not j else '0 7     0 4 8',[a.dg(6 if j==0 else 5)]);a.text(105,10+53*j,n)
 begin('04A','Course deviation indicator',(164,170),'U','C','Reserve both axes of travel and provide a separate setting knob at the rim.','Check crossbars at center and both limits and compare the heading pointer.')
 g(82,84,149,'ILS',['P Localizer,Glide slope,Heading','F Off']);a.aux('E','Course set')
 begin('04B','Turn and annunciators',(96,170),'U','C','Separate the lamp wells from the turn display.','Check turn direction and verify that no lamp spills into the next window.')
 g(48,44,73,'TURN',['P Turn,Slip'])
 for j,t in enumerate(['SHOOT','MARKER','KY-28']):ctl(48,98+26*j,'A'+t,60)
 controls('04C','Upper warning strip',(208,87),'U','C','ACANOPY AINS_OUT ARDR_COOL ACAUTION/ECRS TTEST PDIM MRESET PVOL','Keep reset reachable below the lamps. Mock up all four light wells.','Confirm warning channels one at a time, then check dimming and reset.')
 begin('05A','Threat azimuth display',(140,138),'U','RF','Mock up the round glass and isolate its power cable. Keep the RWR independent of the radar scope.','Check display position, clipping and contrast at the rear eye point.')
 g(70,69,118,'RWR',['G Azimuth display']);a.aux('P','ML audio');a.aux('T','Target contrast')
 controls('05B','Range and identification',(108,138),'U','RF','VRANGE/AACTIVITY TACT PDIM','Fit the range window above the identification controls.','Compare the displayed range and activity indicator separately.')
 begin('09','Clock and accelerometer',(152,90),'U','LF','Clear the clock winding tab and acceleration reset button.','Set the clock and verify the peak reset separately.')
 g(38,44,62,'CLOCK',['P Hours,Minutes,Seconds']);g(114,44,61,'G',['P Live,Max,Min']);a.aux('M','G reset');a.aux('E','Clock set')
 begin('bow','Standby compass',(115,69),'U','C','Mock up the bow cradle and check overhead clearance.','Check heading card alignment from the WSO seat.')
 a.read(57.5,35,95,32,'Standby compass','24   W   30',['P Compass card'])
 controls('index','Angle of attack indexer',(35,78),'U','LF','AHIGH/AON/ALOW','Stack the three light wells with opaque dividers. Mount the board remotely.','Confirm the three states independently.')
 controls('command','Command handle sensor',(68,89),'U','LF','FCOMMAND','Inert simulator handle only. Use an isolated dry contact and positive travel stop.','Verify lever clearance and both logical states offline.')
 controls('06A','Gun camera and video',(177,82),'F','LV','TCAM AA-A MVIDEO SAVTR/VTIMER AEOT ARECORD','Keep the recording timer cable away from the three switches.','Check the timer and indicators independently of the video request.')
 controls('06B','APX-80A identification',(194,82),'F','LV','M1 M2 M3 M4 ACHAL MTEST/TANTI-JAM TMode_2 TMode_3 TMode_4 ATEST','Space the momentary caps above the mode row.','Meter each code key and check isolation between the two lamps.')
 controls('06C','Emergency gear and brake',(115,78),'F','LV','FGEAR FBRAKE','Provide independent travel stops and return clearance for both handles.','Check both cams with a meter and test individual returns.')
 begin('06D','Oxygen supply and flow',(180,82),'F','LV','Use different tab shapes. Keep the pressure indicator clear of the emergency lever.','Check flow and pressure indications with the three switches at rest.')
 for i,t in enumerate(['TSUPPLY','TDILUTE','SEMER']):ctl(21+35*i,33,t)
 ctl(56,63,'AFLOW',40);g(139,41,63,'PSI',['P Pressure'])
 controls('06E','Gear and flap indicators',(85,78),'F','LV','ANOSE ALEFT ARIGHT/VSLATS VFLAPS','Use three light wells and separate slat and flap masks.','Confirm the two surfaces and three gear lights independently.')
 begin('07A','DSCG rear scope',(196,149),'P','C','Hood is separate. Remove the stick before bringing the case out. The active image is 141 × 118 mm.','Check all four image corners from the seat and at the hood.')
 a.read(98,75,145,122,'Radar scope','DSCG',['G Rear video'],'screen')
 controls('07B','Scope controls',(191,66),'P','C','PGRID PSCALE ERNG EOFS PCONT/PBRT EMODE AH AT','Mock up the hood below the lower row. Separate each analog return.','Check the grid and contrast axes without moving the cursor channels.')
 controls('07C','Target designator',(191,95),'P','C','PRET EAZ EEL MSTOW IREADY ION/MBIT PLIGHT MREJ SACQ AWRCS AHOT AINS','Check button separation with gloves and leave service room below the scope.','Check button release, independent lamp feedback and full rotary travel.')
 controls('07D','Pedal crank sensor',(80,62),'P','C','EADJUST','Simulated crank input only. Use a bearing behind the face.','Check incremental counts and clearance below the pedestal.')
 controls('08A','KY-28 and crew lamp',(176,82),'G','RV','EMODE SDELAY TPWR IEJECT','Shield the crew lamp and isolate it from the mode selector.','Check lamp and button independently with no simulated action armed.')
 controls('08B','ECM controls',(185,82),'G','RV','EMODE PVOL TTEST IRESET/ASTBY1 ASTBY2 AXMIT1 AXMIT2 AAI','Partition the five lens wells.','Verify the reset contact separately from its light.')
 controls('08C','Release angle computer',(171,78),'G','RV','ESET SREF PDIM/VANGLE','Separate the readout and selector bodies.','Verify the numeric window follows the selected test value.')
 controls('08D','Timer bank',(185,78),'G','RV','ELEFT MRESET ERIGHT/VLEFT VRIGHT','Keep the two counter assemblies separate.','Set two different test values and check reset.')

 # Rail faces use the established 146 mm blank. Station numbers are inventory, not a simultaneous fit promise.
 for code,name,rows,ref,fields,fit in [
 ('L1','Intercom',8,'L0','PVOL SFUNC EAMP','Check the amplifier selector at the front of the left rail.'),
 ('L2','Control monitor',12,'L0','ACORDS ATEMP ESEL/VMETER ETEST/TMETER TVC TSTAB','Keep the meter harness behind the test selector.'),
 ('L3','Radar set and scan',16,'L1','EPWR TPOLAR ERANGE/SMAN SBAR EASPECT/PGAIN PGAIN2 TTRACK/EDISPLAY PVC TPULSE','Check the concentric gain function against the donor. This trial uses adjacent axes.'),
 ('L4','Radar mode',8,'L1','EMODE ASKIN','Isolate the lamp behind the mode selector.'),
 ('L5','ALE-40 cockpit control',12,'L1','MDISP TRIPPLE AREADY/VCHAFF VFLARE/ECHAFF EFLARE','Place the two counters in separate windows.'),
 ('L6','TACAN',12,'L2','DCHAN VCHAN/ITEST PVOL EFUNC','Allow clearance behind the nested channel shafts.'),
 ('L7','Communication control',16,'L2','MCOMMAND MSELECT PVOL/TSQL MTONE EFUNC/VFREQ VCHAN/ECOARSE EFINE ECH','Check both command buttons and both frequency shafts.'),
 ('L8','Oxygen and navigation audio',10,'L2','VQUANTITY/PVOR PILS','Check the oxygen display and navigation volume separately.'),
 ('R1','Laser coder',12,'R0','M1 M2 M3 M4/M5 M6 M7 M8/M9 M0 MENTER ANO_GO','Fit a separate pocket for every key. Verify donor keypad size.'),
 ('R2','Inertial navigation',8,'R0','EMODE EPWR/AHEAT AALIGN','Keep light wells apart behind the rotaries.'),
 ('R3','Delivery and audio',12,'R0','EBORE TACT TFIND/SRANGE PCANOPY PSTALL','Check the audio axes at the inboard rail.'),
 ('R4','WRCS input and test',16,'R1','EDIST EALT EDRAG/EADV ERANGE EBIT/MFREEZE MINSERT MRESET/VDIST VALT','Early alternative. Check rear clearances at the cursor panel.'),
 ('R5','Cursor and consent',8,'R1','PALONG PCROSS/TCONSENT TSKYSPOT','Use two independent axes with neutral marks. Simulator contacts only.'),
 ('R6','Navigation and wind',16,'R2','EFUNC EWIND EDIR/VWIND VDIR/EVAR TUPDATE ASYNC/VVAR VMETER','Place the wind readouts above the variation control.'),
 ('R7','Position and target',16,'R2','ELAT ELONG/VLAT VLON/ETGT_N ETGT_E/ALAT ALON ATEST AAIR','Retain independent latitude and longitude indication.'),
 ('R8','Cockpit lighting',12,'R2','SFLOOD TCOMP TFLOOD/MTEST PINST PINDEX/PCONSOLE','Keep the lighting harness separate from the axis wiring.'),
 ('keyer','DMAS keyer',24,'R1','VSTEER/M7 M8 M9 MN/M4 M5 M6 ME/M1 M2 M3 MCLR/M- M0 M. MENT/ESTEER EDATA','Alternative to R4 and R5. Verify the key pattern against an identified aircraft.'),
 ]:
  controls(code,name,rows,ref,code[0] if code!='keyer' else 'R',fields,fit,'Check '+name+' by feature number. Verify each return and indication independently before mapping the simulator.')
 controls('grip','Centre stick interface',(140,105),'S','C','PROLL PPITCH/MPTT MTRIM MDRY','Bench breakout for a donor centre grip. Do not replace its load-bearing parts with a print.','Check both axes at centre and all contacts on release.')
 controls('ahc','Antenna hand control',(128,116),'R0','C','PAZ PRANGE PELEV/MCHAL NACTION','Bench breakout for a donor antenna controller with elevation thumbwheel.','Check both trigger stages, challenge and all three axes.')
 controls('throt','Throttle handle interface',(140,105),'L1','C','PLEFT PRIGHT/NBRAKE NMIC','Bench breakout for a dual throttle. Keep the metal base and load-bearing levers.','Verify full differential travel and momentary returns.')
 for p in a.panels:
  assert len(p['controls'])==len(p['shop']['types'])
  if p['rows']:a.p=p;a.text(73,5,p['name'].upper(),3.5,93)
if __name__=='__main__':
 build()
 make.emit()
