// Additional connectors belong to module IDs. A swap must not move the extra
// wiring to the other face or change the addressing of the destination board.
const optionsIO=['P2','B4','A6','USB','HDMI']
const examplesIO=panelProfile.station_examples
const knownIO=/^(?:[LR]I[12]|[LR]O[1-6])$/
let selectedIO={}
function readIO(raw){
 selectedIO={}
 if(raw==null){
   for(const [k,v] of Object.entries(examplesIO))if(knownIO.test(k))selectedIO[k]=panelProfile.examples[v].filter(x=>x!=='D8')
   return
 }
 for(const row of String(raw).split('.')){
   const [id,...parts]=row.split('-')
   if(knownIO.test(id))selectedIO[id]=optionsIO.filter(k=>parts.includes(k))
 }
}
function writeIO(){
 return Object.keys(selectedIO).sort().filter(id=>selectedIO[id].length).map(id=>[id,...selectedIO[id]].join('-')).join('.')||'none'
}
readIO(new URLSearchParams(location.search).get('io'))
window.planIO=writeIO
function panelPorts(b){
 if(b.status==='Reservation')return []
 if(printCatalog[b.unit])return printCatalog[b.unit].ports
 if(knownIO.test(b.unit))return ['D8',...(selectedIO[b.unit]||[])]
 if(b.start)return ['D8']
 if(b.icon==='display'||b.icon==='ufc')return panelProfile.examples[examplesIO[b.id]]||[]
 return []
}
function ioNote(b){
 if(printCatalog[b.unit])return printSummary(b)
 const codes=panelPorts(b)
 if(!codes.length)return ''
 const text=b.start?'Planned ports':'Display example'
 return '<a href="./interface.html?ports='+codes.join('.')+'#ports">'+text+' · '+codes.join(' + ')+' ↗</a>'
}
function exportExtras(b){
 if(printCatalog[b.unit]){
   const p=printCatalog[b.unit],e=panelProfile.ports
   const add=p.ports.slice(1)
   return [p.ports.join(' + '),add.map(k=>{const a=k==='A6'?e.A6:e.D8;return k+' '+a.panel+' / '+a.harness}).join(' | '),
    add.map(k=>k+' '+(k==='A6'?e.A6:e.D8).pins.join(' / ')).join(' | '),
    (p.blocks>1?'Separate D8-B at an expansion board. ':'')+(p.analog?'A6 uses 5 V axes. ':'')+'Verify actual hardware and bindings.']
 }
 const extras=panelPorts(b).filter(code=>code!=='D8')
 const port=code=>panelProfile.ports[code]
 return [panelPorts(b).join(' + '),extras.map(k=>k+' '+port(k).panel+' / '+port(k).harness).join(' | '),
  extras.map(k=>k+' '+(port(k).pins.length?port(k).pins.map((p,i)=>(i+1)+' '+p).join(', '):port(k).notes)).join(' | '),
  extras.map(k=>port(k).notes).join(' ')]
}
