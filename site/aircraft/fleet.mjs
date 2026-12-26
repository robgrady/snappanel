// Stable public links. Keep the starter and upgraded Tomcat collections separate.
export const fleet=[
  {id:'f4e',name:'F-4E Phantom II',kit:'PH',first:'p4e',featured:'FP-30'},
  {id:'f4n',name:'F-4N Phantom II',first:'p4n',note:'One naval ACLS panel. The shared F-4 pack and cockpit include F-4E panels.'},
  {id:'f14b',name:'F-14B Tomcat',first:'p14',layout:'f14',featured:'hsd',note:'Pilot and RIO fit studies include the analog VDI and round TID. Compact layouts remain available.'},
  {id:'f14bu',name:'F-14B(U) Tomcat',kit:'BU',featured:'uhf'},
  {id:'f16c',name:'F-16C Viper',first:'p16',layout:'f16',featured:'VP-misc'},
  {id:'fa18c',name:'F/A-18C Hornet',layout:'fa18',note:'B2 includes 26 printable starter adaptations with wiring plans. Shared controls and simplified legends require review against the aircraft.'},
  {id:'f100d',name:'F-100D Super Sabre',kit:'HU',featured:'HU-tacan'},
  {id:'a10cii',name:'A-10C II Thunderbolt II',kit:'HG',featured:'pilot-HG-02'}
]
export const menu=fleet.map(({id,name})=>'<a href="./aircraft/#'+id+'">'+name+'</a>').join('\n        ')
