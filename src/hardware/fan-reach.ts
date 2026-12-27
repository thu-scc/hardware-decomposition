import type { Blueprint } from '../core/blueprint.js'
import { indexOfSlot } from './server-parts.js'

// Millimetres in model/board.js and model/cables.js (trayFanPath).
// The modelled extension looms have about 300 mm of wire after rounding
// the bends. Use the shortest span between crimps with 22 mm of service
// lift, so an installed lead can still travel with the frame.
const headerX = [184,154,104,43,-18,-77,-137,-195]
const columnX = [-155,-52,52,155]
const extensionMm = 300

export function frameLeadIssue(socket: string, header: string) {
  const seat = indexOfSlot(socket), port = indexOfSlot(header)
  const x = columnX[(seat - 1) % 4] - 40.3
  const z = seat <= 4 ? 177 : 119
  const span = Math.hypot(x - headerX[port - 1], 56.15 + 22 - 28.2, z - 103.2)
  if (span > extensionMm) {
    return '风扇座 ' + seat + ' 到 FAN' + port + ' 在微抬时至少需要 ' + Math.ceil(span) +
      ' mm，超过约 ' + extensionMm + ' mm 的风扇线长度，请选择更近的插座'
  }
}

// The captive cooler leads are about 110 mm long. FAN9 and FAN10 sit
// beside SP5 positions 1 and 2 respectively, over 300 mm from the far exit.
export function coolerLeadIssue(seat: string, header: string) {
  const port = 8 + indexOfSlot(seat)
  if (indexOfSlot(header) !== port) return '散热器风扇引线长度不足，请接到同侧的 FAN' + port
}

export function checkFanReach(b: Blueprint, plug: string, anchor: string,
  issue: (mount: string, header: string) => string | undefined) {
  // The frame socket or cooler can only be moved after unplugging.
  b.guard(plug, c => {
    if (c.out || c.s[anchor] === 'bench') return
    const reason = issue(c.s[anchor], c.to)
    if (reason) c.reject(reason)
  })
  b.checks.push(s => {
    if (s[plug] === 'bench' || s[anchor] === 'bench') return
    const reason = issue(s[anchor], s[plug])
    if (reason) throw Error('硬件状态冲突：' + reason)
  })
}
