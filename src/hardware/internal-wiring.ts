import type { Blueprint, Context } from '../core/blueprint.js'
import { backplaneAccess, storagePorts } from './front-bay.js'
import {
  activeSlot, backplane, boardAccess, boardFixed, cage, clearGpuSlots, clearPark, daughter, fanFrame,
  indexOfSlot, latch, main, port, riser, support, underside, upper, wire,
} from './server-parts.js'

type End = [flag:string, slot:string, name:string, kind:string, preferredPeer?:string]

// Connector identity stays with the cable. Slot names (including lane
// numbers) belong only to the destination, which may change after servicing.
const endNames:Record<string,string>={
  'pcie-root':'主板端','pcie-top':'子板上侧端','bottom-root':'主板端','pcie-bottom':'子板底面端',
  'bp-root':'背板供电线主板端','bp-power':'背板供电端','direct-nvme':'NVMe 主板端',
  'bp-mcio':'NVMe 背板端',
}

function loom(b: Blueprint, n: number, title: string, ...ends: End[]) {
  const id = wire(n), label = String(n).padStart(2, '0') + ' 号'
  const plugs = ends.map(([flag,slot,name,kind,preferredPeer]) => {
    const key = id + '/' + flag
    b.slot(slot, name, kind, slot.split('/')[0], preferredPeer ? {preferredPeer} : {})
    b.part(key, label + ' · ' + (endNames[kind]??name), kind, slot, {group:'wire',mesh:key})
    return key
  })
  b.cable(id, label + title, plugs)
}

function clearCable(c: Context, n: number, reason: string) {
  for (const key of c.b.cables.get(wire(n))!.ends) c.need(key, 'bench', reason)
}

// Only the first plug in or the last plug out carries a complete free lead
// through the routing channel. All other plug strokes are local.
function whole(c: Context) {
  const id = c.b.parts.get(c.key)!.owner!
  return c.b.cables.get(id)!.ends.every(k => k === c.key || c.s[k] === 'bench')
}

const mcio = (n: number) => main + '/mcio' + n

// These are routes between sockets, not assignments of individual looms.
// Either complete loom may serve the route, but its two plugs may not
// splice one CPU lane group onto a different daughterboard channel.
export function pcieRoutes(raid: boolean) {
  const routes = new Map<string,string>()
  function pair(a: string, b: string) {
    routes.set(a,b)
    routes.set(b,a)
  }
  for (const n of [...upper, ...underside(raid)]) pair(mcio(n),port(n))
  if (!raid) {
    pair(mcio(10),backplane + '/nvme1')
    pair(mcio(20),backplane + '/nvme2')
  }
  return routes
}

function channels(b: Blueprint, raid: boolean) {
  const routes = pcieRoutes(raid)
  for(const [a,z] of routes)b.peers.set(a,z)
  const kinds = new Set([...routes.keys()].flatMap(slot => b.slots.get(slot)!.accepts))
  for (const kind of kinds) b.rule(kind, c => {
    if (c.out) return
    const cable = b.cables.get(b.parts.get(c.key)!.owner!)!
    const other = cable.ends.find(k => k !== c.key)!
    const remote = c.s[other]
    if (remote === 'bench' || routes.get(remote) === c.to) return
    c.reject('另一端已接到 ' + b.name(remote) + '，请接到对应的 ' + b.name(routes.get(remote)!) +
      '。如需改换通道，先拔出另一端。', 'procedure')
  })
}

function silk(n: number) {
  const cpu = n > 10 ? 1 : 2, pair = Math.ceil(((n - 1) % 10 + 1) / 2)
  const a = n % 2 === 1
  const vpp = a && (pair === 5 || (cpu === 2 ? pair === 1 : pair === 3 || pair === 4))
  return 'P' + cpu + '-PCIe' + pair + (a ? 'A' : 'B') + (vpp ? '_VPP' : '')
}
const pcieSlot = (n: number) => Math.ceil(n / 2) + (n > 10 ? 3 : 0)

function signals(b: Blueprint, raid: boolean) {
  for (const n of upper) {
    const remote = '子板 S' + pcieSlot(n) + ' · ' + (n % 2 ? 'A' : 'B')
    loom(b, n, ' PCIe 折返排线', ['lift',mcio(n),silk(n),'pcie-root'], ['pull',port(n),remote,'pcie-top'])
  }
  b.rule('pcie-root', c => {
    boardAccess(c)
    const n = indexOfSlot(activeSlot(c))
    // With both ends anchored the next fold covers this latch. Free
    // the daughterboard end to swing the fold aside. A B plug also
    // sits below the two folds from the next slot in the same bank.
    const count = n % 2 ? 1 : 2
    for (let j = 1; j <= count && n % 10 + j <= 8; j++) {
      const why = '先解开上方的 ' + b.name(port(n + j)) + '，拨开遮挡主板插头的折返段'
      if (c.at(port(n + j)) && c.at(mcio(n + j))) c.empty(port(n + j), why)
    }
  })
  b.rule('pcie-top', c => {
    boardAccess(c)
    boardFixed(c)
    const n = indexOfSlot(activeSlot(c))
    clearGpuSlots(c, [pcieSlot(n)], '子板排线接头')
  })
  const order = underside(raid)
  for (const n of order) {
    const remote = n === 20 ? 'S8 A' : n === 9 ? 'S6 A' : 'S6 B'
    loom(b, n, ' 子板底面排线', ['lift',mcio(n),silk(n),'bottom-root'], ['pull',port(n),'子板底面 ' + remote,'pcie-bottom'])
  }
  b.rule('bottom-root', boardAccess)
  b.rule('pcie-bottom', c => {
    boardAccess(c)
    c.present(daughter, '先把子板水平托回定位柱上方')
    c.need(support, 'open', '将扩展子板托离直柱后才够得到底面插头')
    const n = indexOfSlot(activeSlot(c)), i = order.indexOf(n)
    if (c.out) {
      for (const prior of order.slice(0,i)) c.empty(port(prior), '先拔下叠在上方的 ' + prior + ' 号底面插头')
    } else {
      for (const lower of order.slice(i+1).reverse()) c.fill(port(lower), '先接好下层的 ' + lower + ' 号底面插座')
    }
  })
  loom(b, 19, ' AIOM 排线', ['lift',mcio(19),silk(19),'aiom-root'], ['pull',main + '/ra1','JMCIO-RA1','aiom-ra'])
  for (const kind of ['aiom-root','aiom-ra']) b.rule(kind, c => {
    boardAccess(c)
    if (kind === 'aiom-ra' || whole(c)) c.need(daughter, 'bench', '移开子板，露出 JMCIO-RA1 和 19 号线通道')
    if (whole(c)) {
      for (const n of order) clearCable(c, n, '先移开横跨 19 号 AIOM 排线的底面线束')
      if (!c.out) c.present(riser, '先将转接板压入 JSLOT1，再布放其上方的排线')
    }
  })
  loom(b, 43, ' 待机供电线',
    ['lift',main + '/stby','JPW_STBY1','stby-root'], ['pull',daughter + '/stby','STBY PWR','stby-board'])
  b.rule('stby-root', c => {
    boardAccess(c)
    clearGpuSlots(c, [4], 'JPW_STBY1')
  })
  b.rule('stby-board', c => { boardAccess(c); boardFixed(c) })
}

function feeds(b: Blueprint, raid: boolean) {
  // Install the lower run first. Offer its sockets first when both runs
  // are empty, or follow the connected end when only one plug is loose.
  for (const i of [2,1]) {
    const root = main + '/bp' + i, power = backplane + '/power' + i
    loom(b, i + 38, ' 背板供电线', ['lift',root,'BP_PWR' + i,'bp-root',power],
      ['pull',power,'背板电源 ' + i,'bp-power',root])
  }
  for (const kind of ['bp-root','bp-power']) b.rule(kind, c => {
    if (kind === 'bp-root') boardAccess(c)
    else backplaneAccess(c)
    if (!whole(c)) return
    for (const n of [19, raid ? 20 : 41, 45]) clearCable(c, n, '先移开横跨供电线的 ' + n + ' 号线束')
    if (c.key.startsWith('wire-40/')) {
      c.need('wire-39/pull', 'bench', '取放下层 40 号线时，先松开 39 号线的背板端')
    }
  })
  loom(b, 42, ' 前面板排线', ['lift',main + '/jf1','JF1','panel-root'], ['pull','chassis/jp1','TB826 · JP1','panel-jp1'])
  for (const kind of ['panel-root','panel-jp1']) b.rule(kind, c => {
    boardAccess(c)
    const carry = whole(c)
    if (kind === 'panel-jp1' || carry) c.need(fanFrame, 'bench', '先移开风扇架，腾出 JP1 一侧的握持空间')
    if (!raid && (kind === 'panel-root' || carry)) clearCable(c, 41, '先移开经过 JF1 上方的 41 号 SATA 线')
    if (raid && carry) clearCable(c, 44, '先移开横跨 JP1 转向通道的 44 号数据线')
    if (!c.out) c.present(cage, '先装回硬盘笼，再沿侧壁铺设排线')
  })
}

function parkedHeads(b: Blueprint) {
  for (const n of [44,45]) {
    const key = wire(n) + '/park', label = 'J' + (n - 27) + ' 插头'
    b.toggle(key, wire(n), '向机头理开 ' + label, '取回 ' + label)
    b.guard(key, c => {
      c.lid()
      c.need(wire(n) + '/lift', 'bench', '先将阵列卡端插头拔出')
      c.need('raid-1', 'bench', '先取出 S8 阵列卡，露出转向通道')
      c.need('brace-1', 'bench', '先移开 GPU 横梁')
      if (c.s[daughter] !== 'bench') {
        c.need(support, 'closed', '先将子板放平，或移到工作台')
        c.need(latch, 'closed', '先锁好子板，再移动阵列卡端插头')
      }
      const routed = (i: number) => b.cables.get(wire(i))!.ends.some(k => c.s[k] !== 'bench')
      if (c.out) {
        if (!routed(n)) c.reject('整线已经收在工作台上，无需让位')
        if (n === 45 && routed(44)) c.need('wire-44/park', 'open', '先向机头理开 J17 插头')
      } else if (n === 44) c.need('wire-45/park', 'closed', '先取回叠在上方的 J18 插头')
    })
  }
}

function storage(b: Blueprint, raid: boolean) {
  const [first, second, third] = storagePorts(raid)
  if (raid) {
    loom(b, 44, ' U.2 数据线', ['lift','raid-1/J17','J17 · SlimSAS ×8 · U.2','raid-head-u2'],
      ['pull',first,'背板 NVMe 00–01','bp-mcio'])
    loom(b, 45, ' SAS 上行线', ['lift','raid-1/J18','J18 · SlimSAS ×8 · SAS','raid-head-sas'],
      ['pull',second,'扩展器上行 A','bp-sas'], ['liftB',third,'扩展器上行 B','bp-sas'])
    parkedHeads(b)
    for (const kind of ['raid-head-u2','raid-head-sas']) b.rule(kind, c => {
      boardAccess(c)
      c.present('raid-1', '先把阵列卡插入 S8')
      c.fill('raid-1/hole', '先固定阵列卡挡板')
    })
  } else {
    loom(b, 41, ' SATA 直连线', ['liftA',main + '/sata','SATA 0–1','direct-sata'],
      ['liftB',third,'背板 SlimSAS 20–23','bp-sata'])
    for (const [n,host,slot,name] of [[45,20,second,'02–03'],[44,10,first,'00–01']] as const) {
      loom(b, n, ' NVMe 直连线', ['lift',mcio(host),silk(host),'direct-nvme'], ['pull',slot,'背板 NVMe ' + name,'bp-mcio'])
    }
    b.rule('direct-sata', boardAccess)
    b.rule('direct-nvme', boardAccess)
  }
  for (const kind of ['bp-mcio','bp-sas','bp-sata']) b.rule(kind, c => {
    backplaneAccess(c)
    c.need(fanFrame, 'bench', '风扇架遮住背板数据插座，先把整架移到工作台')
  })
  for (const n of raid ? [44,45] : [41,44,45]) {
    for (const plug of b.cables.get(wire(n))!.ends) b.guard(plug, c => {
      clearPark(c, raid)
      if (!whole(c)) return
      c.need(fanFrame, 'bench', '先移开风扇架，露出整线通道')
      if (raid && n === 45) clearCable(c, 44, '先移开上层 44 号线')
      if (!raid) {
        // In the direct configuration both MCIO looms fit either position.
        // The occupied channel, not the cable number, determines the crossing.
        if (n === 41) {
          for (const i of [44,45]) clearCable(c, i, '先移开上方的 NVMe 直连线')
        } else if ([second, mcio(20)].includes(activeSlot(c))) {
          c.empty(first, '先移开上层 NVMe 排线的背板端')
          c.empty(mcio(10), '先移开上层 NVMe 排线的主板端')
        }
      }
    })
  }
}

export function internalWiring(b: Blueprint, raid: boolean) {
  signals(b, raid)
  feeds(b, raid)
  storage(b, raid)
  channels(b, raid)
}
