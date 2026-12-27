// Run after npm run build. Use the production picker and action-ring rules in
// an offline copy. WIDTH and HEIGHT can be set for a different viewport.
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-visibility-'));
const probe = `
  inspectAction(){
    l.update(re,true);
    p.update();
    const op=currentOp(re),mark=targets.get(op.key);
    if(!op.key)return; // Safety instructions with no physical target.
    if(!mark)return '没有操作标记 '+op.key;
    // Picking a spare cap uses its physical slot, not the destination
    // marker on the GPU. Verify that the same object wins the raycast.
    const loose=chosenCap(re)&&!re.flags[op.key];
    const box=loose&&new ln().setFromObject(l.workbench.covers.find(c=>c.key===op.key).q,true);
    Z(Qg({focus:op.part},o,_,m,p.bodies,g,loose?()=>({box:box.clone().expandByScalar(9),extension:0}):p.partBounds,toolbarClearance));
    o.near=Math.max(.3,a.getDistance()*.025,o.fov<6?a.getDistance()-800:0);
    o.far=a.getDistance()+6000;
    o.updateProjectionMatrix();o.updateMatrixWorld();l.workbench.display(o);
    if(loose){
      const center=box.getCenter(new I()).project(o);
      p.pick((center.x+1)*_*.5,(1-center.y)*m*.5,_,m);
      if(p.surfaceKey()!==op.key)return '盖片未命中 '+op.key+' '+p.surfaceKey();
      return;
    }
    projectAction(re,o,_,m,p,barBounds);
    if(!document.getElementById('hotspot').hidden)return;
    const point=mark.g.localToWorld(mark.point.clone()),distance=point.distanceTo(o.position);
    point.project(o);
    const hit=p.pick((point.x+1)*_*.5,(1-point.y)*m*.5,_,m);
    return [op.key,'投影',point.toArray().map(x=>x.toFixed(2)).join(),
      '前景',p.surfaceKey()||hit,'深度差',(distance-p.hitDistance()).toFixed(2)].join(' ');
  },
`;
const audit = `
window.visibilityAudit=()=>{
  const errors=[];
  let course=0,free=0,marked=0,menus=0;
  // Use the same reachable hardware state for both surfaces, then vary
  // only the selected object. This also exercises end and screw pickers
  // which are skipped by the linear training cursor.
  const inspector=document.createElement('section');
  const text=node=>node?.textContent.trim()||'';
  function checkMenu(snapshot,label){
    const s={...snapshot},id=s.selected;
    s.blocked=ov(s);
    workCommands(s);
    inspector.innerHTML=K_(s,id);
    const buttons=[...workMenu.querySelectorAll('button:enabled')].filter(b=>!b.closest('[hidden]')&&text(b));
    const local=name=>text(buttons.find(b=>b.id===name));
    const side=name=>text(inspector.querySelector('#'+name+':enabled'));
    const report=msg=>errors.push(id+' '+label+' '+msg);
    if(!buttons.length)report('视图区没有可用动作');
    if(new Set(buttons.map(text)).size!==buttons.length)report('视图区动作重名');
    if(local('work-step')!==side('toggle')||local('work-piece')!==side('single-part'))report('左右操作不一致');
    for(const b of inspector.querySelectorAll('[data-part-choice]:enabled')){
      if(!buttons.some(a=>a.dataset.partChoice===b.dataset.partChoice&&text(a)===text(b)))
        report('视图区缺少 '+text(b));
    }
    const {op,plan}=partActions(s);
    if(local('work-step')&&local('work-piece')&&deskSignature(plan.next)===deskSignature(operate(s,op)))
      report('单步和整件指向相同结果');
    menus++;
  }
  function checkSelections(s,id,i){
    checkMenu(s,i);
    const mat=onMat(s,id);
    const base={...s,fastKey:null,cableEnd:null,benchChoice:null,benchMember:null};
    base.blocked=ov(base);
    if(mat&&!s.benchChoice)checkMenu({...base,benchChoice:id},i+' 桌面');
    if(mat&&looseSSD(s,id))for(const key of ['carrier','ssd'])
      checkMenu({...base,benchChoice:id,benchMember:id+'/'+key},i+' '+key);
    for(const row of fastOptions(base).items)if(!row.disabled)
      checkMenu({...base,fastKey:row.key},i+' '+row.key);
    if(!mat||id==='ocp-1')for(const end of cableByPart.get(id)??[]){
      checkMenu({...base,cableEnd:end.flag},i+' '+end.flag);
      if(end.lock&&!s.flags[end.flag])checkMenu({...base,cableEnd:end.catchKey},i+' '+end.catchKey);
    }
    if(id==='ocp-1')for(const port of sfpUnits){
      checkMenu({...base,cableEnd:port.optic},i+' '+port.optic);
      if(s.flags[port.plug])checkMenu({...base,cableEnd:port.bail},i+' '+port.bail);
    }
  }
  const inspect=(label,op)=>{
    if(!op||re.blocked)throw Error(label+' '+(re.blocked||'缺少动作'));
    if(op.key)marked++;
    else if(!op.safety)throw Error(label+' 缺少物理操作目标');
    const issue=rs.inspectAction();
    if(issue)errors.push(label+' '+issue);
  };
  for(const [id,task] of lessons)for(const phase of task.split?['out','back']:['both']){
    Ah.reset();Ah.training(true,id,phase);
    for(let i=0;i<An.length;i++){
      if(re.step!==i)throw Error('课程未前进 '+id+' '+phase+' '+i);
      inspect(id+' '+phase+' '+i,currentOp(re));
      Ah.togglePart();course++;
    }
  }
  Ah.reset();
  const intact=Na(),stripped={...Na(),...stopStates()[5],table:true};
  for(const state of [intact,stripped])for(const id of Nr.flatMap(Eh)){
    const parked=onMat(state,id);
    checkMenu({...state,selected:id,benchChoice:parked?id:null,
      cableEnd:id===inletId&&!parked?inletKey:null},state===intact?'装机':'全拆');
  }
  const groups=deskGroups(),links=deskLinks(groups);
  const apply=(s,ops)=>{for(const op of ops)Object.assign(s,operate(s,op))};
  for(const [id,procedure] of procedures){
    const q=Na(),needs=extendBatch(new Set([id]),links,false);
    needs.delete(id);
    if(captiveFanIds.includes(id))needs.add('cover-1');
    // Reach the supported position without assuming the underside looms
    // have already been removed from both ends.
    if(id==='daughter-1')for(const peer of lowerLeads){needs.delete(peer);needs.delete(peer+'/pull')}
    if(yLeads.includes(id)){needs.clear();needs.add('cover-1')}
    // The rear opening gives hand access to the motherboard header.
    // Its cartridge can be different from the one above the blind end.
    resolveBatch(q,fanLoomIds.includes(id)?new Set(['cover-1',fanAccessFan(id)]):needs,false,groups,links);
    // The raised tray, its plugs, and the parked fan frame have intermediate
    // states. Reach them by applying the same physical operations as the UI.
    if(lowerLeads.includes(id)&&(!q.flags['daughter-1/prelift']||q.removed.has('daughter-1')))
      throw Error(id+' 未处于托板工位');
    re={...q,selected:id,view:'free'};
    let cardEnd;
    for(let i=0;i<procedure.ops.length;i++){
      // The paired card stayed seated during this single-card exercise.
      // Reconnect its three bridges before testing the first refit screw.
      if(gpuRefitBolt(procedure.ops[i])){
        for(const bridge of gpuBridges(+id.slice(4))){
          if(re.removed.has(bridge))apply(re,splitOps(bridge,false));
        }
      }
      if(fanLoomIds.includes(id)&&i===1)resolveBatch(re,needs,false,groups,links);
      if(fanLoomIds.includes(id)&&i===procedure.ops.length-1){
        apply(re,splitOps(fanFrameId,false).slice(0,1));
        re.cableEnd=id+'/lift';
      }
      if(id==='daughter-1'&&(i===6||i===9))
        apply(re,portSteps(lowerLeads.map(w=>socketJobs.get(w+'/pull')),i===6));
      if(yLeads.includes(id)&&i===2){
        cardEnd={...re,cursor:{...re.cursor,[id]:10}};
        resolveBatch(re,extendBatch(new Set(['daughter-1',...crossingBraids(id)]),links,false),false,groups,links);
      }
      if(yLeads.includes(id)&&i===10)re=cardEnd;
      // Storage actions are explicit branches on the parked card.
      // Exercise them via the actual cover, plate and screw selectors.
      const choice=procedure.ops[i];
      re.benchChoice=re.benchMember=re.fastKey=null;
      if(choice.accessory&&choice.remove){
        const plate=blankControls.get(choice.key);
        if(plate)re.fastKey=choice.key===plate.fasten?plate.bolt:plate.plate;
        else {re.benchChoice=id;re.benchMember=choice.key}
      }
      const op=currentOp(re);
      if(op?.index!==i)throw Error('自由操作顺序错误 '+id+' '+i+' → '+op?.index);
      re.blocked=ov();
      inspect(id+' '+i,op);
      checkSelections(re,id,i);
      Object.assign(re,operate(re,op));free++;
    }
  }
  return {course,free,marked,menus,errors};
};
`;

let browser;
try {
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const app = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  const src = readFileSync(app, 'utf8');
  writeFileSync(app, src.replace('      workState(){', probe + '      workState(){')
    .replace(/\}\)\(\);\s*$/, audit + '})();'));
  browser = await chromium.launch({ channel: 'chrome' });
  const viewport = { width: Number(process.env.WIDTH || 1440), height: Number(process.env.HEIGHT || 940) };
  for (const storage of ['raid', 'direct']) {
    const page = await browser.newPage({ offline: true, viewport, reducedMotion: 'reduce' });
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    await page.goto(pathToFileURL(join(dir, 'index.html')).href + '?storage=' + storage);
    await page.waitForFunction(() => window.visibilityAudit && document.querySelector('#stage canvas'));
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const { course, free, marked, menus, errors } = await page.evaluate(() => visibilityAudit());
    await page.close();
    failures.push(...errors);
    console.log(storage, '课程', course, '步，自由操作', free, '步，物理标记', marked, '个，菜单', menus, '种，异常', failures.length);
    if (failures.length) {
      console.error(failures.join('\n'));
      process.exitCode = 1;
    }
  }
} finally {
  await browser?.close();
  rmSync(dir, { recursive: true, force: true });
}
