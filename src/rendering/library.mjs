// The procedural meshes predate the module graph. Import only the geometry
// builders, material factories and local pivots. There is no v10 app bootstrap,
// lesson state, input handler, UI or camera in this bundle. Named boundaries
// fail the build if a shared builder is moved or renamed.
export function visualLibrary(read) {
  const src = name => read('src/' + name + '.js');
  function section(file, start, end) {
    const s = src(file);
    const i = start ? s.indexOf(start) : 0;
    const j = end ? s.indexOf(end, i + 1) : s.length;
    if (i < 0 || j < 0) throw new Error('Model section missing in ' + file + ' · ' + [start, end]);
    return s.slice(i, j);
  }
  const model = (name, start, end) => section('model/' + name, start, end);
  const geometry = [
    section('runtime/canvas', 'const ws = new I()'),
    section('ui/storage', 'const sataLeads=', 'function diskDescription'),
    model('disk'), model('assets'),
    model('backplane', null, 'function frontBackplaneOps'),
    model('backplane', 'function nvmeBackplaneSocket'),
    model('board'), model('gpu'),
    model('nvcaps', null, 'function chosenCap'),
    model('nvcaps', 'function nvWindows', 'function nvCapAction'),
    model('h100pcb'), model('h100service', 'const h100Cross=', 'function h100Lesson'),
    model('h100service', 'function h100Mat'), model('network', null, 'function followSfp'),
    model('network', 'function networkHardware', 'function networkPose'),
    model('memory', null, 'function memoryOps'),
    model('raid'), model('raidlooms'),
    model('cables', null, 'Nr.push('), model('cables', 'function tagTerminal'),
    model('mciodesk'), model('ac'),
    section('training/motions', 'const psuCentres=', 'function spanRackLead'),
    section('training/storage', 'function driveAnchors', 'function looseSSD'),
    model('brace', 'const braceZ=', 'const beamScrew='),
    section('training/slimservice', 'function slimMovingEnds'),
    section('training/panelservice', 'function panelEnds'),
    section('training/sp5', 'function buildSP5', 'function sp5Ops'),
    model('battery', null, 'function batteryPose'),
    model('riser', 'const jumperIds=', 'for(const id of jumperIds)'),
    model('riser', 'const ptgLan=', 'function ptgPose'),
    model('riser', 'function ptgBracket'),
    section('training/bpfeed', 'const bpFoldStart='),
    model('fanloom', null, 'function fanSeatSurface'),
    model('fanloom', 'function fanLoomSpine'),
    model('trayframe', null, 'const fanOnFrame='),
    model('trayframe', 'function fanFrameGuide', 'function fanFramePose'),
    section('training/mainservice', 'const mainId=', 'function mainPose'),
    model('blank', null, 'Nr.splice('), model('blank', 'function slotFiller', 'function showRackPlates'),
    model('hood'), model('trim', null, 'for(const [id,side,name]'),
    model('trim', 'function buildEarTrim', 'function trimSurface'),
    model('front', null, 'function intakeOps'),
    model('inner'), model('outer'), model('pdu'), model('switch'), model('plug'), model('racknodes'),
    model('driver', 'function driverMesh', 'function driverPassTime'),
    model('rackcord', null, 'function rackItem'),
    model('rackcord', 'function patchTube', '  const pose=(s,ext,moving)=>'),
    '  function route(pull,move,end,crossover){',
    model('rackcord', '   const tip=(p,x,y,z)=>', '  items.push({original:nose,pose'),
    '  items.push({original:nose,j,item,near,far,nearTabs,farTabs,release,run,second,spare,ends,origin,route});',
    ' } return { rack, items, power }; }',
    section('runtime/scene', null, 'const { smoothstep: Ze }'),
    section('runtime/scene', 'function G_(', 'function Rc('),
    model('bench', null, 'function rackWorkbench'),
    model('bench', 'function fixtureBoard', ' const stand=Xe(tray)'),
    'Fo(trayBody);',
    model('bench', ' function copy(src,parent)', ' trayScrewKeys='),
    model('bench', ' function landing(kind,i)', ' // Parked leads and drives'),
    'return { table, tray, top, fast, covers, landing }; }',
  ].join('\n');

  // The unpopulated variant used to batch the airflow insert into its
  // cartridge. Give that physical insert its own address before batching.
  const insert = 'driveFiller(deck,nvme,pinX,pinZ,labels);';
  if (!geometry.includes(insert)) throw new Error('Missing empty tray insert');
  const bindings = JSON.parse(read('src/vendor/exports.json')).join(', ');
  return [
    'window.RackLabVisual = (() => { "use strict";',
    'const { ' + bindings + ' } = RackLabVendor;',
    'return function createWorld(canvas, items, withRaid, select, hover, peerSlots = new Map()) {',
    src('rendering/primitives'),
    geometry
      // During a handoff both the lead ends and the service loop travel.
      // Provide enough rings for the shelving arc at maximum vertical reach.
      .replace('rings=nominal?210:154', 'rings=nominal?410:254')
      .replace(insert, "driveFiller(joint(deck,id+'/filler',0,0,0,()=>{}),nvme,pinX,pinZ,labels);")
      // Four optional annotation getters in the model sources originally
      // referred to the training UI. Keep the physical seating datum only.
      .replace('re.removed.has(frontFrameId)', 'frame.userData.parked')
      .replace('re.flags[key]', 'joints.get(key)?.t')
      .replace("re.flags[id+'/seat']", 'false')
      .replaceAll("re.flags[sink+'/seat']", 'false')
      .replace('g.userData.onDesk&&g.visible&&!re.solo&&!re.exploded', 'false'),
    src('rendering/visual-library'),
    src('rendering/patches'),
    src('rendering/driver'),
    src('rendering/poses'),
    src('rendering/action-camera'),
    src('rendering/navigation'),
    src('interaction/motion-guide'),
    src('rendering/viewport'),
    '}; })();',
  ].join('\n');
}
