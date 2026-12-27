import {Blueprint} from '../core/blueprint.js'
import {server} from '../hardware/server.js'
import {enclosure} from '../hardware/enclosure.js'
import {drives} from '../hardware/drives.js'
import {accelerators} from '../hardware/accelerators.js'
import {optics} from '../hardware/optics.js'

import {invariants} from '../hardware/invariants.js'
import {h100} from '../hardware/h100.js'

export function machine(raid:boolean,lab=false){
  const b=new Blueprint()
  enclosure(b)
  server(b,raid)
  accelerators(b,raid)
  optics(b)
  drives(b,raid)
  if(lab)h100(b)
  invariants(b)
  return {b,initial:b.start(),raid,lab}
}
export type Machine=ReturnType<typeof machine>
