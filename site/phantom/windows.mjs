// Demonstration states only. Keys follow the workshop inventory.
export function windowStudy(p,q){
 const [w,h]=q.hole,k=p.key,n=q.n
 const bg='#0d1010',fg='#eae8d9',L=w/h*100
 let s='',labels=[]
 const line=(x,y,a,b,width=2,c=fg)=>s+='<path stroke="'+c+'" stroke-width="'+width+'" d="M'+x+' '+y+' L'+a+' '+b+'"/>'
 const text=(v,x,y,size=54,c=fg)=>s+='<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'">'+v+'</text>'
 const rect=(x,y,a,b,c)=>s+='<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" fill="'+c+'"/>'
 rect(0,0,L,100,bg)
 if(n==='Flow'){
  rect(30,6,L-60,88,'#dddcd4');labels=['Flow shutter','Open example']
 }else if(n==='Sync'){
  line(L/2,8,L/2,92);text('−',L*.2,65);text('+',L*.8,65);rect(L*.55,15,9,70,fg);labels=['Sync index','Example offset']
 }else if(k==='WS-bow'){
  for(let j=-6;j<=6;j++){
   const x=L/2+j*L/14
   line(x,52,x,j%3?68:83,3)
   if(j%3===0)text(['30','W','24','21','S'][j/3+2],x,42,32)
  }
  line(L/2,4,L/2,96,4,'#d0ad55')
  labels=['Compass card','Fixed lubber line']
 }else if(n==='METER'||n==='QUANTITY'){
  for(let j=-10;j<=10;j++){
   const x=L/2+j*L/23,y=12+j*j*.28
   line(x,y,x-j*.5,y+(j%5?10:20),j%5?2:4,j>7?'#dc5344':fg)
  }
  line(L/2,98,L*(n==='QUANTITY'?.74:.46),19,5)
  text(n==='QUANTITY'?'QTY':'−       +',L/2,80,24)
  labels=['Arc and pointer study','Range unverified']
 }else if(['SLATS','FLAPS'].includes(n)){
  for(const x of [L*.18,L*.82]){
   line(x,10,x,90,5)
   for(let j=0;j<3;j++)line(x-12,13+j*37,x+12,13+j*37,4)
   rect(x-16,72,32,14,'#dfdaca')
  }
  text(n==='SLATS'?'OUT':'DN',L/2,67,46)
  labels=['Left and right travel cues','Extended example']
 }else if(k==='FP-32'){
  line(L/2,13,L/2,54,8)
  line(L/2-24,13,L/2+24,13,6)
  s+='<circle cx="'+L/2+'" cy="64" r="22" fill="none" stroke="#f5f5e6" stroke-width="9"/>'
  labels=['Gear wheel symbol','Down example']
 }else{
  const v=k.startsWith('PH-')||k==='WS-03D'?q.s:({COURSE:'229',RANGE:k==='FP-15'?'1500':'025',MILS:'042',ROUNDS:'0639','GROUND SPEED':'352','TRUE AIRSPEED':'419','UHF CHAN':'07',TIMER:'014',ANGLE:'037',LEFT:'012',RIGHT:'025',CHAFF:'030',FLARE:'015',CHAN:k==='WS-L6'?'067':'12',FREQ:'251.00',DIST:'047',ALT:'1250',WIND:'025',DIR:'315',VAR:'07',LAT:'34°12',LON:'117°36',STEER:'05'})[n]
  if(!v)throw Error(k+n)
  const width=Math.min(81,(L-10)/v.length),digital=k==='WS-03D'
  for(const [j,ch] of [...v].entries()){
   if(ch===' ')continue
   const x=L/2+(j-(v.length-1)/2)*width
   if(!digital){
    rect(x-width*.475,4,width*.95,92,'#212322')
    for(const y of [7,93])line(x-width*.3,y,x+width*.3,y,2,'#494a44')
   }
   text(ch,x,73,Math.min(71,width*1.25),digital?'#9be8ae':fg)
  }
  labels=[digital?'DMAS display study':'Counter study','Example only · verify digit count']
 }
 return {pic:'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+L+' 100"><g font-family="monospace" text-anchor="middle">'+s+'</g></svg>',labels}
}
