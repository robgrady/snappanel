// Geometry uses the CAD datums in Desk/geometry.json. Only the pod moves along
// the desk edge. Always transform the panel and its harness as one rigid set.
const deskViews={
 all:[0,20,1140,[0,510,77],'Desk clamps','Panels facing the pilot','The carriers tilt 60° above the desk and turn 15° toward the pilot. Use one or both. The keyboard shows the available space.'],
 pilot:[0,-22,1100,[0,512,131],'Pilot view','Check your reach','Example eye point 435 mm above the desktop and 680 mm back from its edge. Drag to look around. Check hand, sightline and monitor clearance on your own desk.'],
 arrange:[0,30,1020,[0,505,152],'Desk assignments','Arrange modules','Choose a panel and a destination. Both carriers use 20 rail positions. The left example has a removable four-row blank.'],
 mount:[35,-26,510,[344,465,5],'Under the desk','Two padded jaws per base','Each clamp reaches 44 mm under the edge to the pad center. Check for an apron, drawers, uneven edges and handwheel clearance. The screw travel is illustrative.'],
 top:[0,89.98,1270,[0,590,36],'Desk plan','Independent clamp positions','Each 208 mm × 280 mm base stays square to the desk edge. The angled carrier turns inboard. Slide each base to suit your reach before fitting.'],
 wire:[-9,31,1020,[0,531,132],'Behind the faceplates','Local wiring','Each side has its own controller space. The WAGO 231 switch contacts are shown. Provide separate support and clearance for optional cables. Route all leads away from clamp screws.']
}
let pods='LR',offsets={L:344,R:344}
const signOf=s=>s==='L'?-1:1
const availablePods=['LI1','LI2','RI1','RI2']
function deskState(a,b,c){
 pods=['L','R','LR'].includes(a)?a:'LR'
 const dist=x=>Number.isInteger(+x)&&+x>=304&&+x<=540? +x:deskSpec.center
 offsets={L:dist(b),R:dist(c)}
 deskIds.splice(0,deskIds.length,...availablePods.filter(k=>pods.includes(k[0])))
 all('[data-pods]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.pods===pods))
 for(const s of ['L','R']){
   $('#spacing'+s).value=offsets[s]
   $('#spacing'+s).parentElement.hidden=!pods.includes(s)
 }
}
function deskUI(){
 for(const s of ['L','R']){
    $('#pos'+s).value=offsets[s]+' mm'
    $('#sidePick option[value="'+s+'"]').disabled=rig==='desk'&&!pods.includes(s)
 }
 $('#podGap').textContent=pods==='LR'?(offsets.L+offsets.R-208)+' mm between base plates':'One independent base · two clamps'
 const assembly={L:'Left',R:'Right',LR:'Pair'}[pods]
 $('#deskCAD').href='./desk-'+assembly.toLowerCase()+'.step'
 $('#deskCAD').textContent=assembly+' STEP ↓'
 if(rig==='desk'){
   $('#rigHint').textContent='20 positions per carrier  /  '+$('#thick').value+' mm desk'
   if(!pods.includes($('#sidePick').value))$('#sidePick').value=pods[0]
   $('[data-v=wago]').disabled=pods==='L'
 }else $('[data-v=wago]').disabled=false
}
function deskCam(k){
 const a=deskViews[k]
 if(!a)return views[k]
 const [azimuth,elev,extent,pt,...words]=a
 if(k==='mount'){
   const s=pods==='L'?'L':'R'
   return [signOf(s)*azimuth,elev,extent,[signOf(s)*offsets[s],...pt.slice(1)],s==='L'?'Left base · underside':'Right base · underside',...words.slice(1)]
 }
 if(!['top','pilot'].includes(k)){
   if(pods!=='LR')return [signOf(pods)*-15,k==='all'?19:elev,k==='all'?615:465,[signOf(pods)*(offsets[pods]-16),...pt.slice(1)],...words]
   return [azimuth,elev,extent+offsets.L+offsets.R-688,[(offsets.R-offsets.L)/2,...pt.slice(1)],...words]
 }
 return a
}
function deskPose(o,d){
 const s=d.side
 if(s!=='R'&&s!=='L')return
 const i=signOf(s)
 if(d.role==='desktop'){
   o.position.x=i*(offsets[s]-deskSpec.center)
   return
 }
 o.rotation.set(hs(deskSpec.angle),0,hs(-i*deskSpec.toe),'ZYX')
 o.position.set(-i*deskSpec.center,-deskSpec.start,-9).applyQuaternion(o.quaternion)
 o.position.add(v(i*offsets[s],deskSpec.y,deskSpec.z))
}
window.deskReview={
 save(q){q.set('pods',pods);q.set('pos',[offsets.L,offsets.R].join(','))},
 restore(q){deskState(q.get('pods'),...(q.get('pos')||'').split(','))}
}
window.deskReview.restore(new URLSearchParams(location.hash.slice(1)))
all('[data-pods]').forEach(el=>el.onclick=()=>{
 deskState(el.dataset.pods,offsets.L,offsets.R)
 selectView(mode);window.dispatchEvent(new Event('snaplayout'))
})
for(const s of ['L','R'])$('#spacing'+s).oninput=e=>{
 offsets[s]=+e.target.value;deskUI()
 const a=deskCam(mode)
 span=a[2];focus=v(...a[3]);draw()
}
