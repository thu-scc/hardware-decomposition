// Build a fresh set of joints, links and lesson cursors for each wiring plan.
// Query URLs work on Pages and offline. Cable numbers remain physical labels.
const storageURL=new URL(location.href);
const withRaid=storageURL.searchParams.get('storage')!=='direct';
const nvmeBays=withRaid?2:4;
const sataLeads=withRaid?[]:['wire-41'];
const arrayCards=withRaid?['raid-1']:[];
const isNvmeBay=slot=>slot>=0&&slot<nvmeBays;
function driveLoaded(slot){
 return slot>=0&&slot<24&&(withRaid||isNvmeBay(slot)||slot===20||slot===21);
}
const occupiedBays=Array.from({length:24},(_,i)=>i).filter(driveLoaded);
function diskDescription(slot){
 if(!driveLoaded(slot))return '空托架 · 带导风占位件';
 if(isNvmeBay(slot))return 'Solidigm D7-PS1010 · 3.84 TB · '+(withRaid?'阵列卡 J17 · 44 号线':slot<2?'主板 P2-PCIe5B · 44 号线':'主板 P1-PCIe5B · 45 号线');
 return 'Solidigm D3-S4620 · 3.84 TB · '+(withRaid?'SAS 扩展器 · 阵列卡 J18 · 45 号线':'主板 SATA0–1 · 41 号线');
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
