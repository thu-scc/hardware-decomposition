import { icon, type Icon } from './icons.js'

export type Point = {x: number, y: number}
export type Hint = Point & {id: string, label: string}
export type Action = {id: string, label: string, auto?: boolean, direction: 'assemble' | 'remove' | 'control' | 'risk'}
export type Menu = {id: string, name: string, actions: Action[], note?: string}

function actionRow(action: Action) {
  const row = document.createElement('button')
  row.dataset.command = 'action'
  row.dataset.id = action.id
  row.dataset.action = action.id
  row.dataset.direction = action.direction
  const symbol: Icon = action.direction === 'assemble' ? 'install' : action.direction === 'remove' ? 'remove' :
    action.direction === 'risk' ? 'warning' : 'tools'
  row.innerHTML = icon(action.auto ? 'play' : symbol)
  const content = document.createElement('span')
  content.textContent = action.label
  if (action.auto) row.classList.add('auto')
  row.append(content)
  return row
}

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value))

export function createCallout(canvas: HTMLCanvasElement) {
  const box = document.getElementById('work-action')!
  const line = document.getElementById('work-line')!
  const path = line.querySelector('path')!
  const dot = line.querySelector('circle')!
  const choices = document.getElementById('work-choices')!
  const warning = document.getElementById('work-warning')!
  const hintsLayer = document.getElementById('hints')!
  const notice = document.getElementById('notice')!
  const focus = document.querySelector<HTMLButtonElement>('#focus')!
  const dock = document.querySelector<HTMLElement>('.dock')!
  const heading = document.querySelector<HTMLElement>('.model-title')!
  let selected = '', lastMenu = '', previousSide = ''
  let lastPoint: Point | null = null, keepClear: Point[] = []
  let left = 0, top = 0, width = 0, height = 0, w = 0, h = 0
  let low = 0, high = 0, titleRight = 0
  let hintItems: Hint[] = []
  const hintButtons = new Map<string, HTMLButtonElement>()

  const hintSizes = new Map<string, [number,number]>()
  type Area = {x:number, y:number, w:number, h:number}
  let fixed: Area[] = []
  function overlap(a: Area, x:number, y:number, width:number, height:number) {
    return Math.max(0, Math.min(x+width,a.x+a.w)-Math.max(x,a.x)) *
      Math.max(0, Math.min(y+height,a.y+a.h)-Math.max(y,a.y))
  }

  function placeHints() {
    const avoid = selected ? [...fixed, {x:left,y:top,w:width,h:height}] : fixed
    for (const hint of hintItems) {
      const button = hintButtons.get(hint.id)!
      const {x, y} = hint
      const covered = avoid.some(area => overlap(area, x-11, y-11, 22, 22))
      const hide = !!covered || !Number.isFinite(x + y) || x < 8 || x > w - 8 || y < 8 || y > h - 8
      if (button.hidden !== hide) button.hidden = hide
      if (!hide) {
        const transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)'
        if (button.style.transform !== transform) button.style.transform = transform
        // A short window can leave less than a label's width on either
        // side of the dot. Use the measured text and try above/below too.
        const text = button.firstElementChild as HTMLElement
        if (!hintSizes.has(hint.label)) hintSizes.set(hint.label, [text.offsetWidth,text.offsetHeight])
        const [tw,th] = hintSizes.get(hint.label)!
        const mx = clamp(x-tw/2, 4, w-tw-4), my = clamp(y-th/2, 4, h-th-4)
        let best = Infinity, dx = 0, dy = 0
        const positions = [[x+14,my],[x-14-tw,my],[mx,y-th-14],[mx,y+14]]
        if (selected) positions.push([mx,top-th-4],[mx,top+height+4])
        for (const [a,b] of positions) {
          if (a < 2 || a+tw > w-2 || b < 2 || b+th > h-2) continue
          const cost = avoid.reduce((sum,r) => sum+overlap(r,a-2,b-2,tw+4,th+4),0)
          if (cost < best) { best=cost; dx=Math.round(a-x); dy=Math.round(b-y) }
          if (!cost) break
        }
        const shift = 'translate(' + dx + 'px,' + dy + 'px)'
        if (text.style.transform !== shift) text.style.transform = shift
      }
    }
  }

  function hints(items: Hint[]) {
    hintItems = items
    const ids = new Set(items.map(item => item.id))
    for (const [key, button] of hintButtons) if (!ids.has(key)) {
      button.remove()
      hintButtons.delete(key)
    }
    for (const item of items) {
      let button = hintButtons.get(item.id)
      if (!button) {
        button = document.createElement('button')
        button.dataset.command = 'part'
        button.dataset.id = item.id
        button.className = 'hint'
        button.append(document.createElement('span'))
        hintsLayer.append(button)
        hintButtons.set(item.id, button)
      }
      if (button.firstChild!.textContent !== item.label) {
        button.firstChild!.textContent = item.label
        button.setAttribute('aria-label',item.label)
      }
    }
    placeHints()
  }

  function position(point: Point | null) {
    if (!selected) return
    const visible = point && point.x >= 0 && point.y >= 0 && point.x <= w && point.y <= h
    const x = visible ? point.x : 0
    const y = visible ? point.y : 0
    const gap = clamp(w * .052, 26, 65)
    const pad = Math.min(12, .025 * w)
    const lower = Math.max(pad, Math.min(low, high - height))
    const upper = Math.max(lower, high - height)
    let score = Infinity, bestSide = ''
    function candidate(px: number, py: number, side: string) {
      const a = clamp(px, pad, w - width - pad)
      const b = clamp(py, a >= titleRight ? pad : lower, upper)
      const dx = Math.max(a - x, 0, x - (a + width)), dy = Math.max(b - y, 0, y - (b + height))
      const proximity = Math.hypot(dx, dy)
      let clearance = 47
      for (const p of keepClear) clearance = Math.min(clearance, Math.hypot(
        Math.max(a - p.x, 0, p.x - a - width), Math.max(b - p.y, 0, p.y - b - height)))
      // Hysteresis avoids side-to-side oscillation during an orbit. Prefer
      // short leaders without ever obscuring the picked point when space allows.
      const cost = Math.abs(a - px) + .5 * Math.abs(b - py) +
        (side === previousSide ? -32 : 0) + (side === 'top' || side === 'bottom' ? 16 : 0) +
        Math.max(0, 47 - clearance) * 12 +
        (proximity < 16 ? 3000 + (16 - proximity) * 4 : 0)
      if (cost < score) {
        score = cost
        bestSide = side
        left = Math.round(a)
        top = Math.round(b)
      }
    }
    if (visible) {
      const offset = Math.min(62, height * .45)
      candidate(x + gap, y - offset, 'right')
      candidate(x - width - gap, y - offset, 'left')
      candidate(x - width / 2, y - height - gap, 'top')
      candidate(x - width / 2, y + gap, 'bottom')
      if (keepClear.length) {
        // A wide row of ports may span both side candidates. Slide the
        // callout above or below it without moving the user's viewpoint.
        candidate(x - width - gap, y - height - gap, 'top-left')
        candidate(x + gap, y - height - gap, 'top-right')
        candidate(x - width - gap, y + gap, 'bottom-left')
        candidate(x + gap, y + gap, 'bottom-right')
        if (titleRight + width + pad <= w) candidate(w - width - pad, pad, 'beside-title')
      }
    } else {
      // A directory selection can be behind the camera. Keep its commands
      // and focus button available, without inventing an on-screen target.
      candidate(w - width - pad, lower, '')
    }
    previousSide = bestSide
    box.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
    const inside = x > left && x < left + width && y > top && y < top + height
    const draw = visible && !inside
    if (line.hasAttribute('hidden') === !!draw) line.toggleAttribute('hidden', !draw)
    if (draw) {
      const outsideX = x < left || x > left + width
      const endX = outsideX ? (x < left ? left : left + width) : clamp(x, left + 12, left + width - 12)
      const endY = outsideX ? clamp(y, top + 12, top + height - 12) : (y < top ? top : top + height)
      const midX = outsideX ? endX - Math.sign(endX - x) * 12 : endX
      const midY = outsideX ? endY : endY - Math.sign(endY - y) * 12
      path.setAttribute('d', 'M' + x + ' ' + y + 'L' + midX + ' ' + midY + 'L' + endX + ' ' + endY)
      dot.setAttribute('cx', String(x))
      dot.setAttribute('cy', String(y))
    }
    placeHints()
  }

  function measure() {
    w = canvas.clientWidth
    h = canvas.clientHeight
    titleRight = heading.offsetLeft + heading.offsetWidth + 10
    low = heading.offsetTop + heading.offsetHeight + 12
    // A recovery notice can occupy two lines above the dock, especially
    // in a short window. Keep every action above its visible top edge.
    high = Math.min(dock.offsetTop, notice.offsetHeight ? notice.offsetTop : h) - 12
    const origin = canvas.getBoundingClientRect()
    fixed = [heading, dock, notice].filter(el => el.offsetHeight).map(el => {
      const r = el.getBoundingClientRect()
      return {x:r.left-origin.left,y:r.top-origin.top,w:r.width,h:r.height}
    })
    if (!selected) return placeHints()
    box.style.maxHeight = Math.max(Math.min(170, h - 20), high - low) + 'px'
    width = box.offsetWidth
    height = box.offsetHeight
    position(lastPoint)
  }

  const observer = new ResizeObserver(measure)
  for (const node of [canvas, box, heading, dock, notice]) observer.observe(node)
  measure()

  function menu(item: Menu | null) {
    const value = item ? JSON.stringify(item) : ''
    if (value === lastMenu) return
    lastMenu = value
    const changed = selected !== item?.id
    selected = item?.id ?? ''
    box.hidden = !item
    focus.disabled = !item
    if (changed) {
      lastPoint = null
      keepClear = []
      previousSide = ''
    }
    if (!item) {
      line.setAttribute('hidden', '')
      choices.replaceChildren()
      placeHints()
      return
    }
    box.dataset.part = item.id
    document.getElementById('work-name')!.textContent = item.name
    warning.textContent = item.note || ''
    warning.hidden = !item.note
    const scroll = changed ? 0 : choices.scrollTop
    choices.replaceChildren(...item.actions.map(actionRow))
    choices.hidden = !item.actions.length
    choices.scrollTop = scroll
    measure()
  }

  function anchor(point: Point | null, extra: Point[] = []) {
    if (!selected || (lastPoint?.x === point?.x && lastPoint?.y === point?.y &&
        keepClear.length === extra.length && keepClear.every((p,i) => p.x === extra[i].x && p.y === extra[i].y))) return
    keepClear = extra
    lastPoint = point && {x: point.x, y: point.y}
    position(lastPoint)
  }
  return {menu, anchor, hints}
}
