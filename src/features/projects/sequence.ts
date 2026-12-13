import { animate } from 'motion'

const root = document.querySelector<HTMLElement>('.projects')!
const list = root.querySelector('ul')!
const rows = Array.from(list.children) as HTMLElement[]
const filters = root.querySelectorAll<HTMLButtonElement>('[data-filter]')
const order = root.querySelector('select')!
const score = root.querySelector<HTMLElement>('.score')!
const needle = root.querySelector<HTMLElement>('.needle')!
const nodes = root.querySelectorAll<HTMLElement>('[data-node]')
const selection = root.querySelector<HTMLAnchorElement>('.selection')!
const steps = root.querySelectorAll<HTMLButtonElement>('[data-step]')
const play = root.querySelector<HTMLButtonElement>('[data-play]')!
const playLabel = play.querySelector('span')!
const clips = Array.from(root.querySelectorAll<HTMLAnchorElement>('.clip'))
  .sort((a,b) => Number(a.dataset.start) - Number(b.dataset.start))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const zh = document.documentElement.lang.startsWith('zh')
let current: HTMLAnchorElement | undefined
let filter = ''
let timer = 0

const matches = (item: HTMLElement) => !filter || item.dataset.types!.split(' ').includes(filter)

function position(move = false) {
  if (!current || !score.offsetWidth) return
  const x = Number(current.dataset.start) * score.offsetWidth + 5
  animate(needle, { x }, move && !reduced.matches ? { type:'spring', duration:.32, bounce:.12 } : { duration:0 })
}

function choose(clip?: HTMLAnchorElement) {
  if (clip === current) return
  current?.removeAttribute('data-selected')
  current = clip
  needle.hidden = !clip
  nodes.forEach(node => node.classList.toggle('on',
    !!clip && clip.dataset.types!.split(' ').slice(1).includes(node.dataset.node!)))
  if (!clip) return
  const { title, date, summary, stack } = clip.dataset
  clip.dataset.selected = ''
  selection.href = clip.href
  selection.textContent = title!
  selection.parentElement!.querySelector('p')!.textContent = summary!
  root.querySelector('.facts strong')!.textContent = date!
  root.querySelector('.facts span')!.textContent = stack!
  position(true)
}

function stop() {
  clearTimeout(timer)
  timer = 0
  play.classList.remove('on')
  playLabel.textContent = zh ? '播放' : 'Play'
}

function start() {
  const active = clips.filter(matches)
  let i = 0
  play.classList.add('on')
  playLabel.textContent = play.dataset.stop!
  function next() {
    choose(active[i++])
    timer = i < active.length ? window.setTimeout(next, 420) : window.setTimeout(stop, 420)
  }
  next()
}

function arrange() {
  filters.forEach(key => key.setAttribute('aria-pressed', String(key.dataset.filter === filter)))
  clips.forEach(clip => clip.inert = !matches(clip))
  const ordered = order.value === 'new' ? rows : [...rows].reverse()
  const sorted = [...ordered.filter(row => row.dataset.dated === 'yes'), ...ordered.filter(row => row.dataset.dated === 'no')]
  list.append(...sorted)
  let year = ''
  for (const row of sorted) {
    row.hidden = !matches(row)
    if (row.hidden) continue
    row.toggleAttribute('data-lead', row.dataset.year !== year)
    year = row.dataset.year!
  }
  const count = rows.filter(matches).length
  const type = filter && root.querySelector('[data-filter="' + filter + '"]')!.textContent!
  const noun = filter === 'ai' || filter === 'web' ? type : type.toLowerCase()
  root.querySelector('output')!.textContent = zh
    ? count + ' 个' + type + '项目'
    : count + (noun ? ' ' + noun : '') + (count === 1 ? ' project' : ' projects')
  const active = clips.filter(matches)
  steps.forEach(button => button.disabled = active.length < 2)
  const lead = sorted.find(row => !row.hidden && row.dataset.dated === 'yes')
  choose(active.find(clip => clip.dataset.id === lead?.dataset.id))
}

// Rows slide to their new places, so a filter visibly changes the same list.
function refresh() {
  stop()
  if (reduced.matches || !document.startViewTransition) return arrange()
  rows.forEach(row => row.style.setProperty('view-transition-name', 'row-' + row.dataset.id))
  document.startViewTransition(arrange).finished.finally(() =>
    rows.forEach(row => row.style.removeProperty('view-transition-name')))
}

filters.forEach(key => key.addEventListener('click', () => {
  filter = key.dataset.filter === filter ? '' : key.dataset.filter!
  refresh()
  const list = root.querySelector('.order')!
  if (list.getBoundingClientRect().top < 0) list.scrollIntoView({ block:'center' })
}))
function step(by: number) {
  const active = clips.filter(matches)
  const next = active[(active.indexOf(current!) + by + active.length) % active.length]
  choose(next)
  return next
}
steps.forEach(key => key.addEventListener('click', () => {
  stop()
  step(Number(key.dataset.step))
}))
play.addEventListener('click', () => timer ? stop() : start())
score.addEventListener('keydown', event => {
  const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
  if (!by) return
  event.preventDefault()
  step(by).focus()
})
clips.forEach(clip => {
  clip.addEventListener('focus', () => { stop(); choose(clip) })
  clip.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { stop(); choose(clip) }
  })
})
rows.forEach(row => row.addEventListener('pointerenter', event => {
  const clip = event.pointerType === 'mouse' && clips.find(c => c.dataset.id === row.dataset.id)
  if (clip) { stop(); choose(clip) }
}))
order.addEventListener('change', refresh)

// On a phone the middle of the screen is the playhead, and the row it crosses sounds.
const near = new IntersectionObserver(seen => {
  for (const { target, isIntersecting } of seen) target.toggleAttribute('data-near', isIntersecting)
}, { rootMargin:'-45% 0px -54.9% 0px' })
rows.forEach(row => near.observe(row))

play.hidden = reduced.matches
root.querySelector<HTMLElement>('.wide')!.hidden = false
root.querySelector<HTMLElement>('.order')!.hidden = false
root.querySelector<HTMLElement>('.sequence')!.hidden = false
arrange()
new ResizeObserver(() => position()).observe(score)
