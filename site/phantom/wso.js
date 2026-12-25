// SnapPanel rear station. All lengths in mm. Graphics are static review artwork.
export function rearStation({T,deck,packs,box,bar,disc,ring,flat,texture,bolt,dial,scope,black,gun,steel,rubber,metal,$}){
 const ink='#eeeedd',mint='#8ce2a3',amber='#ffbb61'
 const [flight,centre,eng,upper,defence,emergency,crt,ecm,clock]=packs
 const group=p=>{const g=new T.Group();p.add(g);return g}
 const early=group(eng),late=group(eng)
 function print(p,x,y,z,w,h,s,bg='#151b1e',fg=ink){
  flat(p,x,y,z,w,h,texture(Math.round(w*6),Math.round(h*6),(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+Math.floor(H*.69)+'px Arial';c.fillText(s,W/2,H*.54,W*.93)
  }))
 }
 function gauge(p,x,y,r,s,angle=-36){
  box(p,x,y,4,2*r+3,2*r+3,8,gun,5)
  disc(p,x,y,9,r,9,black);ring(p,x,y,13,r-2,2.4,rubber);ring(p,x,y,14,r-4,.7,steel)
  flat(p,x,y,13.7,(r-4)*2,(r-4)*2,texture(384,384,c=>{
   c.translate(192,192);c.scale(1.92,1.92);c.fillStyle='#10161a'
   const circle=(r,fill)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);fill?c.fill():c.stroke()}
   circle(100,true);c.clip()
   function label(t,a,b,h=12,col=ink){c.fillStyle=col;c.textAlign='center';c.font='bold '+h+'px Arial';c.fillText(t,a,b)}
   if(s==='RWR'){
    c.strokeStyle='#68b482';c.lineWidth=1.5
    for(const r of [21,42,65,88])circle(r)
    c.fillStyle=mint;c.fillRect(-6,-1,12,2);c.fillRect(-1,-6,2,12)
    label('23',-39,-38,14,mint);label('A',31,32,14,mint);return
   }
   if(s==='ATT'){
    c.fillStyle='#517896';circle(84,true);c.fillStyle='#945137';c.fillRect(-83,-5,166,89)
    c.fillStyle=ink;for(let i=-3;i<=3;i++)c.fillRect(i%2?-14:-25,i*17-5,i%2?28:50,2)
    c.fillStyle=amber;c.fillRect(-66,0,49,6);c.fillRect(17,0,49,6);c.fillRect(-4,3,8,8);return
   }
   if(s==='ILS'){
    label('COURSE',0,-70,10);label('27',0,-46,16)
    for(let i=-4;i<=4;i++){c.fillStyle=ink;c.fillRect(i*14-1,-2,3,4);c.fillRect(-2,i*14-1,4,3)}
    c.fillStyle=amber;c.fillRect(-7,-35,3,86);c.fillRect(-68,8,136,3);return
   }
   const v=({CLOCK:'12 1 2 3 4 5 6 7 8 9 10 11',KNOTS:'80 120 160 200 250 300 350 400 500 600',BDHI:'N 3 6 E 12 15 S 21 24 W 30 33',VVI:'6 4 3 2 1 0 1 2 3 4',G:'0 2 4 6 8 10 -4 -2',RPM:'0 2 4 6 8 10',TURN:'L   R'}[s]||'0 1 2 3 4 5 6 7 8 9').split(' ')
   for(let i=0;i<v.length*5;i++){
    const t=i*2*Math.PI/v.length/5+(s==='VVI'?Math.PI/2:0)
    c.save();c.rotate(t);c.fillStyle=ink;c.fillRect(-.9,-94,i%5?1.4:2.6,i%5?5:13);c.restore()
    if(i%5===0)label(v[i/5],66*Math.sin(t),5-66*Math.cos(t),14)
   }
   label(s==='CLOCK'?'':s,0,-26)
   if(s==='ALT')label('0 3 8 0',0,39,12)
   for(const a of s==='CLOCK'||s==='BDHI'?[angle,66]:[angle]){
    c.save();c.rotate(a*Math.PI/180);c.fillStyle=a===angle?ink:amber;c.fillRect(-2.4,-80,4.8,96);c.restore()
   }
   c.fillStyle='#8e9690';circle(7,true)
  }))
 }
 function toggle(p,x,y){
  disc(p,x,y,6,6,8,metal);disc(p,x,y,11,4,3,black)
  bar(p,[x,y,11],[x,y+6,27],2.2,metal)
 }
 function panel(p,x,y,w,h,title,items){
  box(p,x,y,2,w,h,4,rubber,2)
  print(p,x,y+h/2-9,4.2,w-14,10,title)
  for(const s of [-1,1])for(const t of [-1,1])bolt(p,x+s*(w/2-5),y+t*(h/2-5),5)
  const n=items.length
  items.forEach((label,i)=>{
   const a=x+(i-(n-1)/2)*(w-14)/n
   if(label.startsWith('*'))toggle(p,a,y)
   else dial(p,a,y,(i-1)*.54)
   print(p,a,y-h/2+11,4.2,(w-14)/n-2,8,label.replace('*',''))
  })
 }
 function digits(p,x,y,w,title,value){
  box(p,x,y,4,w,33,8,black,3)
  print(p,x,y+9,8.2,w-5,8,title)
  print(p,x,y-5,8.3,w-8,16,value,'#060a0a',mint)
 }
 // Flight strip and raised course tower
 gauge(flight,-449,-26,48,'VVI',-90);gauge(flight,-348,-26,49,'ALT',29)
 gauge(flight,-245,-26,50,'ATT');gauge(flight,-151,-26,40,'KNOTS',107)
 gauge(centre,-46,-26,49,'BDHI',-12)
 digits(centre,51,9,82,'GROUND SPEED','4 1 2')
 digits(centre,51,-28,82,'TRUE AIRSPEED','4 3 0')
 digits(centre,51,-65,82,'UHF CHAN','0 5')
 gauge(eng,153,2,36,'RPM',127);gauge(eng,232,2,36,'RPM',131)
 panel(eng,195,-68,153,60,'NAV MODE',['MODE','*REF','HDG'])
 panel(early,388,-16,210,116,'NAVIGATION',['BRG','*TEST','COURSE','*RESET'])
 digits(late,386,7,197,'AN / ARN-101      •      DATA','0 3   1 4 8 . 6')
 digits(late,386,-31,197,'STEER      /      DISTANCE','0 7       0 4 8')
 print(late,386,-65,3,151,13,'DMAS    •    DISPLAY')
 gauge(clock,-251,99,32,'CLOCK');gauge(clock,-178,99,31,'G',27)
 gauge(upper,-42,232,76,'ILS');gauge(upper,73,239,37,'TURN',2)
 panel(upper,0,99,252,75,'INDICATORS',['CRS','*TEST','DIM','*RESET','VOL'])
 for(const [i,s] of ['CANOPY','INS OUT','RDR COOL','CAUTION'].entries())print(upper,-91+61*i,143,8,55,11,s,'#3b2a18',amber)
 for(const [i,s] of ['SHOOT','MARKER','KY-28'].entries())print(upper,74,187-17*i,5,70,13,s,'#1c3527',mint)
 gauge(defence,213,123,61,'RWR')
 digits(defence,329,160,103,'RANGE','0 4 . 1')
 panel(defence,330,97,108,75,'APX-81A',['*ACT','DIM'])
 for(const s of [-1,1]){
  box(deck,517*s,-42,35,14,179,18,gun,6)
  bar(deck,[517*s,47,37],[517*s,8,91],9,black)
  bar(deck,[517*s,-122,37],[517*s,-84,91],9,black)
  bar(deck,[517*s,-84,91],[517*s,8,91],13,rubber)
 }
 panel(emergency,-411,-156,177,82,'VIDEO   /   AVTR',['*CAM','*A/A','SEL','*REC'])
 panel(emergency,-217,-156,194,82,'APX-80A',['MODE','*TEST','AUDIO','*PWR'])
 panel(emergency,-285,-242,183,82,'OXYGEN',['*SUPPLY','*DILUTER','*EMER'])
 digits(emergency,-156,-242,66,'FLAPS','UP')
 for(const [x,t] of [[-469,'GEAR'],[-408,'BRAKE']]){
  print(emergency,x,-213,6,49,9,t)
  bar(emergency,[x,-249,2],[x,-249,36],4,metal)
  box(emergency,x,-249,39,44,14,12,0xaa3722,4)
 }
 panel(ecm,206,-156,176,82,'KY-28',['MODE','*DELAY','*PWR'])
 panel(ecm,396,-156,185,82,'ECM',['VOL','*TEST','MODE','*PWR'])
 panel(ecm,205,-245,171,78,'ANGLE',['SET','*REF','DIM'])
 panel(ecm,396,-245,185,78,'TIMERS',['SEC','*RESET','SEC'])
 print(ecm,300,-201,9,44,14,'EJECT','#74261d')

 // The projecting scope hood is open toward the operator.
 panel(crt,0,-142,191,58,'DSCG',['GRID','SCALE','RNG','OFS','CONT'])
 flat(crt,0,-251,8,141,118,texture(512,512,scope))
 for(const s of [-1,1]){
  box(crt,s*79,-239,24,12,155,48,black,4)
  box(crt,0,-238+s*72,24,155,9,50,black,4).rotation.x=-.32
  box(crt,s*79,-231,47,16,153,11,rubber,5)
  box(crt,0,-231+s*72,47,167,11,11,rubber,5)
 }
 panel(crt,0,-373,191,83,'DESIGNATOR',['RET','*STOW','BRT','*MODE','AZ'])
 for(const s of [-1,1]){
  box(deck,101*s,-265,22,10,310,84,gun)
  box(deck,102*s,-106,24,16,12,85,steel)
 }
 box(deck,0,-111,24,195,9,81,rubber)
 // Back rails tie the stepped upper cases to the beam returns.
 box(deck,-4,51,-63,794,14,16,gun)
 for(const x of [-134,134,-391,391]){
  box(deck,x,-28,-63,13,165,16,gun)
  box(deck,x,51,-37,12,12,36,steel)
 }
 for(const x of [-510,510]){
  box(deck,x,-26,-50,12,167,14,gun)
  box(deck,x,-26,-29,9,165,28,steel)
 }
 box(deck,0,324,-37,28,10,36,steel)
 // Upper arch, mirrors, standby compass and protective instrument edges
 for(const s of [-1,1]){
  bar(deck,[s*496,46,-47],[s*496,289,-47],15,gun)
  bar(deck,[s*496,289,-47],[s*366,461,-47],15,gun)
  bar(deck,[s*366,461,-47],[0,487,-47],15,gun)
  const mirror=group(deck);mirror.position.set(396*s,371,-26);mirror.rotation.z=s*.63
  box(mirror,0,0,0,82,152,15,black,7)
  box(mirror,0,0,8,71,141,3,0x6c8791,1)
 }
 for(const [x,y,w] of [[0,340,287],[267,204,262],[-216,156,153],[-404,57,216],[455,57,117]]){
  box(deck,x,y,-24,w,15,110,rubber,7)
 }
 box(deck,0,193,-68,68,289,22,gun)
 box(deck,0,390,-48,25,164,23,gun)
 box(deck,0,394,0,117,70,94,black,8)
 print(deck,0,394,48,97,32,'24    W    30')
 for(const j of [-1,0,1])disc(deck,-350,167+j*19,12,7,7,[0xab4325,0xffac38,0x63ae76][j+1])
 box(deck,-350,167,-4,27,67,27,black,6)
 bar(deck,[-350,55,-13],[-350,170,-13],8,gun)
 box(deck,-197,335,-40,17,117,21,0xe6a631,4)
 bar(deck,[-197,390,-43],[-197,471,-43],10,gun)
 // Centre stick on a seat-side support, separate from the right antenna hand control.
 box(deck,0,-666,216,112,50,168,gun,8)
 const stick=group(deck)
 bar(stick,[0,-646,163],[0,-480,164],20,black)
 bar(stick,[0,-480,164],[0,-410,205],16,gun)
 box(stick,0,-377,205,43,100,49,black,12)
 box(stick,0,-323,205,64,49,60,rubber,10)
 disc(stick,-13,-318,238,10,9,0xa63822);disc(stick,12,-325,238,9,8,steel)
 // Convert world side rail positions to the local vertical deck frame.
 const sides=group(deck);sides.rotation.x=-Math.PI/2;sides.position.set(0,-432,630)
 const leftDeck=group(sides),rightDeck=group(sides),hand=group(sides)
 const l=group(leftDeck),r=group(rightDeck)
 l.position.set(-550,0,122);r.position.set(550,0,122)
 const cards=[
  [['INTERCOM','VOL','*MIC','ILS'],['CONTROL MON','*TEST','MODE','*ON'],['RADAR SET','RNG','*MODE','GAIN'],['ALE-40','*CHAFF','*FLARE','QTY'],['TACAN','CHAN','*BAND','VOL'],['COMMS','UHF','*ICS','VOL']],
  [['LASER CODE','CODE','*SEL','SET'],['INS','MODE','*ALIGN','DIM'],['DELIVERY','*SEL','MODE','*TEST'],['WRCS','SET','*REF','QTY'],['CURSOR','AZ','*SEL','EL'],['LIGHTING','INST','*FLOOD','PANEL']]
 ]
 const normal=group(r),keyer=group(r)
 cards.forEach((list,s)=>list.forEach(([title,...items],i)=>{
  panel(!s?l:i===3||i===4?normal:r,0,484-i*114,119,111,title,items)
 }))
 box(keyer,0,85,4,119,223,8,rubber,4)
 digits(keyer,0,166,102,'STEER','0 7')
 for(let i=0;i<16;i++){
  const x=(i%4-1.5)*26,y=124-Math.floor(i/4)*25
  box(keyer,x,y,12,21,21,11,steel,2)
  print(keyer,x,y,18,19,13,['7','8','9','N','4','5','6','E','1','2','3','CLR','-','0','.','ENT'][i])
 }
 dial(keyer,-28,9,-.7);dial(keyer,28,9,.5);print(keyer,0,31,9,96,9,'ARN-101    KEYER')
 for(const [s,y,t,items] of [[-1,503,'RADAR',['*PWR','TEST','MODE']],[-1,427,'SCOPE',['GAIN','*VID','PWR']],[1,493,'NAVIGATION',['*NAV','SET','*REF']],[1,398,'AUDIO',['VOL','*INT','UHF']]]){
  const face=group(s<0?leftDeck:rightDeck);face.position.set(368*s,y,122);panel(face,0,0,118,s===1?91:72,t,items)
 }
 const ahc=group(hand);ahc.position.set(368,160,121)
 disc(ahc,0,0,7,42,14,black);disc(ahc,0,0,18,29,11,gun)
 bar(ahc,[0,0,20],[0,-16,102],15,black)
 box(ahc,0,-20,115,49,48,53,rubber,9)
 disc(ahc,0,-21,143,10,6,steel)
 box(ahc,-25,-18,112,7,24,17,0xb44631,3)
 const cams={
  pilot:[[0,-90,709],[0,610,432],1420,1240],
  sight:[[0,38,354],[0,550,181],464,441],
  nav:[[610,-17,715],[504,174,133],490,558],
  left:[[-417,-230,925],[-451,210,124],654,855],
  right:[[417,-230,925],[451,210,124],654,855],
  service:[[800,-729,789],[0,613,425],1600,1120]
 }
 $('code').textContent='SNAPPANEL   /   PH–02';document.title=$('station').textContent='F-4E · WSO station'
 $('left').hidden=$('right').hidden=false
 $('pilot').textContent='WSO';$('sight').textContent='Scope';$('nav').textContent='Keyer'
 $('crewNotes').innerHTML='<h2>F-4E rear station</h2><p>Use WSO for the seated view, Scope for a lean-in inspection and Left or Right for each console. Keyer compares the right console across variants. The pilot and WSO are separate simulator configurations on the same host.</p><p>Geometry follows the <a href="https://f4.manuals.heatblur.se/cockpit/wso/overview.html">Heatblur WSO reference</a> with SnapPanel spacing. DMAS substitutes an illustrative keyer and data display. Confirm layout, switch legends and fit against a specific airframe.</p><p>Isolate power, support the cluster and unplug its harness before withdrawal. Remove the centre stick before pulling 07. The viewer hides it for this step. Check scope hood and stick clearance first. The pull animation is illustrative.</p>'
 function change(v){
  normal.visible=early.visible=!v;keyer.visible=late.visible=v
  $('cluster').options[2].text=v?'03  Engine and DMAS display':'03  Engine and navigation'
  $('nav').textContent=v?'Keyer':'Cursor'
 }
 function update(v,host,d){
  $('adjust').hidden=v!=='pilot';$('reading').textContent=''
  $('caption').innerHTML='<small>F-4E   /   WSO   /   '+(host==='mts'?'MTS':'SIMFAB')+'</small><br>'+(d?'DMAS':'DSCG')+' · '+$(v).textContent
  $('note').textContent=({pilot:'Rear seat · Check the lower scope over the centre stick. '+(host==='sf'?'SimFab shown without display.':'Small desk assumed. Compare monitor heights.'),left:'Left · Radar controls, throttle, communications and countermeasures.',right:'Right · Antenna hand control and '+(d?'proposed ARN-101 keyer.':'navigation, cursor and WRCS controls.'),sight:'Lean-in view · Check the lower display through the hood. The centre stick needs a full travel check.',nav:d?'ARN-101 keyer study · Key order and location need confirmation.':'WRCS and cursor panel · Select DMAS to compare the proposed keyer.',wide:'One rear station on the shared frame. Side decks use simulator spacing.',rear:'The continuous beam supports the rear instrument frame. Check post offsets on your host.',service:'Choose a cassette to preview the withdrawal direction. Verify hand, stick and cable clearance.'})[v]
 }
 return {cams,change,update,stick,moving:{liftL:leftDeck,liftR:rightDeck,hotR:hand}}
}
