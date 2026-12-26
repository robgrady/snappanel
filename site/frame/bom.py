"""Build F27-A part schedule. Usage: python bom.py path/to/kit path/to/slice-reports"""
from pathlib import Path
import csv,json,sys,hashlib
K=Path(sys.argv[1]).resolve()
L=K/'Lists'
data=[['Group','Code','Qty','Unit','Item','Size or interface','Check before purchase or use']]
def item(*r):
 assert len(r)==7
 data.append(r)
item('Ring','H1',2,'cut','Four-open-slot extrusion','1160 mm','4040 reference. Use the same square series for every ring member.')
item('Ring','H2',1,'cut','Extension cap','760 mm','Profile options change V1 and V2 only.')
item('Ring','V1',4,'cut','Side vertical','388 mm at 4040','428 mm minus section. See Cut-list.csv.')
item('Ring','V2',2,'cut','Extension vertical','170 mm at 4040','210 mm minus section. See Cut-list.csv.')
item('Ring','J1',12,'set','Metal 90 degree gusset with two fasteners','Match chosen ring series and slots','One per butt joint. Confirm supplier rating and inside clearance. Allow 24 bolt / T-nut pairs if sold loose.')
item('Ring','A8 or A5',4,'make','Inside post angle, metal only','50 × 50 × 5 mm angle, 100 mm long','A8 rail bore 9 mm or A5 rail bore 5.6 mm. Post bores 9 mm. Choose one pattern after verifying both nuts.')
item('Ring','J2',4,'set','Rear rail bolt, washer and T-nut','A8 M8 or A5 M5','Choose inside the 5 mm leg plus washer plus measured slot engagement range. Check access and strength.')
item('Ring','J3',8,'set','Post bolt, washer and T-nut','M8 trial on 40 mm post','Two per angle. Check nut and length on host sample. Never force a metric nut into imperial slots.')
item('Ring','M0',1,'existing','Flat 27 inch display and its separate rated support','616 × 362 × 44 mm case estimate','No screen loads on the surround. Use the monitor maker’s approved interface.')
item('Proof hardware','J4',28,'set','Low head rail screw, washer, slot nut','M5, 4 mm plate, head and washer within 10 mm OD','Four per carrier. Confirm T-nut family, socket access and thread engagement. No universal screw length.')
item('Proof hardware','J5',28,'set','Dummy through bolt with two flat washers and locking nut','M4 × 30 mm','Four per face. 3 + 12 + 4 mm stack. Check actual washers, locking engagement, exposed tail and rear clearance.')
item('Proof hardware','L1',7,'sheet','Optional paper labels','A4 or Letter at actual size','See Face-cards.pdf. Use removable tape and a 100 mm scale check.')
item('Proof hardware','F1',2,'kg','PLA for unloaded trial only','0.4 mm nozzle, 0.20 mm layer','Full proof set estimate before failures in Slices.csv. Use a 230 × 230 mm clear area plus slicer margins.')
for code,n,desc,dims in [('P1',5,'Large carrier','230 × 230 × 4 mm'),('P2',2,'Short carrier','230 × 120 × 4 mm'),('P3',5,'Large mock face','194 × 204 × 3 mm'),('P4',2,'Short mock face','181 × 102 × 3 mm'),('P5',28,'Stand-off','12 mm high, 4.6 mm bore'),('P6',1,'Calibration coupon','4.5 / 5.6 / 8.8 mm bores')]:
 item('Print',code,n,'print',desc,dims,'Print flat. Use in the unloaded trial only. Substitute metal carriers for equipment after review.')
item('Desk','D1',2,'cut','4040 post','640 mm','Center pitch 595 mm. Base on 8 mm clamp pad in model. Recheck screen datum for actual clamp.')
item('Desk','D2',2,'set','Metal clamping base with 4040 socket and post hardware','Rear edge, trial top 30 mm thick','Use a rated post clamp compatible with the edge, actual offset and moment. Purchase only after validation. No printed jaw.')
item('MTS','M1',1,'existing','MTS desk frame, monitor towers, crossbars and plate','March 2025 base study','Use J2 and J3 on the four clips. No additional posts if the existing tower slots are approved.')
item('SimFab','S1',4,'make','Upper saddle plate in metal','140 × 100 × 8 mm','Two per side. Extend outboard. Check 32 mm square tube, 880 mm centers and 60 mm outboard offset.')
item('SimFab','S2',4,'make','Lower saddle plate in metal','80 × 100 × 8 mm','Use with S1. Flat printed patterns are gauges only.')
item('SimFab','S3',16,'set','Clamp through bolt, 2 washers and locking nut','M6 × 65 mm trial for 32 mm tube','Confirm actual stack and thread engagement. Obtain approved crush protection and preload before clamping.')
item('SimFab','S4',8,'set','Return bolt, washer and T-nut','M8 through 8 mm S1','Two per saddle. Size against actual underside slot. Fit before upper hardware.')
item('SimFab','S5',2,'cut','4040 return','840 mm','One per side. From 120 to 960 mm forward of rear coupler center.')
item('SimFab','S6',2,'cut','4040 upright','900 mm','Post center 880 mm forward. 1000 mm lateral pitch.')
item('SimFab','S7',4,'set','4040 metal post gusset plus fasteners','Two per post, fore and aft','Check clear end length and bending. Allow 8 additional bolt / nut pairs if loose.')
item('Optional','W1 / W2',1,'each','Pitch witness for WINCTRL MFD1 or D1','136 × 105 mm pattern','Use the correct datum. Verify against the real rear. No equipment loads.')
item('Optional','C1',1,'per replacement','Measured metal carrier and original device bracket','Single 230 mm or combined 468 / 706 mm wide','Use the trial DXF after measurement. Deduct replaced proof parts, check cable window and size vendor hardware individually.')
item('Optional','C2',1,'per device','OEM cables or DIY display, driver, signal and fused supply','Use documented device requirements','Provide independent strain relief, slack and vent clearance. Keep OEM devices on their supported electrical interface.')
def out(name,table):
 with (L/name).open('w',newline='') as f:csv.writer(f,lineterminator='\n').writerows(table)
out('BOM.csv',data)
slices=[['Part','Trial qty','PLA g per unit','PLA g trial','Layer height reached mm','Slicer estimate per part','Warnings','SHA256']]
for r in list(csv.reader((L/'Print.csv').open()))[1:]:
 d=json.loads((Path(sys.argv[2])/(r[0]+'-OrcaSlicer.json')).read_text())
 assert d['ok'] and d['sha256']==r[7] and abs(float(r[5])-d['maxZ'])<.11 and not d['warnings']
 slices.append([r[0],r[2],round(float(d['grams']),1),round(float(d['grams'])*int(r[2]),1),d['maxZ'],d['time'],'none',r[7]])
print('Proof total g',sum(r[3] for r in slices[1:]))
out('Slices.csv',slices)
out('Bench-log.csv',[['Revision','Host and revision','Profile / nut','Check','Target or reference','Measured value and units','Result','Photo or issue','Initials / date']]+[['F27-A','','',a,b,'','Open','',''] for a,b in [
 ('Housing','Record W x H x D and offset in mm'),('Opening','8 mm minimum trial margin each edge'),('Joints','Approved load, engagement and clamping verified'),('Ring','Opposite main diagonals agree within 1 mm target'),('Seat and rig','Clear entry, moving controls and travel'),('Cable path','Bend radii, service loops and cooling clear'),('Unloaded host','No slip, crushing, distortion or loosening'),('Plate','All rail screws accessible without device interference'),('Stop','No occupied or equipped use without separate review')]])
