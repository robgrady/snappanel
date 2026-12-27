// Shared physical studies still need the selected variant's handbook.
export function reference(p,variant){
 if(variant!=='B')return p.source
 const link=p.source.replace('/f14bu/','/f14ab/')
 return p.key==='engine'?link.replace(/#asym-limiterengine-mode-select$/,'#asym-limiterengine-mode-select-f-14b-only'):link
}
