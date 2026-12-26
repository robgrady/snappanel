;(()=>{
  const byId=id=>document.getElementById(id)
  const dialog=byId('feedback'), note=byId('note'), hint=byId('hint')
  let state, timeout
  function context(params,state){
    if(window.screenPlanCode)params.set('surround',window.screenPlanCode)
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
    const [target,fragment]=raw.split('#')
    const [path,query]=target.split('?')
    const flight=['./front/phantom/','./entry/','./tandem/'].includes(path)
    if(!flight&&!['./','./aircraft/','./stations.html','./interface.html','./front/','./parts.html'].includes(path))continue
    const update=()=>{
      const current=window.reviewState?.()||{}
      const rig=current.rig||new URLSearchParams(location.search).get('rig')
      const params=new URLSearchParams(query)
      if(flight){
        if(rig==='mts'||rig==='simfab')params.set('rig',rig==='simfab'?'sf':'mts')
      }else{
        if(['mts','desk','simfab'].includes(rig))params.set('rig',rig)
        if(path!=='./parts.html'&&path!=='./aircraft/'){
          context(params,current)
          if(current.plan)params.set('plan',current.plan)
        }
      }
      a.setAttribute('href',path+(params.size?'?'+params:'')+(fragment?'#'+fragment:''))
    }
    update()
    window.addEventListener('snaplayout',update)
    document.querySelectorAll('[data-rig]').forEach(b=>b.addEventListener('click',update))
  }
  const share=byId('share')
  if(share)share.onclick=()=>copy(snapshot().link,'View link copied')
})()

// The menus reuse the original links and camera buttons, including the rig-specific hidden states.
;(()=>{
  const head=document.querySelector('.site-head')
  const toggle=head.querySelector('.nav-toggle')
  const links=document.getElementById('site-links')
  const menus=[...links.querySelectorAll('details')]
  const mobile=matchMedia('(max-width:800px)')
  const compact=matchMedia('(max-width:610px)')
  const expanded=()=>toggle.getAttribute('aria-expanded')==='true'
  const closeExcept=keep=>{
    for(const m of menus)if(m!==keep)m.open=false
    if(!keep||!links.contains(keep))toggle.setAttribute('aria-expanded','false')
  }
  head.classList.add('ready')
  toggle.onclick=()=>{
    const open=!expanded()
    closeExcept(null)
    toggle.setAttribute('aria-expanded',String(open))
  }
  mobile.addEventListener('change',()=>closeExcept(null))
  const nav=document.querySelector('main .nav')
  if(nav&&!nav.querySelector('[data-v=direct]')){
    const buttons=[...nav.querySelectorAll('button[data-v]')]
    const more=document.createElement('details')
    more.className='view-menu'
    more.innerHTML='<summary>More views</summary><div class="view-list"></div>'
    const label=more.querySelector('summary'),list=more.querySelector('.view-list')
    nav.setAttribute('aria-label','Cockpit views')
    nav.append(more)
    menus.push(more)
    // Keep the order stable after rotating a phone or switching between desk and rig.
    const order=['all','equipment','arrange','front','door','mount','pilot','top','frame','rear','wire','wago']
    buttons.sort((a,b)=>order.indexOf(a.dataset.v)-order.indexOf(b.dataset.v))
    for(const b of buttons){
      if(b.dataset.v==='top')b.textContent='Plan view'
      if(b.dataset.v==='pilot')b.textContent='Pilot view'
    }
    let layout
    const arrange=()=>{
      const desk=document.querySelector('[data-rig=desk][aria-pressed=true]')
      const next=compact.matches?'small':desk?'desk':'rig'
      if(layout!==next){
        layout=next
        const primary={small:['all','arrange','door'],desk:['all','arrange','mount','pilot'],rig:['all','equipment','arrange','front','door']}[layout]
        for(const b of buttons){
          if(primary.includes(b.dataset.v))nav.insertBefore(b,more)
          else list.append(b)
        }
      }
      const active=list.querySelector('button[aria-pressed=true]:not([hidden])')
      more.toggleAttribute('data-active',!!active)
      more.hidden=!list.querySelector('button:not([hidden])')
      label.textContent=active?.textContent||'More views'
      label.setAttribute('aria-label',active?active.textContent+' · More views':'More views')
    }
    arrange()
    const changes=new MutationObserver(arrange)
    for(const b of buttons)changes.observe(b,{attributes:true,attributeFilter:['aria-pressed','hidden']})
    compact.addEventListener('change',()=>{more.open=false;arrange()})
    more.addEventListener('toggle',()=>{
      if(!more.open)return
      const r=label.getBoundingClientRect(),below=innerHeight-r.bottom-15,above=r.top-15
      const up=below<Math.min(list.scrollHeight,330)&&above>below
      list.classList.toggle('up',up)
      list.style.maxHeight=Math.max(90,up?above:below)+'px'
      list.style.translate='0'
      const bounds=list.getBoundingClientRect()
      list.style.translate=Math.min(0,innerWidth-10-bounds.right)+'px'
    })
    list.addEventListener('click',e=>{
      if(e.target.closest('button')){more.open=false;label.focus({preventScroll:true})}
    })
  }
  for(const m of menus){
    m.addEventListener('toggle',()=>{if(m.open)closeExcept(m)})
  }
  function dismiss(e){
    if(toggle.contains(e.target))return
    // Let a sibling open before collapsing the current group. Moving a mobile
    // summary between pointerdown and click would cancel its activation.
    if(!links.contains(e.target)&&!menus.some(m=>m.contains(e.target)))closeExcept(null)
  }
  document.addEventListener('pointerdown',dismiss)
  document.addEventListener('focusin',dismiss)
  links.addEventListener('click',e=>{
    if(e.target.closest('a'))closeExcept(null)
  })
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented)return
    const m=menus.find(m=>m.open)
    if(m){
      m.open=false
      m.querySelector('summary').focus()
    }else if(expanded()){
      closeExcept(null)
      toggle.focus()
    }
  })
})()
