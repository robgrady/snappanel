from inputs import *
from sheets import warn,web,ps
from hashlib import sha256
from pathlib import PurePosixPath as Rel
import re
kits=Path('packs');kits.mkdir(exist_ok=True)
alt=env('SITE')/'dist/front/instruments'
output=env('O')
links=json.loads((env('XF')/'open/catalog.json').read_text())
def subset(name,k):
 rows=table(Path(name).read_bytes());a=io.StringIO()
 part=[r for r in rows[1:] if r[0].startswith(k+'-C')]
 csv.writer(a,lineterminator='\n').writerows([rows[0],*part])
 return a.getvalue(),len(part)
def contents(p):
 k=p['key'];files={}
 if k=='FP-04':
  for name in adi.namelist():
   if not name.endswith('/'):files['ADI-R1/'+name]=adi.read(name)
  assert 'ADI-R1/Electrical/Pads.csv'in files
 else:
  a=archive(k);top=at(k);shared=root(k)+'shared/'
  names={name for name,qty,purpose in p['trials']}
  for n in a.namelist():
   if n.startswith(top)and not n.endswith('/'):files['Workshop/'+n[len(top):]]=read(k,n[len(top):])
   if n.startswith(shared)and not n.endswith('/'):
    tail=n[len(shared):]
    if Rel(tail).stem in names or tail.startswith('SP24-A') or tail=='drc.rpt':
     files['Shared/'+tail]=a.read(n)
  for n in ['BOM','BOM-Physical','BOM-Screen','Wiring-Physical','Wiring-Screen','Controls','Lighting','Outputs','Pads','Tests']:
   if '-' in n and not any(row[0]=='Screen'for row in p['bom']):continue
   assert 'Workshop/'+n+'.csv'in files,(k,n)
  assert all('Workshop/Face/'+k+'.'+ext in files for ext in ['stl','3mf','step']),k
  assert 'Workshop/Guide.pdf' in files and 'Shared/SP24-A.kicad_pcb' in files
  for n in names:
   if n.startswith('Fit-') or n=='rail-pad':
    for ext in ['stl','step','3mf']:assert any(f.endswith('/'+n+'.'+ext)for f in files),(k,n,ext)
  for f in alt.glob(k+'*.svg'):
   if re.fullmatch(re.escape(k)+r'(-C\d\d)?(-base)?\.svg',f.name):files['Artwork-R2/'+f.name]=f.read_bytes()
 ptr,num=subset('Pointers.csv',k)
 if num:
  report,qty=subset('slice-report.csv',k);assert qty==4*num
  files['Pointers/Dimensions.csv']=ptr.encode()
  files['Pointers/Slices.csv']=report.encode()
  for f in Path('kit').glob(k+'-C*'):files['Pointers/'+f.name]=f.read_bytes()
  assert len([f for f in files if f.startswith('Pointers/')])==num*4+2
 sheet=io.StringIO();w=csv.writer(sheet,lineterminator='\n')
 w.writerow(['Set','ID','Function','Terminal or element','Wire or kind','Board or driver','Input','Output','WAGO','Host or route','Check'])
 for r in p['pads']:
  desc=next(t[2]for t in p['refs'] if t[0]==r[1])
  w.writerow(['Common',r[1],desc,r[2],r[3],r[0],*r[4:], 'Verify continuity before applying power'])
 for a,b,c,d,e,f,g in p['outputs']:
  w.writerow([a,b,c,e,'Ring study'if e=='Mach'else d,f,'','','',g,warn.get(k,'Check donor and channel assignment')])
 for a,b,c,d in p['lighting']:w.writerow(['Lighting',a,c,'',b,'','','','',d,'Separate lighting circuit'])
 files['Connections-R2.csv']=sheet.getvalue().encode('utf-8-sig')
 files['Review-R2.pdf']=Path('sheets',k+'.pdf').read_bytes()
 files['OpenPhantom-LICENSE.txt']=(env('XF')/'open/LICENSE').read_bytes()
 files['SnapPanel-LICENSE.txt']=(env('BASE')/'LICENSE').read_bytes()
 op=[r for r in links if any(t==k or t.startswith(k+'-C')for t in r['related'])]
 txt=f"""# {k}  /  {p['name']}  /  SnapPanel R2

[Interactive workshop]({web+k}) · [Reference]({p['source']}) · [Report a result]({web+k}~feedback)

Start with Review-R2.pdf. It includes the front, separated layers, logical input routing, output options and a check sheet. Review pictures are not cutting templates.

{warn.get(k,'Compare legends and control locations against the chosen aircraft and donor before cutting.')}
"""
 if k in ('WS-09','WS-01B','FP-20','FP-02','FP-30'):
  txt+="\nThe R2 review sheet and CSV schedules in this kit supersede the older guide for the controls, parts and channel changes above. Do not mix revisions. Confirm assignments and controller capacity before ordering.\n"
 if k=='FP-04':
  txt+="""
Use ADI-R1/ADI-Guide.pdf and the ADI-specific BOM. Keep the mechanical spindle trial and screen seat separate. The 146 mm adapter remains a fit study. The generic pilot face is superseded here.
"""
 else:
  txt+="""
1. Open Workshop/Guide.pdf and check the template scale. Confirm the station, variant and adjacent clearance before printing.
2. Use BOM.csv and Connections-R2.csv. For readouts, select the physical or screen BOM and its matching wiring CSV where supplied. Count the shared station electronics once. Use one of STL or 3MF for each printed part. STEP is the editable solid.
3. Start with Workshop/Face. See Shared for SP24-A and applicable trial hardware. Check the fit inventory for quantities and for items you must supply. Clear inserts, fasteners, switches and commercial equipment can appear in the model without print files.
4. If Artwork-R2 is present, use those SVGs for current visual comparisons. A base file omits the separate hands. Workshop retains earlier artwork for traceability. Verify print scale and text before transferring. Do not drill from an illustration.
5. Match the control schedule to Pads.csv and the passive PCB. Leave OPEN contacts unused. Check continuity and isolation with power off. Lighting and output power have their own schedules. Confirm the actual device pinout and ratings. The diagram gives connectivity, not wire lengths.
6. Check travel and cable slack before bench tests. Record evidence in the review sheet or the interactive feedback form. This is a simulator prototype. Bench, cockpit and DCS validation remain open.
"""
 if num:
  txt+=f"""
## Pointer comparison

Pointers includes {num} loose pointer trial(s). The H numbers follow the layers within the specified C control. Compare each SVG with the sample artwork, then print the matching solid flat. The graphic keeps the narrow original stem. The physical trial has a reinforced spine, enlarged hub where necessary, 0.8 mm thickness and a 2.2 mm gauge bore. Use one at a time over a paper dial. Compare tip sweep and tail clearance first. These samples do not establish a drive interface, balance, torque or a working coaxial stack. Skip the earlier generic Fit-Hand if comparing the new samples. Slices.csv records software checks only.
"""
 txt+="""
## Credit and scope

Thank you to Biggus (Biggus22), Des (Des-mundo) and the dedicated [OpenPhantom team](https://github.com/Biggus22/OpenPhantom) working toward fully functional Phantom simulator cockpits. Biggus contributed the pilot panels and X27 board. Des contributed the altimeter and VVI. Des also recommended the soldered module board. Their original designs and MIT notice are preserved in the [OpenPhantom review](https://robgrady.github.io/snappanel/front/openphantom/). These independent SnapPanel studies do not imply endorsement. Use [P05](https://robgrady.github.io/f4e-pilot-panel/) for its separate pilot assembly and harness.
"""
 for q in op:txt+='\n- ['+q['name']+'](https://robgrady.github.io/snappanel/front/openphantom/#'+q['key']+')'
 files['Start-here.md']=(txt+'\n').encode()
 files['SHA256SUMS.txt']=''.join(sha256(b).hexdigest()+'  '+n+'\n'for n,b in sorted(files.items())).encode()
 return files,num
def put(z,n,b,compress=True):
 f=zipfile.ZipInfo(n,(2026,12,25,0,0,0));f.compress_type=zipfile.ZIP_DEFLATED if compress else zipfile.ZIP_STORED
 z.writestr(f,b)
index=[['ID','Assembly','Reference','3D','ZIP','Inputs','Controls','Pointer samples','SHA256']]
with zipfile.ZipFile(output/'F-4E-R2.zip','w')as total:
 for p in ps:
  k=p['key'];files,num=contents(p)
  target=kits/(k+'-R2.zip')
  with zipfile.ZipFile(target,'w')as z:
   for name,b in sorted(files.items()):put(z,k+'-R2/'+name,b)
  with zipfile.ZipFile(target)as z:assert z.testzip()is None
  b=target.read_bytes()
  put(total,'Kits/'+target.name,b,False)
  index.append([k,p['name'],p['source'],web+k,target.name,len(p['pads']),len(p['refs']),num,sha256(b).hexdigest()])
  print(k,len(files),num,len(b),flush=True)
 a=io.StringIO();csv.writer(a,lineterminator='\n').writerows(index)
 put(total,'Register.csv',a.getvalue().encode('utf-8-sig'))
 for name in ['Assembly.html','F-4E-Review.pdf']:put(total,name,(output/name).read_bytes())
 put(total,'Read-me.txt',b'Open Assembly.html in a WebGL browser. F-4E-Review.pdf has a linked index. Extract a single kit from Kits and read Start-here.md. Online links need internet access. Review models, software checks and print samples only. No bench or DCS verification.\n')
assert len(index)==136 and sum(r[7]for r in index[1:])==58
with zipfile.ZipFile(output/'F-4E-R2.zip')as z:assert z.testzip()is None
