"""Single release ledger for printed sets, shopping, stock and assembly."""
from plates import *
out=site/'b1/data';out.mkdir(exist_ok=True)
r2={q['key']:q for q in json.loads((site/'phantom/r2/assemblies.json').read_text())}
cat=json.loads((site/'phantom/r4/catalog.json').read_text())
base='https://github.com/robgrady/snappanel/releases/download/build-b1/'
credit='Thanks to Biggus, Des and the dedicated OpenPhantom team building fully functional Phantom cockpits. See github.com/Biggus22/OpenPhantom and the original notices in Reference.'
def hardware(row):
 a,b,c,d,*rest=row
 raw=c
 c=c.replace(' + knob','').replace(' + caps and rear support',' + rear support')
 c=c.replace('Pointer, sector scale, pivot and coupling','Pivot and coupling for a mechanical movement')
 c=c.replace('Mach scale ring, bearing and coupling trial','Bearing and coupling for a Mach ring')
 c=c.replace(' + axle, printed scale wheel and fork',' + axle and fork')
 if c!=raw:d+=' • Use the printed dial or grip for the trial. Match the donor separately.'
 return [a,b,c,d,*rest]
def make_record(m):
 k=m['id'];p=plans[k];v=m['rev'];r=v=='R4';z,pre=original(m)
 def read(st):
  f=pre+st+'.csv'
  if f in z.namelist():return list(csv.reader(io.StringIO(z.read(f).decode('utf-8-sig'))))
  return []
 d=json.loads((D/k/'record.json').read_text());q=d['parts'];s={}
 printing=[['Qty','STL name','Ref','Size (mm)','Fit / finish']]
 opts=[['Use','Qty','STL name','Ref','Fit / finish']]
 for n,t in q.items():
  ref=', '.join(dict.fromkeys(t['refs']))
  row=[t['qty'],n,ref,t['size'],t['note']]
  if t['use']=='Trial':printing.append(row)
  else:opts.append([t['use'],*row[:3],row[-1]])
 slices=[['Plate','Copies','Span (mm)','PLA (g)','Estimate']]
 for name,c,l in d['plates']:
  a=json.loads(Path('slices',name+'-OrcaSlicer.json').read_text())
  assert a['ok']and not a['warnings'] and a['maxZ']>0 and a['sha256']==hashlib.sha256((D/k/(name+'.3mf')).read_bytes()).hexdigest(),name
  slices.append([name,c,l,round(float(a['grams']),1),a['time']])
 mass=sum(i[3] for i in slices[1:])
 buys=[['Route','Qty','Item','Use / check'],['Print',math.ceil(mass*.12)*10,'PLA allowance (g)',f'{mass:.0f} g estimated plus 20% rounded up to 10 g. Include contrast paint or filament.']]
 buy=read('Mount-BOM'if r else 'Materials'if v=='D1'else 'BOM')
 for a,b,c,f,*more in buy[1:]:
  if v=='D1':
   b,c=c,b
   if c in ['Printed parts','Filament','Display gauge']:continue
  if c=='PLA allowance in grams'or 'R15 corners'in c:continue
  if 'Wing, stud'in c:c='Stud, receptacle and retention set';f='Check each printed wing against the actual rail and stud.'
  if '28 mm spacer'in f and any('Wing-rail'==g for g in q):f=f.replace('28 mm spacer','3 mm wing and 25 mm spacer')
  if a=='Physical'and 'printed'in c.lower():continue
  buys.append(hardware([a,int(b) if b.isdigit()else b,c,f]))
 if r:buys.append(['Trial',1,'Removable film and marking supplies','Hold static inserts. Keep interfaces and pointer travel free.'])
 if p['cut']:buys.append(['Stock','Fit','Raw stock for Cut','Use the stock list once. Confirm all templates before buying.'])
 if k=='FP-04':
  nested=zipfile.ZipFile(io.BytesIO(z.read(pre+'Reference/FP-04-R2.zip')))
  src=list(csv.reader(io.StringIO(nested.read('FP-04-R2/ADI-R1/BOM-Mechanical.csv').decode('utf-8-sig'))))
  for i in [2,4,5,11,12]:buys.append(['Globe',int(src[i][1]),*src[i][2:]])
  p['cut'].append(['C01',1,'Globe spindle','Ø3 mm × 102 mm. Test on both saddles before retaining.'])
 buys.extend(p['buy'])
 cuts=[['Ref','Qty','Stock / operation','Measure before cutting'],*p['cut']]
 if m['ports']:cuts.append(['Loom','Fit','Wire and sleeve','Route a string to each terminal, through the restraints to the keyed plug. Add service travel. Record each lead separately in mm.'])
 if len(cuts)==1:cuts.append(['Bench',0,'No separate stock cuts','Check the host support against the panel before drilling.'])
 steps=[('Identify the set',f'{m["air"]} • {m["seat"]} • {k}. Check orientation and host clearance from the front. Start disconnected on a supported bench. Keep all pieces labelled by reference.'),
 ('Slice the plates',f'Load each of the {len(d["plates"])} 3MF plates once at 100% in mm. Check bed edges, small islands, support, bridges and first layer. For smaller beds arrange individual STLs by Print quantity. Never scale a mating part.'),
 ('Inspect the parts','Clean holes and edges. Compare the smallest socket or through hole with the mating pin before committing to a full run. Fill raised markings with contrasting paint. On Top plates the number after Top is the base thickness in mm, with p as the decimal point.')]
 if r:
  steps.append(('Seat the face',r2[k]['note']+' Align the face and receiver with the four trial holes. Use the local spacer stack or the remote support from Buy. Leave fasteners loose.'))
  if any('grip'in n.lower()for n in q):steps.append(('Fit the controls','Place the bezel brackets and escutcheons at their numbered centers. Seat sleeves and grips over matching trial stems. Line up each index at the reference stop before holding with film. Verify actual donor shafts separately.'))
  if 'Edge-angle'in q:steps.append(('Turn the board sled','Match the edge angle to the rear bridge and the upright sled using the two pairs of holes. Insulate the board and check plug withdrawal before tightening.'))
  if any('Clock'in n or 'Clock'in t['note']for n,t in q.items()):steps.append(('Set the clock','Use the Waltham reference for the separate rings, dial and hands. Fit the small register first. Confirm the center stack clears the lens and reset controls.'))
 elif v=='T1':
  steps.extend([('Lay out the carrier','Read Positions from the front, origin at top left. Seat the numbered wells and lips on the carrier. Match each symbol and index to its control. Use low-tack film for static parts.'),
  ('Build the stack','Align the four spacers and the rear bridge with the carrier. Use the matched wing stack if supplied. Check thread engagement and cable exit before tightening. Keep all trial stems removable.')])
  if any(n.startswith('Sleeve-')for n in q):
   steps.append(('Stack the round faces','Seat each rear stop. Slide its 14 mm sleeve into the barrel. Set the marked disc at twelve o’clock on the sleeve. Confirm the relief is level with the carrier. Seat the flange and retainer. Use removable film only around the rim.'))
   if 'Dial-cap'in q:steps.append(('Fit the pointers','Fit one 2 mm trial pivot per moving stack. Slip the printed hands on in Positions order, add thin washers as needed and try the cap. Check clearance at the scale and cover over a complete sweep before trimming the pin.'))
  if any(n.startswith('Knob-') for n in q):steps.append(('Index each dial','Pass the shouldered 6 mm trial pin from the rear. Fit the printed indexed grip on its 6.4 mm socket. Rotate to the listed clockwise angle. Keep the trial pin out of the functional shaft build.'))
 elif v=='H1':
  steps.extend([('Build the face','Fit 04 and 05 to the face using M2 hardware. Seat collar 09 behind each cap. Align 06 and 07 on the heading and brightness axes and 08 on the course side. Dry fit the spindles and test plunger 10–12. Seat the BIT collar and wheel 13–14.'),
   ('Align the rear','Seat throat 02 and inner mask 03 against the card. Align 15 and vented cover 16. Start the four M2.5 screws by hand. Use 17 only with the optional board check. Check approach clearance and the four panel fasteners.')])
 else:
  steps.extend([('Build the side stacks','Dry fit visor 02 and sill 03 to 01. Locate 04–06 and 09 on the carrier. Fit outer and inner dials 07 and 08 over dummy hubs. Align the separate rims, twin lenses and dummy keys.'),
   ('Check the back','Place 12 and 13 behind the opening. Trial fit the M2.5 stack screws. Check 14 with the optional board gauge and verify all four mounting screws before tightening.')])
 if k=='FP-04':steps.append(('Fit the globe','Align 11 and the four 12 spacers under flange 01. Seat 03, 04 and mask 05. Support both 17 saddles on a bench fixture and dry-fit 06 and 07 around the 3 mm axle. Verify rotation. Trial-fit 08–10 on a measured trim shaft. For assembly drawings see the ADI-R1 guide inside the nested FP-04-R2 reference.'))
 steps+=list(dict.fromkeys((a,b.replace('offsets on the Assemble sheet','offsets on the Positions sheet'))for a,b in p['steps']))
 if m['ports']:steps.append(('Check the service path','Dry fit the numbered board positions and cable IDs. For a powered design, solder the SP24-A internally and match the keyed WAGO 231 pairs to the wiring map. Keep native video, lighting and drive supplies separate. Confirm insulation, keying, slack and pin continuity unpowered.'))
 steps.append(('Record the fit','Check full free travel, lens and rear clearance, grip engagement and removal. Stop on any binding. Log the module ID, B1, hardware, printer, material, measured gaps in mm and a photo. A functional donor, powered test and simulator test need separate sign-off.'))
 s.update(Print=printing,Buy=buys,Cut=cuts,Assemble=[['Step','Task','Method']]+[[i,*t] for i,t in enumerate(steps,1)],Plates=slices)
 if len(opts)>1:s['Options']=opts
 pos=[['Ref','Part','X mm','Y mm','Z mm','Z deg','X deg']]
 for a in read('Assembly')[1:]:
  if a[0]not in p['omit']:pos.append([*a,0])
 if r:
  for n,a in {**cat['modules'][k]['poses'],**p['placements']}.items():
   if n in q and q[n]['use']=='Trial':pos.append([q[n]['refs'][0],n,*a[:4],0])
 for x in p['add']:
  if x['pos']:pos.append([x['ref'],x['file'],*x['pos'],*([0]if len(x['pos'])==4 else [])])
 if len(pos)>1:
  # Keep installation datums separate from workshop cut lengths. Strip floating point noise.
  s['Positions']=[[round(x,2) if isinstance(x,float)else x for x in row]for row in pos]
 for r0 in cuts[1:]:
  r0[-1]=re.sub(r'\d+\.\d{3,}',lambda match:f'{float(match[0]):.1f}',r0[-1])
 extra={'Wiring':'Connections-R2','Ports':'Port-map'} if r else {'Wiring':'Connections'} if v=='D1'else {'Wiring':'Wiring','Outputs':'Outputs','Leads':'Cut-list'}
 for tab,src in extra.items():
  a=read(src)
  if len(a)>1:s[tab]=a
 if r:
  parts=[['Route','Qty','Item','Use','Source']]+[x for x in r2[k]['bom'] if not any(t in x[2]for t in ['WAGO 231-', '3 mm face','standoff','carrier + coded','retention set','SP24-A','Printed '])]
  keep=[parts[0]]
  for row in parts[1:]:
   name=row[2]
   if name.startswith(('231-604 panel','231-104/037','3 mm rail pad','Hardware B stud sample')):continue
   if k=='FP-04'and (name in q or name in [x[2]for x in buys[1:]]or name.startswith(('Clear disc','M3 adapter','Loom,'))):continue
   keep.append(hardware(row))
  if len(keep)>1:s['Donors']=keep
 for key,rows in s.items():
  for row in rows:assert len(row)==len(rows[0]),(k,key,row)
 obj={x:m[x]for x in ['id','air','name','seat','url','rev','region']}
 obj.update(kit=base+'B1-'+k+'.zip',count=len(d['placed']),plates=len(d['plates']),grams=round(mass))
 (out/(k+'.json')).write_text(json.dumps(dict(**obj,sheets=s),ensure_ascii=False,separators=(',',':')))
 return obj
if __name__=='__main__':
 rows=[make_record(m) for m in data]
 (out/'list.json').write_text(json.dumps(rows,separators=(',',':')))
 print(len(rows),sum(a['count']for a in rows),sum(a['plates']for a in rows))
