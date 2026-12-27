// These routes hand off to a specific source. Free text never supplies a link,
// unlocks manufacturing or changes the revision used for a technical warning.
import {fleet} from '../aircraft/fleet.mjs'

export const stages=Object.freeze({
  fire:'Fire Test panel',
  frame:'Frame and center tub',
  seat:'Seat',
  uip:'Upper instrument panel',
  lip:'Lower instrument panel',
  left:'Left console',
  right:'Right console',
  ufc:'Up-front controller (UFC)',
  throttle:'Throttle'
})

const hornetNext={
  fire:'Locate the Fire Test drawing and parts list in v0.3.0. Compare a paper template with its mounting opening.',
  frame:'Mark the center tub and both consoles on the floor. Check the doorway, entry side and removal path.',
  seat:'Mock up the seated eye position against the upper panel. Check pedal reach and the exit path.',
  uip:'Compare both DDI openings with the upper panel drawing. Reserve the UFC opening while validation is pending.',
  lip:'Check the AMPCD envelope, knee clearance and cable exits against the lower panel drawing.',
  left:'Mock up the throttle sweep beside the left panels. Check hand clearance at both ends.',
  right:'Mark the right console from the seat centerline. Check farthest reach and access below the panels.',
  ufc:'Pause the UFC build. Check the v0.3.0 warning and choose the Fire Test panel for a first study.',
  throttle:'Review the throttle detent warning before planning the left console. Keep the mechanism on hold for review.'
}

const methods={fdm:'FDM printing',resin:'resin printing',cnc:'CNC routing',laser:'laser work',solder:'soldering'}
const hasText=value=>typeof value==='string'&&value.trim().length>0

function workshop(tools,owned,hornet){
  const available=new Set(Array.isArray(tools)?tools:[])
  const missing=Object.keys(methods).filter(id=>!available.has(id)).map(id=>methods[id])
  const steps=[]
  if(hasText(owned)){
    const mip=hornet&&/win[ -]?(wing|ctrl)/i.test(owned)&&/\bmip\b/i.test(owned)
    steps.push(mip
      ?'Compare your exact MIP revision with the WINWING community modification in the release notes. Fit and wiring remain unverified.'
      :'Measure the equipment you own. Record each mount, rear clearance and connector before deciding what to reuse.')
  }
  if(hornet&&missing.length){
    steps.push('Full cockpit processes to confirm or outsource include '+missing.join(', ')+'. Check which apply to this first assembly.')
  }else{
    steps.push('Compare the drawings with your available tools. Record any operations that need outside help.')
  }
  return steps
}

function hornetPlan(stage,tools,owned){
  const valid=typeof stage==='string'&&Object.prototype.hasOwnProperty.call(stages,stage)
  const holds=[
    'OpenHornet v0.3.0 puts the UFC on hold. Throttle detent retraction remains unreliable.',
    'Pro Micro and ALE have a short circuit risk. Avoid simultaneous USB and external power. Review 5 V capacity and RS-485 failures before electrical work.',
    'SnapPanel WAGO compatibility with OpenHornet ABSIS is unverified.'
  ]
  if(!valid)holds.unshift('The selected assembly is outside this hardware release review.')
  return {
    title:'OpenHornet · F/A-18C Lot 20 · '+(valid?stages[stage]:'Choose a starting point'),
    next:valid?hornetNext[stage]:'Choose a first assembly from OpenHornet v0.3.0.',
    steps:[
      'Use the beta project’s v0.3.0 hardware package. Track the seat, center tub, upper and lower panels and both consoles separately.',
      'Allow about 181 × 103 × 116 cm for the cockpit in length, width and height. Measure additional space for entry and service.',
      ...workshop(tools,owned,true),
      'Follow the release drawings for ABSIS electronics. Track firmware and DCS-BIOS separately. Test each input and indication before integrating another section.'
    ],
    holds,
    links:[
      ['Hardware v0.3.0 and warnings','https://github.com/jrsteensen/OpenHornet/releases/tag/v0.3.0'],
      ['OpenHornet build sequence','https://openhornet.com/start-here'],
      ['Structure and interfaces','https://openhornet.com/features'],
      ['Software documentation','https://docs.openhornet.com/software/'],
      ['OpenHornet contributors','https://github.com/jrsteensen/OpenHornet#authors-and-acknowledgment']
    ],
    credit:'OpenHornet community, founded by Erik Scott and John Steensen. Independent home simulator project for personal, noncommercial use.'
  }
}

function phantomPlan(seat,tools,owned,reference){
  const rear=seat==='WSO'
  return {
    title:'F-4E Phantom II · '+seat+' · OpenPhantom references',
    next:rear
      ?'Compare the WSO gauge locations with the rear panel drawing. Identify the altimeter and VVI signals for this station.'
      :'Start with Biggus’s pilot AFCS drawing. Compare its mounting holes and neighboring panels with the selected F-4E configuration.',
    steps:[
      hasText(reference)
        ?'Compare the supplied reference with OpenPhantom revision 1e88154. Record conflicts by drawing and aircraft configuration.'
        :'Record the seat and DSCG or DMAS configuration. Use OpenPhantom revision 1e88154 for the reviewed parts.',
      'Check Des’s altimeter and vertical velocity indicator against the beam, case depth and cable exits. Keep the SnapPanel carrier as a separate study.',
      ...workshop(tools,owned,false),
      'Verify each gauge driver, connector and station-specific DCS mapping independently.'
    ],
    holds:[
      rear?'The WSO folder at 1e88154 contains only a readme. Verify each rear location and signal separately.'
        :'The shared gauge sketches use WSO signals. Pilot mappings require separate verification.',
      'Review the missing VVI font and altimeter gear positions. A complete cockpit fit and SnapPanel wiring compatibility remain unverified.'
    ],
    links:[
      ['OpenPhantom project','https://github.com/Biggus22/OpenPhantom'],
      ['Reviewed source · 1e88154','https://github.com/Biggus22/OpenPhantom/tree/1e88154644d8ccc0b458b6a366ce9adecfe1e06b'],
      [rear?'Shared altimeter review':'Pilot AFCS review','https://robgrady.github.io/snappanel/front/openphantom/#'+(rear?'OP-ALT':'OP-AFCS')],
      ['SnapPanel gauge fit study','https://robgrady.github.io/snappanel/front/gauges/']
    ],
    credit:'The dedicated OpenPhantom team is working toward fully functional Phantom simulator cockpits. Biggus contributed pilot panels and the X27 board. Des contributed both gauge models.'
  }
}

export function replicaPlan({air,seat='Pilot',stage='fire',tools=[],owned='',reference=''}={}){
  const aircraft=fleet.find(a=>a.id===air)
  const rear={f4e:'WSO',f14b:'RIO',f14bu:'RIO',f4n:'RIO'}
  const seatOK=aircraft&&(seat==='Pilot'||seat===rear[air])
  if(seatOK&&air==='fa18c')return hornetPlan(stage,tools,owned)
  if(seatOK&&air==='f4e')return phantomPlan(seat,tools,owned,reference)

  const selected=hasText(reference)
  const title=aircraft?aircraft.name:'Replica study'
  const variant={
    f14b:seat==='RIO'?'Check the round TID and its controls against the F-14B rear station.':'Check the analog VDI against the F-14B pilot drawing.',
    f14bu:seat==='RIO'?'Check the PTID and auxiliary keypad against the upgrade drawing.':'Check the upgraded VDI and HSD against the pilot drawing.',
    f4n:'SnapPanel covers one naval ACLS adaptation. Source the remaining F-4N station independently.',
    a10cii:'Check both MFCDs, the UFC and CDU against the A-10C II inventory. Keep the four B2 kits on hold.'
  }
  return {
    title:title+' · '+(seatOK?seat+' reference study':'Check aircraft and seat'),
    next:!seatOK?'Choose an aircraft and a matching crew position.'
      :selected?'Verify the supplied source, revision, seat and drawing scale before adopting a baseline.'
      :'Identify a dimensioned cockpit reference for this aircraft and crew position. Record the author and revision.',
    steps:seatOK?[
      variant[air]||'Match the exact aircraft configuration to a dated panel drawing.',
      'Mark the seat reference, panel positions and exit path at full scale. Test one opening with a paper template.',
      ...workshop(tools,owned,false)
    ]:[],
    holds:[seatOK?'No complete replica baseline is verified here. Keep procurement and fabrication on hold.':'No reference is assigned to this aircraft and seat combination.'],
    links:[['SnapPanel review criteria','https://github.com/robgrady/snappanel/blob/main/quality/BUILD-STANDARD.md'],['Kit restrictions','https://robgrady.github.io/snappanel/quality/']],
    credit:selected?'Builder-supplied reference pending independent review. Record source credit and reuse terms.':'SnapPanel planning study. Source attribution and reuse terms remain open.'
  }
}
