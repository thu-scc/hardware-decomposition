import { icon } from './icons.js'

export type GraphNode = {id: string, label: string, needs: string[], done?: boolean, detail?: string}

// A neighbourhood view keeps a fully expanded list of screws, connectors and
// slots navigable without trying to fit the entire machine into one screen.
export function graph(nodes: GraphNode[]) {
  const dialog = document.querySelector<HTMLDialogElement>('#flow-dialog')!
  const body = document.getElementById('graph-body')!
  const byId = new Map(nodes.map(node => [node.id, node]))
  const next = new Map<string, GraphNode[]>()
  for (const node of nodes) for (const from of node.needs) {
    if (!next.has(from)) next.set(from, [])
    next.get(from)!.push(node)
  }
  body.innerHTML = '<div class="graph-index"><label class="search">' + icon('search') +
    '<input type="search" placeholder="搜索节点" aria-label="搜索依赖图节点"></label>' +
    '<div class="graph-list"></div></div><div class="graph-detail"><div class="graph-plot"></div>' +
    '<p class="graph-notes" role="status"></p></div>'
  const plot = body.querySelector<HTMLElement>('.graph-plot')!
  const list = body.querySelector<HTMLElement>('.graph-list')!
  const input = body.querySelector('input')!
  const note = body.querySelector<HTMLElement>('.graph-notes')!
  const entries = new Map<string, HTMLButtonElement>()

  function nodeButton(node: GraphNode) {
    const button = document.createElement('button')
    button.dataset.node = node.id
    button.textContent = node.label
    if (node.detail) button.title = node.detail
    if (node.done) {
      button.classList.add('done')
      button.insertAdjacentHTML('afterbegin', icon('check'))
      button.setAttribute('aria-label', node.label + '，已完成')
    }
    return button
  }

  for (const node of nodes) {
    const button = nodeButton(node)
    entries.set(node.id, button)
    list.append(button)
  }

  function column(title: string, linked: GraphNode[]) {
    const section = document.createElement('section')
    const heading = document.createElement('h3')
    heading.textContent = title
    const stack = document.createElement('div')
    stack.append(...linked.map(nodeButton))
    if (!linked.length) stack.textContent = '无'
    section.append(heading, stack)
    return section
  }

  let current: string | undefined
  function select(node: GraphNode, scroll: boolean) {
    if (current) entries.get(current)?.removeAttribute('aria-current')
    current = node.id
    const button = entries.get(node.id)!
    button.setAttribute('aria-current', 'true')
    if (scroll) button.scrollIntoView({block: 'nearest'})
    const previous = node.needs.map(id => byId.get(id)).filter((n): n is GraphNode => !!n)
    plot.replaceChildren(column('前置动作', previous), column('当前动作', [node]), column('后续动作', next.get(node.id) ?? []))
    note.textContent = node.detail || node.label
  }

  const empty = document.createElement('p')
  empty.className = 'empty'
  empty.textContent = '没有匹配的节点'
  empty.hidden = !!nodes.length
  list.append(empty)

  input.oninput = () => {
    const value = input.value.trim().toLowerCase()
    let count = 0
    for (const node of nodes) {
      const button = entries.get(node.id)!
      button.hidden = !(node.label + ' ' + node.id).toLowerCase().includes(value)
      if (!button.hidden) count++
    }
    empty.hidden = count > 0
    list.scrollTop = 0
  }
  body.onclick = event => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-node]')
    if (!button) return
    const node = byId.get(button.dataset.node!)
    if (!node) return
    if (!list.contains(button) && entries.get(node.id)?.hidden) {
      input.value = ''
      input.dispatchEvent(new Event('input'))
    }
    select(node, true)
  }
  if (!dialog.open) dialog.showModal()
  const first = nodes.find(node => !node.done) ?? nodes[0]
  if (first) select(first, true)
  else note.textContent = '当前没有可显示的依赖关系。'
  dialog.onclose = () => {
    body.onclick = null
    body.replaceChildren()
  }
}
