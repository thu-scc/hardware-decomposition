import type { Blueprint } from '../core/blueprint.js'
import { sataBay } from './drives.js'
import { supply } from './enclosure.js'
import { gpuPowerProblem } from './gpu-power.js'
import { pcieRoutes } from './internal-wiring.js'
import {
  backplane, carrier, clamp, daughter, fanBay, fanFrame, fanGuide, fanSocket, hole,
  latch, main, numbers, riser, sensorRoute, support, wire,
} from './server-parts.js'

// Snapshot checks concern simultaneous physical facts. They do not replay
// actions or check whether a part was serviced in the recommended order.
function requireFact(value: unknown, why: string) {
  if (!value) throw Error('硬件状态冲突：' + why)
}

export function invariants(b: Blueprint): void {
  const gpuSlots = [...b.slots.values()].filter(s => s.accepts.includes('gpu')).map(s => s.id)
  const gpuCables = [...b.cables.values()].filter(c => c.ends.some(k => b.parts.get(k)?.kind === 'gpu-power'))
  const rails = [1,2], processors = [1,2], holes = numbers(4), fans = numbers(8)
  const drives = numbers(24), links = numbers(12)
  const selectedCard = b.slots.get('h100/cooler/seat')?.owner
  const routes = pcieRoutes(b.parts.has('raid-1'))
  b.checks.push(s => {
    const occupied = b.occupancy(s)
    const at = (slot: string) => occupied.get(slot)
    const kind = (slot: string) => b.parts.get(at(slot) ?? '')?.kind
    const present = (id: string) => s[id] !== 'bench'
    const open = (key: string) => s[key] === 'open'
    const trayFixed = present(daughter) && !open(latch) && !open(support)
    if (!open('system')) requireFact(supply(b,s).feeds > 0, '运行中的系统至少需要一路完整交流供电')

    // Validate against the actual holder of each end or screw. The fan
    // assembly, drive carriers, SFP cages and rear I/O bracket can travel
    // with their contents. Moving a parent never teleports its children.
    for (const [slot,id] of occupied) {
      const owner = b.slots.get(slot)?.owner
      if (!owner) continue
      const type = b.parts.get(id)!.kind
      if (owner === main) requireFact(present(main), '主板离机时插座和固定孔应为空 · ' + slot)
      if (owner === daughter && type !== 'blank') {
        requireFact(present(daughter), '扩展子板已离机 · ' + slot)
        if (type !== 'pcie-bottom') requireFact(trayFixed, '子板未锁定时上方不能有板卡、接头或螺钉 · ' + slot)
      }
      if (owner === 'cage-1') requireFact(present(owner), '盘笼离机时导轨和面网安装位应为空 · ' + slot)
      if (type.startsWith('screw-')) {
        if (owner === riser) requireFact(present(riser + '/bracket'), '转接板支架已分离，支架螺孔应为空')
        else if (owner.startsWith('drive-')) requireFact(at(owner + '/disk'), '空托架不能留有盘体固定螺钉 · ' + slot)
        else requireFact(present(owner), '螺钉缺少固定对象 · ' + slot)
      }
      if (type.startsWith('raid-head') || ['gpu-power','dac-near','lan-near','ipmi-near','ac-near','rear-com','rear-vga'].includes(type)) {
        requireFact(present(owner), '插头所在板卡或模块已离机 · ' + slot)
      }
      if (routes.has(slot) && slot.startsWith(main + '/')) {
        const peer = b.cables.get(b.parts.get(id)!.owner!)!.ends.find(k => k !== id)!
        requireFact(!present(peer) || routes.get(slot) === s[peer], 'PCIe 线两端跨接了不同的通道 · ' + slot)
      }
      if (type === 'cap') requireFact(!present(owner), '装入机箱的 H100 不能带 NVLink 护盖')
      if (type === 'lc-near') requireFact(!open(owner + '/bail'), '光纤仍在模块上时不能翻开拉环')
      if (type === 'psu') requireFact(present(main), '主板已离机，电源模块不能留在主板插座内')
      if (type === 'fan-header') requireFact(present(fanFrame) && present(id.split('/')[0] + '/pull'), '风扇主板端连接时，线座应随架在机内')
      if (owner === backplane && !type.startsWith('screw-')) {
        requireFact(present(backplane) && present(carrier), '机内背板线缆没有可连接的背板 · ' + slot)
      }
      if (type.startsWith('h100-') && type.endsWith('-screw')) requireFact(present(owner), 'H100 螺钉缺少固定对象 · ' + slot)
    }

    if (open(support)) requireFact(present(daughter) && open(latch), '托起的子板须在机内且机尾锁柄已打开')
    if (present('brace-1')) requireFact(trayFixed, '横梁下方的子板尚未锁定')
    if (present(riser)) requireFact(present(riser + '/bracket'), '机内转接板缺少支架')
    for (const [i,name] of ['com','vga'].entries()) {
      if (present(riser + '/' + name)) requireFact(present('jumper-' + (i+1) + '/flange'), '短线后窗端已取走 · ' + name)
    }
    for (const i of links) {
      if (!at(daughter + '/link' + i)) continue
      const first = Math.floor((i-1)/3) * 2
      requireFact(kind(gpuSlots[first]) === 'gpu' && kind(gpuSlots[first+1]) === 'gpu', 'NVLink 桥两侧须各有一张 H100')
    }
    for (const slot of gpuSlots) {
      if (kind(slot) === 'gpu') requireFact(!at(slot + 'B'), '双宽 H100 与后窗挡板占用同一窗口')
    }
    for (const cable of gpuCables) {
      const problem = gpuPowerProblem(b,s,cable.id)
      if (problem) requireFact(false, cable.name + ' · ' + problem.reason)
    }
    for (const slot of occupied.keys()) {
      const m = /^chassis\/rear(\d+)([AB]?)$/.exec(slot)
      if (!m) continue
      const bay = daughter + '/slot' + m[1]
      const side = m[2] === 'B' ? 'B' : ''
      requireFact(kind(bay) === 'gpu' || kind(bay + side) === 'blank', '后窗螺钉下没有板卡或挡板 · ' + slot)
    }
    for (const [id,n] of [['nic-1',6],['raid-1',8]] as const) {
      if (at(id + '/hole')) requireFact(at(daughter + '/slot' + n), '后窗 S' + n + ' 螺钉缺少折耳')
    }

    for (const i of processors) {
      const cpu = 'cpu-' + i
      if (open(cpu + '/rail')) requireFact(open(cpu + '/force'), 'SP5 导轨框不能穿过闭合的压框')
      if (open(cpu + '/force')) requireFact(open(cpu + '/bolt'), 'SP5 压框打开时中央螺钉须已松开')
      if (at(main + '/sink' + i)) requireFact(at(main + '/cpu' + i) && !open(cpu + '/bolt'), '散热器下方缺少已固定的处理器')
      if (present(wire(36+i) + '/lift')) requireFact(present('sink-' + i), '风扇引线随离机散热器一起移走')
    }
    if (open(fanGuide)) {
      requireFact(present(fanFrame), '离机风扇架不能悬在定位销上')
      for (const n of holes) requireFact(!at(hole(fanFrame,n)), '微抬的风扇架不能留有侧钉')
    }
    if (present(fanFrame)) requireFact(present(main), '主板离机时风扇架不能留在机内')
    for (const n of fans) {
      if (at(fanBay(n))) requireFact(at(fanSocket(n)) && !open(clamp(n)), '风扇缺少已固定的盲插座 · ' + n)
    }
    if (!open(sensorRoute)) requireFact(present(carrier) && present(main), '布放测温线需要机内的主板和背板支架')
    if (present('inlet-1/plug')) requireFact(!open(sensorRoute), '已收回的进风测温线不能接在 JIPMB1 上')
    for (const n of [44,45]) {
      if (!open(wire(n) + '/park')) continue
      const ends = b.cables.get(wire(n))!.ends
      requireFact(!present(wire(n) + '/lift') && ends.some(present), '让位的阵列卡插头仍接在卡上或整线已收起')
    }
    for (const i of drives) {
      const tray = 'drive-' + i
      if (present(tray) && kind(tray+'/disk')==='sata')
        requireFact(sataBay(b.parts.has('raid-1'),s[tray]),'所选盘位没有 SATA 数据通道 · '+s[tray])
      if (present(tray)) requireFact(present(carrier) && present(backplane), '盘托在机内时需要背板和支架')
    }
    const atStop = s.chassis === 'rack/extended'
    const onLift = ['rack/entry','rack/aligned'].includes(s.chassis)
    if (!atStop) {
      requireFact(!open('chassis/release'), '越过检修止挡后两侧释放杆应回弹')
      requireFact(open('chassis/support') === onLift, '升降台承托状态与机箱位置不符')
    }
    for (const side of rails) {
      const inner = 'inner-' + side, outer = 'outer-' + side
      const nested = !open(outer + '/middle'), hooked = !open(outer + '/rear')
      if (open(inner + '/slide')) requireFact(!at(hole(inner,1)) && !at(hole(inner,2)), '内轨退到挂钩宽孔前应先卸螺钉')
      if (!open(outer + '/front')) requireFact(present(outer), '离架外轨不能挂在前柱')
      if (!open(outer + '/reach')) requireFact(!open(outer + '/front'), '外轨伸长前应先挂牢前柱')
      if (hooked) requireFact(present(outer) && !open(outer + '/reach'), '外轨后钩未到达立柱')
      if (!nested) requireFact(hooked, '中轨伸出时前后钩必须均已落座')
      if (nested) requireFact(!open(outer + '/lock'), '中轨收回时锁片应已回弹')
      if (present('chassis')) {
        requireFact(present(inner) && !open(inner + '/slide') && hooked, '机箱上架需要两侧内轨和外轨可靠固定')
        requireFact(nested === (s.chassis === 'rack/seated'), '机箱与中轨行程不符')
      }
    }

    if (selectedCard) {
      const layers = ['cooler','pcb','spring','back','bracket'].map(k => 'h100/' + k)
      for (let i = 1; i < layers.length; i++) {
        if (present(layers[i])) requireFact(present(layers[i-1]), 'H100 上层零件缺少下方支撑 · ' + layers[i])
      }
      if (!present('h100/bracket')) requireFact(!present(selectedCard), '缺少挡板的 H100 不能插在子板上')
      for (const n of holes) {
        if (!open('h100/tension' + n)) requireFact(at(hole('h100/spring',n)), 'H100 已锁紧的支点必须有压架螺钉')
      }
    }
  })
}
