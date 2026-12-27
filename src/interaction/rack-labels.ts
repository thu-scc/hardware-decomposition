import type {CabinetLabel} from '../rendering/index.js'

// Labels follow the physical cable tags. They are passive, never opening a
// parts menu or taking a click away from the machine behind the overlay.
export function createRackLabels(canvas: HTMLCanvasElement) {
  const layer = document.getElementById('cabinet-labels')!
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg')
  layer.append(svg)
  const badges = new Map<string, {card: HTMLElement, line: SVGPathElement, dot: SVGCircleElement}>()
  function badge(id: string) {
    const card = document.createElement('div')
    card.dataset.link = id
    card.append(document.createElement('strong'), document.createElement('span'))
    const line = document.createElementNS('http://www.w3.org/2000/svg','path')
    const dot = document.createElementNS('http://www.w3.org/2000/svg','circle')
    dot.setAttribute('r','3.5')
    svg.append(line, dot)
    layer.append(card)
    const entry = {card,line,dot}
    badges.set(id,entry)
    return entry
  }
  return (labels: CabinetLabel[]) => {
    layer.hidden = !labels.length
    if (layer.hidden) return
    const w = canvas.clientWidth, h = canvas.clientHeight
    const short = h < 420
    const narrow = w < 565 || short
    const compact = w < 790 || h < 620
    const overview = labels[0].overview
    const gap = narrow ? 31 : compact ? 37 : 56, inset = narrow ? 6 : Math.max(13, w * .043)
    const bottom = h - (short ? 51 : 97) - gap/2
    const mid = w / 2, box = narrow ? 91 : compact ? 132 : 193
    const top = narrow ? Math.min(bottom - 2 * gap, Math.max(20, h * .16)) : Math.max(124,h * .19)
    const links = labels.filter(x=>x.id!=='bay').sort((a,b)=>a.x-b.x)
    const left = links.slice(0, Math.ceil(links.length / 2))
    const right = links.slice(left.length).reverse()
    const shown = new Set<string>()
    layer.classList.toggle('compact',compact || !overview)
    layer.classList.toggle('overview',overview)
    for (const item of labels) {
      const {x,y,id,color,title,detail} = item
      const bay = id==='bay'
      const start = bay ? (short && overview ? left.length < right.length : x < mid) : left.includes(item)
      const side = start ? 1 : -1
      const edge = start ? inset : w - inset
      const column = start ? left : right
      const index = column.indexOf(item)
      let cy = top + index * gap
      if (bay) cy = overview ? Math.max(top + column.length * gap, Math.min(bottom,y)) :
        Math.max(gap/2,Math.min(bottom,Math.max(122,y - 93)))
      if (cy > bottom || y < 4) continue
      shown.add(id)
      const {card,line,dot} = badges.get(id) ?? badge(id)
      const size = narrow && bay ? 112 : overview ? box : 140
      const end = edge + side * size
      const bend = end + side * Math.min(38, Math.abs(x - end) * .32)
      card.style.setProperty('--cable', color)
      card.style.width = size + 'px'
      card.style.transform = 'translate(' + (start ? edge : edge - size) + 'px,' + cy + 'px) translateY(-50%)'
      if (card.firstChild!.textContent !== title) card.firstChild!.textContent = title
      if (card.lastChild!.textContent !== detail) card.lastChild!.textContent = detail
      line.setAttribute('stroke',color)
      line.setAttribute('d','M'+x+','+y+' L'+bend+','+cy+' H'+end)
      dot.setAttribute('cx',String(x))
      dot.setAttribute('cy',String(y))
      dot.setAttribute('fill',color)
    }
    for (const [key,{card,line,dot}] of badges) {
      const hidden = !shown.has(key)
      card.hidden = hidden
      line.style.display = dot.style.display = hidden ? 'none' : ''
    }
  }
}
