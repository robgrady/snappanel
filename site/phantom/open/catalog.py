"""Run from a working folder containing op at the pinned commit, converted meshes and board views."""
from pathlib import Path
import json,base64,hashlib,subprocess,zipfile
from urllib.parse import quote
base=Path(__file__).parent
rev='1e88154644d8ccc0b458b6a366ce9adecfe1e06b'
assert subprocess.check_output(['git','-C','op','rev-parse','HEAD']).decode().strip()==rev
url='https://github.com/Biggus22/OpenPhantom/'
files=[]
for rel in subprocess.check_output(['git','-C','op','ls-files']).decode().splitlines():
 f=Path('op')/rel
 if f.suffix=='.zip':assert zipfile.ZipFile(f).testzip() is None
 files.append(dict(path=rel,sha256=hashlib.sha256(f.read_bytes()).hexdigest(),url=url+'blob/'+rev+'/'+quote(rel)))
(base/'files.json').write_text(json.dumps(files,indent=2)+'\n')
entries=[]
def entry(key,name,folder,match,note,group,ident=None,boards=()):
 paths=[f for f in files if f['path'].startswith(folder)]
 d=dict(key='OP-'+key,name=name,controls=[],source=url+'tree/'+rev+'/'+quote(folder.rstrip('/')),variant=group,related=match.split(),note=note,links={Path(f['path']).name:f['url'] for f in paths if not f['path'].endswith('.stl') and (not ident or ident in f['path'] or f['path'].endswith('.md'))},other=boards)
 if ident:
  d['w'],d['h']=json.load(open('boards.json'))[ident]
  d['board']=['data:image/png;base64,'+base64.b64encode(Path(ident+s+'.png').read_bytes()).decode() for s in ('top','bottom')]
 else:
  d['rows']=json.load(open(key+'.json'))
 entries.append(d)
entry('ALT','Barometric altimeter','Shared/Altitude Indicator','FP-07 WS-01A-C02','24 STL files. The four pieces parked at right have no verified installed position. The gear pair starts at the same origin and the joint pair starts on the VVI axis. Check both against the builder’s assembly. The sketch uses WSO barometer controls and a 128 × 64 OLED. The second Nano in the VVI drives the altitude readout.','Shared gauge',boards=['VVI','X27'])
entry('VVI','Vertical velocity indicator','Shared/Vertical Velocity Indicator','FP-08 WS-01A-C01','11 STL files. The sketch uses the WSO VVI signal and also drives the 128 × 32 altitude readout. Fonts/MS33.h is referenced but absent from this revision. The upstream wiring is proposed. Confirm the OLED routing and sensor before power.','Shared gauge',boards=['ALT','X27'])
entry('AFCS','Automatic flight control','Pilot/AFCS','PH-afcs','Corrected dimensions v4. Approximate CAD envelope 146 × 114 × 46 mm. The STEP includes board geometry. No separate AFCS Gerbers or firmware in this revision. Upstream marks this design in progress.','Pilot panel')
entry('VOR','VOR / ILS receiver','Pilot/VOR-ILS','PH-vor','Approximate CAD envelope 146 × 67 × 68 mm. The upstream parts list describes an ST7789 display and concentric encoder with board or remote control options. Check the controller designation and board revision. Firmware is absent.','Pilot panel',boards=['NAV'])
entry('Transponder','IFF transponder','Pilot/Transponder','PH-iff','Approximate CAD envelope 146 × 133 × 88 mm. Main RP2350-Zero board and separate thumbwheel artwork are included. Check board-to-panel alignment, wheel spacing and harness access. No dedicated build guide, parts list or firmware in this revision.','Pilot panel',boards=['IFF','THUMB'])
entry('X27','X27.168 stepper interface','Shared/PCB Gerbers','FP-07 FP-08 WS-01A','A shared board option. The BOM specifies an eight-position JST PH connector and alternative optical or Hall sensing. Choose one sensor. Integration with the gauge sketches and WAGO remains unverified.','PCB','X27', ['ALT','VVI'])
entry('NAV','VOR / ILS PCB','Pilot/VOR-ILS','PH-vor','Compare the display opening and encoder footprint with the VOR / ILS STEP. The parts list includes remote-control alternatives.','PCB','VORILS',['VOR'])
entry('IFF','Transponder main PCB','Pilot/Transponder','PH-iff','RP2350-Zero transponder package dated August 2026. Verify connectors and revision pairing with the separate thumbwheel.','PCB','RP2350',['Transponder','THUMB'])
entry('THUMB','Transponder thumbwheel PCB','Pilot/Transponder','PH-iff','Thumbwheel package dated December 2026. Compare wheel travel and adjacent board clearance before ordering.','PCB','Thumbwheel',['Transponder','IFF'])
(base/'catalog.json').write_text(json.dumps(entries,separators=(',',':'))+'\n')
for d in entries:print(d['key'],len(d.get('rows',[])),list(d['links']))
print(len(files),'upstream files')
