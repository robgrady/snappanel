// Shared with the monitor planner. This comparison is restricted to the My MTS view.
import {layout as screenLayout,unpack as screenRead,pack as screenWrite,dims as screenDims,mm as screenMM} from './screen/geometry.mjs'
import {surroundModel} from './screen/model.js'
const surroundParam=new URLSearchParams(location.search).get('surround')
let monitorPlan,monitorBounds,monitorGroup,lastEquipmentCode=null
if(surroundParam){
 try{
  monitorPlan=screenRead(surroundParam)
  monitorBounds=screenLayout(monitorPlan)
  window.screenPlanCode=screenWrite(monitorPlan)
 }catch{monitorPlan=null}
}
function monitorDescription(){
 if(!monitorPlan)return (surroundParam?' Invalid monitor plan.':'')+' Screen is a 724 mm × 424 mm example.'
 const g=monitorBounds
 const above=485-117-g.bottom
 return ' '+monitorPlan.diagonal+'″ monitor · '+(g.measured?'entered':'estimated')+' case '+screenDims(g.w,g.h)+'. Surround '+screenDims(g.width,g.height)+'. Its lowest edge is '+screenMM(Math.abs(above))+(above<0?' below':' above')+' desktop level. Check depth, desk travel and VESA offset. Provide independent support. The overlap check excludes this study.'
}
function syncSurround(){
 if(lastEquipmentCode!==gearCode){
  lastEquipmentCode=gearCode
  $('#screenPlan').href='./screen/?gear='+gearCode+(monitorPlan?'#plan='+window.screenPlanCode:'')
 }
 if(!monitorPlan)return
 const enabled=rig==='mts'&&mode==='equipment'&&Object.hasOwn(gearParts,'screen')
 if(!monitorGroup&&enabled){
  monitorGroup=surroundModel(monitorBounds,monitorPlan,()=>requestAnimationFrame(()=>draw()))
  // mts_gear.py · plate front at Y 991 mm, center at TOP + 470 mm + 485 mm.
  monitorGroup.rotation.x=Math.PI/2
  monitorGroup.position.set(0,991-monitorPlan.depth,470.5)
  scene.add(monitorGroup)
 }
 if(monitorGroup)monitorGroup.visible=enabled
 renderer.domElement.dataset.surround=enabled?String(monitorBounds.pieces.length):''
}
