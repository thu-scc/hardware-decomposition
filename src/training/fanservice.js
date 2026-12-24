// The cooler end is crimped into the fan assembly. Its only detachable end
// is the keyed PWM plug. Both entry points therefore operate the same joint.
const captiveFanIds=harness.filter(h=>h.device?.startsWith('sink-')).map(h=>h.id);
for(const id of captiveFanIds){
 const h=harness[+id.slice(5)-1],dev=h.device,key=dev+'/plug',board=h.from;
 define(id,[
   act('拔下 '+board+' 风扇插头','确认断电并等风扇停转。捏住插壳垂直脱开主板排针。风扇端是固定引线，留在 '+Dn(dev)+' 上，随散热器一同移走。',key,{[key]:1})
 ],[
   act('接回 '+board+' 风扇插头','确认散热器已锁紧。沿原路径理线，核对 '+board+' 旁的偏置导向筋，对正四根针脚垂直压入。检查引线没有碰到风扇。',key,{[key]:0})
 ]);
}
