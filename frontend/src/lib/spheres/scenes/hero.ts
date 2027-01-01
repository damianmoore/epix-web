import { TRAIL, TRAIL_MIN_WIDTH, TRAIL_OVERHANG, TRAIL_OVERHANG_MAX_WIDTH } from '../arrangements'
import { clamp, follow } from '../math'
import type { Ball, SceneFactory } from '../types'

const links = TRAIL.balls.slice(1).map((ball, i) => {
  const ahead = TRAIL.balls[i] as Ball
  return {
    length: Math.hypot(ball.x - ahead.x, ball.y - ahead.y),
    angle: Math.atan2(ball.y - ahead.y, ball.x - ahead.x),
  }
})
const head = TRAIL.balls[0] as Ball

/** The logo's caterpillar: the head drifts and leans toward the pointer, and the tail trails after it. */
export const hero: SceneFactory = () => {
  const balls = TRAIL.balls.map((ball) => ({ ...ball }))
  let scale = 1
  let lean = { x: 0, y: 0 }

  return {
    merge: () => 26 * scale,
    update({ time, delta, width, stage, pointer }) {
      // Keep in step with the poster's size and position in Hero.astro.
      scale = Math.min(
        Math.max(stage.height / TRAIL.height, (Math.min(width, TRAIL_OVERHANG_MAX_WIDTH) / TRAIL.width) * TRAIL_OVERHANG),
        Math.max(width, TRAIL_MIN_WIDTH) / TRAIL.width,
      )
      const top = stage.y + Math.max(0, (stage.height - TRAIL.height * scale) / 2)
      const homeX = width - (TRAIL.width - head.x) * scale
      const homeY = top + head.y * scale

      lean = {
        x: follow(lean.x, pointer ? clamp((pointer.x - homeX) * 0.28, -190 * scale, 60 * scale) : 0, 1.6, delta),
        y: follow(lean.y, pointer ? clamp((pointer.y - homeY) * 0.2, -50 * scale, 20 * scale) : 0, 1.6, delta),
      }
      const targetX = homeX + lean.x + (46 * Math.sin(time * 0.24) + 20 * Math.sin(time * 0.55)) * scale
      const targetY = homeY + lean.y - 18 * Math.sin(time * 0.37) * scale

      balls.forEach((ball, i) => {
        ball.r = (TRAIL.balls[i]?.r ?? 0) * scale
        const ahead = balls[i - 1]
        const link = links[i - 1]
        if (!ahead || !link) {
          ball.x = follow(ball.x, targetX, 2.4, delta)
          ball.y = follow(ball.y, targetY, 2.4, delta)
          return
        }
        // A slow wave runs down the body. It is flat at time 0, so the first frame matches the poster.
        const wave = 0.11 * (Math.sin(time * 0.7 - i * 0.7) + Math.sin(i * 0.7))
        const angle = link.angle + wave
        ball.x = follow(ball.x, ahead.x + Math.cos(angle) * link.length * scale, 4.5, delta)
        // Where a ball is taller than the stage it hangs below it, and never rides up over the menu.
        const highest = stage.y + ball.r
        const lowest = Math.max(highest, stage.y + stage.height - ball.r)
        ball.y = follow(
          ball.y,
          clamp(ahead.y + Math.sin(angle) * link.length * scale, highest, lowest),
          4.5,
          delta,
        )
      })
      return balls
    },
  }
}
