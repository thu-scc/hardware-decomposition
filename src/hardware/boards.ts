import type { Blueprint, Context } from '../core/blueprint.js'
import {
  boardAccess, boardFixed, clearGpuSlots, clearPark, daughter, fanFrame, freeHoles, hole, latch, main,
  mounted, numbers, port, riser, screws, secureHoles, sensorRoute, support, underside, upper, wire,
} from './server-parts.js'

const traySlots = [1,2,3,4,9,10,11,12]
const cardSlot = (n: number) => daughter + '/slot' + n
const rearLeads = ['com','vga']

function cards(b: Blueprint, raid: boolean) {
  for (const kind of raid ? ['nic','raid'] : ['nic']) {
    const network = kind === 'nic', id = kind + '-1'
    const slot = cardSlot(network ? 6 : 8), fastener = id + '/hole'
    const name = network ? 'ConnectX-7 IB 网卡' : 'MegaRAID 9560-16i 阵列卡'
    const bay = network ? 'S6' : 'S8'
    b.slot(slot, bay + ' PCIe 插槽', [kind,'blank'], daughter)
    b.part(id, name, kind, slot, {group:network ? 'network' : 'storage',
      description:network ? '单口 OSFP，松开挡板螺钉后垂直拔卡。GPU 横梁可留在原位。' :
        'J17 接前置 NVMe，J18 连接 SAS 扩展器的两路上行。'})
    b.slot(fastener, bay + ' 挡板孔', kind + '-screw', id)
    b.part(id + '/bolt', bay + ' 挡板螺钉', kind + '-screw', fastener, {group:'fasteners'})
    const unplug = (c: Context) => {
      if (network) c.empty('nic-1/osfp', '先拉动解锁环并拔下 OSFP 直连铜缆')
      else {
        c.empty('raid-1/J17', '先断开 J17，背板端可留在原位')
        c.empty('raid-1/J18', '先断开 J18，背板端可留在原位')
      }
    }
    b.rule(kind + '-screw', c => {
      c.lid()
      c.fill(slot, '先把板卡或后窗挡板放入 ' + bay + ' 插槽')
      if (c.out) unplug(c)
    })
    b.rule(kind, c => {
      boardAccess(c)
      boardFixed(c)
      c.empty(fastener, '先卸下 ' + bay + ' 挡板螺钉')
      unplug(c)
      if (!network) clearPark(c, raid)
    })
  }
}

function rearIO(b: Blueprint) {
  mounted(b, riser, '后置 I/O 转接板', 'network', main + '/jslot1', main, 'riser',
    'AOM-PTG-I2T，上排为两个万兆业务口，下排为独立的千兆 IPMI 管理口。COM 和 VGA 后窗插座随短线留在机箱上。')
  const plate = riser + '/bracket'
  mounted(b, plate, 'I/O 转接板支架', 'network', riser + '/mount', riser, 'riser-bracket')
  screws(b, riser, '转接板支架', 3, c => {
    c.need(riser, 'bench', '先将转接板和支架一起提到工作台上')
    c.present(plate, '先把支架贴回板背')
  })
  b.rule('riser-bracket', c => {
    c.need(riser, 'bench', '先将转接板移到工作台上')
    freeHoles(c, riser, 3)
  })
  for (const [i, name] of rearLeads.entries()) {
    const cable = 'jumper-' + (i + 1), end = riser + '/' + name, flange = cable + '/flange'
    const label = name.toUpperCase(), jack = riser + '/' + name + '-header'
    const kind = 'rear-' + name
    b.slot(jack, label + ' 板端排针', kind, riser)
    b.part(end, label + ' 短线插头', kind, jack, {group:'wire', mesh:end})
    b.slot('chassis/' + name, label + ' 后窗孔', kind + '-flange', 'chassis')
    b.part(flange, label + ' 后窗插座', kind + '-flange', 'chassis/' + name, {group:'wire',mesh:cable})
    b.cable(cable, label + ' 短线', [end,flange])
    const rearClear = (c: Context) => {
      c.lid()
      c.need(riser, 'bench', '先提走 I/O 转接板，露出后窗插座')
    }
    screws(b, cable, label + ' 插座', 2, c => {
      rearClear(c)
      c.present(flange, '先将插座放回后窗')
    })
    b.rule(kind + '-flange', c => {
      rearClear(c)
      c.need(end, 'bench', '先拔下短线的转接板端')
      freeHoles(c, cable, 2)
    })
    b.rule(kind, c => {
      boardAccess(c)
      c.need(daughter, 'bench', '先移走子板，留出拔插短线的空间')
      c.present(riser, '先将转接板压入 JSLOT1')
      c.present(flange, '先把对应的后窗插座装好')
    })
  }
  b.rule('riser', c => {
    boardAccess(c)
    c.need(daughter, 'bench', '先移开上方的 PCIe 扩展子板')
    for (const n of [1,2]) c.empty(riser + '/lan' + n, '先拔下 LAN' + n + ' 网线')
    c.empty(riser + '/ipmi', '先拔下 IPMI 管理口的网线')
    for (const name of rearLeads) c.empty(riser + '/' + name + '-header', '先断开 ' + name.toUpperCase() + ' 板端短线')
    for (const end of ['lift','pull']) c.need('wire-19/' + end, 'bench', '移开横跨 JSLOT1 的 19 号 AIOM 排线')
    if (!c.out) {
      c.fill(hole(main, 8), '先装回转接板下方的主板螺钉')
      c.present(plate, '先装回转接板支架')
      secureHoles(c, riser, 3)
      for (const i of [1,2]) {
        c.present('jumper-' + i + '/flange', '先安装后窗短线插座')
        secureHoles(c, 'jumper-' + i, 2)
      }
    }
  })
}

function tray(b: Blueprint, raid: boolean) {
  mounted(b, 'battery-1', 'BT1 纽扣电池', 'boards', main + '/bt1', main, 'battery',
    'CR2032，3 V。拨开弹片后握边缘取出，装回时正极朝上。')
  b.rule('battery', c => {
    boardAccess(c)
    c.need(daughter, 'bench', '先移走 PCIe 扩展子板，露出 BT1 电池座')
  })
  mounted(b, daughter, 'PCIe 扩展子板', 'boards', main + '/daughter', main, 'daughter',
    'AOM-PCIE5-418N-1-P，取下上方板卡和板面插头后，松开四颗螺钉与机尾锁柄，托稳子板才可操作底面。')
  const obstructions = [4,10,1,12]
  screws(b, daughter, 'PCIe 子板', 4, (c, i) => {
    boardAccess(c)
    boardFixed(c)
    clearGpuSlots(c, [obstructions[i - 1]], '子板螺孔')
    // The release straps lie across the two outer driver paths.
    if (i === 3 || i === 4) c.empty(port(i === 3 ? 2 : 18), '先拔下压在螺孔上方的 PCIe 拉片接头')
  })
  const clearSurface = (c: Context) => {
    c.need('brace-1', 'bench', '先移开 GPU 固定横梁')
    clearGpuSlots(c, traySlots, '扩展子板')
    c.need('nic-1', 'bench', '先取下 S6 上的 IB 网卡')
    if (raid) c.need('raid-1', 'bench', '先取下 S8 阵列卡')
    for (const n of upper) c.empty(port(n), '仅拔下子板上方 PCIe 排线的子板端，主板端可保留')
    c.empty(daughter + '/stby', '先拔下 STBY PWR 插头，主板端可保留')
    if (raid) for (const n of [44,45]) {
      const ends = b.cables.get(wire(n))!.ends
      if (ends.some(k => c.s[k] !== 'bench')) {
        c.need(wire(n) + '/park', 'open', '将已断开的 J' + (n - 27) + ' 插头理向风扇架')
      }
    }
  }
  b.toggle(latch, daughter, '扳起子板机尾锁柄', '扣紧子板机尾锁柄')
  b.guard(latch, c => {
    boardAccess(c)
    c.present(daughter, '先托回 PCIe 子板')
    c.need(support, 'closed', '沿定位柱放平子板后才能操作锁柄')
    freeHoles(c, daughter, 4)
    if (c.out) clearSurface(c)
  })
  b.toggle(support, daughter, '沿四根直柱水平抬起并托稳子板', '沿四根直柱放平子板')
  b.guard(support, c => {
    boardAccess(c)
    c.present(daughter, '先将子板托回定位柱上方')
    c.need(latch, 'open', '先扳开机尾中央锁柄')
    if (c.out) clearSurface(c)
    else for (const n of underside(raid).reverse()) {
      c.fill(port(n), '先从板底接回 ' + n + ' 号插座，再沿定位柱落板')
    }
  })
  b.rule('daughter', c => {
    boardAccess(c)
    if (c.out) {
      c.need(support, 'open', '先保持水平，把子板托离四根定位柱')
      for (const n of underside(raid)) c.empty(port(n), '水平托稳子板后拔下底面 ' + n + ' 号插头')
      c.set(support, 'closed')
    } else {
      for (const i of [5,6,7,8]) c.fill(hole(main, i), '先补齐将被子板遮住的主板安装孔')
      c.present('battery-1', '先将纽扣电池装入 BT1', 'procedure')
      c.present(riser, '先装回后置 I/O 转接板')
      for (const name of rearLeads) c.present(riser + '/' + name, '先接回转接板上的 ' + name.toUpperCase() + ' 短线', 'procedure')
      c.fill(main + '/ra1', '先接好子板下方的 JMCIO-RA1 插头', 'procedure')
      clearSurface(c)
      c.set(latch, 'open')
      c.set(support, 'open')
    }
  })
}

export function boards(b: Blueprint, raid: boolean) {
  mounted(b, main, 'CPU 主板', 'boards', 'chassis/main', 'chassis', 'main',
    'H13DSG-O-CPU。十个安装孔各有独立的起子通路，四根电源立柱随主板移动。')
  // Follow the sockets along each tool path. Even a half-connected
  // replacement lead may still be routed across the screw.
  const channel = (n: number) => [main + '/mcio' + n, port(n)]
  const storage = (n: number) => raid ?
    (n === 44 ? ['raid-1/J17','backplane-1/nvme1'] : ['raid-1/J18','backplane-1/sasA','backplane-1/sasB']) :
    [main + '/mcio' + (n === 44 ? 10 : 20), 'backplane-1/nvme' + (n - 43)]
  const above = [
    [fanFrame,...storage(44),...(raid ? [] : [main + '/sata','backplane-1/sata']),main + '/jf1','chassis/jp1'],
    [fanFrame],[fanFrame],[fanFrame,...storage(45)],
    [daughter],[daughter,main + '/mcio19',main + '/ra1'],[daughter],[daughter,riser],
    [...channel(7),...channel(8),main + '/gpu7',main + '/gpu8'],
    [...channel(11),...channel(12),main + '/gpu9',main + '/gpu10'],
  ]
  screws(b, main, '主板', 10, (c, i) => {
    boardAccess(c)
    const why = '先移开挡住主板 ' + i + ' 号螺孔的'
    for (const object of above[i - 1]) {
      if (b.parts.has(object)) c.need(object, 'bench', why + b.name(object))
      else c.empty(object, why + b.name(object) + ' 线束')
    }
  })
  b.rule('main', c => {
    c.lid()
    if (!c.out) return
    c.need(fanFrame, 'bench', '先移开整座风扇架')
    c.need(daughter, 'bench', '先移开扩展子板')
    c.need(sensorRoute, 'open', '将进风测温线收回背板支架')
    for (const i of numbers(4)) c.need('psu-' + i, 'bench', '先拔出插在主板电源座上的电源模块')
    for (const slot of b.slots.values()) {
      if (slot.owner === main) c.empty(slot.id, '先清空主板上的' + slot.name)
    }
    freeHoles(c, main, 10)
  })
  cards(b, raid)
  rearIO(b)
  tray(b, raid)
}
