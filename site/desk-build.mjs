// Only the main cockpit gets this host. Retain the original flat pods when
// generating the archived lift studies and the original R3.7 standalone file.
export function deskHost(scene, view, rig, read, insert){
  view=insert(view,'</head>','<style>'+read('desk.css')+'</style></head>')
  view=insert(view,view.match(/<div id=clampPanel hidden>[\s\S]*?<\/div>/)[0],'')
  view=insert(view,'<div id=arranger hidden>',read('desk.html')+'<div id=arranger hidden>')
  const edit=(a,b)=>{scene=insert(scene,a,b)}
  edit(scene.match(/const deskViews=\{[\s\S]*?\n\}/)[0],'')
  edit(scene.match(/for\(const x of \[-344,344\]\)plate\('SNAPPANEL[^\n]*/)[0],'')
  edit('const views={','const deskSpec='+JSON.stringify(rig)+';\n'+read('desk.js')+'\nconst views={')
  edit("rig==='desk'?deskViews[k]","rig==='desk'?deskCam(k)")
  edit("const pod=rig==='desk'","const pod=rig==='desk'; if(pod&&key==='wago'&&pods==='L')key='wire';deskUI()")
  edit("!pod||!['all','mount'].includes(key)","!pod||key==='wago'")
  edit("if((pod&&!deskIds.includes(selection))||key==='wago')inspect('RI1')","if(pod&&!deskIds.includes(selection))inspect(deskIds[0]);if(key==='wago')inspect('RI1')")
  edit("mode=key;prepareControls();","mode=key;prepareControls();deskUI();")
  edit("if(d.role==='desktop')return mode!=='wire'||!['Desktop_top','Front_cover','Back_cover'].includes(d.name)","if(d.role==='desktop')return (d.side==='C'||pods.includes(d.side))&&(mode!=='wire'||!['Desktop_top','Keyboard','Keycaps','Front_cover','Back_cover','Filler','Filler_studs','Filler_M3','Blank_wings'].includes(d.name))")
  edit("o.rotation.x=0;o.position.set","o.rotation.set(0,0,0,'XYZ');o.position.set")
  edit("'Clamp_pad','Handwheel'","'Clamp_pad','Handwheel','Grip_cap'")
  edit("const mt=o.material","if(rig==='desk'&&mode!=='wago')deskPose(o,d);const mt=o.material")
  edit(":'FIXED PODS'",":pods==='LR'?'LEFT + RIGHT':pods==='L'?'LEFT':'RIGHT'")
  edit("pov.position.set(0,42,586);","if(rig==='desk'){pov.position.set(0,-272,435);pov.fov=THREECLAMP(2*Math.atan(750/(850*pov.aspect))/rad/zoom,22,118);pov.updateProjectionMatrix()}else pov.position.set(0,42,586);")
  edit("az=0;el=mode==='front'?", "az=rig==='desk'?-signOf(k[0])*hs(15):0;el=rig==='desk'?hs(30):mode==='front'?")
  edit("const old=want||destBay.value","if(rig==='desk'&&!pods.includes(sidePick.value))sidePick.value=pods[0];const old=want||destBay.value")
  edit("mm:$('#thick').value,lit,","mm:$('#thick').value,lit,pods,pos:[offsets.L,offsets.R],")
  edit("$('#thick').value=a.mm||25","$('#thick').value=a.mm||25;deskState(a.pods,...(a.pos||[]))")
  edit("mm:$('#thick').value,kit:","mm:$('#thick').value,pods,pos:[offsets.L,offsets.R],kit:")
  edit("$('#thick').oninput=draw","$('#thick').oninput=()=>{deskUI();draw()}")
  edit("selectView('wire');focus=v(366,540,60);","selectView('wire');if(rig==='desk')return;focus=v(366,540,60);")
  edit("$('#motion').hidden=!","$('#motion').hidden=rig==='desk'||!")
  return [scene,view]
}
