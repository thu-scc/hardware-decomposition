import type { Blueprint, Context } from '../core/blueprint.js'
import { activeSlot, indexOfSlot, numbers } from './server-parts.js'

const cooler = 'h100/cooler', pcb = 'h100/pcb', spring = 'h100/spring'
const back = 'h100/back', bracket = 'h100/bracket'
const group = 'h100'
const banks = {
  ear: {count:4, owner:bracket, label:'出风端挡板'},
  rim: {count:10, owner:back, label:'背板'},
  load: {count:4, owner:spring, label:'X 形压架'},
} as const
type Bank = keyof typeof banks
const hole = (bank: Bank, n: number) => banks[bank].owner + '/hole' + n
const pressure = (n: number) => 'h100/tension' + n

function release(c: Context, bank: Bank) {
  for (const n of numbers(banks[bank].count)) c.empty(hole(bank,n), '先取下' + banks[bank].label + '螺钉 ' + n)
}

function secure(c: Context, bank: Bank) {
  for (const n of numbers(banks[bank].count)) {
    c.fill(hole(bank,n), '先装入' + banks[bank].label + '螺钉 ' + n)
    if (bank === 'load') c.need(pressure(n), 'closed', '先对角锁紧压架四个支点')
  }
}

// Register one bench station only in the H100 exercise. Normal server service
// treats the GPU as a single replaceable assembly. Its caps and 16-pin socket
// always refer to the actual card, including when it has changed PCIe slots.
export function h100(b: Blueprint, card = 'gpu-1'): void {
  const isolated = (c: Context) => {
    c.need(card, 'bench', '先取出 H100，放稳在防静电垫上')
    c.empty(card + '/power', '先断开卡尾 16 针供电')
  }
  const clearCaps = (c: Context) => {
    for (const i of numbers(3)) c.empty(card + '/cap' + i, '先取下挡住背板开口的 NVLink 保护盖')
  }
  const complete = (c: Context) => {
    c.present(bracket, '先装好出风端双槽挡板')
    secure(c,'ear')
  }
  b.guard(card, c => { if (!c.out) complete(c) })
  b.rule('cap', c => {
    if (!c.out && c.to.startsWith(card + '/cap')) complete(c)
  })
  // Each layer rests on the one directly underneath it. The tail, power
  // receptacle and surface-mount components travel with the PCB.
  const layer = (id: string, name: string, owner: string, rule: (c: Context) => void, description: string) => {
    const kind = id.replace('/','-'), seat = id + '/seat'
    b.slot(seat, name + '安装位', kind, owner)
    b.part(id, name, kind, seat, {group,mesh:id,description})
    b.rule(kind, c => {isolated(c); rule(c)})
  }
  layer(cooler, 'H100 被动散热器', card, c => {
    c.need(pcb, 'bench', '先分离 PCB，露出散热器和导热垫')
  }, '托住底座，沿金色风道取放。仅作离机结构演示。')
  layer(pcb, 'H100 PCB', cooler, c => {
    c.need(spring, 'bench', '先移走压住 PCB 的 X 形压架')
    c.present(cooler, '先放回风道内的被动散热器')
  }, '握住板边和尾部电源座。焊接的供电短线随 PCB 一同翻转。')
  layer(spring, 'H100 X 形压架', pcb, c => {
    c.need(back, 'bench', '先移开背板，露出压架')
    c.present(pcb, '先将 PCB 对准散热器上的定位孔')
    release(c,'load')
  }, '压架中央窗口跨过板背元件。四角按对角顺序分两轮松压或锁紧。')
  layer(back, 'H100 背板', card, c => {
    clearCaps(c)
    c.need(bracket, 'bench', '先将出风端挡板移开')
    release(c,'rim')
    if (!c.out) {
      c.present(spring, '先放正 X 形压架')
      secure(c,'load')
    }
  }, '对正三个 NVLink 开口和板尾的供电座，避免压住短线。')
  layer(bracket, 'H100 双槽挡板', card, c => {
    release(c,'ear')
    if (!c.out) {
      c.present(back, '先将背板平放就位')
      secure(c,'rim')
    }
  }, '四颗挡板本体螺钉固定在出风端，和机箱后窗的两颗螺钉分开存放。')

  for (const bank of Object.keys(banks) as Bank[]) {
    const {owner,count,label} = banks[bank], kind = 'h100-' + bank + '-screw'
    for (const i of numbers(count)) {
      const id = 'h100/' + bank + i
      b.slot(hole(bank,i), label + '螺孔 ' + i, kind, owner)
      b.part(id, 'H100 ' + label + '螺钉 ' + i, kind, hole(bank,i), {group,mesh:id})
    }
    b.rule(kind, c => {
      isolated(c)
      c.present(owner, '先放回' + label)
      if (bank === 'ear') clearCaps(c)
      if (bank === 'rim') c.need(bracket, 'bench', '移开挡板，露出背板边缘螺孔')
      if (bank !== 'load') return
      c.need(back, 'bench', '背板遮住了 X 形压架')
      const i = indexOfSlot(activeSlot(c))
      for (const n of numbers(count)) {
        if (c.out) c.need(pressure(n), 'open', '第一轮先卸去四角压力，再取出螺钉', 'procedure')
        if (n >= i) continue
        if (c.out) c.empty(hole(bank,n), '第二轮按对角顺序取出螺钉', 'procedure')
        else c.fill(hole(bank,n), '第一轮按对角顺序将四颗螺钉入扣', 'procedure')
      }
    })
  }

  // Pressure is a fact about a standoff, independent of which of the four
  // interchangeable screws is in its thread. No turn counter is necessary.
  for (const i of numbers(4)) {
    const key = pressure(i)
    b.toggle(key, spring, '松开压架支点 ' + i + ' 的预紧力', '锁紧压架支点 ' + i)
    b.guard(key, c => {
      isolated(c)
      c.need(back, 'bench', '先取下遮住压架的背板')
      c.present(spring, '先将压架放到 PCB 上')
      c.fill(hole('load',i), '先将该支点的螺钉入扣')
      for (const n of numbers(4)) {
        if (!c.out) c.fill(hole('load',n), '四颗螺钉均入扣后再锁紧', 'procedure')
        if (n < i) c.need(pressure(n), c.to, '按对角顺序均匀调节压力，避免封装偏载', 'procedure')
      }
    })
  }
}
