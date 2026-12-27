import type { Blueprint, Context } from '../core/blueprint.js'
import { checkFanReach, frameLeadIssue } from './fan-reach.js'
import {
  activeSlot, backplane, boardAccess, cage, carrier, clamp, clearPark, fanBay, fanFrame,
  fanGuide, fanSeats, fanSocket, freeHoles, hole, indexOfSlot, main, mounted, numbers,
  screws, secureHoles, sensorRoute, wire,
} from './server-parts.js'

const header = (i: number) => main + '/fan' + i
const accessBay = (i: number) => 8 - Math.floor((i - 1) / 2)
const blindWire = (seat: number) => wire(29 + fanSeats.indexOf(seat))
const socketLocks = (c: Context, i: number) => {
  c.fill(fanSocket(i), '先装入风扇座 ' + i + ' 的盲插座')
  c.need(clamp(i), 'closed', '先锁紧风扇座 ' + i + ' 的压片')
}

function fans(b: Blueprint, raid: boolean) {
  mounted(b, fanFrame, '系统风扇架', 'cooling', 'chassis/fanframe', 'chassis', 'fanframe',
    '可带着风扇和线座整体移出。松开侧钉后微抬整架，从下方断开主板插头。')
  screws(b, fanFrame, '风扇架侧面', 4, c => {
    boardAccess(c)
    c.present(fanFrame, '先放回风扇架')
    c.need(fanGuide, 'closed', '先将风扇架落在定位销上')
  })
  b.toggle(fanGuide, fanFrame, '微抬风扇架', '将风扇架落到定位销上')
  b.guard(fanGuide, c => {
    boardAccess(c)
    c.present(fanFrame, '先托回风扇架')
    freeHoles(c, fanFrame, 4)
    clearPark(c, raid)
    if (!c.out) for (const i of numbers(8)) {
      if (c.at(fanBay(accessBay(i)))) c.fill(header(i), '落架后风扇会遮住 FAN' + i + '，请先接好主板端')
    }
  })
  b.rule('fanframe', c => {
    boardAccess(c)
    clearPark(c, raid)
    if (c.out) {
      c.need(fanGuide, 'open', '先托稳整架并微抬，露出主板端插头')
      for (const i of numbers(8)) c.empty(header(i), '先拔下 FAN' + i + ' 主板端，盲插座可留在架上')
      c.set(fanGuide, 'closed')
    } else {
      for (const i of numbers(8)) socketLocks(c, i)
      for (const i of [1,2,3,4]) c.fill(hole(main, i), '先装回风扇架下方的主板螺钉')
      c.present(carrier, '先将背板支架放回机箱')
      for (const i of [3,4,5,6]) c.fill(hole(carrier, i), '先装回背板支架的底部螺钉')
      c.need(sensorRoute, 'closed', '风扇架会遮住进风测温线的走线通道', 'procedure')
      c.fill('chassis/jp1', '先接回风扇架下的 JP1 插头', 'procedure')
      // JP1 and the lower data runs sit beneath the upper NVMe run.
      for (const slot of storagePorts(raid).reverse()) c.fill(slot, '先接好风扇架会遮住的背板数据口', 'procedure')
      c.set(fanGuide, 'open')
    }
  })
  for (const i of numbers(8)) {
    const seat = fanSeats[i - 1], id = blindWire(seat)
    mounted(b, 'fan-' + i, '系统风扇 ' + i, 'cooling', fanBay(i), fanFrame, 'fan',
      'FAN-0199L4-1。捏住两侧释放片，沿导槽竖直提起。')
    b.slot(header(i), 'FAN' + i, 'fan-header', main, {preferredPeer:fanSocket(seat)})
    b.slot(fanSocket(seat), '风扇座 ' + seat + ' 盲插孔', 'fan-socket', fanFrame)
    b.part(id + '/lift', (28 + i) + ' 号风扇线主板端', 'fan-header', header(i), {group:'wire'})
    b.part(id + '/pull', (28 + i) + ' 号风扇线盲插座', 'fan-socket', fanSocket(seat), {group:'wire'})
    b.cable(id, (28 + i) + ' 号风扇延长线', [id + '/lift', id + '/pull'])
    checkFanReach(b, id + '/lift', id + '/pull', frameLeadIssue)
    b.toggle(clamp(seat), fanFrame, '松开风扇座 ' + seat + ' 压片', '固定风扇座 ' + seat + ' 压片', {face:seat <= 4 ? 'front' : 'rear'})
    b.guard(clamp(seat), c => {
      c.need(fanFrame, 'bench', '先把风扇架放稳在工作台上')
      c.empty(fanBay(seat), '先取出这只盲插座上方的风扇')
      if (!c.out) c.fill(fanSocket(seat), '先将灰色线座推入导槽')
    })
  }
  b.rule('fan', c => {
    const seat = indexOfSlot(activeSlot(c))
    if (c.s[fanFrame] !== 'bench') {
      c.lid()
      c.need(fanGuide, 'closed', '请先把风扇架放稳')
      secureHoles(c, fanFrame, 4)
      if ([2,6,3,7].includes(seat)) clearPark(c, raid, seat === 2 || seat === 6 ? 44 : 45)
      if (!c.out) for (const i of numbers(8)) {
        if (seat === accessBay(i)) c.fill(header(i), '先接回该风扇下的 FAN' + i + ' 主板端')
      }
    }
    if (!c.out) socketLocks(c, seat)
  })
  b.rule('fan-header', c => {
    boardAccess(c)
    // Refitting the frame fills every blind socket. Reserve a reachable
    // one for this lead before that step can allocate it to another wire.
    const socket = c.key.split('/')[0] + '/pull'
    if (!c.out && c.s[socket] === 'bench') {
      const preferred = b.slots.get(c.to)?.preferredPeer
      const slots = b.parts.get(socket)!.slots.filter(to => !frameLeadIssue(to, c.to))
      const choices = slots.sort((a,z) => Number(z === preferred) - Number(a === preferred))
        .map(to => ({key:socket, to}))
      c.issues.push({level:'physical', choices, reason:'先将这根线的盲插座固定到可达的风扇架孔位'})
    }
    c.present(fanFrame, '先把风扇架托回主板上方')
    const i = indexOfSlot(activeSlot(c))
    const bay = accessBay(i), fan = c.at(fanBay(bay))
    if (fan && c.s[fanGuide] !== 'open') {
      // Removing one cartridge is cheaper on a secured frame. Once the
      // side screws are loose, finish lifting instead of refitting them.
      const remove = {key:fan, to:'bench'}, lift = {key:fanGuide, to:'open'}
      const fixed = numbers(4).every(j => c.at(hole(fanFrame, j)))
      c.issues.push({level:'physical', choices:fixed ? [remove,lift] : [lift,remove],
        reason:'取出后排 ' + bay + ' 号位的风扇，或微抬风扇架以露出 FAN' + i})
    }
  })
  b.rule('fan-socket', c => {
    const seat = indexOfSlot(activeSlot(c))
    c.need(fanFrame, 'bench', '整架移至工作台后才可拆装盲插座')
    c.empty(fanBay(seat), '先取出这只盲插座上方的风扇')
    c.need(clamp(seat), 'open', '先松开线座压片上的防脱螺钉')
  })
}

export function storagePorts(raid: boolean) {
  return [backplane + '/nvme1', ...(raid ? [backplane + '/sasA',backplane + '/sasB'] :
    [backplane + '/nvme2',backplane + '/sata'])]
}

export function backplaneAccess(c: Context) {
  c.lid()
  c.present(carrier, '先装回背板支架')
  c.present(backplane, '先将硬盘背板装到支架上')
  if (!c.out && !numbers(6).some(i => c.at(hole(carrier, i)))) {
    c.fill(hole(carrier, 1), '至少要有一颗螺钉固定背板支架才能推入插头')
  }
}

export function frontBay(b: Blueprint, raid: boolean) {
  fans(b, raid)
  for (const i of [1,2]) {
    const id = 'trim-' + i, name = i === 1 ? '左侧控制面板盖' : '右侧标牌盖'
    mounted(b, id, name, 'body', 'chassis/trim' + i, 'chassis', 'trim-' + i)
    screws(b, id, name, 1, c => c.present(id, '先将面盖对正定位柱'))
    b.guard(id, c => freeHoles(c, id, 1))
  }
  for (const i of [1,2,3]) {
    mounted(b, 'intake-' + i, ['左侧','中间','右侧'][i - 1] + '进风网罩', 'body', cage + '/intake' + i, cage,
      'intake', '同时压住两处弹片，握住网罩边框向机头平拉。')
  }
  b.rule('intake', c => {
    if (!c.out) {
      c.present(cage, '先将盘笼推入机箱')
      secureHoles(c, cage, 4)
    }
  })
  mounted(b, cage, '前置硬盘笼', 'storage', 'chassis/cage')
  mounted(b, carrier, '硬盘背板支架', 'storage', cage + '/carrier', cage)
  mounted(b, backplane, '硬盘背板', 'storage', carrier + '/board', carrier, 'backplane',
    raid ? '24 口背板，含 SAS 扩展器上行 A、B。' : 'BPN-NVME5-HS219N-S24，主板直连。')
  screws(b, cage, '硬盘笼', 4)
  screws(b, carrier, '背板支架', 6, (c, i) => {
    c.lid()
    c.present(carrier, '先将背板支架放回机箱')
    if (i > 2) c.need(fanFrame, 'bench', '先移开风扇架，露出支架底部螺孔')
  })
  screws(b, backplane, '硬盘背板', 4, c => {
    c.need(carrier, 'bench', '先连同支架一起放到工作台上')
    c.present(backplane, '先将背板对准支架安装孔')
  })
  const emptyBays = (c: Context) => {
    for (const i of numbers(24)) c.empty(cage + '/bay' + i, '退出 ' + String(i - 1).padStart(2,'0') + ' 号托架，盘体可留在架内')
  }
  b.rule('cage', c => {
    c.lid()
    freeHoles(c, cage, 4)
    for (const i of [1,2,3]) c.empty(cage + '/intake' + i, '取下盘笼前方的进风网罩')
    emptyBays(c)
    c.need(carrier, 'bench', '先移开背板支架')
    c.empty('chassis/jp1', '先拔下前面板 JP1 插头')
    c.empty(main + '/jf1', '先将前面板排线移出盘笼侧壁通道')
  })
  b.rule('bpframe', c => {
    c.lid()
    freeHoles(c, carrier, 6)
    emptyBays(c)
    c.need(fanFrame, 'bench', '先移开整座风扇架，腾出支架的退出空间')
    c.need(sensorRoute, 'open', '将进风测温线收回支架，避免提起时夹线')
    for (const slot of [...storagePorts(raid),backplane + '/power1',backplane + '/power2']) {
      c.empty(slot, '拔下背板端插头，另一端可留在原位')
    }
    if (!c.out) {
      c.present(cage, '先装回盘笼')
      secureHoles(c, cage, 4)
      c.present(backplane, '先把硬盘背板放到支架上')
      secureHoles(c, backplane, 4)
    }
  })
  b.rule('backplane', c => {
    c.need(carrier, 'bench', '先将支架和背板一起移到工作台上')
    freeHoles(c, backplane, 4)
  })

  const probe = 'inlet-1/plug'
  b.slot(main + '/jipmb1', 'JIPMB1', 'inlet', main)
  b.part(probe, '进风测温线插头', 'inlet', main + '/jipmb1', {group:'wire',mesh:probe})
  b.cable('inlet-1', '进风温度传感器引线', [probe])
  b.toggle(sensorRoute, 'inlet-1', '沿左壁收回进风测温线', '沿左壁布放进风测温线', {release:false})
  b.guard(sensorRoute, c => {
    boardAccess(c)
    c.present(carrier, '先装回带有进风探头的背板支架')
    c.need(probe, 'bench', '先握壳拔下 JIPMB1 插头')
    c.need(fanFrame, 'bench', '先移开风扇架，露出机箱左壁的走线通道')
  })
  b.rule('inlet', c => {
    boardAccess(c)
    c.present(carrier, '先放回带有 FPB-TMP-004 探头的支架')
    c.need(sensorRoute, 'closed', '先把引线沿机箱左壁送到 JIPMB1 附近')
  })
}
