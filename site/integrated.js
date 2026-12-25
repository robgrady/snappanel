// R3.7 has a single pivot for the two panel rows, control and armrest on each side.
// The MTS accessory overlay is a static comparison. Never animate through it.
const liftView=()=>false
let motion=0,headingUp=true
function updateMotionButton(){
 $('#wholeRight').textContent=motion?'Pause entry':+$('#R').value===90?'Lower right side':+$('#R').value>0?'Resume entry':'Play right entry'
}
function stopMotion(){
 if(motion)cancelAnimationFrame(motion)
 motion=0
 updateMotionButton()
}
function prepareControls(){
 $('#motion').hidden=!['all','door','top','pilot','frame','rear','wire'].includes(mode)
 $('#checkMts').hidden=rig!=='mts'
 $('#wholeRight').hidden=mode==='rear'&&which==='L'
 headingUp=true
}
$('#wholeRight').onclick=()=>{
 if(motion){stopMotion();return}
 const initial=+$('#R').value
 if(!initial||initial===90)headingUp=initial===0
 const end=headingUp?90:0
 const duration=3600*Math.abs(initial-end)/90
 const start=performance.now()
 $('#desk').checked=false
 pull='closed'
 const step=now=>{
   const t=Math.max(0,Math.min(1,(now-start)/duration))
   const angle=Math.round(initial+(end-initial)*(.5-.5*Math.cos(t*Math.PI)))
   motion=t===1?0:requestAnimationFrame(step)
   if(+$('#R').value!==angle||!motion){$('#R').value=angle;draw()}
 }
 motion=requestAnimationFrame(step)
 updateMotionButton()
}
for(const event of ['input','click']){
 document.addEventListener(event,e=>{
   if(!motion||e.target.closest('#wholeRight'))return
   if(e.target.closest('button,input,select'))stopMotion()
 },true)
}
$('#checkMts').onclick=()=>{
 layer='cockpit';seatOn=true
 selectView('equipment')
 az=hs(37);el=hs(29);span=2510;focus=v(0,472,18);draw()
}
$('#rightFit').onclick=()=>{
 layer='compare';seatOn=false
 az=hs(114);el=hs(17);span=1030;focus=v(344,125,-259);zoom=1;target=null
 equipmentRefresh()
}
$('#assembled').onclick=()=>selectView('all')
