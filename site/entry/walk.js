import * as T from 'three'

// Shoe-shaped witness inside a 120 × 300 × 110 mm rectangular clearance gauge.
// The test uses the complete bounding box, including the empty space around the shoe.
function makeShoe(side,size){
  const root=new T.Group()
  const material=color=>new T.MeshStandardMaterial({color,roughness:.8,metalness:.04})
  const colors=[0x294250,0xf1f3ec,0x265671,0x132f43,0xe7f0ef,0xd98625].map(material)
  function add(g,c,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,colors[c])
    mesh.position.set(x,y,z)
    mesh.receiveShadow=mesh.castShadow=true
    root.add(mesh)
    return mesh
  }
  // Sections from heel to toe, each with an independent height and width.
  const series=[[-148,4,61],[-144,22,85],[-129,39,99],[-101,46,105],
    [-72,46,103],[-41,43,99],[-12,45,84],[16,51,66],[45,56,54],[76,58,48],
    [104,54,45],[127,45,42],[139,32,37],[147,16,30],[149,4,26]]
  function loft(base,top,width,mat){
    const pts=[],idx=[]
    for(const [y,w,z] of series){
      const offset=(side==='R'?-1:1)*Math.sin(y/80)*1.2
      const a=w*width, b=top||z
      const cross=[[-.93,0],[.93,0],[1,.16],[.94,.52],[.70,.84],[.34,.98],[0,1],
                   [-.34,.98],[-.7,.84],[-.94,.52],[-1,.16]]
      const start=pts.length/3
      for(const [f,t] of cross)pts.push(offset+f*a,y,base+(b-base)*t)
      if(start)for(let j=0;j<11;j++){
        const i=start+j,k=start+(j+1)%11
        idx.push(i-11,i,k,k,k-11,i-11)
      }
    }
    const last=pts.length/3-11
    for(let j=1;j<10;j++)idx.push(0,j,j+1,last,last+j+1,last+j)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx)
    g.computeVertexNormals()
    add(g,mat)
  }
  loft(0,8,.99,0);loft(7,21,1,1);loft(18,null,.955,2)
  const ellipse=(x,y,z,a,b,h,i)=>{
    const obj=add(new T.SphereGeometry(1,32,14),i,x,y,z)
    obj.scale.set(a,b,h)
  }
  ellipse(0,-96,100,35,42,8,3)
  ellipse(0,-96,104,28,35,5,0)
  ellipse(0,-96,106,24,32,4,3)
  for(const y of [-44,-30,-16,-2,12,26,40]){
    const z=101-(y+44)*.54
    const bar=add(new T.BoxGeometry(51,5,5),4,0,y,z)
    bar.rotation.x=-.45
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const tab=add(new T.BoxGeometry(4,8,31-i*3),i===0?5:1,s*(42+i*1.4),-27+i*14,40)
      tab.rotation.x=-.31
    }
  }
  const [w,l,h]=size
  const frame=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,l,h)),
        new T.LineBasicMaterial({color:0x167f88,transparent:true,opacity:.43}))
  frame.position.z=h/2
  root.add(frame)
  return root
}

export function makePath(scene,data,s){
  const sign=s==='R'?1:-1
  const root=new T.Group(),shoe=makeShoe(s,data.size)
  const floor=new T.Group()
  scene.add(root)
  root.add(floor,shoe)
  const [lo,hi]=data.lane,inner=data.finish-data.size[0]/2,outer=data.start+data.size[0]/2
  const fill=new T.MeshBasicMaterial({transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})
  const mark=new T.MeshBasicMaterial({transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide})
  function band(x,y,w,d,z,m){
    const plane=new T.Mesh(new T.PlaneGeometry(w,d),m)
    plane.position.set(sign*x,y,z);floor.add(plane)
    return plane
  }
  band((inner+outer)/2,(lo+hi)/2,outer-inner,hi-lo,2.5,fill)
  for(const y of [lo,hi]){
    band((inner+outer)/2,y,outer-inner,5,3,mark)
    for(const x of [inner,outer])band(x,y+(y===lo?1:-1)*17,5,36,3,mark)
  }
  for(const x of [455,581,707,833])for(const k of [-1,1]){
    band(x,data.y+k*37,98,16,3.5,mark).rotation.z=k*sign*.93
  }
  let pos=data.start
  function update(visible,progress,z,rig,old){
    root.visible=visible
    root.position.z=z
    const target=old?data.stop[rig]:data.finish
    pos=data.start+(target-data.start)*progress
    shoe.position.set(sign*pos,data.y,0)
    fill.color.setHex(old?0xdb7455:0x11bfa5)
    mark.color.setHex(old?0xaa462a:0x04786d)
  }
  return {s,update,center:()=>sign*pos}
}
