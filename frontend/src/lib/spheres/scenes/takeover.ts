import { STEPS_TALL, STEPS_WIDE } from '../arrangements'
import { clamp, ease, follow, lerp } from '../math'
import type { Ball, SceneFactory } from '../types'

/**
 * A step's ball starts to rise when the step is this far down the screen, and is home by the second.
 * Home must come before the panel stops sticking: see the space under the steps in Takeover.astro.
 */
const START = 0.88
const HOME = 0.62

/** The panel stays put while the steps scroll past, and one ball joins at each step. */
export const takeover: SceneFactory = (section) => {
  const steps = [...section.querySelectorAll<HTMLElement>('[data-step]')]
  const joined: number[] = STEPS_TALL.balls.map((_, i) => (i === 0 ? 1 : 0))
  let scale = 1

  return {
    merge: () => 40 * scale,
    update({ time, delta, width, height, viewportHeight }) {
      const arrived = steps.map((step, i) => {
        if (i === 0) return 1
        const progress = clamp((START - step.getBoundingClientRect().top / viewportHeight) / (START - HOME))
        // With motion off a ball is either there or not.
        return delta >= 1 ? Math.round(progress) : progress
      })
      steps.forEach((step, i) => step.toggleAttribute('data-reached', (arrived[i] ?? 0) >= 0.5))

      const layout = width > height ? STEPS_WIDE : STEPS_TALL
      scale = Math.min(width / layout.width, height / layout.height)
      const left = (width - layout.width * scale) / 2
      const top = (height - layout.height * scale) / 2

      return layout.balls.map((home, i): Ball => {
        const amount = follow(joined[i] ?? 0, arrived[i] ?? 0, 7, delta)
        joined[i] = amount
        const t = ease(amount)
        return {
          x: left + (home.x + 6 * Math.sin(time * 0.6 + i * 1.4)) * scale,
          y: lerp(height + home.r * scale * 1.6, top + (home.y + 9 * Math.sin(time * 0.8 + i * 1.9)) * scale, t),
          r: home.r * scale * lerp(0.7, 1, t),
        }
      })
    },
  }
}
