// The housing belongs to the panel. The destination supplies the board address.
// Keep the mixed-connector profile only for the earlier workshop snapshots.
function legacyFit(src,b,stock){
 const socket=b.board==='R'?'WAGO 231':'Phoenix IMC / MC'
 const fit=stock?(src.rows!==b.rows?'New '+b.rows+'-row face required. ':'')+(src.board!==b.board?'Change panel plug and remap inputs. ':''):'Space reservation only. Verify size, power, data and custom carrier. '
 return {socket,fit}
}
export function makePlan(stations,options,review=legacyFit){
 const bays=stations.filter(d=>d.start&&d.rows&&['L','R'].includes(d.board))
 const stock=Object.fromEntries(bays.map(s=>[s.id,{...s}]))
 const ids=Object.keys(stock),available={...stock,...options}
 let order=ids.slice()
 function decode(code){
   const a=code?code.split('.') : ids.slice()
   if(a.length!==ids.length||new Set(a).size!==a.length||a.some(k=>!Object.hasOwn(available,k)))return false
   order=a
   for(let i=0;i<bays.length;i++){
     const b=bays[i],key=order[i],src=available[key],check=review(src,b,!!stock[key])
     const words=src.detail?.replace(/^[^·]+· /,'').replace(/\b(?:LI|LO|RI|RO)[0-9]\b/g,b.id)||src.interface
     Object.assign(b,check,{title:src.title||src.name,name:src.title?src.name:key,icon:src.icon||'switch',detail:check.socket+' · '+check.fit+words,unit:key})
   }
   return true
 }
 function code(){return order.every((v,i)=>v===ids[i])?'':order.join('.')}
 function at(k){return ids[order.indexOf(k)]}
 function occupant(bay){return order[ids.indexOf(bay)]}
 function swap(k,bay){
   const j=ids.indexOf(bay),i=order.indexOf(k)
   if(j<0||!Object.hasOwn(available,k))return
   const next=order.slice()
   if(i>=0)next[i]=order[j]
   next[j]=k
   decode(next.join('.'))
 }
 decode('')
 return {ids,bays,stock,available,code,at,occupant,swap,decode}
}
