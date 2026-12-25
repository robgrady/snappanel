;(()=>{
  const byId=id=>document.getElementById(id)
  const dialog=byId('feedback'), note=byId('note'), hint=byId('hint')
  let state, timeout
  function context(params,state){
    if(window.planIO)params.set('io',window.planIO())
    if(state.gear)params.set('gear',state.gear)
    if(state.aircraft&&state.aircraft!=='standard')params.set('aircraft',state.aircraft)
    if(state.aircraft!=='standard'||state.grip==='center'||state.layout!=='glass'){
      if(state.gear)params.set('gear',state.gear)
    if(state.aircraft&&state.aircraft!=='standard')params.set('aux',state.aux?'1':'0')
      if(state.grip)params.set('grip',state.grip)
      if(state.layout)params.set('panel',state.layout)
    }
  }
  function snapshot(){
    const current=window.reviewState?.() || {label:'Cockpit preview',details:'3D was unavailable'}
    const url=location.protocol==='file:'?new URL('https://robgrady.github.io/snappanel/'+(location.pathname.endsWith('stations.html')?'stations.html':'')):new URL(location.pathname,location.origin)
    const rig=current.rig||new URLSearchParams(location.search).get('rig')
    if(['simfab','mts','desk'].includes(rig))url.searchParams.set('rig',rig)
    context(url.searchParams,current)
    if(current.plan)url.searchParams.set('plan',current.plan)
    if(current.hash)url.hash=current.hash
    return {...current,link:url.href}
  }
  function draft(){
    const title='SnapPanel · '+state.label
    const text=note.value.trim()
    const body=(text||'What would you change?')+'\n\n'+title+'\n'+state.details+'\n\n'+state.link
    return {title,body}
  }
  function update(){
    const {title,body}=draft()
    byId('count').textContent=note.value.length+' / 500'
    const issue=new URL('https://github.com/robgrady/snappanel/issues/new')
    issue.searchParams.set('title',title)
    issue.searchParams.set('body',body)
    const email='mailto:rob@robgrady.com?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body.toWellFormed?.()??body)
    const long=Math.max(email.length,issue.href.length)>1950
    hint.textContent=long?'This draft may be too long for some apps. Copy it first, then paste it if needed.':''
    byId('issue').href=issue.href
    byId('email').href=email
  }
  async function copy(value,success){
    try{
      await navigator.clipboard.writeText(value)
      if(dialog.open) hint.textContent=success
      else {
        const notice=byId('notice')
        notice.textContent=success
        notice.hidden=false
        clearTimeout(timeout)
        timeout=setTimeout(()=>notice.hidden=true,3000)
      }
    }catch{
      window.prompt('Select and copy this text',value)
    }
  }
  byId('give').onclick=()=>{
    state=snapshot()
    const trial=new URLSearchParams()
    const view=new URLSearchParams(state.hash||'').get('view')
    const chosen=({wago:'SP-02',wire:'SP-03',equipment:'SP-04',door:'SP-08',rear:'SP-08',front:'SP-09'})[view]
    trial.set('test',state.rig==='desk'?'SP-06':view==='mount'?(state.rig==='mts'?'SP-04':'SP-05'):(chosen||''))
    if(state.rig)trial.set('rig',state.rig)
    if(state.link){
      const source=new URL(state.link)
      if(source.origin==='https://robgrady.github.io')trial.set('view',state.link)
      else if(['127.0.0.1','localhost'].includes(source.hostname)){
        const file=source.pathname.split('/').at(-1)
        if(['','stations.html','studies.html'].includes(file))trial.set('view','https://robgrady.github.io/snappanel/'+file+source.search+source.hash)
      }
    }
    byId('testBuild').href='./roadmap/#'+trial
    byId('attached').textContent=state.label+' · '+state.details
    update()
    dialog.showModal()
  }
  note.oninput=update
  byId('close').onclick=()=>dialog.close()
  byId('copyNote').onclick=()=>copy(draft().body,'Feedback and view link copied.')
  for(const a of document.querySelectorAll('.site-head a[href^="./"],#frontCatalog')){
    const raw=a.getAttribute('href')
    if(raw.startsWith('./roadmap/')||raw.endsWith('.pdf')||raw==='./modules/'||raw==='./pilot/')continue
    const update=()=>{const rig=window.reviewState?.().rig||new URLSearchParams(location.search).get('rig')
      const params=new URLSearchParams()
      if(['mts','desk'].includes(rig))params.set('rig',rig)
      if(!raw.includes('parts.html'))context(params,window.reviewState?.()||{})
      const custom=window.reviewState?.().plan
      if(custom&&!raw.includes('parts.html'))params.set('plan',custom)
      a.setAttribute('href',raw+(params.size?'?'+params:''))}
    update()
    window.addEventListener('snaplayout',update)
    document.querySelectorAll('[data-rig]').forEach(b=>b.addEventListener('click',update))
  }
  const share=byId('share')
  if(share)share.onclick=()=>copy(snapshot().link,'View link copied')
})()
