import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unzipSync} from 'three/examples/jsm/libs/fflate.module.js'
import {createHash} from 'node:crypto'

// Use the sliced STL directly in the cockpit. No separate visual approximation.
function shortMesh(){
 const pack=unzipSync(readFileSync('../prototypes/R3.7/Hardware/SP8-A.zip'))
 const records=JSON.parse(Buffer.from(pack['Slices.json']).toString())
 assert.equal(records.length,6)
 for(const rec of records){
  const bytes=pack['Print/'+rec.shape]
  assert(rec.ok&&rec.warnings.length===0&&rec.sha256===createHash('sha256').update(bytes).digest('hex'))
 }
 const bytes=Buffer.from(pack['Print/SP8-A.stl'])
 const n=bytes.readUInt32LE(80)
 assert.equal(bytes.length,84+n*50)
 const vertices=Buffer.alloc(n*18),faces=Buffer.alloc(n*6)
 assert(n*3<65536)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
  faces.writeUInt16LE(i*3+j,i*6+j*2)
  for(let k=0;k<3;k++)vertices.writeInt16LE(Math.round(32*bytes.readFloatLE(96+i*50+j*12+k*4)),i*18+j*6+k*2)
 }
 return [vertices,faces.toString('base64')]
}

// Reuse the RI and RO connector meshes from the bench study without reflecting
// the part. A mirror image would reverse the pin order. This is a routing
// illustration. The printed tray and the cable supports belong to the rig.
export function commonInputs(items,stations,profile) {
 const bays=stations.filter(b=>b.rows&&b.start&&['L','R'].includes(b.board))
 const slot=id=>bays.find(b=>b.id===id)
 const wiring=(m,id)=>m.role==='wire'&&m.tag===id
 const pitch=profile.mechanical.pitch_mm
 const datum=b=>[b.id[1]==='O'?550:344,648.9-(b.first-1+b.rows/2)*pitch]
 const active=items.filter(([m])=>!(m.side==='L'&&m.role==='wire'&&slot(m.tag)))
 const trays=[],[short,indices]=shortMesh()
 for(const b of bays.filter(b=>b.board==='L')){
   const ref=slot('R'+b.id.slice(1))
   const [x0,y0]=datum(ref),[x,y]=datum(b)
   const inner=b.id[1]==='I'
   for(const [m,v,f] of items.filter(([m])=>wiring(m,ref.id))){
     const carrier=inner&&m.name==='Carrier',home=m.name==='Home_run'
     const pts=carrier?Buffer.from(short):Buffer.from(v,'base64'),scale=carrier?32:m.scale||32
     const mirror=home||m.name==='Drop'
     let bottom=Infinity,top=-Infinity
     for(let i=0;i<pts.length;i+=6){
       const dx=pts.readInt16LE(i)/scale-x0,dy=pts.readInt16LE(i+2)/scale-y0
       let X=dx-x,Y=dy+y
       if(carrier){
         X=pts.readInt16LE(i)/scale-x;Y=pts.readInt16LE(i+2)/scale+y
         pts.writeInt16LE(pts.readInt16LE(i+4)+66*scale,i+4)
       }
       if(mirror){
         X=-x-dx
         if(home){
           // Move the outboard run to 52 mm. The final drop remains in
           // the harness zone. Illustrative leads do not specify bend radii.
           if(Math.abs(dx)>40)X-=Math.sign(dx)*6
           const yy=y0+dy
           Y=Math.abs(dy+35)<4?y+dy+3:yy
         }
       }else if(inner&&!carrier&&Math.abs(dy)>25){
         // Compress the 35 mm cable tails into 32 mm. Keep the connector fixed.
         Y=y+Math.sign(dy)*(25+(Math.abs(dy)-25)*.7)
       }
       pts.writeInt16LE(Math.round(scale*X),i)
       pts.writeInt16LE(Math.round(scale*Y),i+2)
       bottom=Math.min(bottom,Y);top=Math.max(top,Y)
     }
     if(m.name==='Carrier'){
       assert(bottom>=y-b.rows*pitch/2&&top<=y+b.rows*pitch/2,b.id+' tray protrudes')
       trays.push([b.id,bottom,top])
     }
     if(inner&&!home)assert(bottom>=y-38.1&&top<=y+38.1,m.name+' crosses short bay')
     let faces=carrier?indices:f
     if(mirror){
       const tri=Buffer.from(f,'base64')
       for(let i=0;i<tri.length;i+=6){
         const a=tri.readUInt16LE(i)
         tri.writeUInt16LE(tri.readUInt16LE(i+2),i)
         tri.writeUInt16LE(a,i+2)
       }
       faces=tri.toString('base64')
     }
     active.push([{...m,tag:b.id,side:'L',draft:profile.version,...(carrier?{tray:'SP8-A',scale}: {})},pts.toString('base64'),faces])
   }
 }
 assert.equal(trays.length,8)
 const [a,b]=['LI1','LI2'].map(id=>trays.find(t=>t[0]===id))
 assert(Math.abs(a[1]-b[2]-4.2)<.04)
 for(const b of bays)for(const n of ['Panel_231_608','Loom_231_108','Carrier']){
   assert.equal(active.filter(([m])=>wiring(m,b.id)&&m.name===n).length,1,b.id+' '+n)
 }
 // The enlarged tray occupies the former drop position. Move the trunk
 // inboard and leave the off-tray downlink for the measured host harness.
 for(const part of active){
  const [m,v]=part
  if(m.lane!=='outer'||!['Outer_signal_trunk','Drop'].includes(m.name))continue
  const pts=Buffer.from(v,'base64'),scale=m.scale||32,s=m.side==='L'?-1:1
  for(let i=0;i<pts.length;i+=6){
   let x=pts.readInt16LE(i)/scale,z=pts.readInt16LE(i+4)/scale
   if(m.name==='Outer_signal_trunk'){x-=s*27;z+=4}
   else if(Math.abs(x)<530){x-=s*27;z+=4}
   pts.writeInt16LE(Math.round(x*scale),i)
   pts.writeInt16LE(Math.round(z*scale),i+4)
  }
  part[1]=pts.toString('base64')
 }
 return active.filter(([m])=>m.name!=='Outer_link')
}
