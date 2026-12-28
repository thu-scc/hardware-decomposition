import { pcieRoutes } from '../hardware/internal-wiring.js'
import type { World } from '../core/blueprint.js'

export type { World }
export type VisualItem = {
  id: string
  name: string
  kind: string
  mesh?: string
  group?: string
  slots: string[]
  owner?: string
}
export type CabinetLabel = {
  id: string; title: string; detail: string; color: string
  x: number; y: number; overview: boolean
}
export interface Stage {
  cabinetLabels(): CabinetLabel[]
  render(world: World): void
  transition(before: World, after: World, key: string, progress: number): void
  anchor(id: string): { x: number; y: number } | null
  saveView(): (instant?: boolean) => Promise<void>
  aimTargets(ids: readonly string[], socket?: string): void
  contactAnchor(slot: string, key: string): { x: number; y: number } | null
  targetPoint(id: string): { x: number; y: number } | null
  focus(id: string): void
  guideOutOfView?(id: string, destination: string): boolean
  frameAction(ids: readonly string[], options?: { instant?: boolean; contact?: boolean; destination?: string; moving?: readonly string[]; after?: World }): number
  suspendAction(): () => number
  endAction(keepView?: boolean): void
  highlight(id: string | null): void
  view(mode: string): void
  dispose(): void
}
type Select = (id: string | null) => void
type Hover = (id: string | null, x: number, y: number) => void
declare global {
  interface Window {
    RackLabVisual: (canvas: HTMLCanvasElement, items: VisualItem[], raid: boolean, select: Select, hover: Hover | undefined, peers: ReadonlyMap<string,string>) => Stage
  }
}

// A mesh address names a drawing or a pivot, not a saved mounting location.
// Several identical solids (screws, dust covers) can occupy the same drawing
// at different times. The renderer resolves the live occupant on each frame.
function drawing(item: VisualItem) {
  const {id, mesh} = item
  if (mesh) return mesh
  const cap = /^cap-(\d+)$/.exec(id)
  if (cap) {
    const i = Number(cap[1]) - 1
    return 'bridge-' + (Math.floor(i / 6) * 3 + i % 3 + 1) + '/cap' + (Math.floor(i / 3) % 2 + 1)
  }
  const disk = /^(ssd|filler)-(\d+)$/.exec(id)
  if (disk) return 'drive-' + disk[2] + '/' + disk[1]
  const sfp = /^sfp-(\d+)(\/bail)?$/.exec(id)
  if (sfp) return 'ocp-1/' + (sfp[2] ? 'bail' : 'optic') + sfp[1]
  const link = /^(ac|lan|ipmi|lc|dac)-(\d+)\/(near|far)$/.exec(id)
  if (link) return 'patch/' + (link[1] === 'dac' ? 'ib' : link[1] + link[2]) + '/' + link[3]
  const screw = /^(.+?)\/bolt(\d+)$/.exec(id)
  if (screw) {
    const p = screw[1], i = Number(screw[2])
    if (p === 'cover-1') return 'lid/bolt' + (i === 1 ? -1 : 1)
    if (p === 'brace-1') return p + '/bolt' + (i < 3 ? -1 : 1) + (i % 2 ? '-rear' : '-front')
    if (p.startsWith('gpu-')) return id
    if (/^(nic|raid|ocp|blank)-/.test(p)) return p + '/bolt'
  }
  if (id === 'cover-1/slide') return 'lid/slide'
  if (/^drive-\d+\/(left|right)$/.test(id)) return id.replace('/left', '/retainer1').replace('/right', '/retainer-1')
  const wire = /^wire-(\d+)\/(lift|pull|clip)$/.exec(id)
  if (wire) {
    const i = Number(wire[1])
    if (i >= 21 && i <= 28 && wire[2] !== 'lift') return 'gpu-' + (i - 20) + (wire[2] === 'clip' ? '/clip' : '/plug')
    if (i === 37 || i === 38) return 'sink-' + (i - 36) + '/plug'
  }
  return id
}

export function createStage(canvas: HTMLCanvasElement, items: VisualItem[], raid: boolean, select: Select, hover?: Hover): Stage {
  return window.RackLabVisual(canvas, items.map(item => ({ ...item, mesh: drawing(item) })), raid, select, hover, pcieRoutes(raid))
}
