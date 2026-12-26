"""Run in the fabrication directory after parts.py, hsd.py and slicer checks.
Pass the directory of original R4 release ZIPs as argument. Never rewrite R4."""
import os,sys,io,json,hashlib,csv,zipfile,shutil,collections,itertools,math
from pathlib import Path
from records import rep,here
import xlsxwriter
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.lib.colors import HexColor
from reportlab.lib.units import mm
from reportlab.lib.utils import simpleSplit
from reportlab import rl_config
rl_config.useA85=0
from xml.sax.saxutils import escape
root=Path('publish');root.mkdir(exist_ok=True)
data=Path('schedules');data.mkdir(exist_ok=True)
src=zipfile.ZipFile(rep/'Workshop/SnapPanel-Workshop.zip')
items=json.loads(Path('items.json').read_text())
bank=json.loads(Path('geometry.json').read_text())
site='https://robgrady.github.io/snappanel/'
git='https://github.com/robgrady/snappanel/releases/download/'
cloud=git+'flightdeck-h1/'
def table(b):return list(csv.reader(io.StringIO(b.decode('utf-8-sig'))))
def dump(rows):
    s=io.StringIO()
    csv.writer(s,lineterminator='\n').writerows(rows)
    return s.getvalue().encode('utf-8-sig')
def fmt(v):return f'{float(v):.1f}'.removesuffix('.0')
def header(m):return 'F-14B / B(U)' if len(m['use'])==2 else ('F-14B(U)' if 'BU' in m['use'] else 'F-14B')
def book(title,sheets):
    out=io.BytesIO()
    b=xlsxwriter.Workbook(out,{'in_memory':True,'strings_to_urls':False,'strings_to_formulas':False})
    b.set_properties({'title':title,'author':'SnapPanel'})
    def sty(bg,fg,bold=False,size=10):return b.add_format(dict(font_name='Calibri',font_size=size,font_color=fg,bg_color=bg,text_wrap=True,valign='vcenter',bold=bold,indent=1))
    big=sty('#112F36','#FFFFFF',True,14);head=sty('#006859','#FFFFFF',True)
    caution=sty('#FFF0DA','#774319')
    cells=[sty(bg,'#153A3D') for bg in ['#EFF5F2','#FFFFFF']]
    for name,rows,note in sheets:
        s=b.add_worksheet(name);s.set_tab_color('#007B6C');s.hide_gridlines(2);s.set_landscape();s.fit_to_pages(1,0);s.set_paper(9)
        s.set_footer('&LSnapPanel   /   Simulator fit prototype&R&P / &N')
        n=len(rows[0]);s.merge_range(0,0,0,n-1,title+'    /    '+name,big)
        s.merge_range(1,0,1,n-1,note,caution)
        s.set_row(0,33);s.set_row(1,36);s.set_row(2,31)
        widths=[]
        for j in range(n):
            w=min(54,max(12,max(len(str(row[j])) for row in rows)+5))
            if rows[0][j] in ['Qty','Count','Print qty']:w=11
            s.set_column(j,j,w);widths.append(w)
        s.write_row(2,0,rows[0],head)
        for k,row in enumerate(rows[1:],3):
            assert len(row)==n,(name,len(row),n)
            vals=[int(x) if rows[0][i] in ['Qty','Count','Print qty'] and str(x).isdigit() else x for i,x in enumerate(row)]
            for i,x in enumerate(vals):
                if isinstance(x,str) and x.startswith('https://'):s.write_url(k,i,x,string='Source link')
                else:s.write(k,i,x,cells[k%2])
            s.set_row(k,min(162,max(28,16*max(math.ceil(len(str(x))/(widths[i]*.83)) for i,x in enumerate(row) if not str(x).startswith('https://'))+5)))
        if len(rows)>1:s.autofilter(2,0,len(rows)+1,n-1)
        s.freeze_panes(3,1);s.repeat_rows(0,2);s.print_area(0,0,len(rows)+1,n-1)
    b.close();return out.getvalue()
hardware=['Route','Qty','Item','Reference / use','Source']
wire=['Board','Ref','Terminal','Color','SP24 input','SP24 output','Panel contact','Rig target','Status']
def electrical(k,p):
    def read(n):return table(src.read('modules/'+k+'/'+n+'.csv'))
    opts=[['Route','Ref','Function','Implementation','Destination','Status']]
    if p.get('original'):
        pads=read('Pads')
        purchase=[hardware]+[r for r in read('BOM')[1:] if not any(a in r[2] for a in ['3 mm face','retention set','Insulated back carrier','M3 standoff','3 mm rail pad','Hardware B stud'])]
        out=read('Outputs')
        for r in out[1:]:
            opts.append([r[0],r[1],r[2],r[3]+' / '+(r[4] if k!='hsd' or r[1]!='C01' else 'H1 aperture'),r[5]+' · '+r[6],'Verify'])
        if k=='hsd':
            purchase=[q for q in purchase if not any(t in str(q) for t in ['126 × 140','126 x 140','mask','display bezel','light baffle'])]
        for r in purchase[1:]:
            if 'LCD with controller' in r[2]:
                r[2]='Video source, controller, display, native supply and cable. Donor size pending'
                r[3]+=' · verify the image and body separately'
                r[4]=''
        if k=='hsd':
            purchase+=[['Physical',1,'Video source, display, controller and native supply','R23B · raster still required','']]
        return pads,purchase,opts
    # New input names are per-module trial nets. No silent reuse of W2 pins.
    pads=[wire];purchase=[hardware];nets={};pos=0
    for i,c in enumerate(p['controls']):
        ref='C%02d'%(i+1);t=c['t'];n=c['n']
        if t in ('screen','dial','green','counter','lamp','bank','fault','light','scale','tape','wheels','surface') or k=='rio-bu-right' and 'blank' in n:
            if c['s']=='BLANK' or 'cover' in n.lower():
                opts.append(['Passive',ref,n,'Cover only','No connection','Unpowered']);continue
            if t in ('light','lamp','bank'):
                labels=c['s'].replace(',','|').split('|') if t!='light' else [n]
                for j,l in enumerate(labels):
                    if l.strip():opts.append(['Core',ref,l,'Isolated lamp output',k+'-L'+str(i+1)+'.'+str(j+1),'Driver pending'])
                purchase.append(['Output',sum(bool(v.strip()) for v in labels),'Diffuser and independently driven indicator',ref,''])
                if k!='b-acm' or n not in ['GUN RATE','SW COOL','MSL PREP','MODE / STP','Master caution']:continue
                t='push'
            else:
                for path in ['Screen','Physical']:
                    label='Native video + separate supply' if path=='Screen' or t=='screen' or c['s'] in ['RWR','TID','ATT'] else 'Driver and measured mechanism'
                    opts.append([path,ref,n,label,k+'-'+ref,'Select donor and interface'])
                    purchase.append([path,1,label+' · '+n,ref,''])
                continue
        rot=t in ('silver','selector','knob','star','wheel','dual')
        if rot and pos%8>4:pos=math.ceil(pos/8)*8
        b=pos//24;ix=pos%24
        endpoints=[('A','White'),('C','Black'),('B','Blue')] if rot else [('NO','White'),('COM','Black')]
        for off,(pin,clr) in enumerate(endpoints):
            j=ix+off
            nets[(b,j)]=[ref,pin,clr,k.upper()+'-'+ref+'-'+pin]
        purchase.append(['Inputs',1,'Incremental encoder with A, B and common' if rot else 'Two-contact switch or dry contact substitute',ref+' · '+n,''])
        pos+=4 if rot else 2
    # Keep the Z bank isolated on a side rail, even on high-count modules.
    per=2 if p['region'] in ('L','R') else 3
    ports=math.ceil(pos/8);boards=math.ceil(ports/per)
    if boards:
        purchase.append(['Inputs',len(nets),'Labeled control lead, board tail and host conductor','Measure on rig with service slack',''])
        purchase.append(['Inputs',ports,'Matched key, strain relief and ID label set','Verify the mated pair unpowered',''])
        purchase.append(['Inputs',1,'Solder, flux and insulation','Bench stock',''])
        purchase.append(['Shared',math.ceil(sum(a[1] not in ('COM','C') for a in nets.values())/32),'32-input controller allocation estimate','Assign local contact names to the existing rig controller before connection',''])

    for b in range(boards):
        for j in range(24):
            a='XYZ'[j//8]+str(j%8+1)
            idx=b*per*8+j
            ref,term,clr,dest=nets.get(divmod(idx,24),['—','OPEN','—','—']) if j<per*8 else ['—','OPEN','—','—']
            n=b*per+j//8 if j<per*8 else ports
            pads.append([b+1,ref,term,clr,'J1.'+a,'J2.'+a,('D8-'+chr(65+n)+' · '+str(j%8+1)) if n<ports else '—',dest,'Leave open' if term=='OPEN' else 'Proposed net'])
    if boards:
        purchase.extend([['Inputs',boards,'Soldered SP24-A passive board','Remote if no seat',site+'pcb/'],['Inputs',ports,'WAGO 231-608 panel plug','D8 sets',''],['Inputs',ports,'WAGO 231-108/037-000 keyed mate','Rig side','']])
    return pads,purchase,opts

def cases(k,p):
    kit=Path('hsd/kit')
    title=header(p)+'    /    '+p['station']+'    /    '+k.upper()
    rev='H1' if k=='hsd' else 'T1'
    pins,buy,outputs=electrical(k,p)
    values=[['Reference','Qty','Part','Outline (mm)','Z depth (mm)','PLA each (g)','Purpose','File ID']]
    pathlist={}
    slicing=[['ID','Estimated PLA (g)','Orca estimate','Profile','Status']]
    if k=='hsd':
        sl={r[0].split('.')[0]:r for r in table((kit/'Slicing.csv').read_bytes())[1:]}
        for r in table((kit/'Parts.csv').read_bytes())[1:]:
            values.append([r[0][:2],r[1],r[0][3:],' × '.join(r[2:4]),r[4],sl[r[0]][5],r[-1],r[0]])
            slicing.append([r[0],sl[r[0]][5],sl[r[0]][6],sl[r[0]][1],'Toolpath only'])
        count=sum(int(v[1]) for v in values[1:])
        assert count==22
        bench=[[4,'M2.5 × 30 mm and matching nuts','02 to 15 and 16. Measure head and nut engagement.'],[4,'M2 × 10 mm and nuts','04 and 05. Verify the head fits the rim.'],[4,'M3 × 10 mm panel screws','Trial only. Match length to the host threads.'],[4,'M3 × 55 mm insulated standoffs and bases','Supported bench plate'],[2,'M3 × 18 mm insulated sets','Optional SP24-A gauge with 17'],[1,'124 × 138 × 8 mm card, R15 corners','Maximum gauge envelope. Keep cable opening clear.']]
    else:
        count=len(p['pieces'])
        for a in p['pieces']:
            sig=a['shape'];id=a['code'];geo=bank[sig];xx,yy=zip(*geo['paths'][0])
            sl=json.loads(Path('slices',sig+'-OrcaSlicer.json').read_text());assert sl['ok']
            pathlist.setdefault(sig,id)
            values.append([id.split('-')[0],1,id.split('-',1)[1],fmt(max(xx)-min(xx))+' × '+fmt(max(yy)-min(yy)),fmt(geo['d']),sl['grams'],a['role'],pathlist[sig]])
            if pathlist[sig]==id:slicing.append([id,sl['grams'],sl['time'],'A1 / 0.4 mm','Toolpath only'])
        bench=[[4,'M3 × 45 mm screw, washers and locknut','Trial stack through carrier, 28 mm spacer, bridge and 3 mm support. Check grip.']]
        if p['pcb']:bench.append([2,'M3 × 18 mm insulated fixings','Optional 80 mm SP24-A supports. Confirm length.'])
        if p['mounts']:bench.append([4,'Wing, stud, receptacle and retention set','Check wing and rail interface separately before combining with bridge.'])
        n=sum(1 for a in p['pieces'] if a['code'].endswith('Pointer-1'))
        if n:bench.append([n,'2 mm pivot, washers and removable stops','Trial loose needles only. Size to measured stack.'])
    grams=sum(int(v[1])*float(v[5]) for v in values[1:])
    bench+=[[math.ceil(grams*1.2/10)*10,'PLA allowance in grams','Includes 20% margin rounded up to 10 g.'],[1,'Removable low-tack mounting film','Retain loose static parts for review. Keep moving faces free.']]
    bom=[hardware]+[['Bench',n,label,desc,''] for n,label,desc in bench]+buy[1:]
    if not p.get('original'):
        for row in outputs[1:]:
            group,ref,name,method,dest,_=row
            if group=='Passive':continue
            if 'Native video' in method:
                row[3]='Video feed to matched controller, native display cable and supply'
                row[4]=dest+' / VIDEO · size behind opening still to verify'
            if 'Driver and measured' in method:
                c=p['controls'][int(ref[1:])-1]
                if c['t']=='dial':
                    n=sum(s['code'].startswith(ref+'-Pointer') for s in p['pieces']) or 1
                    row[3]='Position driver to actuator signal. Native supply and return on driver loom. Verify stops.'
                    row[4]=', '.join(dest+'-P'+str(i+1) for i in range(n))
                    bom.extend([['Physical',n,'Low-travel position actuator, shaft coupling and independently supported pivot',ref+' · verify coaxial stacks and travel',''],['Physical',n,'Position driver channel and actuator lead',ref,'']])
                else:
                    row[3]='Readout driver to digit or tape mechanism. Native power and return. Verify range.'
                    row[4]=dest+' / readout bus pending donor'
                    bom.append(['Physical',1,'Independent readout driver harness and measured bracket',ref,''])
        lamps=sum(1 for r in outputs[1:] if r[0]=='Core')
        if lamps:bom.append(['Output',lamps,'Isolated indicator driver channel with matched current limit','One dedicated pair per lamp. Verify forward voltage and current.',''])
    code=rev+'-'+k
    p['trial']=dict(count=count,grams=round(grams),code=code,boards=len(set(str(r[0]) for r in pins[1:] if str(r[0]).isdigit())))
    ctrls=[['Ref','Name','Type','X mm','Y mm','Opening mm','Test']]
    for i,c in enumerate(p['controls']):
        ctrls.append(['C%02d'%(i+1),c['n'],c['t'],fmt(c['x']),fmt(c['y']),' × '.join(map(fmt,c['hole'])),'Pending'])
    cuts=[['ID','X mm','Y mm','Diameter mm']]+[['H'+str(i+1),fmt(x),fmt(y),3.5] for i,(x,y) in enumerate(p['fix'])]
    if k=='hsd':cuts+=[['Tie',x,y,2.9] for x in [32,157] for y in [9,152]]+[['Legend',x,y,2.4] for x,y in [(12,45),(14,65),(177,45),(175,65)]]
    sheets=[('BOM',bom,'Start with Bench only. All other rows are candidates. Choose one display route per device. Never combine alternative quantities.'),
            ('Printed',values,'One complete set. The same file ID can occur more than once. Print each listed quantity. Use STL or 3MF, once per piece.'),
            ('Controls',ctrls,'Top-left datum seen from the crew, X right and Y down. All measurements are provisional.'),
            ('Mount',cuts,'Confirm the actual-size template scale and rear clearance first.'),
            ('Wiring',pins,'Passive contacts only. Read panel pin numbers on the keyed face. Match numbers on the facing mate. Verify the controller before connecting.'),
            ('Outputs',outputs,'Display video and drivers need their own interfaces. Do not source power from SP24-A signal pins.'),
            ('Slicing',slicing,'Generic PLA, 0.2 mm layers. Estimates apply to one copy of a unique shape. No physical trial recorded.')]
    (data/(code+'.xlsx')).write_bytes(book(title,sheets))
    (data/(code+'.csv')).write_bytes(dump(bom))
    folder=Path('docs')/code;folder.mkdir(exist_ok=True,parents=True)
    for name,rows,note in sheets:(folder/(name+'.csv')).write_bytes(dump(rows))
    for choice in ['Screen','Physical']:
        (folder/('BOM-'+choice+'.csv')).write_bytes(dump([r for r in bom if r[0] not in (['Screen'] if choice=='Physical' else ['Physical'])]))
        (folder/('Wiring-'+choice+'.csv')).write_bytes(dump([r for r in outputs if r[0] in ['Route','Core',choice,'Passive']]))
    if p.get('original'):
        for file in ['Lighting','Cut-list','Calibration','Tests']:
            entry='modules/'+k+'/'+file+'.csv'
            if entry in src.namelist():(folder/(file+'.csv')).write_bytes(src.read(entry))
    if not p.get('original'):
        (folder/'Cut-list.csv').write_bytes(dump([['Board','Ref','Terminal','Color','Pin','Panel to J1 mm','J2 to plug mm','Harness mm','Gauge','Measured']]+[[*r[:4],r[6],'','','','','']for r in pins[1:] if r[2]!='OPEN']))
        (folder/'Tests.csv').write_bytes(dump([['Check','Result','Observed','Evidence','Retest']]+[[r,'Pending','','',''] for r in ['Compare legends and layout with reference','Check actual size paper outline','Trial fit mounting screws and spacers','Gauge device and socket clearances','Verify J1 to J2 to plug continuity unpowered','Check all OPEN positions, isolation and keying','Assign named host nets','Verify readout travel and protected output loads','Seat, HOTAS sweep, fold and egress','DCS mapping and disconnect recovery']]))
    if k=='hsd':
        (folder/'Read-first.txt').write_text('Use H1 throughout. W2 plug assignments are retained by function only. Do not use a W2 cutout, device spacing or lead length. Check the 124 x 138 x 8 mm dummy screen and 6.4 mm knob pockets.\n')
    else:
        coords=[['Piece','File ID','X mm','Y mm','Z mm','Clockwise deg']]+[[q['code'],pathlist[q['shape']],round(q['x'],2),round(q['y'],2),q['z'],q['angle']] for q in p['pieces']]
        (folder/'Assembly.csv').write_bytes(dump(coords))
        (folder/'Read-first.txt').write_text('One set uses the Printed.csv rows, even if a file ID repeats. STEP local Y is upwards. Rotate clockwise, then translate by X, negative Y and Z from Assembly.csv. STL and 3MF are at the bed datum. Slicer estimates do not validate fit.\n')
    if not k=='hsd':
        w,h=p['w'],p['h'];ink=Canvas(str(folder/'Legends.pdf'),pagesize=((w+24)*mm,(h+38)*mm),invariant=1)
        ink.setTitle(title+' | Cut-apart artwork')
        ink.setFont('Helvetica-Bold',9)
        ink.drawString(12*mm,(h+29)*mm,'SnapPanel  /  '+code+'   /   100%')
        ink.drawImage(str(Path('ink')/(k+'.png')),12*mm,22*mm,w*mm,h*mm,mask='auto')
        ink.setLineWidth(.28*mm);ink.line(12*mm,16*mm,62*mm,16*mm)
        for x in (12,62):ink.line(x*mm,15*mm,x*mm,17*mm)
        ink.setFont('Helvetica',7);ink.drawString(12*mm,10*mm,'50 mm check. Trim labels separately.')
        ink.drawString(12*mm,6*mm,'Use CAD for cutouts. Sample indications only.')
        ink.showPage();ink.save()
    guide(k,p,folder,ctrls,pins,outputs)
    return pathlist


def guide(k,p,folder,controls,pads,outputs):
    hsd=k=='hsd';ident=p['trial']['code'];w,h=p['w'],p['h']
    outline=p['shape'] if hsd else p['perimeter']
    c=Canvas(str(folder/'Guide.pdf'),pagesize=(210*mm,297*mm),invariant=1)
    c.setTitle(ident+' | '+p['name'])
    dark='#12353a';teal='#006756';sub='#405e60';paper='#eef6f3';rust='#945225';white='#ffffff'
    def txt(x,y,s,f=10,ink=dark,b=False,limit=183,center=False):
        a='Helvetica-Bold' if b else 'Helvetica'
        s=str(s).replace('→','to').replace('←','L').replace('↑','U').replace('↓','D').replace('Ø','dia. ').replace('−','-').replace('▌','I').replace('◀','<').replace('▶','>')
        c.setFont(a,min(f,limit*mm*f/max(.1,stringWidth(s,a,f))))
        c.setFillColor(HexColor(ink));(c.drawCentredString if center else c.drawString)(x*mm,(297-y)*mm,s)
    def para(x,y,s,width=164,f=10):
        for l in simpleSplit(s,'Helvetica',f,width*mm):txt(x,y,l,f,sub);y+=4.55
        return y
    def rect(x,y,w,h,fill=paper):
        c.setFillColor(HexColor(fill));c.rect(x*mm,(297-y-h)*mm,w*mm,h*mm,fill=1,stroke=0)
    def link(x,y,l,url):
        txt(x,y,l,9,teal,True,80)
        c.linkURL(url,(x*mm,(296-y)*mm,(x+74)*mm,(302-y)*mm),relative=0)
    def top(label):
        rect(0,0,210,14,dark);txt(12,9,'SNAPPANEL    /    '+header(p)+'    /    '+p['station'].upper()+'     /     '+ident.upper(),10,white,True)
        txt(12,27,label,20,dark,True)
        txt(12,287,'SIMULATOR ONLY     /     UNPOWERED FIT STUDY      •      VERIFY BEFORE FABRICATION',8,sub,True)
        txt(192,287,str(c.getPageNumber()),10,teal,True)
    def draw(cx,cy,u,legend=False):
        c.saveState();c.translate((cx-w*u/2)*mm,(297-cy+h*u/2)*mm);c.scale(mm*u,-mm*u)
        c.setStrokeColor(HexColor(dark));c.setLineWidth(.23)
        a=c.beginPath();a.moveTo(*outline[0])
        for v in outline[1:]:a.lineTo(*v)
        a.close();c.setFillColor(HexColor(paper if not legend else white));c.drawPath(a,stroke=1,fill=1)
        for row in table((folder/'Mount.csv').read_bytes())[1:]:
            _,x,y,d=row;c.circle(float(x),float(y),float(d)/2,stroke=1,fill=0)
        for i,q in enumerate(p['controls']):
            x,y=q['x'],q['y'];a=q['hole']
            c.setFillColor(HexColor(white))
            if len(a)==1:c.circle(x,y,a[0]/2,stroke=1,fill=1)
            elif hsd:c.roundRect(x-a[0]/2,y-a[1]/2,a[0],a[1],17,stroke=1,fill=1)
            else:c.rect(x-a[0]/2,y-a[1]/2,*a,stroke=1,fill=1)
            if not legend:
                c.saveState();c.scale(1,-1)
                c.setFillColor(HexColor(teal));c.setFont('Helvetica-Bold',min(5,a[0]*.45));c.drawCentredString(x, -y-.65,'%02d'%(i+1));c.restoreState()
        c.restoreState()
    top(p['name']);txt(12,36,f"{fmt(w)} mm × {fmt(h)} mm    /    {p['trial']['count']} printed pieces    /    about {p['trial']['grams']} g PLA before waste",11,teal,True)
    draw(62,100,min(98/w,102/h))
    txt(120,52,'01   Check the first article',12,dark,True,76)
    para(120,61,'Use a caliper, square, deburring tool and matching drivers. Check the 50 mm scale at the back of this guide. Fit a paper outline before printing. The numbered openings correspond to Controls.csv.',73)
    txt(120,109,'02   Print the carrier',12,dark,True,76)
    para(120,117,('Print 01 and the smaller 04 plate first. Check the tapered sides and M2 holes.' if hsd else 'Print A01 and one P01 spacer first. Measure the four holes against Mount.csv.')+' Use PLA, a 0.4 mm nozzle and 0.2 mm layers as a starting point. Print one format only.',74)
    pos=165
    def step(t,s):
        nonlocal pos
        txt(12,pos,t,12,dark,True);pos=para(12,pos+7,s,184)+6
    if hsd:
        step('03   Assemble the left and right controls','Fit 04 and 05 with four M2 screws. Seat the three 09 collars. Offer the 10 spindles from behind. Place HDG 06 above BRT 07 on the left and CRS 08 at upper right. Check free travel with a finger on each neighboring control.')
        step('04   Fit TEST and the BIT witness','Fit 11 around 12 below CRS. Insert 14 into 13 below TEST. The white sectors represent a fault. The printed parts have no electrical return mechanism. Hold the parts with removable film for this trial.')
        step('05   Assemble the screen stack','Set 02 above 01 and register the 03 mask inside the aperture. Place the 124 × 138 × 8 mm display gauge behind it. Fit 15 around the gauge, slot down. Add 16. Use four M2.5 tie screws. Check the screen edges and cable opening.')
        step('06   Offer up the board','Use the two 17 posts under the unpowered SP24-A gauge. Check that no insulated screw head bears against the display. Four independent M3 supports hold the unit below the VDI. Check stick clearance before drilling.')
    else:
        names=', '.join(r[0]+' '+r[1] for r in controls[1:4])
        step('03   Populate the face',names+'. Use Printed.csv to match each reference. Start at the face and follow the layer order in Assembly.csv. Insert backers from the rear. Slip collars over stems before seating caps. Use low-tack film to retain static samples.')
        ts=set(q['t'] for q in p['controls'])
        step('04   Check the moving or optical parts',('Set each scale in its barrel and seat the flange and retaining ring. Confirm the index. Trial separate pointers on a 2 mm pin with washers where supplied. Test both stops.' if 'dial' in ts else 'Register each window or guard over its own cutout. Test finger access, neighboring controls and return travel. Substitute a measured donor for a working switch or display.')+' Verify legend orientation from the normal eye point.')
        step('05   Trial the rear bridge','Align A02 with the carrier and the four P spacers. Test the M3 stack on a separately supported bench plate. Keep long devices clear of the bridge. '+('Use the two M posts for a passive SP24-A gauge. Fit extra boards remotely.' if p.get('pcb') else 'Use a separate remote board carrier if wired.'))
        step('06   Check the installation','Use the expanded model to compare front and rear faces. Check access for every nut and cable, then hold the assembly at the proposed location. Stop on any interference. Keep the beam intact and both exits clear.')
    assert pos<283,(k,pos)
    link(12,277,'Open the expanded model',site+'flight/#'+k);link(118,277,'Cockpit reference',p['source'])
    c.showPage()
    top('Connections and acceptance')
    txt(12,38,'07   Choose a route before buying parts',12,teal,True)
    para(12,46,'The printed assembly is a passive test. For a screen use the measured image area, controller and its own supply. For a physical instrument check the scale, shaft and driver. A video scope still needs a screen. Use only one BOM option for each readout.',184)
    txt(12,72,'08   Map one signal at a time',12,teal,True)
    for i,s in enumerate(['Control','SP24-A  J1','SP24-A  J2','WAGO 231','Rig input']):
        rect(12+i*37,79,34,14)
        txt(29+i*37,88,s,9,dark,True,32,True)
        if i:txt(10.5+i*37,88,'>',10,teal,True,4,True)
    rows=[r for r in pads[1:] if r[2]!='OPEN']
    if rows:
        para(12,101,'With everything disconnected, meter each signal to its return. Solder to J1, inspect both sides, verify the J2 path, then attach the keyed panel plug. Read the facing host by pin number. Leave OPEN pads empty. Measure each wire with service slack before cutting.',184)
        for i,r in enumerate(rows[:13 if hsd else 9]):
            y=122+5*i
            if not i%2:rect(12,y-4,182,5)
            for x,v,lim in zip([14,30,64,92,116,141,167],[r[1],r[2],r[3],r[4],r[5],r[6],r[7]],[14,31,25,22,22,24,25]):txt(x,y,v,8,dark,False,lim)
        txt(12,185,f'{len(rows)} assigned paths. Use the complete Wiring.csv including returns and open pins.',9,teal,True)
    else:
        para(12,107,'No passive control path is assigned here. Omit the input harness. Use Outputs.csv for the selected display or indicators. An unused contact must stay open.',180)
    pos=199
    step('09   Check before connecting','Install no electronics until the donor, protection and controller are confirmed. Keep native video, lighting and driver supplies separate. Check continuity end to end and isolation from adjacent pins and metalwork. Disconnect on any mismatch.')
    step('10   Record results separately','Test one input or indication at a time on a protected bench after electrical review. Compare endpoints, direction, startup and reconnect with the selected simulator build. Check glare, reach, stick and throttle travel and entry on both sides. Log the rig and revision. No bench or simulator pass is claimed.')
    if hsd:para(12,255,'HDG moves the reference bug. CRS moves the course. BRT controls brightness. TEST and clockwise BIT reset are separate inputs. Drive the white flag separately from the reset switch.',184,9)
    else:para(12,258,'The release preserves provisional host names or uses local nets. Resolve each controller binding before power. Additional card bodies, latch geometry and harness lengths depend on the installation.',183,9)
    link(12,277,'Record fit and wiring feedback','https://github.com/robgrady/snappanel/issues/new?title='+ident+'%20fit%20review')
    c.showPage()
    W,H=max(w+30,210),max(h+70,297)
    c.setPageSize((W*mm,H*mm));c.saveState();c.translate(0,(H-297)*mm)
    txt(12,15,ident.upper()+'    /    1:1 bench pattern',15,teal,True)
    txt(12,24,'Print at 100%. Check the scale. The outer contour is an envelope. Use the CAD for radii and final edges.',9,sub,False,W-25)
    draw(W/2,h/2+33,1,True)
    c.setLineWidth(.32*mm);c.setStrokeColor(HexColor(dark));y=(297-46-h)*mm
    c.line(15*mm,y,65*mm,y)
    for x in (15,65):c.line(x*mm,y-5,x*mm,y+5)
    txt(71,47+h,'50 mm    /    TOP edge above',10,dark,True)
    if hsd:
        for i,(a,b) in enumerate([('HDG','BRT'),('CRS','TEST')]):
            x=57+45*i;rect(x,223,15,24,dark);txt(x+7.5,233,a,8,white,True,13,True);txt(x+7.5,239,b,8,white,True,13,True)
            c.setStrokeColor(HexColor(white));c.line((x+1)*mm,62*mm,(x+14)*mm,62*mm)
        txt(15,260,'Cut the two legend samples separately. Punch fastener holes from the printed plates.',9,sub)
    c.restoreState();c.showPage();c.save()
def phantom(folder):
    content=json.loads((here.parent/'phantom/r2/assemblies.json').read_text())
    roster=[]
    for m in content:
        k=m['key'];stem=k+'-R4'
        kit=folder/(stem+'.zip')
        with zipfile.ZipFile(kit) as zip:
            def read(n):return table(zip.read(stem+'/'+n+'.csv'))
            hardware4=read('Mount-BOM');print4=read('Parts');connections=read('Connections-R2')
            assert zip.read(stem+'/Start-here.pdf').startswith(b'%PDF')
            public=here/'data/guides'
            public.mkdir(exist_ok=True,parents=True)
            (public/(k+'.pdf')).write_bytes(zip.read(stem+'/Start-here.pdf'))
            for r in print4[1:]:
                assert hashlib.sha256(zip.read(stem+'/'+r[2])).hexdigest()==r[-1]
            assert zip.testzip() is None
        purchases=[hardware]+[r for r in m['bom'] if not ('WAGO 231-' in r[2] or '3 mm face' in r[2] or 'standoff' in r[2] or 'carrier + coded' in r[2] or 'retention set' in r[2])]
        with zipfile.ZipFile(kit) as bundle:
            ports=table(bundle.read(stem+'/Port-map.csv'))
        sheets=[('Ports',ports,'R4 service ports. Use the matching keyed pair. Keep signal and supply looms separate.'),
            ('Mount',hardware4,'Use the R4 mounting hardware. Choose local or remote. Purchase one matched WAGO pair per port. Keep the two mounting routes separate.'),
            ('Print list',print4,'Counts include alternative and optional trial pieces. Check Use before printing. Use the R4 ZIP as the geometry source.'),
            ('Electronics',purchases,'Earlier device planning only. Resolve against R4. Choose Screen or Physical per output. Do not count the same hardware twice. Clock builders should consult the Waltham kit.'),
            ('Connections',connections,'Reference wiring. Match numbered terminals. Verify donor, board, host, keying and installation unpowered.')]
        (data/(k+'.xlsx')).write_bytes(book('F-4E    /    '+k+'    /    '+m['name'],sheets))
        merged=[hardware]+[[a,b,c,d,'']for a,b,c,d in hardware4[1:]]+purchases[1:]+[['Print / '+r[4],r[3],r[2],r[1],'']for r in print4[1:]]
        (data/(k+'.csv')).write_bytes(dump(merged))
        roster.append(dict(key=k,name=m['name'],station='WSO' if k.startswith('WS-') else 'Pilot',region=m['region'],variant=m.get('variant','See R4'),count=len(print4)-1,hash=hashlib.sha256(kit.read_bytes()).hexdigest()))
    Path('phantom.json').write_text(json.dumps(roster))
    print(len(roster),'F-4E manifests checked')
def build():
    for k,p in items.items():
        if k=='vdi':continue
        pathlist=cases(k,p)
        if not pathlist and k!='hsd':raise ValueError(k)
        p['index']=pathlist
    Path('cards.json').write_text(json.dumps(items,separators=(',',':')))
    print('Schedules generated')
if __name__=='__main__':
    build()
    phantom(Path(sys.argv[1]))
