import type { Action, Blueprint, Context, Problem, World } from '../core/blueprint.js'
import { indexOfSlot } from './server-parts.js'

export const gpuPositions = [1,2,3,4,9,10,11,12]

// Supermicro CBL-PWEX-0962Y-30, nominal length in mm.
// https://store.supermicro.com/cbl-pwex-0962y-30.html
const lengthMm = 300

// Conservative control-polygon lengths, including the SP5 detour and
// the return bend at the card. Sum consecutive distances, round up:
// model/cables.js gpuPowerRoute(x, -132, Ia[i] + 12), Ia from assets.js.
// Rows are board.js gpuFeeds columns at x = -154,-134,-114,-94,74,94,114,134.
// Columns are PCIe positions in gpuPositions order. Neither axis indexes parts.
const routeMm = [
  [262, 257, 268, 291, 390, 428, 467, 507],
  [277, 264, 259, 277, 369, 407, 445, 485],
  [279, 266, 254, 267, 353, 390, 428, 467],
  [293, 277, 259, 259, 335, 370, 408, 447],
  [417, 381, 342, 310, 259, 273, 291, 318],
  [437, 401, 361, 326, 255, 260, 275, 295],
  [455, 419, 378, 342, 262, 258, 272, 291],
  [475, 438, 397, 360, 271, 256, 262, 278],
]

const column = (feed: string) => Math.floor((indexOfSlot(feed) - 1) / 2)
// A vertical grip around each latch (8 mm radius) intersects these card
// positions in the model. The same two columns of a Y can feed several
// different cards: use the occupied supply socket, never the cable ID.
const aboveColumn = [[2],[2],[3],[3],[9,10],[10],[10,11],[11]]
export const feedObstructions = (feed:string) => aboveColumn[column(feed)]

const problem = (reason: string, choices: Action[] = []): Problem => ({level:'physical',reason,choices})

// When neither supply plug is anchored, a route can start from any
// currently vacant pair. This only narrows the interactive choices. The
// planner may explicitly free a column before beginning a new connection.
export function hasFreeSupplyRoute(b:Blueprint,s:World,key:string,to:string){
  const [,a,z]=b.cables.get(b.parts.get(key)!.owner!)!.ends
  if(s[a]!=='bench'||s[z]!=='bench')return true
  const occupied=b.occupancy(s)
  const freePair=(i:number)=>!occupied.has('main-1/gpu'+(2*i+1))&&!occupied.has('main-1/gpu'+(2*i+2))
  if(key===a||key===z)return freePair(column(to))
  const card=b.slots.get(to)!.owner!
  const position=gpuPositions.indexOf(indexOfSlot(s[card]))
  return routeMm.some((row,i)=>row[position]<=lengthMm&&freePair(i))
}

// Evaluate a complete snapshot or one proposed connection. Reading just the
// three ends and the connected card keeps planner dependencies local.
export function gpuPowerProblem(b: Blueprint, s: World, cable: string, change?: Action) {
  const [power,a,z] = b.cables.get(cable)!.ends.map(key => change?.key === key ? change.to : s[key])
  const feed = a === 'bench' ? z : a
  // The two opposed 8-pin sockets share the model's 13 mm fork. Either
  // branch may be connected first and the whole loom can change columns.
  if (z !== 'bench' && column(z) !== column(feed))
    return problem('Y 线的两支 8 针插头需接到主板同一列的两个供电座')
  if (power === 'bench') return
  const card = b.slots.get(power)!.owner!
  const distance = (seat: string) => feed === 'bench' ? 0 : routeMm[column(feed)][gpuPositions.indexOf(indexOfSlot(seat))]
  const seat = s[card]
  if (seat === 'bench') {
    // Rebuilding an entire group may first need to install the card. Only
    // propose slots that will still allow this cable to reach it afterwards.
    const slots = b.parts.get(card)!.slots.filter(to => distance(to) <= lengthMm)
    return problem('先把 H100 插入供电线可达的 PCIe 槽',slots.map(to => ({key:card,to})))
  }
  const mm = distance(seat)
  if (mm > lengthMm)
    return problem(b.name(feed) + ' 绕线至 S' + indexOfSlot(seat) + ' 约需 ' + mm + ' mm，超过 Y 线的 ' + lengthMm + ' mm 长度，请换用更近的供电座')
}

// Match only occupied slots to reachable supply columns before
// fastening either card. An unattached Y has no intrinsic column. Picking
// the first loose cable can strand S12, which cannot reach column 5.
export function prepareGpuFeeds(c: Context, cards: (string | undefined)[]) {
  const b = c.b
  const loads = cards.flatMap((card, i) => {
    if (!card) return []
    const plug = c.at(card + '/power')
    return [{i, lead: plug ? b.parts.get(plug)!.owner : undefined}]
  })
  const socket = (i: number, side: number) => 'main-1/gpu' + (2*i + side + 1)
  const banks = routeMm.map((_, i) => {
    const ends = [0, 1].map(side => c.at(socket(i, side)))
    const owners = new Set(ends.flatMap(end => end ? [b.parts.get(end)!.owner!] : []))
    return {i, ends, lead: owners.values().next().value, split: owners.size > 1}
  })
  const connected = new Set(banks.map(bank => bank.lead).filter(Boolean))
  const assigned = new Set(loads.map(load => load.lead).filter(Boolean))
  const routes = loads.map(load => banks.filter(bank =>
    !bank.split && routeMm[bank.i][load.i] <= lengthMm &&
    (!bank.lead || !assigned.has(bank.lead) || bank.lead === load.lead) &&
    (!load.lead || !connected.has(load.lead) || bank.lead === load.lead)
  ).sort((a, z) => {
    const cost = (bank: typeof a) => {
      const missing = bank.ends.filter(end => !end).length
      const blocked = missing && aboveColumn[bank.i].some(n => cards[gpuPositions.indexOf(n)])
      // Keep a loose lead on its card unless that would strand a
      // second card in the same bank. Any swap still needs approval.
      const swap = load.lead && bank.lead && bank.lead !== load.lead
      return (swap ? 2000 : 0) + (blocked ? 1000 : 0) + 100 * missing + routeMm[bank.i][load.i]
    }
    return cost(a) - cost(z)
  }))
  // The two four-column banks are independent by cable length.
  const match: typeof banks = [], used = new Set<number>()
  function assign(n: number): boolean {
    if (n === loads.length) return true
    for (const bank of routes[n]) {
      if (used.has(bank.i)) continue
      used.add(bank.i)
      match[n] = bank
      if (assign(n + 1)) return true
      used.delete(bank.i)
    }
    return false
  }
  const plugs = new Map<string, string>()
  if (!assign(0)) return plugs
  const loose = Array.from(b.cables.values()).filter(wire =>
    b.parts.get(wire.ends[0])?.kind === 'gpu-power' &&
    !assigned.has(wire.id) && wire.ends.every(key => c.s[key] === 'bench'))
  for (const [n, load] of loads.entries()) {
    const bank = match[n]
    if (load.lead && bank.lead && bank.lead !== load.lead)
      c.need(b.cables.get(load.lead)!.ends[0], 'bench', '先断开没有可达供电座的 GPU 端', 'safety')
    const id = bank.lead ?? load.lead ?? loose.shift()?.id
    if (!id) continue
    const [plug, ...forks] = b.cables.get(id)!.ends
    const free = forks.filter(key => c.s[key] === 'bench')
    for (const [side, end] of bank.ends.entries()) {
      if (!end) c.need(free.shift()!, socket(bank.i, side),
        '开机前接好 S' + gpuPositions[load.i] + ' 的两路主板供电', 'safety')
    }
    const card = cards[load.i]
    if (card) plugs.set(card, plug)
  }
  return plugs
}
