import type { Blueprint, Context } from '../core/blueprint.js'

export const main = 'main-1'
export const daughter = 'daughter-1'
export const fanFrame = 'fanframe-1'
export const carrier = 'bpframe-1'
export const backplane = 'backplane-1'
export const cage = 'cage-1'
export const riser = 'riser-1'
export const fanGuide = fanFrame + '/guide'
export const support = daughter + '/prelift'
export const latch = daughter + '/lock'
export const sensorRoute = 'inlet-1/route'
export const upper = [1,2,3,4,5,6,7,8,11,12,13,14,15,16,17,18]
export const underside = (raid: boolean) => raid ? [20,9,10] : [9]
export const fanSeats = [4,8,3,7,2,6,1,5]
export const port = (n: number) => daughter + '/mcio' + n
export const wire = (n: number) => 'wire-' + n
export const fanBay = (n: number) => fanFrame + '/fan' + n
export const fanSocket = (n: number) => fanFrame + '/socket' + n
export const clamp = (n: number) => wire(29 + fanSeats.indexOf(n)) + '/lock/b'
export const hole = (owner: string, i: number) => owner + '/hole' + i
export const activeSlot = (c: Context) => c.out ? c.from : c.to
export const indexOfSlot = (slot: string) => Number(slot.match(/\d+$/)?.[0])
export const numbers = (n: number) => Array.from({length:n}, (_,i) => i + 1)

export function mounted(b: Blueprint, id: string, name: string, group: string,
  slot: string, owner = 'chassis', kind = id.split('-')[0], description?: string) {
  b.slot(slot, name + '安装位', kind, owner)
  b.part(id, name, kind, slot, {group, description})
}

export function freeHoles(c: Context, owner: string, count: number) {
  for (const i of numbers(count)) c.empty(hole(owner, i), '先取下第 ' + i + ' 颗固定螺钉')
}

export function secureHoles(c: Context, owner: string, count: number) {
  for (const i of numbers(count)) c.fill(hole(owner, i), '先锁紧第 ' + i + ' 颗固定螺钉')
}

// Slot indices locate tool paths. No test relies on a screw returning to its original hole.
export function screws(b: Blueprint, owner: string, label: string, count: number,
  access?: (c: Context, index: number) => void) {
  const kind = 'screw-' + owner
  for (const i of numbers(count)) {
    const slot = hole(owner, i)
    const mesh = owner === 'cover-1' ? 'lid/bolt' + (i === 1 ? -1 : 1) :
      owner === 'brace-1' ? 'brace-1/bolt' + (i <= 2 ? -1 : 1) + (i % 2 ? '-rear' : '-front') : undefined
    b.slot(slot, label + '螺孔 ' + i, kind, owner.startsWith('jumper-') ? owner + '/flange' : owner)
    b.part(owner + '/bolt' + i, label + '螺钉 ' + i, kind, slot, {group:'fasteners',mesh})
  }
  b.rule(kind, c => {
    if (access) access(c, indexOfSlot(activeSlot(c)))
    else {
      c.lid()
      c.present(owner, '先将' + label + '对准安装位')
    }
  })
}

// A rear blank closes the window but doesn't extend over the board.
export function clearGpuSlots(c: Context, positions: number[], target: string) {
  for (const n of positions) {
    const card = c.at(daughter + '/slot' + n)
    if (card && c.b.parts.get(card)?.kind === 'gpu')
      c.need(card, 'bench', '先移开 S' + n + ' 上的 H100，露出' + target)
  }
}

export function boardFixed(c: Context) {
  c.present(daughter, '先将 PCIe 扩展子板放回机内')
  c.need(support, 'closed', '先沿四根定位柱放平子板')
  c.need(latch, 'closed', '先扣紧子板机尾锁柄')
}

export function boardAccess(c: Context) {
  c.lid()
  c.present(main, '先将主板对准底盘支柱')
}

export function clearPark(c: Context, raid: boolean, wireNo?: number) {
  if (!raid) return
  for (const n of wireNo ? [wireNo] : [45,44]) {
    c.need(wire(n) + '/park', 'closed', '先取回临时放在风扇架一侧的 J' + (n - 27) + ' 插头')
  }
}
