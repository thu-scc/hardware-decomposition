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
export function gpuPowerProblem(b: Blueprint, s: World, cable: string, change?: Context) {
  const [power,a,z] = b.cables.get(cable)!.ends.map(key => change?.key === key ? change.to : s[key])
  const feed = a === 'bench' ? z : a
  // The two opposed 8-pin sockets share the model's 13 mm fork. Either
  // branch may be connected first and the whole loom can change columns.
  if (z !== 'bench' && column(z) !== column(feed))
    return problem('Y 线的两支 8 针插头需接到主板同一列的两个供电座')
  if (feed !== 'bench' && (a === 'bench' || z === 'bench')) {
    // A half-seated Y reserves its mate's hole. Apply this to individual
    // strokes and snapshots too, including a stop in the middle of a batch.
    const other = socket(column(feed), indexOfSlot(feed) % 2)
    const end = change ? change.at(other) : b.occupancy(s).get(other)
    if (end && b.parts.get(end)?.owner !== cable)
      return problem('同一列的两个供电座须留给同一根 Y 线')
  }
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

const rear = (i: number) => ['A','B'].map(side => 'chassis/rear' + gpuPositions[i] + side)
const bridges = (pair: number) => [1,2,3].map(n => 'daughter-1/link' + (pair * 3 + n))
const socket = (i: number, side: number) => 'main-1/gpu' + (2*i + side + 1)
type Cards = (string | undefined)[]

// Each half of the board is independent by cable length. Evaluate at
// most 4! assignments per half, counting a blocked card only once even
// when it covers several columns. A greedy choice can strand S12 and
// cause a second removal of the same card as the guards are rechecked.
function layout(b: Blueprint, cards: Cards, at: (slot: string) => string | undefined) {
  const loads = cards.flatMap((card, i) => {
    if (!card) return []
    const plug = at(card + '/power')
    return [{i, card, lead: plug ? b.parts.get(plug)!.owner : undefined}]
  })
  const banks = routeMm.map((_, i) => {
    const ends = [0, 1].map(side => at(socket(i, side)))
    const owners = new Set(ends.flatMap(end => end ? [b.parts.get(end)!.owner!] : []))
    const missing = ends.filter(end => !end).length
    const blocked = missing ? aboveColumn[i].filter(n => cards[gpuPositions.indexOf(n)]) : []
    // Two columns may each require moving one card, but one card can
    // still be loose while the other has a complete bridge and harness.
    // Count shared attachments once, including the mate's screws that
    // must come off to put a bridge back.
    const disturbed = blocked.flatMap(n => {
      const j = gpuPositions.indexOf(n)
      const links = bridges(j >> 1).filter(slot => at(slot))
      const mate = links.length && cards[j ^ 1] ? rear(j ^ 1) : []
      return [...links, ...[cards[j] + '/power', ...rear(j), ...mate].filter(slot => at(slot))]
    })
    return {i, ends, lead: owners.values().next().value, split: owners.size > 1, missing, blocked, disturbed}
  })
  const connected = new Set(banks.map(bank => bank.lead).filter(Boolean))
  const routes = loads.map(load => banks.filter(bank => !bank.split && routeMm[bank.i][load.i] <= lengthMm))
  return {loads, routes, connected}
}

type Layout = ReturnType<typeof layout>
type Bank = Layout['routes'][number][number]

function matchFeeds({loads, routes, connected}: Layout, start: number, fixed?: {index:number, bank:Bank}) {
  const indices = loads.flatMap(({i}, n) => i >= start && i < start + 4 ? [n] : [])
  const used = new Set<Bank>(), path: Bank[] = []
  let best: {banks: Bank[], cost: number[], swaps: number} | undefined
  function visit(n: number, swaps: number, missing: number, length: number) {
    if (n === indices.length) {
      // Lexicographic: preserve attached card ends, minimise distinct
      // removals, then prefer fitted plugs and shorter routes.
      const blocked = new Set(path.flatMap(bank => bank.blocked)).size
      const attachments = new Set(path.flatMap(bank => bank.disturbed)).size
      const cost = [swaps, blocked, attachments, missing, length]
      const prior = best?.cost
      const difference = prior && cost.map((v, i) => v - prior[i]).find(d => d !== 0)
      if (!best || (difference && difference < 0)) best = {banks:path.slice(), cost, swaps}
      return
    }
    const i = indices[n], load = loads[i]
    for (const bank of routes[i]) {
      if (used.has(bank) || (fixed && (fixed.index === i) !== (fixed.bank === bank))) continue
      // Preserve a seated 16-pin end unless no complete layout can
      // honour it (e.g. the one remaining column cannot reach S12).
      const swap = load.lead && bank.lead !== load.lead && (bank.lead || connected.has(load.lead))
      used.add(bank)
      path.push(bank)
      visit(n + 1, swaps + (swap ? 1 : 0), missing + bank.missing, length + routeMm[bank.i][load.i])
      path.pop()
      used.delete(bank)
    }
  }
  visit(0, 0, 0, 0)
  return best
}

function forkGoals(b: Blueprint, s: World, id: string, bank: Bank) {
  const free = b.cables.get(id)!.ends.slice(1).filter(key => s[key] === 'bench')
  return bank.ends.flatMap((end, side) => end ? [] : [{key:free.shift()!, to:socket(bank.i,side)}])
}

// An explicit request to connect one loom must not install an unrelated
// accelerator or evict a working lead. Choose one physical pair and a
// present card together, and finish both forks before replacing blockers.
export function connectGpuLead(b: Blueprint, s: World, id: string): Action[] {
  const occupied = b.occupancy(s)
  const cards = gpuPositions.map(n => {
    const key = occupied.get('daughter-1/slot' + n)
    return key && b.parts.get(key)?.kind === 'gpu' ? key : undefined
  })
  const state = layout(b, cards, slot => occupied.get(slot))
  const {loads, routes} = state
  const [plug, a, z] = b.cables.get(id)!.ends
  const allowed = [0, 4].map(start => matchFeeds(state, start)?.swaps ?? 0)
  const missing = (i:number) => rear(i).filter(slot=>!occupied.has(slot)).length
  const options = loads.flatMap((load, i) => routes[i].flatMap(bank => {
    if (load.lead !== (s[plug] === 'bench' ? undefined : id)) return []
    if (bank.lead !== (s[a] === 'bench' && s[z] === 'bench' ? undefined : id)) return []
    // Reserve a reachable column for every remaining card. In particular
    // S12 cannot use GPU_PWR11/12 even if those are the only free sockets.
    const half = load.i < 4 ? 0 : 1
    const match = matchFeeds(state, half * 4, {index:i, bank})
    // Don't automate taking the sole route of a card whose 16-pin end
    // is already connected. Individual, physically legal choices remain.
    return match && match.swaps <= allowed[half] ? [{bank, load, swaps:match.swaps}] : []
  }))
  const [target] = options.sort((x, y) => x.swaps - y.swaps || x.bank.blocked.length - y.bank.blocked.length ||
    new Set(x.bank.disturbed).size - new Set(y.bank.disturbed).size ||
    missing(x.load.i) - missing(y.load.i) || routeMm[x.bank.i][x.load.i] - routeMm[y.bank.i][y.load.i])
  if (!target) return []
  const {bank, load} = target
  const goals = forkGoals(b, s, id, bank)
  const keep = (slot: string) => {
    const key = occupied.get(slot)
    if (key) goals.push({key, to:slot})
  }
  for (const n of bank.blocked) keep('daughter-1/slot' + n)
  // The destination pair matters even when neither card covers the fork.
  // Installing a missing bridge releases BOTH cards' screws. Refit every
  // existing fastener before allocating loose ones to a new card, or a
  // borrowed screw can silently leave a connected card unsecured.
  const pairs = new Set(bank.blocked.map(n => gpuPositions.indexOf(n) >> 1))
  pairs.add(load.i >> 1)
  const affected = [...pairs].flatMap(pair => [pair * 2, pair * 2 + 1])
  for (const pair of pairs) {
    const joining = pair === (load.i >> 1) && cards[load.i ^ 1] && missing(load.i)
    for (const slot of bridges(pair)) {
      if (joining && !occupied.has(slot)) goals.push({key:slot, to:'filled'})
      else keep(slot)
    }
  }
  for (const i of affected) for (const slot of rear(i)) keep(slot)
  for (const slot of rear(load.i)) if (!occupied.has(slot)) goals.push({key:slot, to:'filled'})
  for (const i of affected) if (cards[i] && i !== load.i) keep(cards[i] + '/power')
  goals.push({key:plug, to:load.card + '/power'})
  return goals
}

function assignments(b: Blueprint, state: Layout) {
  const {loads, connected} = state
  const left = matchFeeds(state, 0), right = matchFeeds(state, 4)
  if (!left || !right) return []
  const match = [...left.banks, ...right.banks]
  const leads = match.map((bank, i) => {
    const lead = loads[i].lead
    return bank.lead ?? (lead && !connected.has(lead) ? lead : undefined)
  })
  const loose = Array.from(b.cables.values()).filter(wire =>
    b.parts.get(wire.ends[0])?.kind === 'gpu-power' &&
    !connected.has(wire.id) && !leads.includes(wire.id))
  return loads.flatMap((load, i) => {
    const id = leads[i] ?? loose.shift()?.id
    return id ? [{load, bank:match[i], id}] : []
  })
}

// Resolve an entire bank before asking the planner to fit its first plug.
// Occupied slots and partially seated forks are anchors. Empty slots take
// the remaining cards, never a card's remembered or factory slot.
export function gpuAssembly(b: Blueprint, s: World) {
  const occupied = b.occupancy(s), targets = new Map<string,string>()
  const cards = [...b.parts.values()].filter(p => p.kind === 'gpu')
  if (cards.length !== gpuPositions.length) return targets
  const loose = cards.filter(p => s[p.id] === 'bench')
  const seats = gpuPositions.map(n => {
    const slot = 'daughter-1/slot' + n, current = occupied.get(slot)
    const card = current && b.parts.get(current)?.kind === 'gpu' ? current : loose.shift()!.id
    targets.set(card, slot)
    return card
  })
  for (const {load,bank,id} of assignments(b, layout(b, seats, slot => occupied.get(slot)))) {
    for (const {key,to} of forkGoals(b,s,id,bank)) targets.set(key,to)
    targets.set(b.cables.get(id)!.ends[0], load.card + '/power')
  }
  return targets
}

export function prepareGpuFeeds(c: Context, cards: Cards) {
  const b = c.b
  const pairs = assignments(b, layout(b, cards, slot => c.at(slot)))
  const plugs = new Map<string, string>()
  // Disconnect incompatible card ends in the same preparation pass.
  // Once the covered sockets are accessible, fill every required column
  // before restoring any card. Never steal an already allocated lead.
  for (const {load:{lead},id} of pairs) {
    if (lead && lead !== id) c.prepare(b.cables.get(lead)!.ends[0], 'bench',
      '先断开需要改接的 GPU 端，给其余显卡留出可达的供电线', 'safety')
  }
  for (const {load,bank,id} of pairs) {
    for (const {key, to} of forkGoals(b, c.s, id, bank))
      c.prepare(key, to, '开机前接好 S' + gpuPositions[load.i] + ' 的两路主板供电', 'safety')
    plugs.set(load.card, b.cables.get(id)!.ends[0])
  }
  return plugs
}
