import { animate } from 'motion'
import { sprites, stateProps } from '../../../../assets/world/scene.json'
import base from '../../../../assets/world/map-base.png?url'
import front from '../../../../assets/world/map-front.png?url'
import sheet from '../../../../assets/world/sprites.png?url'

type Stop = [second: number, x: number, y: number]

// Each walk starts and ends at lunch. Repeated positions leave time for each task.
const walks: Record<'maker' | 'cook' | 'gardener', Stop[]> = {
  maker: [[0,280,244],[2,208,220],[4,176,160],[9,176,160],[11,208,220],[13,280,244],[16,280,244]],
  gardener: [[0,300,253],[1,300,253],[2,330,222],[3,330,184],[6,192,176],[7,192,176],[8,240,176],[10,240,176],[12,330,184],[13,330,222],[14,300,253],[16,300,253]],
  cook: [[0,321,240],[1,319,188],[2,340,160],[4,340,160],[6,256,176],[7,256,176],[9,340,160],[11,340,160],[12,319,188],[13,321,240],[16,321,240]],
}

// What each character is doing from a given second until the next one.
const days: Record<keyof typeof walks, [second: number, en: string, zh: string][]> = {
  gardener: [[0,'is having lunch.','正在吃午饭。'],[1,'is walking to the well.','正往水井走。'],[6,'is filling the watering can.','正在给水壶装水。'],[7,'is carrying water to the beds.','正提水去菜地。'],[8,'is watering the beds.','正在给菜地浇水。'],[10,'is heading back to the table.','正走回餐桌。'],[14,'is having lunch.','正在吃午饭。']],
  maker: [[0,'is having lunch.','正在吃午饭。'],[.5,'is leaving the table.','正离开餐桌。'],[2,'is walking to the workbench.','正往工作台走。'],[4,'is working at the bench.','正在工作台前忙活。'],[9,'is heading back for lunch.','正回去吃午饭。'],[13,'is having lunch.','正在吃午饭。']],
  cook: [[0,'is having lunch.','正在吃午饭。'],[.5,'is heading to the kitchen.','正往厨房走。'],[2,'is at the stove.','正在灶台前。'],[4,'is going to pick herbs.','正去摘香草。'],[6,'is picking herbs.','正在摘香草。'],[7,'is bringing the herbs back.','正把香草带回厨房。'],[9,'is cooking.','正在做饭。'],[11,'is bringing lunch to the table.','正把午饭端上桌。'],[13,'is having lunch.','正在吃午饭。']],
}

async function load(src: string) {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

export async function setupWorld() {
  const button = document.querySelector<HTMLButtonElement>('#play-world')!
  const canvas = document.querySelector<HTMLCanvasElement>('#courtyard')!
  const context = canvas.getContext('2d')
  if (!context) return
  const ctx = context
  const layers = await Promise.all([base, front, sheet].map(load)).catch(() => null)
  if (!layers) return
  const [ground, trees, people] = layers
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  function draw(name: keyof typeof sprites, { x, y }: { x: number, y: number }) {
    const s = sprites[name]
    ctx.drawImage(people, s.x, s.y, s.w, s.h, x - s.anchorX, y - s.anchorY, s.w, s.h)
  }

  function walk(actor: keyof typeof walks, t: number) {
    const path = walks[actor]
    const next = path.findIndex(([at]) => at >= t)
    const i = Math.max(1, next)
    const [start, x, y] = path[i - 1]
    const [end, destX, destY] = path[i]
    const fraction = (t - start) / (end - start)
    const moving = x !== destX || y !== destY
    const pos = {
      x: Math.round(x + (destX - x) * fraction),
      y: Math.round(y + (destY - y) * fraction),
    }
    draw(moving && Math.floor(t * 6) % 2 ? `${actor}-walk` : `${actor}-idle`, pos)
    const hand = { x: pos.x + 8, y: pos.y }
    if (actor === 'gardener' && t >= 7 && t < 10) draw('held-full-can', hand)
    if (actor === 'cook' && t >= 7 && t < 9) draw('held-herbs', hand)
    if (actor === 'cook' && t >= 11 && t < 13) draw('held-meal', hand)
  }

  const zh = document.documentElement.lang.startsWith('zh')
  const captions = [...document.querySelectorAll<HTMLElement>('[data-doing]')]
  function describe(t: number) {
    for (const caption of captions) {
      const [, en, cn] = days[caption.dataset.doing as keyof typeof days].findLast(([at]) => t >= at)!
      const text = zh ? cn : en
      if (caption.textContent !== text) caption.textContent = text
    }
  }

  let lastFrame = -1
  const loop = animate(0, 16, {
    autoplay: false, repeat: Infinity, duration: 16, ease: 'linear',
    onUpdate(t) {
      const frame = Math.floor(t * 24)
      if (frame === lastFrame) return
      lastFrame = frame
      describe(t)
      ctx.drawImage(ground, 0, 0)
      draw('stool', stateProps.stool)
      if (t < 1 || t >= 13) draw('meal', stateProps.meal)
      if (t < 1 || t >= 7) draw('bed-harvested', stateProps.bed)
      walk('maker', t)
      walk('gardener', t)
      walk('cook', t)
      if (t >= 8 && t < 10) draw('water', { x: 232, y: 180 + frame % 4 })
      if (t >= 9 && t < 11) draw('steam', { x: 340, y: 146 - frame % 12 })
      ctx.drawImage(trees, 0, 0)
    },
  })

  const label = button.querySelector('span')!
  let playing = false
  function setPlaying(active: boolean) {
    playing = active
    if (active) {
      canvas.hidden = false
      loop.play()
    } else loop.pause()
    button.dataset.state = active ? 'on' : 'off'
    label.textContent = active ? label.dataset.pause! : label.dataset.play!
  }
  // The day starts by itself. With reduced motion it waits for Play.
  setPlaying(!reduced.matches)
  button.hidden = false
  reduced.addEventListener('change', () => { if (reduced.matches) setPlaying(false) })
  button.addEventListener('click', () => setPlaying(!playing))
  let resume = false
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resume = playing
      setPlaying(false)
    } else if (resume) setPlaying(true)
  })
}
