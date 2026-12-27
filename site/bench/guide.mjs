// Dimensions in mm from the integrated R3.7 pivot axis.
export const base='https://robgrady.github.io/snappanel/', codes=['VP-04','HG-02']
export const front=[.32,-.88,.56],above=[.22,-.55,1],plan=[0,-.001,1]
export const ports={
 'VP-04':{'D8-A':{x:0,y:0,d:1,board:'L',pins:['ROLL up','ROLL common','ROLL down',null,'PITCH up','PITCH common','PITCH down',null],to:['D21','D21 return','D22',null,'D23','D23 return','D24',null]}},
 'HG-02':{
 'D8-A':{x:-44,y:-18,d:1,board:'R',pins:['HIGH A','HIGH common','HIGH B',null,'LOW A','LOW common','LOW B',null],to:['D25','D25 return','D26',null,'D27','D27 return','D28',null]},
 'D8-B':{x:44,y:-18,d:1,board:'R-EXT',pins:['MODE A','MODE common','MODE B',null,'BAND up','BAND return','TEST NO','TEST return'],to:['D25','D25 return','D26',null,'D27','D27 return','D28','D28 return']},
 A6:{x:0,y:18,d:-1,board:'R',pins:['VOL high','VOL wiper','VOL low',null,null,null],to:['AX5 +5 V','AX5 wiper','AX5 return',null,null,null]}
 }}
export function guide(kit){
 const code=kit.code,hg=code==='HG-02',bay=hg?'RO5':'LO4',tray=hg?'SP12-Tray':'06_WAGO_tray'
 const sites=Object.entries(ports[code]),steps=[],S=['wingL','wingR','face','s0','s1','s2','s3'],C=kit.controls.flatMap(c=>[c.ref,c.ref+'cap'])
 const panel=[...S,...C],mounts=['m0','m1','m2','m3'],baseParts=['bars','tray',...mounts]
 const ins=(k,p)=>p.pins.flatMap((v,i)=>v?[k+(i+1)]:[])
 const halves=(k,p)=>[k+'host',k+'plug',...ins(k,p),k+'out']
 const ties=k=>hg?[k+'band',k+'panel',k+'rig']:[k+'panel',k+'rig']
 const allPairs=sites.flatMap(([k,p])=>[...halves(k,p),...ties(k)])
 const bed=[...baseParts,...allPairs,...(hg?['trunk']:[])],full=[...bed,"rails",...panel],studs=['t0','t1','t2','t3']
 let chapter='Prepare the bench',feature='SP-01',part=code,stage='Bench'
 function add(title,item,action,check,show,hot,center,span,dir=above,delta=[0,0,18],options={}){
  steps.push({id:steps.length+1,title,item,action,check,chapter,feature,part,stage,show:[...show],hot:[hot].flat(),center,span,dir,delta,...options})
 }
 add('Meet the '+(hg?'TACAN':'autopilot')+' panel',code+'  /  '+bay+'  ·  12 rows','Disconnect USB and DC. Secure the empty bay against movement. Support the panel independently. Open Parts for tools, hardware and print files.','The face and wings travel together. The '+tray+' stays on the two host bars.',full,panel,[0,0,111],205,[.43,-.83,.6],[0,0,45],{overview:true})
 part='SP-Stud-Check';stage='Print'
 add('Print the clearance gauge','1 × SP-Stud-Check','Print flat at 100% with labels up. Start with PLA, a 0.4 mm nozzle, 0.2 mm layers, three walls and no supports. Use the same settings for the wings.','Cool, then check 108 × 28 mm and 3 mm thickness. Clear stray strands. Reject a flared first layer.',['gauge'],[],[0,0,2],126,plan,[0,0,0],{file:'gauge'})
 add('Find a free fit','Stud and calipers','Measure the stud and cup. With the relief down try 6.9 mm first. Compare 6.7 and 7.1 mm. The 6.5 mm hole is a reference. Record the actual sizes.','Look for free insertion, turning and release without shifting the gauge. Never flare a cup into a print.',['gauge','probe'],'probe',[-9,-3,4],65,above,[0,0,15],{at:[-9,-3,3]})
 add('Try the thread on the coupon','M3 tap  ·  1 trial screw','Secure the coupon. Test the M3 tap in the 2.5 mm TAP pilot. Check the screw slides through the separate 3.5 mm M3 hole. Try the thread by hand.','Stop for a crack or stripped thread. The two small holes have different jobs.',['gauge','coupon'],'coupon',[35,-3,4],47,above,[0,0,11],{at:[27,-3,3]})
 part=code+' + SP12-Wing'
 add('Print one face and two wings',code+'-Kit.3mf  ·  3 pieces','For a 6.9 mm fit use the grouped plate once. For 6.7 or 7.1 mm use the loose face plus two matching loose SP12 wings instead. Face up, reliefs down.','Count one 122 mm wide face and two 3 mm thick wings. Both wings match the bore you tested.',S.slice(0,3),['wingL','wingR'],[0,0,118],195,plan,[0,0,0],{file:'plate',spread:1})
 chapter='Build the panel';stage='Bench';part='SP12-Wing'
 add('Prepare the two wings','4 × 2.5 mm pilots  ·  M3 tap','Tap the two small inner pilots on each supported wing. Turn one wing 180° on the bench so the large holes face outward. Keep the reliefs underneath.','The assembled span is 149 mm. Check for cracked edges or loose plastic.',['wingL','wingR'],'wingL',[0,0,117],185,above,[-15,0,0],{at:[-57,42.86,118]})
 part=code
 add('Lower the face onto the wings','1 × '+code+'  ·  3 mm thick','Read the labels from the pilot side. Align the four clearance holes over the tapped pilots. The large outer holes remain exposed.','Check all four pilots before starting any screw.',S.slice(0,3),'face',[0,0,119],185,above,[0,0,22])
 const corners=[[-1,1,'front left'],[1,-1,'rear right'],[1,1,'front right'],[-1,-1,'rear left']]
 corners.forEach(([sx,sy,pos],i)=>{
  const x=sx*57,y=sy*42.8625
  add('Start the '+pos+' screw','M3 × 6 mm trial  ·  '+(i+1)+' of 4','Pass one low-head screw through the face into the wing. '+(i===3?'Seat all four gradually in diagonal order.':'Start by hand. Leave loose until all four are engaged.'),i===3?'Check flatness. For C1, follow the carrier sheet now. Swap only the front pair to 14 mm with C1.':'The screw engages the wing without lifting an edge.',S.slice(0,i+4),'s'+i,[x,y,125],39,above,[0,0,13],{at:[x,y,121]})
 })
 chapter='Fit the controls'
 const built=[...S]
 for(const c of kit.controls){
  const {ref,x,y,label,bore}=c
  const [kind,proof]={
   S:['Center-off toggle','Both throws open at center. Identify UP and DOWN with a meter.'],
   T:['Maintained toggle','Confirm UP closes and DOWN opens with a meter.'],
   E:['Encoder without push','Check shaft rotation. Identify A, common and B from the component drawing.'],
   B:['Normally open button','The contact closes only while pressed.'],
   P:['10 kΩ linear potentiometer','Mark both ends and the wiper. Check the wiper varies smoothly between ends.']
  }[c.type]
  built.push(ref)
  add('Insert '+label+' from behind',ref+'  ·  '+kind,'Check a prewired part without a locating tab on SP-Fit. Bring the bushing through the '+bore+' mm hole from the back. Guide the wires clear.','Check grip on a 3 mm face. Allow '+c.rear+' mm of rear projection plus the wire bend.',built,ref,[x,y,109],74,[.35,-1,-.53],[0,0,-22],{at:[x,y,118]})
  built.push(ref+'cap')
  add('Secure '+label,ref+'  ·  Supplied retainer'+('PE'.includes(c.type)?' and knob':''),'Hold the body still. Fit the supplied hardware from the front per the component drawing.'+('PE'.includes(c.type)?' Fit a matching knob. See Parts for SP-D6.':' Keep the legend visible.'),proof,built,ref+'cap',[x,y,125],56,above,[0,0,16],{at:[x,y,122]})
 }
 chapter='Wire the panel';feature='SP-03';stage='Inputs'
 for(const [k,p] of sites){
  const {x,y,d,pins,board,to}=p,n=pins.length,b=k+'plug',l=k+'host',dir=[.1*d,-.55*d,1]
  part=code+' '+k
  add('Mark both halves of '+k,(n===8?'231-608  +  231-108/037-000':'231-606  +  231-106/037-000'),'Check SP24-A fit and pads per the PCB sheet. Mark '+bay+' · '+k+'. Male face, tool slots up, pin 1 left. Mirror the female face.','Use distinct physical coding. Reject offset, partial or wrong mates. Keep boards disconnected.',[b,l],l,[x,y,76],80,dir,[0,-20*d,0],{pair:k,off:true,at:[x-d*2.5*(n-1),y,74]})
  const wired=[b]
  pins.forEach((v,i)=>{
   if(!v)return
   const pin=i+1,pad=({'D8-A':'X','D8-B':'Y',A6:'Z'})[k]+pin,px=x+d*5*(i-(n-1)/2),key=k+pin
   wired.push(key)
   add('Connect '+v,k+'  ·  Pin '+pin+'  /  '+n,'Solder '+v+' to J1.'+pad+' and a pigtail to J2.'+pad+'. Clamp its untinned end in WAGO pin '+pin+'. Count from the right at wire entry.','Tug gently. Trace through the matching socket to '+board+' · '+to[i]+'. '+(k==='A6'?'Do not apply voltage.':'Keep the assigned return separate.'),wired,key,[px,y+d*20,77],56,[.19*d,.72*d,1],[0,d*15,0],{pair:k,pin,off:true,at:[px,y+d*24,75]})
  })
  const open=pins.flatMap((v,i)=>v?[]:[i+1]).join(', ')
  add('Trace the '+k+' harness','Host  ·  '+board+'  /  '+bay,'Terminate the matching host leads one at a time using the pin chart. Trace every path with a meter. '+(open?'Leave positions '+open+' open.':'Check every occupied position.'),k==='A6'?'Use the same compatible axis block for all three leads. Check for a swapped wiper or short.':'Check each common. Confirm no unintended connection to another circuit.',[...wired,l,k+'out'],[l,k+'out'],[x,y,76],103,dir,[0,-14*d,0],{pair:k,off:true})
 }
 chapter='Mount the tray';feature='SP-02';part=tray;stage='Print'
 add('Print the host tray','1 × '+tray,'Print flat, guides up, at 100%. '+(hg?'Check the 146 × 110 mm floor and all 26 slots. Each slot measures 4.2 × 2.6 mm.':'Check the 66 × 78 mm floor. The four end slots are for leads. The eight outer slots take bar ties.'),'The floor is 3 mm thick. Pass a spare tie through every slot without forcing it.',['tray'],[],[0,0,69],hg?170:99,plan,[0,0,0],{file:'tray'})
 stage='Bench'
 const loose=['tray']
 for(const [k,{x,d}] of sites){
  const a=ties(k).map(n=>n+'open')
  loose.push(...a)
  add('Thread the '+k+' ties',hg?'3 × low-profile cable ties':'2 × insulated bundle ties','Feed the tails from underneath before fitting the tray. '+(hg?'Use the inner pair for the male housing band and the two end pairs for the leads.':'Use one loop through each end pair. Check your existing single-pair support.'),'Leave the loops open. Keep the heads clear of the support bars and tool slots.',loose,a,[x,0,70],hg?132:100,above,[0,0,-7],{at:[x+(hg?(k==='A6'?19.4:24.2):13),hg?-7*d:32,70]})
 }
 add('Center the tray over the bars','2 × 150 × 10 × 3 mm support bars','Use two secured transverse bars 32 mm apart on center. On R3.7 the bar tops sit 66 mm above the pivot. Set the tray down before closing the rails.',hg?'Aim for 2 mm per side in the 150 mm channel. Verify the 4.3 mm neighbor gap.':'Check that the side slots straddle both bars and the lead ties remain free.',[...loose,'bars'],loose,[0,0,68],180,above,[0,0,18])
 const mounted=[...loose,'bars']
 for(const [i,pos] of ['front left','rear right','front right','rear left'].entries()){
  const x=(i===0||i===3?-1:1)*(hg?(i%2?12:68.5):26),y=i%2?-16:16
  mounted.push('m'+i)
  add('Tie the '+pos+' corner','Bar tie  ·  '+(i+1)+' of 4','Pass the tie through both slots around the bar. '+(i===3?'Seat all four evenly without bowing the tray.':'Leave a little slack to align the other corners.'),i===3?'Press alternate corners. Stop if the tray rocks or touches a spine.':'The loop captures the bar. The tie head clears the connector seat.',mounted,'m'+i,[x,y,66],55,[.44,-.8,.55],[0,0,0],{at:[x,y,70]})
 }
 chapter='Seat the connectors'
 const ready=[...baseParts,...sites.flatMap(([k])=>ties(k).map(t=>t+'open'))]
 for(const [k,p] of sites){
  const {x,y,d}=p,halvesNow=halves(k,p)
  add('Mate '+k+' in your hand',k+'  ·  '+(d<0?'6':'8')+' positions','Check the codes again. Line up the halves above the tray. Support both housings and press them straight together. Do not pull on the wires.','Check full engagement and latch access. Disconnect and correct any offset or resistance.',halvesNow,[k+'host',k+'out'],[x,y,76],95,above,[0,-18*d,0],{pair:k,off:true,at:[x,y,75]})
  ready.push(...halvesNow)
  add('Seat '+k+(k==='A6'?' last':''),k==='A6'?'Center  ·  panel leads aft':(hg?(x<0?'Left':'Right'):'Center')+'  ·  panel leads forward','Lower the mated pair between the open ties. '+(k==='A6'?'This one faces the opposite way. The host wires leave forward.':'Keep the host leads toward the rear edge.'),'The housings sit flat. No lead runs between a housing and the tray.',ready,halvesNow,[x,y,80],110,above,[0,0,27],{at:[x,y,76]})
  for(const t of ties(k)){
   const band=t.endsWith('band'),side=t.endsWith('panel')?'panel':'host'
   const ty=hg?(band?-7:side==='panel'?36:-48)*d:side==='panel'?32:-32
   ready.splice(ready.indexOf(t+'open'),1,t)
   add('Secure the '+(band?'housing':side+' leads'),k+'  ·  '+(band?'Housing band':'Lead tie'),band?'Close the loose band on the solid male housing. Avoid the latch, wire entries and tool slots.':'Close the loop over the insulated '+side+' bundle. Leave a gentle bend and slack at the entries.','Check the head clears its neighbors. Stop for a pinched lead or strained latch. Trim only after checking fit.',ready,t,[x,ty,76],86,above,[0,0,0],{at:[x,ty,band?84:77]})
  }
 }
 add('Check the cable route',hg?'Right console  ·  inboard loom':'Left console  ·  service loop',hg?'On RO5 the route center is 68 mm inboard of the bay center and 23 mm above the bar tops. Take the drop outside the tray. Measure the actual bundle.':'Support both bundles clear of the bars. Leave enough slack to lift the mated pair clear of the tray by hand.',hg?'Measure the side gap. CAD predicts 2.2 mm to a 9 × 7 mm loom. Tie heads and cable bends are unverified.':'Confirm the leads stay clear of the rail and nearby controls. Provide separate restraint if the housing can move.',bed,hg?'trunk':['D8-Apanel','D8-Arig'],[0,0,79],182,above,[0,0,18])
 chapter='Check the fit'
 add('Lower the supported panel',code+'  ·  '+bay,'Support the panel independently. Check the underside as you lower it onto the matching 12-row rails. Keep the leads slack and away from the control bodies.','Measure the smallest gap over the ties. Stop for contact, a trapped lead or a lifted edge.',full,panel,[0,0,102],196,[.4,-1,.28],[0,0,38])
 part=code+' + SP12-Wing';feature='SP-01'
 corners.forEach(([sx,sy,pos],i)=>{
  const x=sx*68.135,y=sy*42.8625
  add('Check the '+pos+' stud','Matched stud and receptacle  ·  '+(i+1)+' of 4','With the face supported, try the outer hole at the '+pos+'. Follow the actual fastener instructions for the matching metal rail. Check insertion, turning and release.','No bow, scraping or forced turn. This only tests clearance. Do not load the printed wing.',[...full,...studs.slice(0,i+1)],'t'+i,[x,y,124],55,above,[0,0,21],{at:[x,y,118]})
 })
 chapter='Service and report';feature='SP-02';part=tray
 add('Lift the face for service','Release all four studs','Verify USB and DC are unplugged. Support the panel, release the four fasteners and lift only as far as the service loop allows. Rest the face on a separate support.'+(hg?' Move the loose loom clear. Stop if fixed.':''),'Leave the host tray attached. The adjoining panel must stay accessible.',full,panel,[0,0,108],201,front,[0,0,39],{out:true})
 const left=bed.filter(k=>k!=='trunk')
 for(const [k,p] of [...sites].reverse()){
  const {x,y,d}=p
  for(const t of ties(k))left.splice(left.indexOf(t),1)
  const group=halves(k,p)
  add('Release '+k+(k==='A6'?' first':''),'Remove '+ties(k).length+' ties  ·  keep bar ties','Remove this pair’s ties without nicking insulation. '+(hg&&k!=='A6'?'With the loom clear, lift 4 mm, shift 12 mm inward, then lift clear.':'Lift the pair clear of the tray by its housings.'),'Do not operate the latches between neighboring plugs. Stop if the leads pull tight.',left,group,[x,y,88],128,above,[hg?-Math.sign(x)*12:0,0,hg?52:29],{out:true,slide:hg&&x!==0})
  add('Unplug '+k+' off the tray','Grasp both housings','Release the latches away from the tray. Draw the housings straight apart. Keep the male with the panel and support the host socket.','Check latch travel, insulation and labels. Photograph any rubbing or difficulty.',group,[k+'host',k+'out'],[x,y,76],92,above,[0,-20*d,0],{out:true,off:true})
  for(const t of group)left.splice(left.indexOf(t),1)
 }
 part=code;feature='SP-03';stage='Inputs'
 add('Verify and record the result',bay+'  ·  Hardware B','Check the isolated harness against the pin chart. Record your file revision, measured gaps and any failed check. Use separate reports for fit, tray service and inputs.','Before powered testing, verify the board, voltage and returns independently. Repeat the seating steps with fresh ties. Use a new wiring export if you move bays.',full,panel,[0,0,110],210,front,[0,0,43],{overview:true})
 if(!hg){
  steps.at(-1).check='Keep the 06 tray on hold. Verify control contacts with the host detached. Recheck the mapping after a move.'
  steps[0].check='Hold the 06 tray. Bar ties overlap the latch model. Review the face and isolated harness only.'
  for(const s of steps.slice(steps.findIndex(q=>q.title==='Print the host tray'),-1)){
   s.check='HOLD · Legacy view only. Bar ties overlap the latch and lead ties cross pin 1. Skip physical assembly.'
   s.action='Review only. '+s.action
  }
 }
 return steps
}
