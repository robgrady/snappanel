function renderIO(k){
 const section=$('#ioPanel')
 section.hidden=!plan.stock[k]
 if(section.hidden)return
 const enabled=selectedIO[k]||[]
 $('#portsLabel').textContent=miniName(k)+' · Additional plugs'
 for(const field of all('[data-extra]'))field.checked=enabled.includes(field.dataset.extra)
 $('#partsLink').href='./interface.html?ports='+['D8',...enabled].join('.')+'#ports'
}
for(const box of all('[data-extra]'))box.onchange=()=>{
 const id=unit.value
 if(!plan.stock[id])return
 remember()
 selectedIO[id]=all('[data-extra]').filter(c=>c.checked).map(c=>c.dataset.extra)
 showPlan('Connector plan updated for '+miniName(id)+'.')
 inspect(selection)
 window.dispatchEvent(new Event('snaplayout'))
}
