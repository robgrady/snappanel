;(()=>{
 function restoreMap(){
    const q=new URLSearchParams(location.hash.slice(1))
    if(!['deck','wire','frame'].includes(q.get('map')))return
    mode=q.get('map')
    $('#outer').checked=q.get('rows')!=='1'
    mass=Math.max(0,Math.min(8,Number(q.get('kg')||1)||0))
    id=find(q.get('station'))?.id || (mode==='frame'?'FR':'RI1')
    all('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode))
    refresh()
 }
 restoreMap()
 window.addEventListener('hashchange',restoreMap)
 window.reviewState=()=>{
    const q=new URLSearchParams({map:mode,station:id,rows:$('#outer').checked?'2':'1'})
    if(mode==='frame')q.set('kg',mass)
    return {plan:mapPlan.code(),hash:q.toString(),label:'Station map · '+($('#chooser').selectedOptions[0]?.textContent||id),details:$('[data-m="'+mode+'"]').textContent+' · '+($('#outer').checked?'Double':'Single')+' row'}
 }
})()
