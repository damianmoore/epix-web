import { motionAllowed, onMotionChange } from './motion'
import { createRenderer, type Renderer } from './renderer'
import type { Frame, Scene } from './types'

const MAX_PIXEL_RATIO = 1.5
const POINTER_REST_MS = 2500

/** One canvas and its scene. */
interface Actor {
  canvas: HTMLCanvasElement
  section: HTMLElement
  stage: HTMLElement | null
  scene: Scene
  renderer: Renderer
  visible: boolean
  time: number
  quality: number
  samples: number[]
}

const actors = new Set<Actor>()
const pointer = { x: 0, y: 0, movedAt: -Infinity }
let request = 0
let last = 0

function draw(actor: Actor, now: number, delta: number, moving: boolean) {
  const { canvas, stage, scene, renderer } = actor
  const box = canvas.getBoundingClientRect()
  if (!box.width || !box.height) return
  const area = stage?.getBoundingClientRect() ?? box
  const inside =
    now - pointer.movedAt < POINTER_REST_MS &&
    pointer.x >= box.left && pointer.x <= box.right && pointer.y >= box.top && pointer.y <= box.bottom

  const frame: Frame = {
    time: actor.time,
    delta,
    width: box.width,
    height: box.height,
    stage: { x: area.left - box.left, y: area.top - box.top, width: area.width, height: area.height },
    top: box.top,
    viewportHeight: window.innerHeight,
    pointer: moving && inside ? { x: pointer.x - box.left, y: pointer.y - box.top } : null,
  }
  renderer.resize(box.width, box.height, Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO) * actor.quality)
  renderer.draw(scene.update(frame), scene.merge(frame))
}

/** Draws fewer pixels on devices that can't keep up. */
function adapt(actor: Actor, delta: number) {
  actor.samples.push(delta)
  if (actor.samples.length < 45) return
  const middle = actor.samples.sort((a, b) => a - b)[22] ?? 0
  actor.samples = []
  if (middle > 1 / 45 && actor.quality > 0.45) actor.quality *= 0.8
}

function tick(now: number) {
  request = 0
  const moving = motionAllowed()
  const gap = (now - last) / 1000
  const delta = Math.min(0.05, last ? gap : 0)
  last = now
  for (const actor of actors) {
    if (!actor.visible) continue
    if (moving) {
      actor.time += delta
      if (gap < 0.5) adapt(actor, gap)
    }
    draw(actor, now, moving ? delta : 1, moving)
  }
  if (moving) schedule()
  else last = 0
}

/** Runs the loop only while something is on screen. With motion off this draws a single frame. */
function schedule() {
  if (request) return
  if ([...actors].some((actor) => actor.visible)) request = requestAnimationFrame(tick)
  else last = 0
}

const redrawStill = () => {
  if (!motionAllowed()) schedule()
}

window.addEventListener('scroll', redrawStill, { passive: true })
window.addEventListener('resize', redrawStill)
window.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX
  pointer.y = event.clientY
  pointer.movedAt = event.timeStamp
}, { passive: true })
onMotionChange(schedule)

/** Marks the section live once the first frame is drawn, which fades out its still poster. */
export async function mount(canvas: HTMLCanvasElement, section: HTMLElement, scene: Scene) {
  const first = await createRenderer(canvas)
  if (!first) return
  const actor: Actor = {
    canvas,
    section,
    stage: section.querySelector<HTMLElement>('[data-stage]'),
    scene,
    renderer: first,
    visible: false,
    time: 0,
    quality: 1,
    samples: [],
  }

  const show = () => {
    draw(actor, performance.now(), 1, false)
    section.dataset['spheres'] = 'live'
    actors.add(actor)
    schedule()
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    actors.delete(actor)
    delete section.dataset['spheres']
  })
  canvas.addEventListener('webglcontextrestored', async () => {
    const renderer = await createRenderer(canvas)
    if (!renderer) return
    actor.renderer = renderer
    show()
  })

  new IntersectionObserver(([entry]) => {
    actor.visible = entry?.isIntersecting ?? false
    // The loop is about to skip this scene, so let it see that it has gone and reset.
    if (!actor.visible && actors.has(actor)) draw(actor, performance.now(), 0, false)
    schedule()
  }, { rootMargin: '80px' }).observe(canvas)
  new ResizeObserver(redrawStill).observe(section)
  show()
}
