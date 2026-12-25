// Visual fit references for the round-instrument configurations. Static simulator artwork.
export const pairs=[['RPM','MANIFOLD'],['AIRSPEED','TURN'],['ATTITUDE','HEADING'],['ALTITUDE','VERT SPEED'],['CDI','ADF']]
export const layouts={glass:'Four MFDs + UFC',hybrid:'Six gauges + two MFDs',steam:'Ten steam gauges'}
export function gauges(T,put) {
 function dial(label){
  let canvas=document.createElement('canvas');canvas.width=canvas.height=512
  let g=canvas.getContext('2d'),tau=2*Math.PI,white='#f1efe2',gold='#ffad46',black='#111a20'
  g.translate(256,256);g.fillStyle=black;g.fillRect(-256,-256,512,512)
  g.lineCap='round';g.textAlign='center';g.textBaseline='middle'
  const line=(x,y,u,v,c=white,w=6)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  const str=(s,x,y,size=30,c=white)=>{g.fillStyle=c;g.font='bold '+size+'px Arial';g.fillText(s,x,y)}
  const arc=(r,b,e,c,w=6)=>{g.beginPath();g.arc(0,0,r,b,e);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  const needle=(angle,len=174,c=white)=>{g.save();g.rotate(angle);line(0,40,0,-len,c,11);g.restore();arc(12,0,tau,'#99afb1',10)}
  if(label==='ATTITUDE'){
   g.save();g.rotate(.12);g.fillStyle='#3a87b1';g.fillRect(-360,-360,720,720);g.fillStyle='#94522f';g.fillRect(-360,14,720,360)
   line(-256,14,256,14)
   for(let i=-4;i<=4;i++)if(i){let u=i%2?33:59;line(-u,14+i*27,u,14+i*27,white,4)}
   g.restore()
   for(let s of [-1,1]){line(45*s,0,175*s,0,gold,15);line(45*s,0,45*s,25,gold,14)}
   line(-6,2,6,2,gold,15)
  }
  if(label==='TURN'){
   arc(165,.24*Math.PI,.76*Math.PI,'#aabcc0',22);arc(165,.47*Math.PI,.53*Math.PI,black,25)
   for(let s of [-1,1]){line(0,0,s*162,0,white,14);line(0,0,s*49,-73,white,7)}
   str('L',-162,63,42);str('R',162,63,42);str('2 MIN',0,94,26)
  }
  let compass=['HEADING','CDI','ADF'].includes(label)
  let full=compass||['ALTITUDE','VERT SPEED','ATTITUDE','TURN'].includes(label)
  for(let i=0;i<(full?60:51);i++){
    let a=(i-(full?0:25))*tau/60
    g.save();g.rotate(a)
    line(0,-234,0,i%5?-222:-202,white,i%5?3:7)
    g.restore()
    if(i%5===0&& !['ATTITUDE','TURN'].includes(label)){
      let k=i/5,mark=compass?['N','3','6','E','12','15','S','21','24','W','30','33'][k]:k
      if(label==='AIRSPEED')mark=k*20
      if(label==='RPM')mark=k*3
      if(label==='MANIFOLD')mark=k*4
      if(label==='VERT SPEED')mark=['10','15','20','', '20','15','10','5','2','0','2','5'][k]
      if(label!=='ALTITUDE')str(mark,169*Math.sin(a),-169*Math.cos(a),32)
    }
  }
  if(label==='ALTITUDE')for(let i=0;i<10;i++)str(i,168*Math.sin(i*tau/10),-168*Math.cos(i*tau/10),34)
  if(label==='AIRSPEED'){arc(245,3.7,5.4,'#44b991',10);arc(245,5.4,6,'#ffc44a',10)}
  if(!['ATTITUDE','TURN'].includes(label)){
    str(label,0,-77,25);str(({AIRSPEED:'KNOTS',RPM:'×100',ALTITUDE:'FEET',MANIFOLD:'IN HG','VERT SPEED':'FT/MIN'})[label]||'',0,80,23)
    if(label==='CDI'){line(-27,-136,-27,133,gold,9);for(let i=-2;i<3;i++)line(i*50,0,i*50+1,0,white,13)}
    else {needle(({RPM:1,MANIFOLD:.75,AIRSPEED:.94,HEADING:0,ADF:-.67,ALTITUDE:2.02,'VERT SPEED':-1.57})[label],144,compass?gold:white)
    if(label==='ALTITUDE')needle(-.43,91)}
  }
  arc(250,0,tau,'#425259',8)
  let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map})
 }
 for(let i=0;i<5;i++)for(let n=0;n<2;n++){
   const tag='X'+(i+1),x=(i-2)*203,z=n?301:399
   function add(name,geo,mat,y){geo.translate(x,y,z);put(new T.Mesh(geo,mat),{name,tag,side:'C',lane:'center',role:'display',round:true})}
   const metal=c=>new T.MeshStandardMaterial({color:c,roughness:.62,metalness:.26})
   add('Rim',new T.CylinderGeometry(44,44,11,64),metal('#242c30'),710.5)
   add('Dial',new T.CircleGeometry(39,80).rotateX(Math.PI/2),dial(pairs[i][n]),704.85)
   for(let j of [-1,1])add('Screw',new T.CylinderGeometry(3,3,4,14).translate(j*62,0,0),metal('#86999b'),714)
 }
}
