"""B3 bench-only supplements for the BOM, print guides and comparison viewer."""
from pathlib import Path
import json
from openpyxl import Workbook,load_workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter
from textwrap import wrap

def settings(path):
 return json.loads(Path('slices',Path(path).stem+'-H2C.json').read_text())
def slicelog(files):
 keys='engine printer process filament bed wall_generator support grams time sha256 template_diagnostics'.split()
 return [['File','Engine','Printer','Process','Material','Plate','Walls','Supports','PLA g','Time','SHA-256','Template diagnostics']]+[[p.name,*[settings(p)[k]for k in keys]] for p in files]

def enrich(a,m):
 s=a['sheets']
 group=m['group']
 changes={
 'Print a test piece':'Begin with the HG-Q coupon. Use FirstFit once across all four designs. Stop if the web bows, a stem sticks, the dial splits or the key rocks. Record the original sizes before adjusting a single feature. See the fit card.',
 'Finish the face':'Pick plates OR individual STLs. Slice at 100% in mm. Follow the H2C table for each plate. Preview the first layer and raised legends, especially the slash. Stop on missing strokes, clipped edges, floating shoulders or collisions. Recheck settings and re-slice. Paint raised details after fitting.',
 'Transfer the mount':'Lay the face on a supported flat mock-up. Keep the four mount holes free and center the panel over the intended space. Check the full neighboring panels, display lip, case depth, cables and finger sweep. If any edge overlaps, move the support and repeat. Do not transfer holes to a rig.',
 'Populate the face':'Follow the face map and Controls. Seat trial stems gently from the front. The MFCD selector pin enters from behind. Align the grip flat to the shaft. Keep caps clear of lettering. Secure loose dummies with removable film. Stop on binding, bowed plastic or blocked access.',
 'Build the inserts':'Fit the printed display insert from behind until the flange seats. Center the separate rim on the front with removable film. Check the neighboring keys and the lens gap. Leave the optional lens out if it touches the relief. Display artwork is a static example.',
 'Select a live route':'For a future display, remove the static insert. Compare the active area and case separately against Windows. Mock up a separate support, independent cable path and native interface. If the case hides a key or the cable enters the lift path, reposition it. No donor or powered route is approved.',
 'Support the boards':f"Lay out {m['boards']} SP24-A carrier(s) independently, with two 8 mm posts on 80 mm centers each. Check the 96 × 24 mm fixing pattern against paper. Reserve space for joints, latch travel and wire bends. Move the backboard if servicing one plug disturbs a neighbor.",
 'Wire by reference':'Planning only. Reserve one J1 pad per lead on the soldered SP24-A and its matching J2 tail to the numbered WAGO plug. Match the mating view to molded numbers. Keep each COM with its signal group. Isolate all OPEN positions. If a marking or controller return is uncertain, stop. Do not supply power.',
 'Check continuity':'Future disconnected harness check. Follow Checks from each signal to its listed COM. Check every adjacent pin for unwanted continuity and inspect both solder joints. Isolate any failed pair and retest it before reconnecting.',
 }
 new=[]
 for _,title,desc in s['Assemble'][1:]:
  if title=='Select a live route':continue
  if title=='Support the boards':
   new.append(('End the passive trial','Check the full envelope and record legibility, cap clearance, reachable areas and removal. Take a photograph with a ruler. The remaining steps document future tests. No real mechanisms, operational displays, cabling or mounting hardware are validated.'))
   if m['windows']:new.append(('Consider a live display',changes['Select a live route']))
  if title=='Transfer the mount' and group=='UFC':
   new.append(('Reserve the crossbar','Mark a 246 × 66 mm rectangle on card. Try it above the center instruments. Leave X3 clear until adjacent bays, instrument sightlines and monitor edges have been checked. Stop if it covers either MFCD or masks a warning.'))
  new.append((title,changes.get(title,desc)))
 s['Assemble'][1:]=[[i,t,v] for i,(t,v)in enumerate(new,1)]
 s['H2C']=[['Plate','Walls','Supports','PLA g','Time']]
 for name,n,span,mass,time in s['Plates'][1:]:
  test=settings(name+'.3mf')
  s['H2C'].append([name,test['wall_generator'],test['support'],round(mass,1),time])
 s['Assembly']=[['Route','Item','Count','Limit'],
   ['Unpowered','Printed modules',1,'Use Print once. The coupon and sample stems are separate exercises.'],
   ['Study','SP24-A board positions',m['boards'],'One carrier per board. Leave unconnected.'],
   ['Study','WAGO plug pairs',a['ports'],'Use the module code with every port label.'],
   ['Study','Proposed inputs',len(s['Checks'])-1,'Includes unbound positions. A bank is a logical group of up to 32 inputs.'],
   ['Study','Isolated WAGO pins',sum(row[2]=='OPEN' for row in s['Wiring'][1:]),'Do not jumper or share spare returns.']]
 if m['windows']:s['Assembly'].append(['Future','Display',1,'Remove static insert for one native display. No donor selected.'])
 if group=='UFC':s['Assembly'].append(['Future','Master caution output',1,'Input is mapped. Lamp, drive circuit and firmware are outside the fit kit.'])
 if group=='CDU':s['Assembly'].append(['Alternative','Commercial CDU',1,'Substitutes for whole DIY route. Use its own interface.'])
 # Isolate every spare *board* pad too, including banks with no D8 plug.
 s['Pads']=[s['Wiring'][0]]
 for b in range(1,m['boards']+1):
  for letter in 'XYZ':
   for i in range(1,9):
    pad=letter+str(i)
    s['Pads'].append(next((r for r in s['Wiring'][1:]if r[0]==b and r[3]=='J1.'+pad),
                           [b,'—','OPEN','J1.'+pad,'J2.'+pad,'No plug','OPEN','Isolate']))

def book(a,out):
 wb=Workbook()
 wb.remove(wb.active)
 for key,data in a['sheets'].items():
  ws=wb.create_sheet(key)
  ws.freeze_panes='B2'
  for row in data:ws.append(row)
  widths=[min(64,max(10,max(len(str(v)) for v in col)+4))for col in zip(*data)]
  for j,w in enumerate(widths,1):ws.column_dimensions[get_column_letter(j)].width=w
  for i,row in enumerate(ws,1):
   lines=max(len(wrap(str(v.value),max(6,int(.78*w))))for v,w in zip(row,widths))
   ws.row_dimensions[i].height=max(24,18*lines+6)
   for c in row:
    c.font=Font(name='Calibri',size=11,bold=i==1,color='FFFFFF' if i==1 else '173644')
    c.fill=PatternFill('solid',fgColor='14675E' if i==1 else 'EDF5F4' if i%2==0 else 'FFFFFF')
    c.alignment=Alignment(vertical='center',wrap_text=True)
  ws.auto_filter.ref=ws.dimensions
  ws.print_title_rows='1:1'
  ws.sheet_properties.pageSetUpPr.fitToPage=True
  ws.page_setup.orientation='landscape'
  ws.page_setup.fitToWidth=1
  ws.page_setup.fitToHeight=0
  ws.oddFooter.left.text='B3   /   '+a['id']+'    •    Unpowered design review'
  ws.oddFooter.right.text='&P / &N'
 (out/'bom').mkdir(exist_ok=True)
 path=out/'bom'/(a['id']+'.xlsx')
 wb.save(path)
 check=load_workbook(path,read_only=True)
 for tab,rows in a['sheets'].items():
  assert [[v if v!=None else '' for v in row]for row in check[tab].values]==rows,tab
 check.close()
