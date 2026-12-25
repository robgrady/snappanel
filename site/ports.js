const byId=id=>document.getElementById(id)
const {ports,examples}=profile
function product(part,panel){
 const kind=panel?'male':'female'
 return 'https://www.wago.com/global/pluggable-connectors/1-conductor-'+kind+'-connector/p/'+part.replace('/','_')
}
for(const [code,p] of Object.entries(ports)){
 const card=document.createElement('article')
 card.className='port';card.dataset.code=code
 const part=(item,male)=>p.pins.length?'<a href="'+product(item,male)+'">'+item+'</a>':item
 card.innerHTML='<h3><b>'+code+'</b>'+p.name+'</h3><small>Panel &nbsp; '+part(p.panel,true)+'<br>Rig &nbsp; '+part(p.harness,false)+'</small>'+
 (p.pins.length?'<div class="pins">'+p.pins.map((s,i)=>'<span><strong>'+(i+1)+'</strong>'+s+'</span>').join('')+'</div>':'')+'<p>'+p.notes+'</p>'
 byId('portCards').append(card)
 const label=document.createElement('label')
 label.innerHTML='<input type="checkbox" value="'+code+'">'+code+' · '+p.name
 byId('choices').append(label)
}
const checks=[...byId('choices').querySelectorAll('input')]
const selection=()=>checks.filter(c=>c.checked).map(c=>c.value)
const qty=()=>Math.min(32,Math.max(1,Math.floor(Number(byId('qty').value))||1))
function calculate(){
 const n=qty(),codes=selection()
 const powered=codes.filter(c=>ports[c].max_continuous_A)
 const total=powered.reduce((a,c)=>a+n*ports[c].max_continuous_A,0)
 const pairs=n*codes.filter(k=>ports[k].pins.length).length
 const leads=n*codes.filter(k=>!ports[k].pins.length).length
 byId('csv').disabled=!codes.length
 byId('load').textContent=codes.length?[
   pairs?pairs+' WAGO pair'+(pairs===1?'':'s'):'',
   leads?leads+' factory cable'+(leads===1?'':'s'):'',
   total?total+' A maximum continuous at 12 V ('+(12*total)+' W) across '+powered.length*n+' separate feeds':'',
   codes.includes('USB')?'Check USB port and power budgets':'',
   codes.includes('HDMI')?'Confirm '+n+' video path'+(n>1?'s':'')+' and independent display power':''
 ].filter(Boolean).join(' · '):'Select at least one connection.'
 const link=new URL('interface.html',location.href)
 link.searchParams.set('ports',codes.join('.'));link.searchParams.set('qty',n);link.hash='ports'
 byId('reopen').href=link.href
}
function preset(v){
 const portsWanted=examples[v]||[]
 checks.forEach(c=>c.checked=portsWanted.includes(c.value))
 byId('example').value=v
 byId('qty').value=v==='four'?4:1
 calculate()
}
byId('example').onchange=e=>preset(e.target.value)
byId('choices').onchange=()=>{byId('example').value='custom';calculate()}
byId('qty').oninput=()=>{byId('example').value='custom';calculate()}
byId('qty').onchange=()=>{byId('qty').value=qty();calculate()}
byId('csv').onclick=()=>{
 const lines=[['Draft','Code','Function','Quantity','Part','Location','Pin order 1 onward','Limits and notes','Manufacturer']]
 for(const k of selection()){
   const p=ports[k]
   const row=(part,location,url)=>lines.push([profile.version,k,p.name,qty(),part,location,p.pins.join(' | '),p.notes,url])
   if(p.pins.length){
      row(p.panel,'Panel',product(p.panel,true))
      row(p.harness,'Harness',product(p.harness,false))
   }else row(p.harness,'Lead to '+p.panel,'')
 }
 const a=document.createElement('a')
 const csv=lines.map(r=>r.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv'}))
 a.download='SnapPanel-0.2-'+selection().join('-')+'-x'+qty()+'.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
const params=new URLSearchParams(location.search)
if(params.has('ports')){
 const active=params.get('ports').split('.')
 checks.forEach(c=>c.checked=active.includes(c.value))
 byId('example').value='custom'
 byId('qty').value=params.get('qty')||1;byId('qty').onchange()
}else preset(Object.hasOwn(examples,params.get('example'))?params.get('example'):'lit')
if(location.hash==='#ports')window.addEventListener('load',()=>byId('ports').scrollIntoView())
