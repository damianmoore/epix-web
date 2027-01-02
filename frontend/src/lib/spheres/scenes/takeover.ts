import { STEPS_TALL, STEPS_WIDE } from '../arrangements'
import { clamp, followSlowly, lerp, settle } from '../math'
import type { Ball, SceneFactory } from '../types'

/**
 * A step's ball starts to rise when the step is this far down the screen, and is home by the second.
 * Home must come before the panel stops sticking: see the space under the steps in Takeover.astro.
 */
const START = 0.88
const HOME = 0.62
/** The most of its rise a ball may make in a second, however fast the page scrolls. */
const MAX_SPEED = 0.42

/** The panel stays put while the steps scroll past, and one ball joins at each step. */
export const takeover: SceneFactory = (section) => {
  const steps = [...section.querySelectorAll<HTMLElement>('[data-step]')]
  const joined: number[] = STEPS_TALL.balls.map((_, i) => (i === 0 ? 1 : 0))
  let scale = 1

  return {
    scrolls: true,
    merge: () => 40 * scale,
    update({ time, delta, width, height, top: canvasTop, viewportHeight }) {
      const arrived = steps.map((step, i) => {
        if (i === 0) return 1
        const progress = clamp((START - step.getBoundingClientRect().top / viewportHeight) / (START - HOME))
        // With motion off a ball is either there or not.
        return delta >= 1 ? Math.round(progress) : progress
      })

      // Once the panel is below the screen, go straight back to the start, ready to play in full again.
      if (canvasTop >= viewportHeight) joined.forEach((_, i) => { joined[i] = arrived[i] ?? 0 })

      const layout = width > height ? STEPS_WIDE : STEPS_TALL
      scale = Math.min(width / layout.width, height / layout.height)
      const left = (width - layout.width * scale) / 2
      const top = (height - layout.height * scale) / 2

      return layout.balls.map((home, i): Ball => {
        const amount = followSlowly(joined[i] ?? 0, arrived[i] ?? 0, 7, MAX_SPEED, delta)
        joined[i] = amount
        // The step's number lights up with its ball, not ahead of it.
        steps[i]?.toggleAttribute('data-reached', amount >= 0.5)
        const t = settle(amount)
        return {
          x: left + (home.x + 6 * Math.sin(time * 0.6 + i * 1.4)) * scale,
          y: lerp(height + home.r * scale * 1.6, top + (home.y + 9 * Math.sin(time * 0.8 + i * 1.9)) * scale, t),
          r: home.r * scale * lerp(0.7, 1, t),
        }
      })
    },
  }
}
