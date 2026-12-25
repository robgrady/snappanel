import assert from 'node:assert/strict'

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
 const trays=[]
 for(const b of bays.filter(b=>b.board==='L')){
   const ref=slot('R'+b.id.slice(1))
   const [x0,y0]=datum(ref),[x,y]=datum(b)
   const inner=b.id[1]==='I',turn=b.id==='LI1'?1:-1
   for(const [m,v,f] of items.filter(([m])=>wiring(m,ref.id))){
     const pts=Buffer.from(v,'base64'),scale=m.scale||32
     const home=m.name==='Home_run',cross=m.name==='Supports'
     const mirror=home||m.name==='Drop'
     let bottom=Infinity,top=-Infinity
     for(let i=0;i<pts.length;i+=6){
       const dx=pts.readInt16LE(i)/scale-x0,dy=pts.readInt16LE(i+2)/scale-y0
       let X=dx-x,Y=dy+y
       if(mirror){
         X=-x-dx
         if(home){
           // The tray lies crosswise on both short bays. Route the lead from
           // its loom exit to the existing vertical run on the same side.
           const end=turn*46,yy=y0+dy
           if(Math.abs(dx)<4){X=turn*35-x-dx;Y=y+dy+35}
           else if(Math.abs(yy-(y0-35))<4){X=end-x-(dx+end);Y=y+dy+35}
           else Y=yy
         }
       }else if(inner&&!cross){
         X=-x-turn*dy;Y=y+turn*dx
       }
       pts.writeInt16LE(Math.round(scale*X),i)
       pts.writeInt16LE(Math.round(scale*Y),i+2)
       bottom=Math.min(bottom,Y);top=Math.max(top,Y)
     }
     if(m.name==='Carrier'){
       assert(bottom>=y-b.rows*pitch/2&&top<=y+b.rows*pitch/2,b.id+' tray protrudes')
       trays.push([b.id,bottom,top])
     }
     let faces=f
     if(mirror){
       const tri=Buffer.from(f,'base64')
       for(let i=0;i<tri.length;i+=6){
         const a=tri.readUInt16LE(i)
         tri.writeUInt16LE(tri.readUInt16LE(i+2),i)
         tri.writeUInt16LE(a,i+2)
       }
       faces=tri.toString('base64')
     }
     active.push([{...m,tag:b.id,side:'L',draft:profile.version},pts.toString('base64'),faces])
   }
 }
 assert.equal(trays.length,8)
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
