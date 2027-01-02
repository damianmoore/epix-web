import { motionAllowed, onMotionChange } from './motion'
import { createRenderer, type Renderer } from './renderer'
import type { Ball, Frame, Scene } from './types'

const MAX_PIXEL_RATIO = 1.5
const POINTER_REST_MS = 2500
/**
 * How many frames a second the spheres need for the speed of the fastest one, in CSS pixels a second.
 * Slow drifting looks the same with fewer, as the steps are too small to see: a third of a pixel at 24
 * and just over one at 60. Anything faster gets every frame the screen can show.
 */
const PACES = [{ speed: 8.4, rate: 24 }, { speed: 80, rate: 60 }]
/** Balls that have moved less than this, in CSS pixels, are where they were. */
const STILL = 0.01
/** A scene that can rest does so after this long without anything to draw. */
const REST_MS = 250

/** One canvas and its scene. */
interface Actor {
  canvas: HTMLCanvasElement
  section: HTMLElement
  stage: HTMLElement | null
  scene: Scene
  renderer: Renderer
  visible: boolean
  time: number
  /** When it was last updated, and when to ask for its next frame. Infinity while it has nothing to do. */
  updatedAt: number
  due: number
  /** How many screen refreshes it was due to wait since the last update. */
  refreshes: number
  /** The balls as last drawn. */
  drawn: Ball[]
  /** When it last drew something or was woken. */
  busyAt: number
  quality: number
  samples: number[]
}

const actors = new Set<Actor>()
const pointer = { x: 0, y: 0, movedAt: -Infinity }
let request = 0
let timer: number | undefined
/** Milliseconds between screen refreshes: the middle of the last few frames that came back to back. */
let refresh = 0
let gaps: number[] = []
let last = 0
let askedAt = 0
let backToBack = false

/** How far the ball that moved most has gone since the last drawing. */
function travelled(from: readonly Ball[], to: readonly Ball[]) {
  if (from.length !== to.length) return Infinity
  return to.reduce((most, ball, i) => {
    const was = from[i] as Ball
    return Math.max(most, Math.hypot(ball.x - was.x, ball.y - was.y) + Math.abs(ball.r - was.r))
  }, 0)
}

/** Updates a scene and draws it if that changed anything. Returns how far the fastest ball moved. */
function draw(actor: Actor, now: number, delta: number, moving: boolean) {
  const { canvas, stage, scene, renderer } = actor
  const box = canvas.getBoundingClientRect()
  if (!box.width || !box.height) return 0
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
  const resized = renderer.resize(box.width, box.height, Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO) * actor.quality)
  const balls = scene.update(frame)
  const distance = travelled(actor.drawn, balls)
  if (!resized && distance < STILL) return distance
  renderer.draw(balls, scene.merge(frame))
  actor.drawn = balls.map((ball) => ({ ...ball }))
  actor.busyAt = now
  return distance
}

/** How many screen refreshes to wait before the next frame. */
function pace(speed: number) {
  const slow = PACES.find((entry) => speed <= entry.speed)
  // Rounded down, so it's never slower than it should be. The 1.02 allows for uneven timing.
  return slow && refresh ? Math.max(1, Math.floor((1000 / slow.rate / refresh) * 1.02)) : 1
}

/** Learns how often the screen refreshes from frames that weren't made to wait. */
function learnRefresh(gap: number) {
  gaps.push(gap)
  if (gaps.length < 9) return
  refresh = gaps.sort((a, b) => a - b)[4] ?? 0
  gaps = []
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
  if (backToBack && now > last) learnRefresh(now - last)
  last = now
  // Asked part way between two refreshes, Chrome runs the frame at once with the time of the refresh
  // before, and other browsers wait for the next. Either way it's on screen from the next.
  const shown = now > askedAt ? now : now + refresh
  for (const actor of actors) {
    // The timer may be a little early.
    if (!actor.visible || actor.due > askedAt + 1) continue
    const gap = actor.updatedAt ? (now - actor.updatedAt) / 1000 : 0
    const delta = Math.min(0.05, gap)
    actor.updatedAt = now
    if (!moving) {
      draw(actor, now, 1, false)
      actor.due = Infinity
      continue
    }
    actor.time += delta
    if (gap > 0 && gap < 0.5) adapt(actor, gap / actor.refreshes)
    const distance = draw(actor, now, delta, true)
    actor.refreshes = delta ? pace(distance / delta) : 1
    // Half way between refreshes, where the timer has the most room to be early or late.
    actor.due = actor.refreshes > 1 ? shown + (actor.refreshes - 0.5) * refresh : 0
    if (actor.scene.rests && now - actor.busyAt > REST_MS) {
      actor.due = Infinity
      actor.updatedAt = 0
    }
  }
  schedule()
  backToBack = request !== 0
}

/** Runs the loop only while something on screen has to move. With motion off each scene draws a single frame. */
function schedule() {
  clearTimeout(timer)
  if (request) return
  backToBack = false
  const due = Math.min(...[...actors].map((actor) => (actor.visible ? actor.due : Infinity)))
  if (due === Infinity) return
  const wait = due - performance.now()
  if (wait > 1) timer = window.setTimeout(ask, wait)
  else ask()
}

function ask() {
  if (request) return
  askedAt = performance.now()
  request = requestAnimationFrame(tick)
}

/** Brings the next frame forward for the scenes that need it now. With motion off they all do. */
function wake(needed: (actor: Actor) => boolean = () => true) {
  for (const actor of actors) {
    if (motionAllowed() && !needed(actor)) continue
    actor.due = 0
    actor.busyAt = performance.now()
  }
  schedule()
}

window.addEventListener('scroll', () => wake(({ scene }) => scene.scrolls ?? false), { passive: true })
window.addEventListener('resize', () => wake())
// Something loading further up moves a resting scene without a scroll or a resize.
new ResizeObserver(() => wake(({ scene }) => scene.rests ?? false)).observe(document.body)
window.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX
  pointer.y = event.clientY
  pointer.movedAt = event.timeStamp
}, { passive: true })
onMotionChange(() => wake())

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
    updatedAt: 0,
    due: 0,
    refreshes: 1,
    drawn: [],
    busyAt: 0,
    quality: 1,
    samples: [],
  }

  const show = () => {
    actor.drawn = []
    draw(actor, performance.now(), 1, false)
    section.dataset['spheres'] = 'live'
    actors.add(actor)
    wake((other) => other === actor)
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
    actor.updatedAt = 0
    // The loop is about to skip this scene, so let it see that it has gone and reset.
    if (!actor.visible && actors.has(actor)) draw(actor, performance.now(), 0, false)
    wake((other) => other === actor)
  }, { rootMargin: '80px' }).observe(canvas)
  new ResizeObserver(() => wake((other) => other === actor)).observe(section)
  show()
}
