// Visual comparisons using the grouped pilot and WSO manual figures.
// Artwork coordinates are normalized to the visible aperture. Angles clockwise from top.
export function dialStudy(p,blank=false){
 const k=p.dial,key=p.key,ws=key.startsWith('WS-'),right=/Right/i.test(p.name)||p.side===1
 const ivory='#eeeade',bg='#101216',shadow='#070809',gold='#e8bb5a',red='#c83431',metal='#8c9090',green='#5bc966',blue='#3887ac'
 const hands=[],labels=[]
 let s=''
 const point=(r,a,x=0,y=0)=>[x+r*Math.sin(a*Math.PI/180),y-r*Math.cos(a*Math.PI/180)]
 const g=(angle,x=0,y=0)=>{s+='<g transform="translate('+x+' '+y+') rotate('+angle+')">'}
 const end=()=>s+='</g>'
 function text(t,x,y,h=10,color=ivory,spacing=0){s+='<text x="'+x+'" y="'+(y+h*.35)+'" font-size="'+h+'" fill="'+color+'" letter-spacing="'+spacing+'">'+t+'</text>'}
 function line(x,y,a,b,w=1,c=ivory){s+='<path d="M'+x+' '+y+' L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'}
 function dot(x,y,r,c,edge='none',t=1){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+t+'"/>'}
 function rect(x,y,w,h,c,r=0){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'}
 function poly(q,c=ivory){s+='<polygon fill="'+c+'" points="'+q.map(v=>v.join(',')).join(' ')+'"/>'}
 function tick(a,r,b,w=1.5,c=ivory,x=0,y=0){line(...point(r,a,x,y),...point(b,a,x,y),w,c)}
 function arc(r,a,b,w,c,x=0,y=0){const path=[];for(let j=0;j<=60;j++)path.push(point(r,a+(b-a)*j/60,x,y));s+='<polyline points="'+path.join(' ')+'" stroke="'+c+'" fill="none" stroke-width="'+w+'"/>'}
 function scale(vals,degs,sub=5,r=94,num=71,sz=13,x=0,y=0,rotate=false,color=ivory){
  vals.forEach((t,i)=>{
   const a=degs[i]
   tick(a,r,r-r*.14,r*.024,color,x,y)
   if(t!==''){const [u,v]=point(num,a,x,y);g(rotate?a:0,u,v);text(t,0,0,sz,color);end()}
   if(i<degs.length-1)for(let j=1;j<sub;j++)tick(a+(degs[i+1]-a)*j/sub,r,r*(j===sub/2?.89:.925),r*.012,color,x,y)
  })
 }
 const seq=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
 function drum(t,x,y,h=13,w=h*.78){
  rect(x-t.length*w/2-3,y-h*.8-2,t.length*w+6,h*1.6+4,'#33363a',2)
  rect(x-t.length*w/2-2,y-h*.8-1,t.length*w+4,h*1.6+2,'#030507',1)
  ;[...t].forEach((ch,i)=>{const u=x+(i-t.length/2+.5)*w;rect(u-w*.46,y-h*.72,w*.92,h*1.44,'#1e2021');text(ch,u,y,h);line(u-2,y-h*.65,u+2,y-h*.65,.6,metal)})
 }
 function hand(a,len,x=0,y=0,width=5,c=ivory,tail=9,hub=6,style='spade'){
  const outline=style==='bar'?[[-width/2,tail],[-width/2,-len],[width/2,-len],[width/2,tail]]:style==='fork'?[[-.8,tail],[-.8,-len*.72],[-7,-len*.76],[0,-len],[7,-len*.76],[.8,-len*.72],[.8,tail]]:[[-1,tail],[-1,-len*.33],[-width*.49,-len*.39],[-width*.38,-len*.82],[0,-len],[width*.38,-len*.82],[width*.49,-len*.39],[1,-len*.33],[1,tail]]
  hands.push({a,len,x,y,c,outline,hub,style})
  if(blank)return
  g(a,x,y);poly(outline,c);dot(0,0,hub,'#17191b','#303238',.7);dot(0,0,hub*.3,metal);end()
 }
 function subdial(x,y,r,n,a){dot(x,y,r+1,'#0c0e12','#272a2d');const v=Array.from({length:11},(_,i)=>i%2===0?i:'');v[10]='';scale(v,seq(0,360,11),1,r,r*.73,r*.36,x,y);hand(a,r*.87,x,y,3,ivory,3,2.5)}
 function aircraft(){line(0,-21,0,17,3);line(-17,-2,17,-2,3);line(-7,12,7,12,2.7)}
 function rose(r,offset){
  for(let i=0;i<360;i+=2){const a=i-offset;tick(a,r,i%10===0?r-9:r-4,i%10===0?1.5:.75)
   if(i%30===0){g(a);text(({0:'N',90:'E',180:'S',270:'W'})[i]||i/10,0,-r+16,11);end()}
  }
 }
 dot(0,0,100,bg)
 if(k==='RADAR'){
  scale([0,50,100,150,200,300,500,1000,1500,2000,3000,5000],[0,33,65,91,115,148,190,228,252,270,302,333],5,96,74,9.6)
  text('RADAR ALTITUDE',0,20,10);text('FEET',0,33,10)
  g(315);poly([[-6,-94],[6,-94],[0,-83]],'#cfad74');end()
  hand(135,88,0,0,7);labels.push('Nonlinear height scale','Low-altitude bug','Test and warning lamp')
 }else if(k==='KNOTS'){
  scale([8,10,12,'15','20','25',30,35,40,'',50,'',60,'',70,'',80,''],[18,31,46,65,95,148,185,207,224,232,240,248,256,264,272,280,288,296],3,ws?69:62,ws?56:51,7.5,0,0,true)
  s+='<g id="mach-ring">'
  scale(['.4','.5','.6','.7','.8','.9','1.0','1.2','1.4','1.6','2.0','2.5'],[147,172,198,217,235,252,268,293,313,329,345,365],5,97,81,11,0,0,true)
  s+='</g>'
  g(-9);text('KNOTS',0,-64,8);text('× 10',0,-54,8);end()
  g(-32);text('M A C H',0,67,7);end()
  for(const a of [14,279]){g(a);poly([[-4,-96],[4,-96],[0,-83]]);end()}
  hand(ws?194:208,96,0,0,5,ivory,8,4)
  labels.push('Inner knots scale','Mach ring','Two movable reference bugs')
 }else if(k==='AOA'){
  scale([0,5,10,15,20,25,30],[254,215,176,137,98,49,0],5,95,72,13)
  for(const [i,t] of [...'ANGLE OF ATTACK'].entries()){g(-84+i*4.65);text(t,0,-74,8);end()}
  rect(38,-13,12,41,shadow,2);tick(198,94,80,4);tick(105,94,80,4)
  g(0);poly([[-7,-94],[7,-94],[0,-84]]);end();hand(205,90,0,0,7)
  labels.push('Reverse-reading units','OFF aperture','Approach index')
 }else if(k==='HSI'){
  dot(0,0,84,'#1b1e20','#393939');dot(0,0,55,bg);rose(70,230)
  for(let i=0;i<8;i++)tick(i*45,97,86,i?1.6:2.6)
  for(const x of [-2,-1,1,2])dot(x*13,0,1.25,ivory)
  g(-5);rect(-1,-54,2,34,ivory);rect(-1,20,2,36,ivory);rect(2,-20,2,40,ivory);poly([[-4,-51],[4,-51],[0,-63]]);end()
  g(177);poly([[-6,-87],[6,-87],[6,-79],[0,-72],[-6,-79]],gold);end()
  hand(-3,88,0,0,1.25,ivory,87,1.7,'bar');aircraft()
  drum('090',-29,72,10);drum('229',29,72,10);text('MILES',-29,84,6);text('COURSE',29,84,6)
  for(const [t,x,y] of [['NAV',-65,-49],['DL',-81,-24],['TAC',65,-49],['TGT',81,-24],['ILS',-81,25],['UHF',81,25]])text(t,x,y,7,t==='TAC'?'#fab776':'#79554a')
  labels.push('Rotating compass card','Heading and course controls','Distance and course drums','Mode annunciators')
 }else if(k==='ALT'){
  scale([...Array(10).keys(),''],seq(0,360,11),5,96,78,19)
  text('ALT',29,-42,13);rect(-65,-34,33,12,ws?ivory:shadow)
  if(ws)text('STBY',-48,-28,8,bg)
  drum('01',-46,-2,18,17);drum('0',-16,-2,23,13);text('1000 FT',-46,19,6);text('100 FT',-16,25,6)
  text('IN HG',41,14,6);drum('2992',41,26,10,9)
  hand(25,93,0,0,7);labels.push('Hundreds pointer','Split altitude counter','Pressure drums','STBY flag')
 }else if(k==='VVI'){
  for(const sign of [-1,1])scale(['','.5',1,2,4,6],[-90,-67,-31,14,52,79].map(a=>-90+sign*(a+90)),5,95,71,14)
  line(83,-9,83,9,3);tick(-90,95,81,6);text('UP',-46,-21,9);text('DOWN',-39,26,8);text('1000 FT PER MIN',0,-15,8)
  hand(ws?-85:-88,92,0,0,6);labels.push('Left-hand zero','Nonlinear climb and descent arcs','Six-thousand limit')
 }else if(k==='STBY'){
  const r=ws?77:72
  dot(0,0,98,'#24272a');dot(0,0,r+4,shadow)
  s+='<defs><clipPath id="ball"><circle r="'+r+'"/></clipPath></defs><g clip-path="url(#ball)">'
  rect(-80,-80,160,80,'#9ba6b2');rect(-80,0,160,80,'#151719')
  for(const side of [-1,1]){
   const col=side===-1?bg:ivory
   for(let i=1;i<=7;i++)line(i%2?-12:-36,side*i*9,i%2?12:36,side*i*9,.8,col)
   text(side===-1?'CLIMB':'DIVE',0,side*24,9,col,2)
   text('3   0',0,side*55,11,col)
  }
  line(0,-60,0,63,1,metal);end()
  for(let j=-60;j<=60;j+=10)tick((ws?0:180)+j,95,j%30?87:81,j%30?1.7:3)
  g(ws?0:180);poly([[-6,-77],[6,-77],[0,-92]]);end()
  for(const side of [-1,1]){line(80*side,0,12*side,0,6,shadow);line(65*side,0,12*side,0,2.4);line(12*side,0,0,9,2.4)}
  labels.push(ws?'Rear attitude ball':'Independent standby ball',ws?'Upper roll arc':'Lower roll arc','Cage control')
 }else if(k==='BDHI'){
  rose(95,225);dot(0,0,58,'#101316');drum('000',31,0,10,8)
  hand(32,87,0,0,5,ivory,82,5,'fork');hand(122,92,0,0,4,'#a5adb3',76,5)
  labels.push('Slaved compass rose','Two bearing pointers','Range counter')
 }else if(k==='ILS'){
  drum('230',0,-74,13);text('COURSE',0,-56,7)
  dot(0,13,61,'#15191e','#444');for(let i=-4;i<=4;i++)dot(0,13+i*10,2.4,'none',ivory,.9)
  for(let j=0;j<360;j+=5)tick(j,60,j%45?56:52,1,metal,0,13)
  for(const a of [45,135,225,315]){g(a,0,13);text('45',0,-48,8,blue);end()}
  text('GLIDE',-76,5,7);text('SLOPE',-76,14,7);text('LOC  OR  RANGE',0,82,7)
  hand(90,55,0,13,2,gold,55,3,'bar');hand(0,55,0,13,2,gold,55,3,'bar')
  rect(-12,-44,24,10,ivory);text('OFF',0,-39,8,bg);g(-90,-52,10);rect(-12,-5,24,10,ivory);text('OFF',0,0,8,bg);end()
  labels.push('Course drums','Glide slope and localizer bars','Two OFF shutters')
 }else if(k==='TURN'){
  for(const a of [-24,0,24]){g(a);poly([[-6,-82],[6,-82],[0,-70]]);end()}
  hand(0,69,0,0,11,ivory,3,4,'bar')
  rect(-56,24,112,31,'#3c474e',7);rect(-52,27,104,25,'#14191f',6);dot(5,39,11,'#c1c1b0')
  for(const x of [-13,13])line(x,24,x,55,2)
  text('4 MIN TURN',0,69,10);labels.push('Four-minute turn bar','Slip tube and centering marks')

 }else if(k==='FUEL'){
  scale([0,2,4,6,8,10],seq(-90,90,6),10,95,73,12,0,4)
  arc(82,-90,18,7,'#b6b9b3')
  for(const [j,t] of [...'LBS X 1000'].entries()){g(-37+j*8.2);text(t,0,-53,8);end()}
  text('FUEL',0,-32,16);text('LBS X 10',0,-14,11)
  drum('0590',0,17,20,18);text('LBS TOTAL',0,48,11);text('INTERNAL',0,61,11)
  labels.push('Fuselage quantity tape','Four-place internal total','Independent scales')
 }else if(k==='FLOW'){
  scale([0,1,2,3,4,6,8,10,12],[0,75,155,222,247,270,293,315,337],5,95,77,15)
  text('FUEL',0,-48,14);text('FLOW',0,-32,14);text('PPH X 1000',0,32,11)
  hand(right?113:108,88,0,0,8);labels.push('Expanded low-flow arc','Nonlinear high-flow arc','Independent engine indication')
 }else if(k==='RPM'){
  scale([10,20,30,40,50,60,70,80,90,100],seq(37,270,10),5,95,73,13)
  for(let i=0;i<10;i++)tick(4+i*3,95,86,1.7)
  text('PER  CENT',0,19,10);text('RPM',0,34,13)
  subdial(-35,-33,30,10,right?180:145);tick(270,98,79,5,red)
  hand(right?142:139,93,0,0,8);labels.push('Percentage arc','Inset units hand','Red limit marker')
 }else if(k==='EGT'){
  scale([1,2,3,4,5,6,7,8,9,10,11,12],seq(128,392,12),2,95,74,17)
  text('TEMP.',-6,-38,11);text('°C X 100',-6,-25,10);subdial(45,-8,25,10,right?93:213)
  tick(270,96,83,5,red);rect(-11,35,22,7,'#353a3c');hand(right?257:246,90,0,0,8)
  labels.push('Hundreds hand','Offset tens subdial','Temperature index')
 }else if(k==='NOZZLE'){
  for(let i=-2;i<=2;i++){
   tick(i*25,88,75,4,ivory,0,42)
   if(Math.abs(i)<2){const x=40*i;text(i===-1?3:1,x,-72,11);line(x-6,-63,x+6,-63,1);text(i===0?2:4,x,-54,11)}
  }
  text('OPEN',-64,5,11);text('CLOSE',63,5,11);text('JET',0,-10,12);text('NOZZLE',0,4,11);text('POSITION',0,17,11)
  hand(right?44:41,77,0,42,10);labels.push('Offset pivot','Quarter-position fractions','Open and closed ends')
 }else if(k==='G'){
  scale([-4,-2,0,2,4,6,8,10],seq(-207,105,8),4,95,72,16)
  text('ACCELERATION',0,-22,8);text('g UNITS',0,-11,8)
  if(!ws)for(const a of [-159,-45,21,66])tick(a,96,81,5,red)
  hand(-106,76,0,0,5,'#b9b5aa');hand(ws?-52:-38,83,0,0,6,'#b9b5aa');hand(-71,90,0,0,7)
  labels.push('Live acceleration','Two peak-memory hands','Reset button')
 }else if(k==='OIL'){
  scale([0,20,40,60,80,100],[108,172,236,300,364,428],4,94,70,14)
  arc(88,203,300,7,blue);tick(145,97,73,5,red);tick(300,97,73,5,red)
  text('OIL',0,21,13);text('PSI',0,36,12);hand(right?249:256,86,0,0,9)
  labels.push('Oil pressure','Operating band','Red indices')
 }else if(k==='HYD'){
  const dual=key==='FP-46'
  scale([0,1,2,3,4],[-145,-74,0,71,145],5,95,70,14)
  arc(89,53,89,8,blue);tick(97,97,77,5,red);tick(-4,97,77,5,red)
  text('HYDRAULIC',0,-32,11);text('PSI X 1000',0,34,10);text(dual?'PC  1   2':'UTILITY',0,49,9)
  if(dual)hand(62,91,0,0,8,'#a1b8cb',7,6,'fork')
  hand(dual?78:71,85,0,0,8)
  labels.push(dual?'Separate PC-1 and PC-2 hands':'Utility hand','Pressure band')
 }else if(k==='AIR'){
  scale([0,10,20,30,40,50],seq(-150,150,6),10,94,73,14)
  arc(91,10,48,6,blue);tick(51,97,75,6,red)
  text('PNEUMATIC',0,-33,13);text('PRESSURE',0,33,12);text('PSI X 100',0,46,10);hand(30,91,0,0,7)
  labels.push('Manifold pointer','Hundreds scale','Caution sector')
 }else if(k==='BOOST'){
  scale([0,1,2,3,4,5],[77,139,206,270,346,401],5,94,72,14)
  text('BOOST PUMP',0,-32,13);text('PSI X 10',0,32,12);hand(right?275:269,86,0,0,10)
  labels.push('Pump pressure','Tenfold multiplier')
 }else if(k==='TRIM'){
  scale([6,4,2,0,2,4,6,8],seq(-163,-18,8),2,94,75,10,4,0)
  text('NOSE UP',26,-47,10);text('TRIM',31,-23,12);text('NOSE DN',27,48,10)
  hand(-119,88,14,0,11);labels.push('Trim-unit arc','Nose up and down sectors')
 }else if(k==='CLOCK'){
  for(let i=0;i<60;i++){
   const a=i*6;tick(a,96,i%5===0?88:91,i%5===0?2:1)
   if(i%5===0){
    text(i/5||12,...point(64,a),17)
    g(a);text(i||60,0,-80,7);end()
   }
  }
  hand(36,57,0,0,9);hand(-28,80,0,0,5);hand(144,74,0,0,3,'#bdbdaf',10,4,'fork');hand(71,94,0,0,1.5,ivory,19,4,'bar')
  labels.push('Hour and minute hands','Elapsed minute and second hands','Setting and timer controls')
 }else if(k==='COMPASS'){
  rect(-74,-47,148,94,'#393a39',12);rect(-69,-42,138,84,shadow,8)
  for(let i=-6;i<=6;i++){line(i*10,-3,i*10,i%3?6:13,1.4);if(i%3===0)text(['30','W','24','21','S'][i/3+2],i*10,-16,12)}
  line(0,-40,0,40,2,'#ddc793');rect(-62,49,124,25,'#202224',4)
  for(const x of [-48,48]){dot(x,62,6,'#96835a');line(x-5,62,x+5,62,2,bg)}
  labels.push('Reversed heading card','Vertical lubber line','Compensator access')
 }else if(k==='LOS'){
  dot(0,0,95,'#101217')
  for(let a=-110;a<=-20;a+=7)tick(a,94,80,4)
  for(let a=70;a<=110;a+=10)tick(a,94,84,4)
  text('LOS',0,-74,12)
  for(const side of [-1,1]){rect(side*31-15,-50,30,13,shadow,2);line(side*23,0,side*68,0,4)}
  arc(85,114,246,12,'#164029');hand(180,90,0,0,10);labels.push('Roll indication','Elevation windows','Lower sector')
 }else if(k==='RWR'){
  dot(0,0,100,'#090f0d')
  for(let a=0;a<360;a+=15)tick(a,98,a%90===0?12:79,.8,'#697774')
  for(let r of [15,58])dot(0,0,r,'none','#73827a',.8)
  line(-13,0,13,0,1,green);line(0,-14,0,-5,1,green)
  text('135',0,86,13,green,1);for(const [x,y] of [[-42,-42],[39,-44],[-43,49],[44,45]])text('2',x,y,13,green)
  s+='<path d="M44 32L57 45L44 58L31 45Z" fill="none" stroke="'+green+'"/>'
  labels.push('Quadrant graticule','Azimuth ticks','Illustrative green trace')
 }else if(k==='DSCG'){
  dot(0,0,100,'#07140f')
  for(const side of [-1,1]){line(34*side,-75,34*side,67,1,green);line(-63,36*side,63,36*side,1.5,green);line(9*side,0,72*side,0,2,green)}
  line(0,-75,0,66,1,green);line(-47,-12,47,-12,1,green);text('25',-31,-50,8,green)
  labels.push('Radar raster','Graticule','Comparison pattern')
 }else if(k==='OXY'||k==='CABIN'){
  const oxy=k==='OXY'
  scale(oxy?[0,1,2,3,4,5,6,7,8,9,10]:[0,5,10,15,20,25,30,35,40],seq(-135,135,oxy?11:9),5,94,73,13)
  if(oxy)arc(95,-135,-108,5,red)
  text(oxy?'OXYGEN':'CABIN',0,20,13);text(oxy?'LITERS':'ALT X 1000',0,39,11)
  hand(oxy?85:-98,89,0,0,6)
  labels.push(oxy?'Quantity study':'Cabin altitude study','Range and legend unverified')
 }else if(k==='PSI'){
  scale([0,20,40,60,80,100,200,300,400,500],[-88,-70,-53,-36,-19,0,21,42,64,88],2,92,70,10,0,5)
  hand(-9,89,0,5,7);text('OXYGEN',0,36,15);text('PSI',0,53,12);labels.push('Oxygen pressure','Expanded low range')
 }else throw Error('No instrument reference for '+k)
 const d=p.w-12
 const pic='<svg xmlns="http://www.w3.org/2000/svg" width="'+d+'mm" height="'+d+'mm" viewBox="-100 -100 200 200"><g font-family="Arial,sans-serif" text-anchor="middle" font-weight="500">'+s+'</g></svg>'
 return {pic,hands,labels}
}
