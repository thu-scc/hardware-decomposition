import type { Blueprint, Context } from '../core/blueprint.js'
import { checkFanReach, coolerLeadIssue } from './fan-reach.js'
import { activeSlot, boardAccess, clearPark, indexOfSlot, main, mounted, numbers, wire } from './server-parts.js'

const cpuSeat = (i: number) => main + '/cpu' + i
const coolerSeat = (i: number) => main + '/sink' + i
const ramSeat = (i: number) => main + '/dimm' + i
const pwm = (i: number) => wire(36 + i) + '/lift'

export function processors(b: Blueprint, raid: boolean) {
  const memoryAccess = (c: Context, i: number) => {
    boardAccess(c)
    if (i <= 2 || i >= 23) clearPark(c, raid, i <= 2 ? 45 : 44)
  }
  for (const i of numbers(24)) {
    const channel = 'P' + (i <= 12 ? 1 : 2) + '-DIMM' + 'FEDCBAGHIJKL'[(i - 1) % 12] + '1'
    const id = 'dimm-' + i
    b.slot(ramSeat(i), channel, 'dimm', main)
    b.part(id, 'DDR5 内存 ' + i, 'dimm', ramSeat(i),
      {group:'memory', description:'ECC RDIMM，握住板边，对正偏心缺口，均匀压入。'})
    // The catches stay on the *socket* even when a different DIMM is fitted.
    for (const end of ['front','rear']) {
      const key = id + '/' + end
      const label = channel + (end === 'front' ? ' 机头侧卡扣' : ' 机尾侧卡扣')
      b.toggle(key, main, '打开 ' + label, '锁定 ' + label, {release:false})
      b.guard(key, c => memoryAccess(c, i))
    }
  }
  b.rule('dimm', c => {
    const i = indexOfSlot(activeSlot(c))
    memoryAccess(c, i)
    c.need('dimm-' + i + '/front', 'open', '打开这个内存槽的机头侧卡扣')
    c.need('dimm-' + i + '/rear', 'open', '打开这个内存槽的机尾侧卡扣')
  })

  for (const i of [1,2]) {
    const cpu = 'cpu-' + i, sink = 'sink-' + i
    const bolt = cpu + '/bolt', force = cpu + '/force', rail = cpu + '/rail'
    const socket = 'SP5 插座 ' + i
    mounted(b, cpu, 'EPYC 处理器 ' + i, 'processor', cpuSeat(i), main, 'cpu', '含橙色载架。请握住提手沿导轨抽插。')
    mounted(b, sink, 'CPU 散热器 ' + i, 'cooling', coolerSeat(i), main, 'sink', 'SNK-P0084AP4 主动式散热器，六颗弹簧螺钉随件保留。')
    const frameAccess = (c: Context) => {
      boardAccess(c)
      c.empty(coolerSeat(i), '先移开该插座上的散热器')
    }
    b.toggle(bolt, main, '松开 ' + socket + ' 压框螺钉', '锁紧 ' + socket + ' 压框螺钉')
    b.guard(bolt, c => {
      frameAccess(c)
      c.need(force, 'closed', '先合下外侧弹簧压框')
    })
    b.toggle(force, main, '打开 ' + socket + ' 压框', '合下 ' + socket + ' 压框', {release:false})
    b.guard(force, c => {
      frameAccess(c)
      c.need(bolt, 'open', '先松开压框中央螺钉')
      c.need(rail, 'closed', '先放下导轨框')
    })
    b.toggle(rail, main, '抬起 ' + socket + ' 导轨框', '放下 ' + socket + ' 导轨框')
    b.guard(rail, c => {
      frameAccess(c)
      c.need(force, 'open', '先打开外侧压框')
    })

    // FAN9/10 are crimped to their respective coolers. The one free end follows
    // the cooler identity, while the SP5 frames above belong to their sockets.
    const lead = wire(36 + i), header = main + '/fan' + (8 + i)
    b.slot(header, 'FAN' + (8 + i), 'cooler-pwm', main)
    b.part(pwm(i), '散热器 ' + i + ' 风扇插头', 'cooler-pwm', header, {group:'wire', mesh:sink + '/plug'})
    b.cable(lead, '散热器 ' + i + ' 风扇引线', [pwm(i)], 'wire')
    checkFanReach(b, pwm(i), sink, coolerLeadIssue)
    const tim = sink + '/tim'
    b.toggle(tim, sink, '清除散热器 ' + i + ' 旧导热材料', '涂布散热器 ' + i + ' 导热材料', {release:false})
    b.guard(tim, c => c.need(sink, 'bench', '先提离散热器，露出底座接触面'))
    for (const j of numbers(6)) {
      const key = sink + '/bolt' + j
      const label = '散热器 ' + i + ' 的 ' + j + ' 号弹簧螺钉'
      b.toggle(key, sink, '松开' + label, '锁紧' + label)
      b.guard(key, c => {
        boardAccess(c)
        c.present(sink, '先将散热器放到处理器上方的固定点')
        c.need(pwm(i), 'bench', '先断开这只散热器的风扇引线', 'safety')
        // Only the order is procedural. Each spring remains mechanically independent.
        for (const other of numbers(6)) {
          if (c.out ? other > j : other < j) {
            c.need(sink + '/bolt' + other, c.out ? 'open' : 'closed',
              c.out ? '按 6 至 1 的顺序对角松开弹簧螺钉' : '按 1 至 6 的顺序对角锁紧弹簧螺钉', 'procedure')
          }
        }
      })
    }
  }
  b.rule('cpu', c => {
    boardAccess(c)
    const i = indexOfSlot(activeSlot(c))
    c.empty(coolerSeat(i), '先移开该插座上的散热器')
    c.need('cpu-' + i + '/rail', 'open', '将该插座的导轨框抬至直立')
  })
  b.rule('sink', c => {
    boardAccess(c)
    const i = indexOfSlot(activeSlot(c))
    c.need(pwm(indexOfSlot(c.key)), 'bench', '先拔下这只散热器的风扇插头')
    for (const j of numbers(6).reverse()) c.need(c.key + '/bolt' + j, 'open', '完全松开六颗弹簧螺钉')
    if (!c.out) {
      c.fill(cpuSeat(i), '先装入处理器和载架')
      c.need('cpu-' + i + '/bolt', 'closed', '先合框并锁紧该 SP5 插座')
      c.need(c.key + '/tim', 'closed', '先更新导热材料', 'procedure')
    }
  })
  b.rule('cooler-pwm', c => {
    boardAccess(c)
    if (!c.out) {
      const sink = 'sink-' + (Number(c.key.split('/')[0].slice(5)) - 36)
      if (c.s[sink] === 'bench') {
        c.need(sink, coolerSeat(indexOfSlot(c.to) - 8), '先将散热器放到引线能到达该插座的位置')
      }
      for (const j of numbers(6)) c.need(sink + '/bolt' + j, 'closed', '先锁紧六颗散热器弹簧螺钉', 'procedure')
    }
  })
}
