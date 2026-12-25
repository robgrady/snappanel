import {pilotPanel} from './p05.js'
export function pilot({T,deck,packs,box,bar,disc,ring,flat,texture,bolt,dial,black,gun,steel,rubber,metal,$,data}){
 const ink='#fff7e0',amber='#ffd283',mint='#97e893'
 const group=p=>{const g=new T.Group();p.add(g);return g}
 const [f,d,e,l,w,r,n,h,u]=packs
 const names=['Flight director','Sight and DSCG','Engine instruments','Landing and trim','P05 pilot panel','Telelight and breakers','Navigation selector','Pressure pedestal','RWR and line of sight']
 packs.forEach((p,i)=>{
  p.name=names[i];p.position.z=[0,24,0,0,9,0,0,40,18][i]
  data.deck[i]=[names[i],0,0,0,0,p.position.z]
  $('cluster').add(new Option(String(i+1).padStart(2,'0')+'  '+names[i],i))
 })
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
   if(s==='DSCG'){
    const g=c.createRadialGradient(0,0,4,0,0,100);g.addColorStop(0,'#142c1c');g.addColorStop(1,'#030508')
    c.fillStyle=g;circle(99,true);c.fillStyle='#74f576';c.shadowColor='#45c344';c.shadowBlur=5
    for(const j of [-1,1]){c.fillRect(46*j,-71,1,133);c.fillRect(-53,j*32,106,1)}
    c.fillRect(-57,-9,114,1);c.fillRect(-25,8,50,1);c.fillRect(0,0,1,18);label('25',-29,-76,8,mint);return
   }
   if(s==='COMPASS'){
    for(let j=-8;j<=8;j++){
     c.fillStyle=ink;c.fillRect(11*j,-13,1.5,j%3?9:18)
     if(!(j%3))label(['30','33','N','3','6'][j/3+2],11*j,-26,15)
    }
    c.fillStyle=amber;c.fillRect(-1,-8,2,49);return
   }
   if(s==='LOS'){
    for(let i=-11;i<=16;i++){c.save();c.rotate(i*.17453);c.fillStyle=ink;c.fillRect(-1,-90,2,i%3?8:16);c.restore()}
    c.fillStyle='#89989b';c.fillRect(-84,-2,168,4);c.rotate(.44);c.fillStyle=ink;c.fillRect(-3,-86,6,95);return
   }
   if(s==='NOZZLE'){
    for(let i=-10;i<=10;i++){c.save();c.rotate(i*.123);c.fillStyle=ink;c.fillRect(-1,-92,2,i%5?9:18);c.restore()}
    label('OPEN',-46,5);label('CLOSE',43,5);label('NOZZLE',0,42)
    c.rotate(angle*.01745);c.fillStyle=ink;c.fillRect(-3,-82,6,96);return
   }
   if(s==='ATT'){
    c.fillStyle='#939fa8';circle(84,true);c.fillStyle='#282729';c.fillRect(-83,-5,166,89)
    c.fillStyle=ink;for(let i=-3;i<=3;i++)c.fillRect(i%2?-14:-25,i*17-5,i%2?28:50,2)
    c.fillStyle='#101417';c.fillRect(-1,-79,2,158);c.fillRect(-69,-2,138,9);c.fillStyle=amber;c.fillRect(-66,0,49,6);c.fillRect(17,0,49,6);c.fillRect(-4,3,8,8);return
   }
   if(s==='ILS'){
    label('COURSE',0,-70,10);label('27',0,-46,16)
    for(let i=-4;i<=4;i++){c.fillStyle=ink;c.fillRect(i*14-1,-2,3,4);c.fillRect(-2,i*14-1,4,3)}
    c.fillStyle=amber;c.fillRect(-7,-35,3,86);c.fillRect(-68,8,136,3);return
   }
   const v=({FLOW:'0 1 2 3 4 5 6 8 10 12',EGT:'0 2 4 5 6 7 8 9 10 12',AOA:'0 5 10 15 20 25 30',RADAR:'0 1 2 3 4 5 6 8 10 15 20',HYD:'0 1 2 3 4',CLOCK:'12 1 2 3 4 5 6 7 8 9 10 11',KNOTS:'80 120 160 200 250 300 350 400 500 600',HSI:'N 3 6 E 12 15 S 21 24 W 30 33',VVI:'6 4 3 2 1 0 1 2 3 4',G:'0 2 4 6 8 10 -4 -2',RPM:'0 2 4 6 8 10',TURN:'L   R'}[s]||'0 1 2 3 4 5 6 7 8 9').split(' ')
   for(let i=0;i<v.length*5;i++){
    const t=i*2*Math.PI/v.length/5+(s==='VVI'?Math.PI/2:0)
    c.save();c.rotate(t);c.fillStyle=ink;c.fillRect(-.9,-94,i%5?1.4:2.6,i%5?5:13);c.restore()
    if(i%5===0)label(v[i/5],66*Math.sin(t),5-66*Math.cos(t),14)
   }
   if(s==='HSI'){
    c.fillStyle=amber;c.fillRect(-24,0,48,3);c.fillRect(-1,-22,3,47);c.fillRect(-10,21,20,3)
    c.rotate(.44);c.fillStyle=ink;c.fillRect(-2,-84,4,168);c.beginPath();c.moveTo(-10,-60);c.lineTo(0,-84);c.lineTo(10,-60);c.fill();return
   }
   if(s==='FUEL')label('0 8 6 5 0',0,28,15)
   if(['EGT','RPM','OIL'].includes(s)){c.strokeStyle='#de5035';c.lineWidth=5;c.beginPath();c.arc(0,0,95,3.94,4.22);c.stroke()}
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
 function panel(p,x,y,b,a,color=0x202528){
  box(p,x,y,-5,b,a,10,color,4)
  for(const i of [-1,1])for(const j of [-1,1])bolt(p,x+i*(b/2-6),y+j*(a/2-6),1)
 }
 function tag(p,x,y,t,b=42,a=10){print(p,x,y,2,b,a,t)}
 function key(p,x,y,t,b=44,col=amber){
  box(p,x,y,5,b,15,10,black,2);print(p,x,y,10.2,b-3,11,t,'#382620',col)
 }
 function knob(p,x,y,t,a=-.4){
  disc(p,x,y,6,15,9,black);disc(p,x,y,15,13,12,0x888d8b)
  const g=group(p);g.position.set(x,y,22);g.rotation.z=a
  box(g,0,0,0,10,26,10,0x939692,3);box(g,0,5,5,2,12,1,ink)
  tag(p,x,y+22,t,56,9)
 }
 // Taper the main skin behind the separate instruments.
 const frame=group(deck);frame.position.y=95
 for(const p of packs)frame.add(p)
 d.scale.setScalar(.8);u.scale.setScalar(.81);u.position.x=-1
 h.position.z=118
 data.deck[7][5]=118
 const s=new T.Shape()
 for(const [i,[x,y]] of [[-467,86],[-420,122],[-250,141],[278,140],[445,105],[488,45],[418,-380],[204,-384],[-204,-384],[-430,-380]].entries())s[i?'lineTo':'moveTo'](x,y)
 s.closePath()
 const pocket=new T.Path()
 pocket.moveTo(-268,-110);pocket.lineTo(-198,-110);pocket.lineTo(-198,-165);pocket.lineTo(-20,-165);pocket.lineTo(-20,-382);pocket.lineTo(-268,-382);pocket.closePath()
 s.holes.push(pocket)
 const skin=new T.Mesh(new T.ExtrudeGeometry(s,{depth:8,bevelEnabled:false}),new T.MeshStandardMaterial({color:0x424d52}))
 skin.position.z=-18;frame.add(skin)
 for(const x of [-281,-12,206,377])box(frame,x,-192,-27,10,362,18,gun)
 for(const x of [-147,147]){box(frame,x,-378,47,12,12,114,steel);box(frame,x,-450,105,12,152,10,steel)}
 // Full-size P05. Its shell extends into the open left bay.
 const stores=group(w);stores.position.set(-143,-2,0);pilotPanel(stores,{disc,bar})
 panel(f,49,-161,148,318,0x14191d)
 gauge(f,49,-76,67,'ATT');gauge(f,49,-232,67,'HSI')
 for(const i of [-1,1])for(const y of [-138,-298])dial(f,49+i*59,y,.4*i)
 key(f,49,-315,'CAUTION',98,'#ff9268')
 panel(f,-148,-48,239,102)
 gauge(f,-214,-48,46,'RADAR',-73);gauge(f,-103,-48,48,'KNOTS',59)
 toggle(f,-41,-53);tag(f,-41,-29,'STBY',26)
 gauge(f,-67,-139,35,'AOA',23)
 panel(f,171,-134,94,270,0x50595e)
 gauge(f,171,-47,43,'ALT',22);gauge(f,171,-140,39,'VVI',-90);gauge(f,171,-226,37,'ATT')
 key(f,51,-342,'PULL UP',66)
 for(const x of [145,190])disc(f,x,-279,5,5,8,steel)
 panel(d,0,90,472,171)
 gauge(d,0,91,80,'DSCG')
 for(const [x,y,t] of [[-201,106,'RET INT'],[-201,41,'OPR / ERS'],[-124,41,'BRT   HORIZ'],[198,103,'MILS'],[157,41,'MODE']])knob(d,x,y,t)
 tag(d,-200,153,'SCALE',48);tag(d,160,153,'RETICLE',65)
 key(d,196,130,'0 0 0',44);key(d,196,164,'2 5 0',55,mint)
 for(const [x,t] of [[-109,'IN RANGE'],[105,'HOLD ALT']]){
  box(d,x,112,6,21,76,12,black,3)
  ;[...t].forEach((a,i)=>print(d,x,141-i*8.4,12.2,13,8,a))
 }
 tag(d,158,15,'OFF   STBY   A/G   A/A   BIT',120)
 for(const j of [-1,1]){
  bar(d,[j*230,177,25],[j*246,162,22],10,rubber)
  bar(d,[j*246,162,22],[j*235,6,16],9,rubber)
 }
 box(d,0,178,14,470,14,48,rubber,6)
 panel(e,302,-190,165,384,0x545d61)
 gauge(e,342,-35,33,'FUEL',87)
 toggle(e,290,-18);key(e,254,-17,'MASTER',48)
 for(const [i,t] of ['L FIRE','R FIRE','L OVRHT','R OVRHT'].entries())key(e,245+i%2*42,-41-17*Math.floor(i/2),t,40,'#ff8873')
 for(const [i,t] of ['FLOW','RPM','EGT','NOZZLE'].entries())for(const j of [-1,1])gauge(e,302+39*j,-112-i*76,33,t,[68,-44,-104,-59][i]+j*4)
 panel(u,316,92,148,178)
 gauge(u,316,111,61,'RWR')
 for(let i=0;i<5;i++)dial(u,261+27*i,27,i*.4)
 gauge(u,433,85,38,'LOS',-39)
 panel(l,-367,-250,169,242)
 for(const [j,t] of ['LEFT','NOSE','RIGHT'].entries()){
  disc(l,-416+j*49,-167,6,16,9,black);print(l,-416+j*49,-167,11,24,13,'UP')
  tag(l,-416+j*49,-190,t)
 }
 for(const [i,t] of ['TRIM','BOOST','BOOST'].entries())gauge(l,-421+54*i,-246,24,t,-26+i*24)
 key(l,-413,-210,'SLATS',53);key(l,-352,-210,'FLAPS',53)
 toggle(l,-409,-317);tag(l,-409,-294,'EXT LT')
 ring(l,-342,-322,16,25,4,0xe6b85a);disc(l,-342,-322,11,20,19,black)
 print(l,-342,-322,21,33,10,'JETT');tag(l,-342,-286,'EMER REL',60)
 panel(l,-366,-59,173,133)
 gauge(l,-411,-55,34,'CLOCK',-60)
 bar(l,[-329,-68,1],[-329,-111,63],8,steel);disc(l,-329,-111,67,24,16,0xa73121);ring(l,-329,-111,73,20,5,0xc34023)
 tag(l,-329,-38,'LDG GEAR',60)
 panel(r,431,-210,88,230)
 for(const [i,t] of ['L GEN','R GEN','BUS TIE','FUEL','HYD','OXY','INLET','PITOT','CADC','INS','AUX AIR','FLAPS','RAT','AIR DATA','DC','AC','TANK','CANOPY','CHECK','TEMP','OIL','LOW','SAS','RAM'].entries()){
  print(r,403+23*(i%2),-117-17*Math.floor(i/2),3,22,14,t,'#29251c',i%7?'#aa9163':amber)
 }
 for(let j=0;j<11;j++)disc(r,452,-121-j*18,6,6,12,black)
 bar(r,[403,-29,0],[442,-53,41],5,metal);box(r,437,-48,44,61,19,21,0xe2a138,5)
 tag(r,429,-79,'CANOPY',54)
 panel(n,171,-331,92,98)
 const early=group(n),late=group(n)
 for(const p of [early,late]){
  for(const x of [149,192])dial(p,x,-339,x===149?.3:-.4)
  tag(p,171,-301,p===late?'CMPTR   NAV   APR':'TAC   NAV   ILS',82)
  tag(p,171,-363,'BRG        MODE',79)
 }
 key(late,48,-370,'COURSE   2 7 0',103);for(const x of [-11,108])dial(late,x,-369,.3)
 box(deck,0,-291,52,334,8,124,gun,3)
 for(const i of [-1,1])box(deck,i*163,-360,68,10,152,86,gun,3)
 panel(h,0,-458,336,143)
 gauge(h,-73,-445,44,'G',-32)
 for(const j of [-1,1])for(let i=0;i<2;i++)gauge(h,55+j*32,-422-61*i,25,i?'HYD':'OIL',32+j*6)
 for(const [x,y,t] of [[-141,-425,'RADAR'],[-141,-486,'GUN'],[137,-424,'TGT/MSL'],[137,-479,'BAND']]){toggle(h,x,y);tag(h,x,y+22,t)}
 key(h,-68,-511,'ROUNDS   6 3 9',89)
 gauge(h,35,-555,24,'AIR',38);box(h,35,-555,-9,57,56,16,gun,6)
 // Windscreen bow and side shields
 const bow=group(deck);bow.position.set(0,54,-62)
 for(const sign of [-1,1]){
  const pts=[[487,38],[453,190],[365,331],[248,405],[115,439],[0,446]]
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[X,Y]=pts[i]
   bar(bow,[sign*x,y,0],[sign*X,Y,0],21,gun)
   bar(bow,[sign*x,y,15],[sign*X,Y,15],10,rubber)
   bolt(bow,sign*x,y,25)
  }
  bar(bow,[sign*255,390,-24],[sign*252,168,-24],19,gun)
  bar(bow,[sign*105,432,3],[sign*142,353,3],14,gun)
  panel(bow,sign*184,342,117,127,gun)
  box(bow,sign*186,269,0,63,52,25,gun,4)
  for(const a of [-1,1])key(bow,sign*186+a*14,269,'',21)
  bar(deck,[sign*190,239,6],[sign*402,212,3],15,rubber)
  bar(deck,[sign*402,212,3],[sign*477,178,3],14,rubber)
  bar(deck,[sign*477,178,3],[sign*492,92,4],14,rubber)
  box(deck,sign*335,156,-60,292,112,96,gun,9)
  key(bow,sign*422,181,'SHOOT',47)
  key(bow,sign*286,357,'SHOOT',47)
 }
 key(bow,0,446,'SHOOT',54);gauge(bow,184,343,49,'COMPASS',-5)
 key(bow,-183,355,'READY',78,mint)
 for(let i=0;i<3;i++){disc(bow,-216+31*i,390,7,12,10,black);print(bow,-216+31*i,390,13,17,11,['L','CTR','R'][i],'#112719',mint)}
 for(let i=0;i<3;i++)key(bow,-178,326-i*16,['V','O','Λ'][i],24,i===1?mint:amber)
 late.early=early
 // Match the angled upper cheek to the display shelf.
 const cheek=group(frame);cheek.position.set(-295,9,1);cheek.rotation.z=.08
 panel(cheek,0,56,190,106)

 for(let j=0;j<8;j++)box(cheek,-52,26+8*j,2,57,3,4,black)
 return late
}
