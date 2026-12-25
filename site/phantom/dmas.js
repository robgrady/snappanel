// PH-01 visual overlays. The course surround and its location are provisional.
export function selector(c){
 c.scale(8,8)
 c.fillStyle='#21272b';c.fillRect(0,0,148,69)
 c.strokeStyle='#cad2c7';c.lineWidth=.6
 c.font='bold 4.3px Arial';c.textAlign='center';c.fillStyle='#efefdc'
 for(const [s,x,y] of [['BRG/DIST',33,64],['MODE',112,64],['VOR',10,18],['TAC',10,23],['TAC',25,14],['ADF',39,8],['TAC',39,14],['NAV',56,18],['CMPTR',94,7],['NAV',89,18],['APR',108,14],['HDG',132,17],['TAC',87,29],['VOR',86,42],['ILS',86,48]])c.fillText(s,x,y)
 for(const line of [[5,19,15,19],[33,9,45,9],[80,43,92,43],[94,8,94,10],[89,13,89,10,108,10,108,11]]){
  c.beginPath();for(let i=0;i<line.length;i+=2)c.lineTo(line[i],line[i+1]);c.stroke()
 }
 for(const [x,angles] of [[33,[-55,-20,15,51]],[112,[-112,-72,-36,-9,41]]]){
  c.save();c.translate(x,36)
  c.beginPath();c.arc(0,0,16,0,Math.PI*2);c.stroke()
  for(const a of angles){c.save();c.rotate(a*Math.PI/180);c.fillRect(-.6,-19,1.2,3);c.restore()}
  c.restore()
 }
}
export function course(c){
 c.scale(8,8);c.fillStyle='#23282a';c.fillRect(0,0,70,98)
 c.textAlign='center';c.font='bold 3.5px Arial'
 for(const [x,t] of [[18,'INVALID LABS'],[52,'IN RANGE']]){
  c.fillStyle='#0b0e10';c.fillRect(x-15,6,30,10)
  c.fillStyle=x===18?'#e1a654':'#b4d7ba';c.fillText(t,x,12)
 }
 c.fillStyle='#eeeeda'
 for(const [s,x,y] of [['COURSE',17,24],['NAV POINT',53,24],['DIR TRK',17,31],['DEST A',53,31],['HSI',6,45],['KYBD',41,45],['KYBD',17,59],['DEST B',53,59],['LABS AID',15,76],['WPN LIST',55,76]])c.fillText(s,x,y)
 c.beginPath();c.fillRect(3,63,64,.6)
}
