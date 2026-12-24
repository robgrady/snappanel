;(()=>{
  const byId=id=>document.getElementById(id)
  const dialog=byId('feedback'), note=byId('note'), hint=byId('hint')
  let state, timeout
  function snapshot(){
    const current=window.reviewState?.() || {label:'Cockpit preview',details:'3D was unavailable'}
    const url=new URL(location.pathname,location.origin)
    if(current.hash)url.hash=current.hash
    return {...current,link:url.href}
  }
  function draft(){
    const title='SnapPanel R3.6 · '+state.label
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
    byId('attached').textContent=state.label+' · '+state.details
    update()
    dialog.showModal()
  }
  note.oninput=update
  byId('close').onclick=()=>dialog.close()
  byId('copyNote').onclick=()=>copy(draft().body,'Feedback and view link copied.')
  const share=byId('share')
  if(share)share.onclick=()=>copy(snapshot().link,'View link copied')
})()
