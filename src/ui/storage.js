// Build a fresh set of joints, links and lesson cursors for each wiring plan.
// Query URLs work on Pages and offline. Cable numbers remain physical labels.
const storageURL=new URL(location.href);
const withRaid=storageURL.searchParams.get('storage')!=='direct';
const sataLeads=withRaid?[]:['wire-41'];
const arrayCards=withRaid?['raid-1']:[];
// Bay numbers are zero-based. An unassigned bay contains a filler.
const driveGroups=withRaid?[
 {first:0,last:1,wire:44,nvme:true},
 {first:2,last:23,wire:45,nvme:false}
]:[
 {first:0,last:1,wire:44,nvme:true},
 {first:2,last:3,wire:45,nvme:true},
 {first:20,last:21,wire:41,nvme:false}
];
const driveGroup=slot=>driveGroups.find(g=>slot>=g.first&&slot<=g.last);
const isNvmeBay=slot=>!!driveGroup(slot)?.nvme;
const driveLoaded=slot=>!!driveGroup(slot);
const occupiedBays=Array.from({length:24},(_,i)=>i).filter(driveLoaded);
function diskDescription(slot,state){
 const group=driveGroup(slot);
 if(!group)return '空托架 · 带导风占位件。';
 const {wire,nvme}=group,h=harness[wire-1],controller=withRaid?'阵列卡':'主板';
 const model=nvme?'D7-PS1010':'D3-S4620';
 const spec='Solidigm '+model+' · 3.84 TB。默认经'+(h.branch?' SAS 扩展器和':'')+
  ' '+wire+' 号线接至'+controller+' '+h.from.split(' · ')[0]+'。';
 if(!state)return spec;
 // Read the same physical plugs as the cable panel, including both SAS uplinks.
 const drive='drive-'+(slot+1),off=state.removed.has(h.id);
 const status=cableByPart.get(h.id).map(end=>{
  const name=end.name===h.from?controller+'端':h.branch?end.name.replace('SAS 扩展器','')+' ':'背板端';
  return name+(off||state.flags[end.flag]?'未接':state.flags[end.catchKey]?'已解锁':'已接');
 });
 if(off)status.unshift('整根线已在桌面');
 const seat=state.flags[drive+'/ssd']?'盘体已取下，盘尾未接背板。':
  state.removed.has(drive)||state.flags[drive+'/slide']?'托架已离座，盘尾未接背板。':'';
 return spec+seat+'当前'+status.join('，')+'。';
}
for(const tab of document.querySelectorAll('[data-storage]')){
 const selected=tab.dataset.storage===(withRaid?'raid':'direct');
 tab.setAttribute('aria-pressed',String(selected));
 if(!selected)tab.addEventListener('click',()=>{
  if(re.busy){we.notify('请等待当前动作完成后再切换机型。');return}
  storageURL.searchParams.set('storage',tab.dataset.storage);
  try{sessionStorage.setItem('racklab.nextSpeed',String(playbackRate))}catch{}
  location.assign(storageURL.href);
 });
}
