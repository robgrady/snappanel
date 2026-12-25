import {ports,base} from './guide.mjs'
export const pad=n=>String(n).padStart(2,'0')
export const pageFor=id=>2+Math.ceil(id/4)
export const route=code=>code==='HG-02'?'HG-02.html':'index.html'
export const live=(code,id)=>base+'build/'+(code==='VP-04'?'':route(code))+'#s'+id
export function shopping(code){
 const h=code==='HG-02'
 return [
 ['Print first','1 × SP-Stud-Check. Record the actual bore before printing the complete kit.'],
 ['Panel','1 × '+code+' grouped plate with two 6.9 mm SP12 wings. For another bore, print the loose face and two loose wings instead.'],
 ['Tray','1 × '+(h?'SP12-Tray. Check all 26 slots.':'06_WAGO_tray. Keep the single-pair support.')],
 ['Tools','Calipers, M3 tap and holder, padded clamp, matching drivers, WAGO operating tool, stripper, flush cutters, meter and labels.'],
 ['Fasteners','4 × low-head M3 screws, trial length 6 mm. Four matched studs and rail receptacles. Verify grip on the actual hardware.'],
 ['Controls',h?'3 × encoders without push, 1 × 10 kΩ linear pot, four matching knobs, 1 × maintained toggle and 1 × normally open pushbutton.':'2 × maintained ON–OFF–ON center-off toggles. Each uses two inputs.'],
 ['Control fit','Use prewired controls with retainers for a 3 mm panel and no locating tab. '+(h?'Allow 7.4 mm bores for shafts, 6.6 mm for BAND and 12.4 mm for TEST.':'Each bore is 6.6 mm. Check the 12 mm bezel, 18 mm body and 23 mm rear limits.')],
 ['WAGO 231',h?'2 × 231-608 and 2 × 231-108/037-000. Add 1 × 231-606 and 1 × 231-106/037-000.':'1 × 231-608 and 1 × 231-108/037-000.'],
 ...(h?[['Knobs','Optional SP-D6 for a 6 mm D shaft, 4.5 mm across flat. Test one before printing four total. Other knobs must fit within 19 mm diameter.']]:[]),
 ['Harness','Matching coded inserts or guarded ports, identification at both ends and leads suited to each terminal. Allow for service loops.'],
 ['Host','One supported 12-row bay, two 150 × 10 × 3 mm bars, secured 32 mm apart on center. Use independent support for the face.'],
 ['Ties',h?'13 low-profile ties plus spares. Trial size 150 mm long, 2.5 mm wide, up to 1 mm thick.':'Trial layout uses four bar ties and two lead ties plus spares. Verify length, slot fit, head clearance and existing housing support.'],
 ['Inputs',h?'R needs four digital inputs and one compatible 5 V axis. R-EXT needs four separate digital inputs.':'Reserve four digital inputs on L. Review the exported mapping if another bay is used.']
 ]
}
export function pinChart(code,focus='',pin=0){
 return Object.entries(ports[code]).map(([k,p])=>'<section class="pinbox '+(k===focus?'selected':'')+'"><h3>'+k+' &nbsp; / &nbsp; '+p.board+'</h3><table><thead><tr><th>Pin</th><th>Panel lead</th><th>Host</th></tr></thead><tbody>'+p.pins.map((v,i)=>'<tr class="'+(focus===k&&pin===i+1?'marked':v?'':'empty')+'"><td>'+(i+1)+'</td><td>'+(v||'Open')+'</td><td>'+(p.to[i]||'—')+'</td></tr>').join('')+'</tbody></table></section>').join('')
}
export function sources(code){
 const url='https://www.wago.com/global/pluggable-connectors/1-conductor-'
 return [['231-608',url+'male-connector/p/231-608'],['231-108/037-000',url+'female-connector/p/231-108_037-000'],...(code==='HG-02'?[['231-606',url+'male-connector/p/231-606'],['231-106/037-000',url+'female-connector/p/231-106_037-000']]:[]),['Interface',base+'interface.html#bench'],['Fit guide',base+'hardware/Fit-guide.pdf']].map(([n,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+n+' ↗</a>').join(' &nbsp; ')
}
export const wiringNotes=[
 'Disconnect USB, DC and controllers. Work on the isolated harness. Orient the panel male mating face toward you with the tool openings up. Logical pin 1 is on the left. Mirror the female mating face. Verify actual part markings with a meter.',
 'Use the specified conductor, strip length and operating tool for each exact part. Fit one conductor per terminal. Check each path separately. Open positions stay empty. Never bridge returns or rely on wire color.',
 'The cable stubs show direction. In the wire-entry view the camera looks from behind the panel plug, so pin 1 appears on the right. Use the marked position and the pin chart. Keep power, lighting and USB off these connectors.'
]
export const limits='Fit prototype for home simulation. Fasteners, controls, leads and motion are simplified. Printed wings do not establish retention. Keep the assembly supported and unpowered. Verify real clearances, isolation and board compatibility separately.'
export const row=s=>'<b>'+s.item+'</b><p>'+s.action+'</p><p class="check"><strong>Check</strong> &nbsp;'+s.check+'</p>'
