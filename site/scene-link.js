// Bundled in the same scope as the cockpit. Only the review pose goes in a link.
function sceneState(){
  const q = new URLSearchParams({view:mode})
  q.set('lift', [$('#L').value, $('#R').value].join(','))
  q.set('kit', ['left','right','aux','desk'].map(k=>Number($('#'+k).checked)).join(''))
  q.set('light',lit)
  q.set('cam',[az%(2*Math.PI),el,zoom,span,...focus.toArray()].map(n=>Number(n.toFixed(5))).join(','))
  if(mode==='rear') { q.set('side',which); q.set('pin',pull) }
  if(target) q.set('target',target)
  if(selection!=='RI1'||target) q.set('station',selection)
  const name = $('[data-v="'+mode+'"]').textContent
  const station = target || q.get('station')
  const panel = station ? ' · '+station+' '+info(station).title : ''
  const angles = 'L '+$('#L').value+'° / R '+$('#R').value+'°'
  return {hash:q.toString(),label:name+panel,details:angles+' · '+lit+' lighting'}
}
function restoreScene(){
 const q=new URLSearchParams(location.hash.slice(1))
 const key=q.get('view')
 if(!Object.hasOwn(views,key))return
 which=q.get('side')==='L'?'L':'R'
 selectView(key)
 const kit=q.get('kit')
 if(/^[01]{4}$/.test(kit)) ['left','right','aux','desk'].forEach((k,j)=>$('#'+k).checked=kit[j]==='1')
 const lift=(q.get('lift')||'').split(',').map(Number)
 if(lift.length===2&&lift.every(a=>Number.isInteger(a)&&a>=0&&a<=90)){
    $('#L').value=lift[0];$('#R').value=lift[1]
 }
 if(+$('#L').value||+$('#R').value)$('#desk').checked=false
 pull=mode==='rear'&&['seat','aisle'].includes(q.get('pin'))&&[0,90].includes(+$('#'+which).value)?q.get('pin'):'closed'
 lit=Object.hasOwn(flood,q.get('light'))?q.get('light'):'white'
 const cam=(q.get('cam')||'').split(',').map(Number)
 const limits=[[-7,7],[-1.54,1.571],[.42,5],[250,4000],[-750,750],[-500,1100],[-450,950]]
 if(cam.length===7&&cam.every((x,i)=>x>=limits[i][0]&&x<=limits[i][1])){
   [az,el,zoom,span]=cam
   focus.set(...cam.slice(4))
 }
 target=info(q.get('target'))?.id||null
 inspect(info(q.get('station'))?.id||target||'RI1')
 draw()
}
// Allow room for the viewing tools on short screens.
views.all[2]=1990
views.all[3][2]=102
reset()
restoreScene()
window.addEventListener('hashchange', restoreScene)
window.reviewState=sceneState
document.querySelector('#poster').hidden=true
