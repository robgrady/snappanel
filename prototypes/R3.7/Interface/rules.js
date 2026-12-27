// Used by both the live cockpit and the station map. The wiring snapshot in
// the original R3.7 build guide is retained as a historical reference.
function panelFit(source, bay, isStock) {
 const e=panelProfile.electrical
 if(!isStock&&!source?.printable)return {
   status:'Reservation',socket:'Unspecified',panelPlug:'',loomPlug:'',panelRows:'',
   fit:'Layout only. Verify the module envelope, connector and power or data needs. '
 }
 const hasRoom=source.rows<bay.rows
 const exact=source.rows===bay.rows
 const review=exact?'Same row count. Check rear clearance. ':
    hasRoom?'Layout only. A '+source.rows+'-row panel in a '+bay.rows+'-row bay needs a carrier or blank on the rig. ':
    'Layout only. The '+source.rows+'-row panel exceeds this '+bay.rows+'-row bay. Choose a larger bay. '
 return {
   status:exact?'Matching size':hasRoom?'Carrier needed':'Too long',
   socket:e.family,panelPlug:e.panel,loomPlug:e.harness,panelRows:source.rows,
   fit:review+(source.id!==bay.id?'Keep the panel plug. Remap the destination inputs. ':'')
 }
}
function previewTransfer(plan, key, dest) {
 const src=plan.at(key), bay=plan.stock[dest]
 const outgoing=plan.occupant(dest)
 const moves=[[key,dest]]
 if(src&&src!==dest)moves.push([outgoing,src])
 const notes=[]
 for(const [id,to] of moves){
   const module=plan.available[id],target=plan.stock[to]
   const r=panelFit(module,target,!!plan.stock[id])
   if(r.status!=='Matching size')notes.push(to+' · '+r.fit.split(' Keep')[0])
 }
 if(!notes.length&&printCatalog[key])notes.push('Keep the '+printCatalog[key].ports.join(' + ')+' plugs. Reserve the destination channels and check the rear space.')
 if(!notes.length&&plan.stock[key]&&src!==dest)notes.push('The panel keeps its '+panelProfile.electrical.panel+' plug. Bind the four pairs to '+bay.board+' D'+bay.start+'–D'+(bay.start+3)+'.')
 if(!notes.length)notes.push('Keep the same panel and plug. Check rear clearance and simulator bindings.')
 return notes.join(' ')
}
function exportPanel(b){
 const p=printCatalog[b.unit]
 const map=p?printTerminals(p,b,['D8-A']):panelProfile.electrical.pairs.map(([s,r],i)=>s+'/'+r+' → '+b.board+' D'+(b.start+i)+'/GND').join(' | ')
 return [b.id,b.title,b.rows,b.board,'D'+b.start+'-D'+(b.start+3),b.socket,b.fit.trim(),b.unit,b.panelRows,b.status,b.panelPlug,b.loomPlug,b.panelPlug?map:'',panelProfile.version,...exportExtras(b),p?printPins(p,b):'',printPatch(b),sideTray(b)]
}
