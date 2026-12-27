// Keep the previous aircraft layouts intact. These fit trials put the five
// printable faces in the outer rows and leave generic panels in the other slots.
const printSets={
 p4e:{name:'F-4E · ILS print set',grip:'center',layout:'steam',prefix:'PH',note:'F-4E shore approach set. Shared center stick preview, generic front instruments and remaining controls.'},
 p4n:{name:'F-4 · naval ACLS print set',grip:'center',layout:'steam',prefix:'PH',note:'Mixed simulator set with an F-4N ACLS adaptation and four F-4E faces. Select the ILS set for the E.'},
 p14:{name:'F-14B · print set',grip:'center',layout:'f14',prefix:'TC',note:'Legacy pilot controls. The ACLS face combines functions from several stations.'},
 p16:{name:'F-16C · print set',grip:'right',layout:'f16',prefix:'VP',note:'Block 50 study with T-ILS and approach remotes. The ICP still handles numeric entry.'}
}
for(const [key,s] of Object.entries(printSets)){
 const bays='LI1.LI2.LO1.LO2.LO3.LO4.LO5.LO6.RI1.RI2.RO1.RO2.RO3.RO4.RO5.RO6'.split('.')
 const order=bays.slice()
 for(const p of printedDefs){
  if(!p.id.startsWith(s.prefix)||p.id===(key==='p4e'?'PH03':'PH06'))continue
  order[bays.indexOf(p.station)]=p.id
 }
 if(s.prefix==='PH')order[5]='LO2'
 else{order[10]='LO1';order[12]='LO2'}
 s.code=order.join('.')
}
// Each printable definition carries an explicit footprint and immutable ports.
// The original station ID is used for the controller address after any swap.
const printCatalog=Object.fromEntries(printedDefs.map(p=>[p.id,{...p,
 title:p.family+' '+p.kind, name:p.code,legend:p.code,group:p.family+' · printable',
 printable:true,icon:'switch',interface:p.note}]))
function printPatch(b){
 const p=printCatalog[b.unit]
 if(!p||b.status!=='Matching size'||!(/^[LR](O[1-6]|I[12])$/.test(b.id)))return ''
 const slot=Number(b.id[2]),extra=b.board+'-EXT'
 const board=slot<=4?extra:b.board
 const pair=slot<=4?2*slot-1:slot===5?5:7
 return ['D8-A on '+b.board+' D'+b.start+'–D'+(b.start+3),
    p.blocks>1?'D8-B on '+extra+' D'+b.start+'–D'+(b.start+3):'',
    p.analog?'A6 on '+board+' AX'+pair+(p.analog===2?'–AX'+(pair+1):''):''].filter(Boolean).join(' · ')
}
function printPins(p){
 return p.controls.map(c=>c.ref+' '+c.label+' '+c.sub+' = '+c.wiring.join(' + ')).join(' | ')
}
function sideTray(b){
 const p=printCatalog[b.unit]
 if(!p||b.status!=='Matching size')return ''
 if(p.rows===8)return 'SP8-A (trial)'
 return p.rows===12&&p.ports.length>1?'SP12-Tray':'06_WAGO_tray'
}
function printSummary(b){
 const p=printCatalog[b.unit];if(!p)return ''
 const patch=printPatch(b)
 return '<b>'+p.code+' · '+p.ports.join(' + ')+'</b><br>'+(patch?patch+'. Verify spare channels and cable space.':'Layout only. Choose a matching '+p.rows+'-row bay.')+
 '<br><a href="'+printPage(p)+'">Print files and wiring ↗</a>'+(sideTray(b)?'<br><a href="./hardware/">'+sideTray(b)+' · fit guide ↗</a>':'')
}
