// Workshop-only demonstration. Linkable presets stay still until the user starts a test.
export function chronograph(controls,draw){
 let timer,mode='sample',start=0,value=0,target
 const main=controls.querySelector('[data-run]'),time=controls.querySelector('output')
 const clear=controls.querySelector('[data-zero]')
 const two=n=>String(Math.floor(n)).padStart(2,'0')
 function tick(){
  if(!target)return
  if(mode==='running')value=(performance.now()-start)/1000%3600
  const now=new Date(),mins=now.getMinutes()+now.getSeconds()/60
  const pose=[30*(now.getHours()%12)+mins/2,6*mins,value/10,6*value]
  target.hands.forEach((arm,j)=>arm.rotation.z=-pose[j]*Math.PI/180)
  time.textContent=two(value/60)+'∶'+two(value%60)+'.'+Math.floor(value*10)%10
  draw()
 }
 function reset(){
  clearInterval(timer);timer=null;mode='sample';value=0
  main.textContent='Start timer';clear.disabled=true;time.textContent='Sample'
 }
 function press(){
  target.press.position.z=-1.3
  const saved=target
  setTimeout(()=>{saved.press.position.z=0;if(saved===target)draw()},155)
 }
 main.onclick=()=>{
  if(!target)return
  if(mode==='running'){
   tick();mode='stopped';main.textContent='Resume timer'
  }else{
   start=performance.now()-value*1000
   mode='running';main.textContent='Stop timer';clear.disabled=false
  }
  press();tick()
  if(!timer)timer=setInterval(()=>{if(!document.hidden)tick()},100)
 }
 clear.onclick=()=>{
  if(!target)return
  value=0;mode='stopped';main.textContent='Start timer';press();tick()
 }
 return (clock,available)=>{
  reset();target=available?clock:null
  controls.hidden=!target
 }
}
