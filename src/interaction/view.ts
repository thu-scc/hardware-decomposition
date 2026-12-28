import {createPlacement} from './placement.js'
import { createCallout, type Point } from './callout.js'
import { graph } from './graph.js'
import { icon, type Icon } from './icons.js'

export type { Menu, Action, Point, Hint } from './callout.js'
export type { GraphNode } from './graph.js'
export type Option = {id: string, label: string, description?: string, thumbnail?: string}
export type Setup = {groups: Option[], presets: Option[], tasks: Option[], parts?: Option[]}
export type Hardware = {name: string, description: string, status?: string, spec?: string, thumbnail?: string}
export type Playback = {title: string, done: number, total: number, paused: boolean}
export type Training = Omit<Playback, 'paused'> & {id: string, recommendation: string, reason: string, demo: boolean}
export type Command = (command: string, id?: string) => void

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const pressed = (node: Element, value: boolean) => {
  if (node.getAttribute('aria-pressed') !== String(value)) node.setAttribute('aria-pressed', String(value))
}
function text(id: string, value: string) {
  const target = el(id)
  if (target.textContent !== value) target.textContent = value
}
function insert(id: string, html: string) {
  const node = el(id)
  if (node.innerHTML !== html) node.innerHTML = html
}

const cameras: [string, Icon, string][] = [
  ['iso', 'server', '服务器视角'], ['rack', 'rack', '机架视角'], ['table', 'tools', '工作台视角'],
  ['front', 'front', '正面视角'], ['rear', 'rear', '背面视角'], ['top', 'top', '俯视视角']
]

function buttonFor(command: string, item: Option) {
  const button = document.createElement('button')
  button.dataset.command = command
  button.dataset.id = item.id
  if (item.thumbnail) {
    const img = document.createElement('img')
    img.src = item.thumbnail
    img.loading = 'lazy'
    img.alt = ''
    button.append(img)
  }
  const caption = document.createElement('span')
  caption.textContent = item.label
  if (item.description) {
    const description = document.createElement('small')
    description.textContent = item.description
    caption.append(description)
  }
  button.append(caption)
  if (command === 'part' || command === 'task') button.insertAdjacentHTML('beforeend', icon('right'))
  return button
}

function directory(command: 'part' | 'task', options: Option[]) {
  const dialog = el<HTMLDialogElement>('directory')
  const input = el<HTMLInputElement>('filter')
  const results = el('results')
  const tasks = command === 'task'
  text('directory-title', tasks ? '选择训练任务' : '部件目录')
  input.placeholder = tasks ? '搜索任务' : '搜索部件名称或编号'
  input.value = ''
  const buttons = options.map(item => buttonFor(command, item))
  const empty = document.createElement('p')
  empty.className = 'empty'
  empty.textContent = tasks ? '没有匹配的任务' : '没有匹配的部件'
  empty.hidden = !!options.length
  results.replaceChildren(...buttons, empty)
  input.oninput = () => {
    const query = input.value.toLowerCase().trim()
    let shown = 0
    options.forEach((item, index) => {
      buttons[index].hidden = ![item.id, item.label, item.description].join(' ').toLowerCase().includes(query)
      if (!buttons[index].hidden) shown++
    })
    empty.hidden = shown > 0
    results.scrollTop = 0
  }
  dialog.onclose = () => {
    input.oninput = null
    results.replaceChildren()
  }
  dialog.showModal()
  results.scrollTop = 0
  input.focus()
}

function confirm(items: readonly string[], title = '确认装配前的额外操作'): Promise<boolean> {
  const dialog = el<HTMLDialogElement>('confirm')
  if (dialog.open) return Promise.resolve(false)
  text('confirm-title', title)
  el('removals').replaceChildren(...items.map(item => {
    const li = document.createElement('li')
    li.textContent = item
    return li
  }))
  // The dialog has exactly one affirmative exit. Escape, cancellation, clicking
  // the backdrop, or closing it from the controller all fail closed.
  return new Promise(resolve => {
    let accepted = false
    el('proceed').onclick = () => {
      accepted = true
      dialog.close()
    }
    dialog.onclose = () => {
      el('proceed').onclick = null
      dialog.onclose = null
      resolve(accepted)
    }
    dialog.showModal()
    el('cancel').focus()
  })
}

function progress(name: string, done: number, total: number) {
  const bar = el<HTMLProgressElement>(name + '-progress')
  bar.max = Math.max(1, total)
  bar.value = done
  text(name + '-count', done + ' / ' + total)
  bar.setAttribute('aria-label', name === 'batch' ? '播放进度' : '训练进度')
}

export function createView(callback: Command) {
  const canvas = el<HTMLCanvasElement>('scene')
  const scope = el<HTMLSelectElement>('scope')
  const inspector = el('inspector')
  let options: Setup = {groups: [], presets: [], tasks: []}
  let activePopup: HTMLElement | null = null
  let selectedCamera = ''
  let noticeTimer = 0
  let clearExplanation: AbortController | undefined
  const callout = createCallout(canvas)
  const marker = el('risk-mark')
  for (const node of document.querySelectorAll<HTMLElement>('[data-icon]')) {
    node.outerHTML = icon(node.dataset.icon as Icon)
  }

  for (const [id, symbol, label] of cameras) {
    const button = buttonFor('camera', {id, label})
    button.insertAdjacentHTML('afterbegin', icon(symbol))
    button.insertAdjacentHTML('beforeend', icon('check'))
    el('views').append(button)
  }
  for (const speed of ['0.25', '0.5', '1', '2']) {
    const button = buttonFor('speed', {id: speed, label: speed + '×'})
    button.insertAdjacentHTML('beforeend', icon('check'))
    el('speed-menu').append(button)
  }
  function toggle(trigger: HTMLElement | null) {
    if (activePopup) {
      activePopup.setAttribute('aria-expanded', 'false')
      el(activePopup.getAttribute('aria-controls')!).hidden = true
    }
    activePopup = activePopup === trigger ? null : trigger
    if (activePopup) {
      activePopup.setAttribute('aria-expanded', 'true')
      el(activePopup.getAttribute('aria-controls')!).hidden = false
    }
  }

  function closeOutside(event: Event) {
    if (activePopup && !activePopup.parentElement!.contains(event.target as Node)) toggle(null)
  }
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activePopup) {
      event.stopImmediatePropagation()
      const trigger = activePopup
      toggle(null)
      trigger.focus()
    }
  }, true)
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return
      const rect = dialog.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX >= rect.right || event.clientY < rect.top || event.clientY >= rect.bottom) dialog.close()
    })
  }
  document.addEventListener('click', event => {
    const button = (event.target as Element).closest('button')
    if (!button || button.disabled) return
    const dialog = button.closest('dialog')
    if (button.hasAttribute('data-close')) return dialog?.close()
    if (button.id === 'speed' || button.id === 'view') return toggle(button)
    if (activePopup) {
      if (activePopup.parentElement!.contains(button)) activePopup.focus({preventScroll: true})
      toggle(null)
    }
    const command = button.dataset.command
    if (command) {
      if (dialog?.id === 'directory') dialog.close()
      callback(command, button.dataset.id)
    }
  })
  el('guide').onclick = () => el<HTMLDialogElement>('help').showModal()
  el('pick-part').onclick = () => directory('part', options.parts ?? [])
  el('pick-task').onclick = () => directory('task', options.tasks)
  el('fullscreen').hidden = !document.fullscreenEnabled
  el('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { notice('浏览器无法切换全屏。', 'error') }
  }
  document.addEventListener('fullscreenchange', () => {
    const full = !!document.fullscreenElement
    const label = full ? '退出全屏' : '进入全屏'
    el('fullscreen').title = label
    el('fullscreen').setAttribute('aria-label', label)
    insert('fullscreen', icon(full ? 'contract' : 'expand'))
  })

  function updateScope() {
    for (const [id, label] of [['batch-remove', '拆卸'], ['batch-install', '装配']]) {
      const button = el(id)
      button.dataset.id = scope.value
      button.querySelector('span')!.textContent = label + (scope.value === 'all' ? '整机' : '此组')
    }
  }
  scope.onchange = updateScope
  function setup(config: Setup) {
    options = config
    const groups = [{id: 'all', label: '整机'}, ...options.groups.filter(item => item.id !== 'all')]
    const current = scope.value
    scope.replaceChildren(...groups.map(item => new Option(item.label, item.id)))
    if (groups.some(item => item.id === current)) scope.value = current
    updateScope()
    el('pick-part').hidden = !options.parts?.length
    el('preset-area').hidden = !options.presets.length
    el('presets').replaceChildren(...options.presets.map(item => buttonFor('preset', item)))
    el('task-list').replaceChildren(...options.tasks.map(item => buttonFor('task', item)))
  }

  function header(storage: 'direct' | 'raid', mode: 'explore' | 'train', speed: number) {
    for (const [key, value] of [['storage', storage], ['mode', mode], ['speed', String(speed)]]) {
      for (const button of document.querySelectorAll<HTMLButtonElement>('[data-command="' + key + '"]')) {
        pressed(button, button.dataset.id === value)
      }
    }
    text('speed-value', speed + '×')
    text('storage-spec', storage === 'direct' ? '4 NVMe · 2 SATA' : '2 NVMe · 22 SATA')
    if (el('session').hidden !== (mode === 'explore')) inspector.scrollTop = 0
    el('session').hidden = mode === 'explore'
  }

  function camera(id: string, exploded?: boolean) {
    if (id === 'explode') {
      exploded ??= el('explode').getAttribute('aria-pressed') !== 'true'
      id = 'iso'
    }
    if (exploded !== undefined) pressed(el('explode'), exploded)
    if (id === 'fit') id = 'iso'
    if (id === selectedCamera || id === 'zoom-in' || id === 'zoom-out') return
    selectedCamera = id
    const [, symbol, label] = cameras.find(row => row[0] === id) ?? cameras[0]
    insert('view', icon(symbol) + '<span>' + label + '</span>' + icon('down'))
    el('view').setAttribute('aria-description', '当前为' + label)
    for (const button of el('views').querySelectorAll('button')) {
      pressed(button, button.dataset.id === id)
    }
  }

  function hardware(info: Hardware | null) {
    el('overview').hidden = !!info
    el('detail').hidden = !info
    if (!info) return
    text('part-name', info.name)
    text('part-description', info.description)
    text('part-spec', info.spec ?? '')
    text('part-status', info.status ?? '')
    const img = el<HTMLImageElement>('part-image')
    img.hidden = !info.thumbnail
    if (info.thumbnail && img.getAttribute('src') !== info.thumbnail) img.src = info.thumbnail
  }

  function playback(state: Playback | null) {
    const starting = el('playback').hidden && state
    el('playback').hidden = !state
    if (starting) inspector.scrollTop = 0
    if (!state) return
    text('playback-heading', state.paused ? '已暂停' : '正在播放')
    text('batch-title', state.title)
    progress('batch', state.done, state.total)
    const key = state.paused ? 'resume' : 'pause'
    if (el('pause').dataset.command !== key || !el('pause').textContent) {
      el('pause').dataset.command = key
      insert('pause', state.paused ? icon('play') + '继续' : icon('pause') + '暂停')
    }
  }

  function training(state: Training | null) {
    el('lesson').hidden = !state
    el('pick-task').hidden = !state
    el('task-list').hidden = !!state
    if (!state) return
    if (el('lesson').dataset.task !== state.id) inspector.scrollTop = 0
    el('lesson').dataset.task = state.id
    text('task-title', state.title)
    progress('task', state.done, state.total)
    const done = state.total > 0 && state.done >= state.total
    el('recommendation').classList.toggle('complete', done)
    text('recommend-label', done ? '训练完成' : '推荐操作')
    text('recommend-action', state.recommendation)
    text('recommend-reason', state.reason)
    pressed(el('demo'), state.demo)
    pressed(el('practice'), !state.demo)
  }

  function notice(message: string, kind: 'error' | 'suggestion' | 'info' | 'complete' = 'info', persistent = false) {
    window.clearTimeout(noticeTimer)
    clearExplanation?.abort()
    const node = el('notice')
    node.dataset.kind = kind
    node.hidden = !message
    if (!message) return
    node.innerHTML = icon(kind === 'error' ? 'warning' : kind === 'suggestion' ? 'tip' : kind === 'complete' ? 'check' : 'info')
    node.append(document.createTextNode(message))
    if (!persistent) {
      const duration = kind === 'complete' ? Math.min(3700, 1700 + message.length * 45) : Math.min(10500, 2800 + message.length * 100)
      noticeTimer = window.setTimeout(() => { node.hidden = true }, duration)
      return
    }
    const controller = clearExplanation = new AbortController()
    const dismiss = () => {
      node.hidden = true
      controller.abort()
    }
    // Hiding the explanation frees vertical room for the menu. Wait
    // for click inside it, or the pressed row can move before pointerup.
    document.addEventListener('pointerdown', event => {
      if (!(event.target instanceof Element && event.target.closest('#work-action'))) dismiss()
    }, {signal: controller.signal})
    document.addEventListener('click', dismiss, {signal: controller.signal})
    document.addEventListener('keydown', dismiss, {signal: controller.signal})
  }

  // This overlay never mutates the model. Only show an arc when the caller
  // has identified an electrical risk and supplied an actual point of contact.
  function placeRisk(point: Point | null) {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const visible = point && point.x >= 0 && point.x <= w && point.y >= 0 && point.y <= h
    marker.hidden = !visible
    if (!visible) return
    marker.style.transform = 'translate3d(' + point.x + 'px,' + point.y + 'px,0)'
    marker.style.setProperty('--offset', Math.max(60 - point.x, Math.min(0, w - point.x - 60)) + 'px')
    marker.classList.toggle('below', point.y < 65)
    marker.classList.toggle('low', point.y > h * .48)
  }

  async function risk(level: 'physical' | 'procedure' | 'safety', message: string, point: Point | null, electrical = false, signal?: AbortSignal, outcome?: string) {
    const title = outcome ?? (electrical ? '电气风险示意' : level === 'physical' ? '操作顺序有误' :
      level === 'procedure' ? '操作不合规' : '安全风险示意')
    notice(title + ' · ' + message, 'error', true)
    marker.querySelector('span')!.textContent = title
    marker.classList.toggle('electrical', electrical)
    placeRisk(point)
    if (marker.hidden) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const current = new AbortController()
    activeMark?.abort()
    activeMark = current
    signal?.addEventListener('abort', () => current.abort(), {once:true})
    await new Promise<void>(resolve => {
      const timer = window.setTimeout(resolve, outcome ? 2100 : reduced ? 400 : 820)
      current.signal.addEventListener('abort', () => { clearTimeout(timer); resolve() }, {once: true})
    })
    if (activeMark === current) {
      activeMark = undefined
      marker.hidden = true
    }
  }
  let activeMark: AbortController | undefined
  function anchor(point: Point | null, keepClear: Point[] = []) {
    callout.anchor(point, keepClear)
    if (activeMark) placeRisk(point)
  }
  function hover(name: string | null, x = 0, y = 0) {
    const node = el('hover-name')
    node.hidden = !name
    if (!name) return
    text('hover-name', name)
    const left = Math.max(6, Math.min(canvas.clientWidth - node.offsetWidth - 6, x + 15))
    const top = y > 50 ? y - node.offsetHeight - 10 : y + 16
    node.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
  }
  header('raid', 'explore', 1)
  camera('iso')
  training(null)
  return {canvas, ...createPlacement(canvas), header, camera, setup, hardware, training, playback, graph, notice, confirm, hover, risk, ...callout, anchor}
}

export type View = ReturnType<typeof createView>
