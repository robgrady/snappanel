export const scopes={
 part:['One part','Replace a knob, crown or dial from an existing kit.'],
 panel:['One module','Choose an instrument or a complete control panel.'],
 console:['Side console','Group panels on a rail around your throttle or stick.'],
 front:['Front panel','Fit displays and instruments around your monitor.'],
 pit:['Full modular pit','Plan both sides, the front and crew stations together.'],
 replica:['Full-scale replica','Follow one aircraft block and its original geometry.']
}
export const examples=[
 ['clock','Replace the clock crown','I broke the crown on my Phantom clock. I only need the matching STL.',{scope:'part',air:'f4e',picks:['FP-30'],part:'A6-crown'}],
 ['viper','Build my first panel','I want to build the Viper autopilot and eventually use real switches.',{scope:'panel',air:'f16c',picks:['modules-VP-04'],mode:'working',goal:'grow'}],
 ['tacan','Fit three connectors','I need TACAN in one right-hand bay. I want to reach every plug.',{scope:'panel',air:'a10cii',picks:['pilot-HG-02'],mode:'working'}],
 ['cdu','Build or buy a CDU','I fly the A-10C II. Can I print this CDU or use a commercial one?',{scope:'panel',air:'a10cii',picks:['pilot-HG-A4'],mode:'vendor',owned:'Considering a WINCTRL CDU'}],
 ['ptid','Equip the rear seat','I fly as RIO. I want the programmable display and the extra keypad.',{scope:'front',air:'f14bu',seat:'RIO',picks:['rio-ptid','rio-ptidaux'],mode:'working',front:'instruments',bed:'220'}],
 ['swap','Move my lighting controls','I share a right console across aircraft. I want my lighting and radio within reach.',{scope:'console',air:'f14bu',picks:['lights','uhf'],side:'R',grip:'right',rig:'mts',goal:'grow',owned:'Shared rail for F-14B(U) and F-16C'}],
 ['short','Test two short bays','I want two eight-row modules in adjacent positions on my left console.',{scope:'console',air:'f16c',picks:['bay-LI1','bay-LI2'],side:'L',rig:'simfab'}],
 ['screen','Reuse my Cougar pair','I have two MFD bezels, a 27-inch monitor and a desk. I need a frame.',{scope:'front',air:'fa18c',front:'screen',rig:'desk',device:'tm',route:'primary',owned:'Two Thrustmaster Cougars and a 27-inch monitor'}],
 ['hornet','Start a modular Hornet','I want two DDIs, a UFC and an AMPCD. My cockpit also needs to fly other aircraft.',{scope:'pit',air:'fa18c',picks:['bay-X2','bay-X3','bay-X4','bay-X5'],rig:'simfab',front:'instruments',goal:'grow'}],
 ['mts','Keep my MTS equipment','I have both HOTAS mounts and a monitor on my desk crossbar. I need easy entry.',{scope:'pit',air:'f16c',rig:'mts',picks:['modules-VP-04','modules-VP-05'],gear:['left','right','desk','crossbar'],entry:'R',grip:'right',front:'screen',owned:'March 2025 MTS base. Desk version unknown.'}],
 ['tandem','Connect two Phantom stations','We fly pilot and WSO together on two SimFab rigs. We need a plan for each seat.',{scope:'pit',air:'f4e',rig:'simfab',crew:'tandem',picks:['FP-04','WS-09'],variant:'dscg'}],
 ['fire','Start small on a 1:1 Hornet','I own a WINWING MIP and a filament printer. I want to start with Fire Test.',{scope:'panel',goal:'replica',air:'fa18c',stage:'fire',owned:'WINWING MIP',tools:['fdm']}],
 ['full','Reproduce the full Hornet','I want a Lot 20 cockpit. I can route the structure, print parts and solder.',{scope:'replica',air:'fa18c',stage:'frame',tools:['fdm','cnc','solder']}],
 ['phantom','Follow OpenPhantom','I want a faithful Phantom and need to check which drawings cover my station.',{scope:'replica',air:'f4e',reference:'F-4E DSCG · pilot station'}]
]
