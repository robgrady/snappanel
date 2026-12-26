import {beam,mm,fmt,dims,esc} from './geometry.mjs'
import {drawing} from './art.js'
export function check(g,s){
 const over=g.centered-beam
 const fit=g.clashes.length?g.clashes.join(' and ').replace(' and Add ',' and ')+'.':(s.maxW||s.maxH?'Inside the entered limits.':'No space limits entered.')
 const caution=g.clashes.length||over>0||!s.gap
 let text=fit+' '+(over>0?'Centered span exceeds the '+beam+' mm front beam by '+mm(over)+'.':'Centered span is '+mm(g.centered)+' against the '+beam+' mm front beam.')
 if(!s.gap)text+=' Zero gap leaves no fitting allowance.'
 return {caution,text}
}
export function report(g,s){
 const rows=g.pieces.map(p=>'<tr><td>'+p.ref+'</td><td>'+esc(p.name)+'</td><td>'+p.id+'</td>'+[p.w,p.h,p.d,p.x,p.y,g.rear-p.d].map(n=>'<td>'+fmt(n)+'</td>').join('')+'</tr>').join('')
 const facts='<b>'+s.diagonal+'″ · '+s.ratio+'</b> &nbsp; Visible '+dims(g.a.w,g.a.h)+' · '+(g.measured?'Entered':'Estimated')+' case '+dims(g.w,g.h)+' · Case depth '+mm(s.depth)+' · Gap '+mm(s.gap)
 const limits=s.maxW||s.maxH?'Space limits · Width '+(s.maxW?mm(s.maxW):'open')+' · Height '+(s.maxH?mm(s.maxH):'open')+'. ':''
 const info='<div class="readout"><div><h3>From the case center</h3><p>Left '+mm(g.left)+' · Right '+mm(g.right)+'<br>Above '+mm(g.top)+' · Below '+mm(g.bottom)+'</p><p>A fixed center needs '+dims(g.centered,2*Math.max(g.top,g.bottom))+'.</p></div>'+
 '<div><h3>Independent 20 × 20 mm frame concept</h3><p>Two horizontal rails at '+mm(g.width)+' each.<br>Two uprights between them at '+mm(g.rails[2].h)+' each.</p><p>Rail centers at X ±'+mm(g.rails[3].x)+' and Y ±'+mm(g.rails[1].y)+'.</p></div></div>'+
 '<h3>Panel centers and body sizes · mm</h3><p>Viewed from the seat. X increases right and Y increases down from the case center. Offset is the space from the rear of each body to the rail face.</p>'+
 (rows?'<div class="scroll"><table><thead><tr><th>Pos.</th><th>Module</th><th>FP ref.</th><th>Width</th><th>Height</th><th>Depth</th><th>X</th><th>Y</th><th>Offset</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>Frame only. No modules selected.</p>')+
 '<h3>Before cutting or ordering</h3><p>1. Measure the flat case without its stand. Check the active area, chin, mount offset, vents and ports. The drawing centers the image. Curved screens need a separate depth study.</p>'+
 '<p>2. Test the 1:1 outline with cardboard. Print at 100% and check the 100 mm mark. Try the sightline, reach, control travel and entry from the seat.</p>'+
 '<p>3. Support the monitor and surround independently. Allow extra room for controls, brackets, the stand, WAGO plugs and cable bends. Verify joints, loads, mounting and clearances on your rig. The beam comparison checks width only.</p>'+
 '<p>FP 0.1 reference bodies retain their size. Artwork and offsets are illustrative. No drilling pattern, load rating or physical fit approval is implied.</p>'
 return {web:facts+'<p>'+limits+'</p>'+info,
 print:'<h2>SnapPanel &nbsp; / &nbsp; Monitor layout study</h2>'+facts+drawing(g,s,{paper:true})+
 '<p><b>Overall '+dims(g.width,g.height)+' · Rear depth '+mm(g.depth)+' with rails</b> · Diagram reduced to fit</p><p>'+limits+check(g,s).text+'</p>'+info}
}
