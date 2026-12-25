// Draft simulator scales. No aircraft drawing or raster embedded.
const ink='#f6f3de', gold='#ffb658', red='#ea654b', dark='#0b1014'
export function scale(p,fixed=false){
 const k=p.dial,d=p.w-12
 let a=''
 function txt(x,y,str,size=10,c=ink){a+='<text text-anchor="middle" x="'+x+'" y="'+(y+size*.35)+'" fill="'+c+'" font-size="'+size+'">'+str+'</text>'}
 function line(x,y,X,Y,w=1,c=ink,angle=0){a+='<path transform="rotate('+angle+')" d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
 function rect(x,y,w,h,c){a+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
 function circ(x,y,r,c,edge='none',th=1){a+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+th+'"/>'}
 function hand(deg,len=84,col=ink,w=3){
  if(!fixed){line(0,12,0,-len,w,col,deg);line(0,6,0,-len*.56,w*2,col,deg);circ(0,0,7,'#232c31','#9eabac')}
 }
 function ticks(s,start=-143,span=286,r=96,h=13){
  let vals=s.split(' '),n=(vals.length-(span===360?0:1))*5
  for(let i=0;i<n+(span===360?0:1);i++){
   let deg=start+i*span/n,t=deg*Math.PI/180
   line(0,-r,0,-r+(i%5?6:14),i%5?1.3:3,ink,deg)
   if(i%5===0)txt((r-28)*Math.sin(t),-(r-28)*Math.cos(t),vals[i/5],h)
  }
 }
 function drum(t,y){
  rect(-42,y-9,84,18,'#232a2e')
  ;[...t].forEach((v,i)=>{const x=(i-t.length/2+.5)*80/t.length;txt(x,y,v,14);line(x-40/t.length,y-8,x-40/t.length,y+8,1,dark)})
 }
 circ(0,0,100,dark)
 const right=p.name.startsWith('Right')
 if(k==='ILS'){
  txt(0,-73,'COURSE',10);drum('270',-48)
  for(let i=-4;i<=4;i++){circ(17*i,0,2,ink);circ(0,17*i,2,ink)}
  line(-9,-34,-9,72,3,gold);line(-75,14,75,14,3,gold)
  txt(-47,54,'NAV',9,red);txt(46,54,'GS',9,red)
 }else if(k==='TURN'){
  txt(-57,-30,'L',20);txt(57,-30,'R',20)
  for(const i of [-1,0,1])line(0,-86,0,-67,5,ink,i*30)
  line(0,0,9,-58,6);circ(0,0,6,ink)
  a+='<path d="M-62 27Q0 54 62 27" fill="none" stroke="#ccc" stroke-width="16"/>'
  circ(7,40,8,dark);txt(0,68,'2 MIN',10)
 }else if(k==='BDHI'){
  ticks('N 3 6 E 12 15 S 21 24 W 30 33',0,360,96,12)
  drum('042',-29);txt(0,32,'MILES',8);line(0,-53,0,53,3,gold,46)
  line(-9,-39,0,-53,3,gold,46);line(9,-39,0,-53,3,gold,46)
  line(0,-48,0,48,2,ink,-38);circ(0,0,5,ink)
 }else if(k==='PSI'){
  ticks('0 100 200 300 400 500',-137,274,96,11);txt(0,-22,'OXYGEN',10);txt(0,29,'PSI');hand(87)
 }else if(k==='ADI'||k==='STBY'){
  circ(0,0,81,'#83929c');a+='<path d="M-81 0A81 81 0 0 0 81 0Z" fill="#34322e"/>'
  for(let i=-6;i<=6;i++){
   line(0,-97,0,i%3?-89:-82,2,ink,i*10)
   if(i===0)continue
   const y=i*11,w=i%2?11:23,c=i<0?dark:ink
   line(-w,y,w,y,1.3,c)
   if(i%2===0)txt(32,y,Math.abs(i*5),7,c)
  }
  line(0,-74,0,74,1,dark)
  for(let j of [-1,1]){line(j*63,0,j*12,0,7,dark);line(j*63,0,j*12,0,3,gold);line(j*12,0,0,8,3,gold)}
  if(k==='ADI'){
   for(let i=-2;i<=2;i++){circ(i*15,58,2,ink);circ(-60,i*15,2,ink)}
   line(-14,-62,-14,64,2,ink);line(-64,13,60,13,2,ink)
   rect(-30,82,60,9,'#afb4ac');circ(4,86,5,dark)
  }
 }else if(k==='HSI'){
  ticks('N 3 6 E 12 15 S 21 24 W 30 33',0,360)
  circ(0,0,49,'none','#777',.8)
  for(let j=-2;j<=2;j++)circ(14*j,0,2,'none',ink)
  for(let j of [-1,1])line(0,j*40,0,j*87,4,ink,22)
  line(0,-36,0,36,3,ink,22);line(-11,-64,0,-85,3,ink,22);line(11,-64,0,-85,3,ink,22)
  line(0,-24,0,26,4,gold);line(-23,0,23,0,4,gold);line(-10,19,10,19,3,gold)
  line(0,-49,0,-90,2,'#98c9ad',-67)
  txt(-40,-39,'023',9);txt(39,40,'TAC',8)
 }else if(k==='DSCG'||k==='RWR'){
  const c=k==='RWR'?'#a3c08b':'#66e77d'
  circ(0,0,99,'#091815')
  if(k==='RWR'){
   for(let i=1;i<=4;i++)circ(0,0,i*23,'none',c,.8)
   for(let j=0;j<36;j++)line(0,-94,0,j%3?-90:-84,1,c,j*10)
   line(-8,0,8,0,2,c);line(0,-10,0,10,2,c)
  }else{
   for(const i of [-1,1]){line(i*43,-72,i*43,62,1,c);line(-54,i*32,54,i*32,1,c)}
   line(-58,-9,58,-9,1.3,c);line(-28,8,28,8,1,c);line(0,0,0,16,1,c);txt(-31,-77,'25',7,c)
  }
 }else if(k==='COMPASS'){
  for(let i=-8;i<=8;i++){line(i*11,-15,i*11,i%3?-7:2);if(i%3===0)txt(i*11,-29,['6','3','N','33','30'][i/3+2],15)}
  line(0,-9,0,42,2,gold)
 }else if(k==='LOS'){
  ticks('11 8 5 2 0 3 6 9 12 16',-110,270,94,10);line(-80,0,80,0)
  for(let j=0;j<3;j++)rect(-24+j*17,24,14,8,['#84b691','#918a63','#904a38'][j])
  hand(36)
 }else if(k==='FUEL'){
  drum('08520',-44);txt(0,-64,'INTERNAL',9);txt(0,70,'LB × 1000',10)
  for(let j=0;j<=8;j++){line(-16,45-j*8,-6,45-j*8,2);if(j%2===0)txt(-28,45-j*8,j,9)}
  rect(0,-20,20,67,'#384044');rect(0,3,20,44,ink);txt(55,12,'FUS',10)
 }else if(k==='NOZZLE'){
  ticks('0 2 4 6 8 10',-71,142);txt(-49,8,'OPEN',11);txt(48,8,'CLOSE',10);txt(0,43,'NOZZLE',12);hand(right?34:-52)
 }else if(k==='VVI'){
  ticks('0 1 2 3 4 6 4 3 2 1',-90,360)
  txt(0,-31,'UP',10);txt(0,31,'DOWN',10);txt(27,0,'1000',9);hand(-78)
 }else if(k==='CLOCK'){
  ticks('12 1 2 3 4 5 6 7 8 9 10 11',0,360)
  circ(0,-32,19,'#181f23',ink);txt(0,-32,'30',10);hand(-56,46);hand(81,75);hand(195,86,red,1)
 }else if(k==='ALT'){
  ticks('0 1 2 3 4 5 6 7 8 9',0,360)
  drum('01240',-28);drum('2992',31);txt(0,49,'IN HG',8);hand(84)
 }else{
  const [v,caption,unit,deg]=({
    KNOTS:['80 1 15 2 25 3 35 4 5 6 7','KNOTS','× 100',40],
    RADAR:['0 1 2 3 4 5 6 8 10 15 20','RAD ALT','FT × 100',-32],
    AOA:['0 5 10 15 20 25 30','AOA','UNITS',-34],
    FLOW:['0 1 2 3 4 5 6 8 10 12','FUEL FLOW','LB / HR × 1000',-37],
    RPM:['0 1 2 3 4 5 6 7 8 9 10','RPM','PERCENT',70],
    EGT:['0 2 4 5 6 7 8 9 10 12','EGT','°C × 100',-7],
    TRIM:['0 2 4 6 8 10','STAB','TRIM',16],
    BOOST:['0 10 20 30 40 50','BOOST','PSI',11],
    G:['-4 -2 0 2 4 6 8 10','ACCEL','G',-41],
    OIL:['0 2 4 6 8 10','OIL','PSI × 10',62],
    HYD:['0 1 2 3 4','HYD','PSI × 1000',69],
    AIR:['0 1 2 3 4','AIR','PSI × 1000',59]
  })[k]
  ticks(v);txt(0,-25,caption,11);txt(0,38,unit,9)
  if(['RPM','EGT','OIL','HYD'].includes(k))for(let i=118;i<135;i++)line(0,-96,0,-90,2,red,i)
  if(k==='RPM'){circ(0,22,17,'#171a1d',ink);line(0,22,11,14,2)}
  if(k==='KNOTS'){circ(0,0,47,'none','#777');txt(0,19,'M .65',12)}
  if(k==='G'){hand(-82,75,gold,1.5);hand(51,75,gold,1.5)}
  if(k==='HYD'&&p.key==='FP-46')hand(47,72,gold,2)
  hand(deg+(right?7:0))
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+d+'mm" height="'+d+'mm" viewBox="-100 -100 200 200"><g font-family="Arial,sans-serif" font-weight="bold">'+a+'</g></svg>'
}
