// Order matches the physical side bay IDs in stations.json. Keep pre-existing URL IDs stable.
export const starters={
 standard:{name:'General purpose',layout:'glass',grip:'right',code:'',note:'Pick a module, choose its destination and swap. Bay numbers and wiring stay with the frame.'},
 f14:{name:'F-14B Tomcat',layout:'f14',grip:'center',
   code:'LI1.A01.RO1.RO4.A02.A03.LO2.LO1.A04.A05.A06.A07.A08.LO4.LO5.A09',
   note:'Pilot • Center stick, wing sweep and TACAN on the left. Both lighting panels are on the right. VDI and HSD share the center bay.'},
 f16:{name:'F-16C Viper',layout:'f16',grip:'right',
   code:'LO2.LO3.RO5.RO1.LO5.RO6.LI2.LO1.A10.A11.A07.A12.A09.LO4.A13.A14',
   note:'Block 50 • Right sidestick and armrest. Exterior lights, UHF and fuel on the left. Interior lights and avionics on the right. Two MFDs flank the ICP.'},
 fa18:{name:'F/A-18C Hornet',layout:'fa18',grip:'center',
   code:'LI1.A15.A16.LO1.LO2.LO5.LI2.A02.A06.A07.A10.A09.LO4.A17.A18.A12',
   note:'Pilot • Center stick. Flaps, engine start and exterior lights on the left. Electrical, environmental and interior lights on the right. Paired DDIs flank the UFC.'}
}
export const aircraftControls=Object.fromEntries([
 ['Wing sweep','SWEEP','LO5'],['Intercom / volume','ICS','LO4'],['Flight stabilization','AFCS','LO5'],
 ['Compass selector','COMPASS','LO4'],['Display controls','DISPLAY','LO4'],['Electrical power','ELEC','LO5'],
 ['Environmental controls','ECS','LO4'],['Generator controls','GEN','LO5'],['Anti-ice','ANTI ICE','LO5'],
 ['Sensor power','SENSORS','LO5'],['Avionics power','AVIONICS','LO5'],['Oxygen controls','OXYGEN','LO4'],
 ['Voice message test','VOICE TEST','LO5'],['Lighting test','LAMP TEST','LO5'],['Flight control reset','FCS RESET','LO5'],
 ['Auxiliary power','APU','LO5'],['Radar controls','RADAR','LO4'],['Data link','DATALINK','LO5']
].map(([name,legend,model],i)=>['A'+String(i+1).padStart(2,'0'),{name,legend,model,icon:model==='LO4'?'knob':'switch',group:'Aircraft functions',interface:'Illustrative control. Design and bind a dedicated module.'}]))
export const instruments={
 f14:{round:[1,2,4,5],titles:['','','VDI / HSD','',''],note:'The two center displays share X3. Four pairs of analog gauges use the standard inserts. The lower strip stays common.'},
 f16:{round:[1],titles:['','Left MFD','Integrated control panel','Right MFD','Data entry display'],note:'X2 and X4 flank the ICP keypad. The DED moves to X5 to fit the five-bay bridge. The lower strip stays common.'},
 fa18:{round:[1],titles:['','Left DDI','Up-front controller','Right DDI','AMPCD'],note:'The DDIs flank the UFC. The lower map display moves to X5 so the common lower controls remain available.'}
}
