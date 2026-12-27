import type { Blueprint } from '../core/blueprint.js'
import { boards } from './boards.js'
import { frontBay } from './front-bay.js'
import { processors } from './processors.js'
import { internalWiring } from './internal-wiring.js'

/** Both chassis variants share mechanics. Only populated sockets and their cabling differ. */
export function server(b: Blueprint, raid: boolean): void {
  boards(b, raid)
  processors(b, raid)
  frontBay(b, raid)
  internalWiring(b, raid)
}
