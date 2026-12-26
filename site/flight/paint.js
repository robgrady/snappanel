// Original markings for simulator fit studies. Angles in degrees, sizes in mm.
const white='#e5e3d1',black='#101519',green='#46f47b',amber='#ffbd54',rad=Math.PI/180
export function brush(c){
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function text(x,y,s,h,w,col=white,a=0,crt=false){
   if(!s)return
   c.save();c.translate(x,y);c.rotate(rad*a)
   c.font=(crt?'500 ':'600 ')+h+'px '+(crt?'monospace':'"Arial Narrow",Arial,sans-serif')
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,0,0,w||500);c.restore()
 }
 function line(p,col=white,width=.45){
   c.beginPath();c.strokeStyle=col;c.lineWidth=width
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.stroke()
 }
 function circle(x,y,r,col,stroke=0){
   c.beginPath();c.arc(x,y,r,0,2*Math.PI)
   if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 return {rect,text,line,circle}
}
export function legends(c,p){
 const {rect,text,line}=brush(c)
 for(const [t,...args] of p.art){
   if(t==='t')text(...args)
   if(t==='l')line(...args)
   if(t==='b')rect(...args)
 }
}
function darkGlass(c,w,h){
 const grad=c.createRadialGradient(w*.46,h*.4,2,w*.5,h*.5,Math.max(w,h)*.65)
 grad.addColorStop(0,'#101f1b');grad.addColorStop(.8,'#070f0d');grad.addColorStop(1,'#030609')
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 let seed=563
 function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 c.fillStyle='rgba(211,255,208,.075)'
 for(let i=0;i<9000;i++)c.fillRect(rnd()*w,rnd()*h,.16,.12)
}
export function scope(c,s,w,h,state={}){
 darkGlass(c,w,h)
 c.save();c.scale(w/116,h/130)
 const {text,line,circle,rect}=brush(c)
 const col=state.bright!=null?'hsl(127 88% '+(10+state.bright*.58)+'%)':green
 const T=(x,y,v,r=3.4,b=40)=>text(x,y,v,r,b,col,0,true)
 const L=(...a)=>line(a,col,.31)
 const digits=n=>String((n+360)%360).padStart(3,'0')
 c.shadowColor=col;c.shadowBlur=Math.min(4,w/35)
 if(state.mode==='test'){
  for(let j=8;j<=108;j+=10)L(j,5,j,125)
  for(let j=5;j<=125;j+=10)L(8,j,108,j)
  for(let j=10;j<=50;j+=10)circle(58,65,j,col,.35)
  rect(40,60,36,10,black);T(58,65,'HSD TEST',5)
 }else if(s==='HSD'&&state.mode!=='repeat'){
  T(17,17,'RNG',4);T(17,22,'024',4);T(98,17,'CRS',4);T(98,22,digits(state.crs),4)
  c.save();c.translate(58,65)
  c.save();c.rotate(-state.hdg*rad)
  for(let i=0;i<72;i++){
    L(0,-41,0,i%2?-38:-36.5)
    if(i%6===0)T(0,-34,({0:'N',18:'E',36:'S',54:'W'})[i]||i/2,4)
    c.rotate(5*rad)
  }
  c.restore()
  L(-3,-46,0,-42,3,-46);L(-5,0,5,0);L(0,-5,0,6);L(-1.6,6,1.6,6)
  c.rotate((state.crs-state.hdg)*rad)
  for(const y of [-38,38])L(-3,y,0,y-4,3,y,0,y+4,-3,y)
  L(0,-34,0,-16);L(0,16,0,34)
  for(const x of [-20,-10,10,20]){L(x-1.8,0,x+1.8,0);L(x,-4,x,-1);L(x,1,x,4)}
  L(27,-2,31,-2,35,0,31,2,27,2);c.restore()
 }else if(['HUD','HUD-B','BVDI'].includes(s)){
  T(58,15,'33   N   03   06   09',4,90)
  for(let i=-9;i<=9;i++)L(58+i*4,19,58+i*4,i%3?20:22)
  for(let i=-2;i<=2;i++){
   let y=63+i*17
   L(27,y+2,27,y,52,y);L(64,y,89,y,89,y+2)
   T(22,y,String(-5*i));T(95,y,String(-5*i))
  }
  circle(58,65,3,col,.35);L(55,65,48,65);L(61,65,68,65);L(58,62,58,59)
  T(13,37,'320');T(101,37,'12250');T(58,117,'NAV    012°    16.0')
 }else if(s==='DDD'){
  for(let i=0;i<11;i++){let x=8+i*10;L(x,9,x,13);L(x,121,x,117)}
  for(let i=0;i<6;i++){L(8,i*19+18,108,i*19+18);T(5,i*19+18,String(5-i),4)}
  for(let i=0;i<34;i++){let x=10+i*29%93,y=18+(i*i*5)%98;line([x,y,x+1,y+1],green,.68)}
  L(55,44,55,65);L(61,44,61,65);T(58,6,'−60      −30      0      30      60',4,105)
 }else if(s==='CDNU'){
   ;['WAYPOINT     01','N  36°  12.00','E  32°  16.00','ALT   01500','◀  INDEX       NEXT ▶'].forEach((a,i)=>T(58,20+i*22,a,8,109))
 }else if(['ECMD','ECMDB','RWR'].includes(s)){
  for(const r of [12,28,43])circle(58,65,r,col,.35)
  for(let i=0;i<36;i++){
   c.save();c.translate(58,65);c.rotate(i*10*rad);L(0,-44,0,i%3?-46:-49);c.restore()
  }
  L(58,56,58,71);L(52,64,64,64);L(55,70,61,70)
  T(40,41,'06',5);T(88,58,'S',5);T(47,86,'15',5)
  if(s!=='RWR')T(58,121,s==='ECMD'?'ECM      RWR':'DECM      TEST')
 }else{
  const rep=s==='HSD',tid=s==='TID'
  T(58,20,rep?'LN 14°24.3′    LE 145°28.2′':'RNG  20       MAG  240',4,81)
  T(58,26,'3 ^ 2');T(80,31,'WP 02')
  L(4,62,51,62);L(65,62,112,62)
  L(31,86,72,34,92,56,71,87);L(35,87,56,108,76,87)
  L(58,103,58,110,55,107,61,107);T(58,113,'2450');T(27,81,'347');T(84,82,'84')
  if(!tid){
   const l=['MENU','FLN','THLD','NAV','▲100','▼'],r=['SYM','D/L','ATTK','ALT','DEST','JHSN']
   for(let i=0;i<6;i++)for(const [x,items]of [[8,l],[108,r]])[...items[i]].forEach((a,j)=>T(x,13+17*i+j*2.3,a,2.9))
   T(60,121,'ATTK    RID   D/D   EXP    DEST 51',3.4,90);T(88,9,'12:07:45',3.3)
  }
 }
 c.shadowBlur=0
 for(let i=0;i<130;i+=.55)rect(0,i,116,.09,'rgba(0,0,0,.21)')
 c.restore()
}
export function dial(c,s,w){
 const {circle,text,line,rect}=brush(c)
 c.save();c.scale(w/100,w/100)
 if(['RWR','TID'].includes(s)){scope(c,s,100,100);c.restore();return}
 c.translate(50,50);circle(0,0,50,'#0d1216')
 if(s==='ATT'){
  c.rotate(-.14);circle(0,0,41,'#6a9cbd');c.save();c.clip();rect(-42,2,84,45,'#785541');line([-45,2,45,2],white,1)
  for(let j=-3;j<=3;j++)if(j){let y=2+j*10;line([-11,y,11,y],white,.9);text(18,y,Math.abs(j*10),5)}
  c.restore();c.rotate(.14);line([-32,0,-14,0,-8,6,0,0,8,6,14,0,32,0],amber,2.1)
  for(let a=-60;a<=60;a+=10){c.save();c.rotate(a*rad);line([0,-48,0,-43],white,1);c.restore()}
 }else if(s==='TOTAL'){text(0,-19,'TOTAL',10);text(0,0,'1 6 2 0 0',14,86);text(0,18,'LBS',8)}
 else{
  const cfg={
   CLOCK:['12 1 2 3 4 5 6 7 8 9 10 11','',0,360],KNOTS:['1 2 3 4 5 6 7 8','KNOTS',-54,320],ALT:['0 1 2 3 4 5 6 7 8 9','ALT',0,360],
   'RAD ALT':['0 1 2 3 4 5 10 15 20 50','RADAR',-139,315],VVI:['0 1 2 3 4 6 0 6 4 3 2 1','VERTICAL',-90,360],
   BDHI:['N 3 6 E 12 15 S 21 24 W 30 33','',0,360],G:['-4 -2 0 2 4 6 8 10','G',-152,336],NOZ:['0 25 50 75 100','NOZ',-130,320],
   HYD:['0 1 2 3 4','HYD',-137,340],OIL:['0 20 40 60 80 100','OIL',-130,320],CABIN:['0 5 10 15 20 25 30','CABIN ALT',-128,310],LOX:['0 2 4 6 8 10','OXYGEN',-144,342],
   BRAKE:['0 1 2 3 4','BRAKE',-134,330]}[s]||['0 1 2 3 4 5',s,-130,320]
  const [a,title,start,range]=cfg,numbers=a.split(' '),n=numbers.length*5
  for(let i=0;i<n;i++){
   const angle=start+i*range/n
   c.save();c.rotate(angle*rad);line([0,-48,0,i%5?-44:-41],i>n*.82&&['G','OIL','CABIN'].includes(s)?'#f85a44':white,i%5?.72:1.5)
   if(!(i%5)){c.translate(0,-34);if(s!=='BDHI')c.rotate(-angle*rad);text(0,0,numbers[i/5],s==='CLOCK'?11:9,15)}
   c.restore()
  }
  text(0,-14,title,7,40)
  if(s==='CLOCK'){circle(0,-16,10,'#31363a');for(let i=0;i<12;i++){c.save();c.translate(0,-16);c.rotate(i*30*rad);line([0,-9,0,-7]);c.restore()}line([0,-16,5,-17]);text(0,16,'8 DAYS',5)}
  if(s==='ALT'){rect(-20,8,40,10,'#394048');text(0,13,'1 2 0 0 0',9,37)}
  if(s==='BDHI'){line([-12,0,12,0]);line([0,12,0,-12]);text(0,17,'TACAN',5)}
  if(['OIL','HYD','NOZ','BRAKE'].includes(s))text(0,13,'L      R',7,30)
  if(s==='VVI'){text(0,16,'1000 FT/MIN',5);text(-18,-8,'UP',5);text(-17,8,'DN',5)}
 }
 c.restore()
}
export function inset(c,a,w,h){
 const {rect,text,line,circle}=brush(c)
 const {s,t,n}=a
 if(t==='screen'){scope(c,s,w,h);return}
 if(['stripe','brake'].includes(t)){
   rect(0,0,w,h,black)
   for(let i=-h;i<w;i+=8)line([i,h,i+h,0],'#f5bd3a',4)
   if(s){rect(1,h*.33,w-2,h*.34,black);text(w/2,h*.5,s,h*.25,w-3)}
 }else if(['tape','scale','surface','wheels'].includes(t)){
   rect(0,0,w,h,black);text(w/2,h*.055,s||n,Math.min(w*.19,h*.07),w*.93)
   let rpm={RPM:110,EGT:12,FF:15,FUS:8,WING:70,AOA:30}[s]||10
   for(let i=0;i<=50;i++){
    const y=h*(.12+.79*i/50),x=w*(i%5?.15:.22)
    for(let a of [1,-1])line([a===1?1:w-1,y,a===1?x:w-x,y],white,.5)
    if(i%5===0)text(w/2,y,Math.round(rpm*(1-i/50)),Math.min(h*.055,w*.21),w*.48)
   }
   for(let i=0;i<2;i++){let v=h*(.39+i*.04);rect(i?w*.875:w*.03,v,w*.09,.93*h-v,s==='WING'?amber:white)}
 }else if(['counter','red','green','digit','wheel'].includes(t)){
   const chars=[...(s||'0').replaceAll('|','').replaceAll(' ','')],d=w/chars.length
   chars.forEach((v,i)=>{rect(d*i+.15,0,d-.3,h,i%2?'#161c1e':'#202527');text((i+.5)*d,h/2,v,h*.87,d*.83,t==='green'?green:t==='red'?'#ff6951':white,0,true)})
 }else{
   const rows=(s||n).split('|'),l=h/rows.length
   rows.forEach((v,i)=>{rect(0,i*l+.2,w,l-.4,i%2?'#272720':'#202623');text(w/2,(i+.5)*l,v,Math.min(l*.66,6),w*.9,t==='lamp'||i===1?amber:white)})
 }
}
