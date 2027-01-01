import { STEPS_TALL, STEPS_WIDE } from '../arrangements'
import { ease, follow, lerp } from '../math'
import type { Ball, SceneFactory } from '../types'

/** The panel stays put while the steps scroll past, and one ball joins at each step. */
export const takeover: SceneFactory = (section) => {
  const steps = [...section.querySelectorAll<HTMLElement>('[data-step]')]
  const joined: number[] = STEPS_TALL.balls.map((_, i) => (i === 0 ? 1 : 0))
  let scale = 1

  return {
    merge: () => 40 * scale,
    update({ time, delta, width, height, viewportHeight }) {
      const line = viewportHeight * 0.66
      const current = Math.max(0, steps.findLastIndex((step) => step.getBoundingClientRect().top < line))
      steps.forEach((step, i) => step.toggleAttribute('data-current', i === current))

      const layout = width > height ? STEPS_WIDE : STEPS_TALL
      scale = Math.min(width / layout.width, height / layout.height)
      const left = (width - layout.width * scale) / 2
      const top = (height - layout.height * scale) / 2

      return layout.balls.map((home, i): Ball => {
        const amount = follow(joined[i] ?? 0, i <= current ? 1 : 0, 2.2, delta)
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
