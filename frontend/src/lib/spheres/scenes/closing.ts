import { HORIZON } from '../arrangements'
import { clamp, ease, followSlowly, lerp, settle } from '../math'
import type { Ball, SceneFactory } from '../types'

const [horizon, ...floating] = HORIZON.balls as [Ball, ...Ball[]]
/** How big each floating ball is while they are still in a row. */
const TRAIL_RADII = [58, 48, 40, 33, 27]
/** The most of the animation that may play in a second, however fast the page scrolls. */
const MAX_SPEED = 0.42

/** A row of balls spreads out above one huge sphere, which rises like a horizon as the page ends. */
export const closing: SceneFactory = () => {
  let scale = 1
  // The balls follow the scroll position instead of sticking to it, each a little behind the last.
  let risen = 0
  const gathered = floating.map(() => 0)

  return {
    scrolls: true,
    merge: () => 36 * scale,
    update({ time, delta, width, stage, top, viewportHeight }) {
      scale = width / HORIZON.width
      const ballScale = Math.max(scale, 0.42)
      const radius = horizon.r * Math.max(scale, 0.4)
      const progress = clamp((viewportHeight - top - stage.y) / stage.height)
      risen = followSlowly(risen, progress, 5, MAX_SPEED, delta)
      const rise = ease((risen - 0.15) / 0.85)
      const horizonTop = lerp(stage.y + stage.height + 60 * scale, stage.y, rise)

      const core: Ball = {
        x: width / 2,
        y: horizonTop + radius,
        r: radius,
        // Only its front should reach the balls, however wide the screen is.
        z: -radius,
        horizon: stage.height,
      }

      // Narrow screens only have room for two, above the horizon's shoulders.
      const narrow = scale < 0.7
      const homes = narrow ? floating.slice(0, 2) : floating
      const beads = homes.map((home, i): Ball => {
        const behind = followSlowly(gathered[i] ?? 0, progress, 4.5 - i * 0.3, MAX_SPEED, delta)
        gathered[i] = behind
        const gather = settle((behind - 0.1 - i * 0.02) / 0.82)
        const x = width / 2 + (((homes.length - 1) / 2 - i) * 78 + 70 * Math.sin(time * 0.25)) * ballScale
        const y = stage.y + stage.height * 0.42 + 26 * Math.sin(time * 0.6 - i * 0.7) * ballScale
        const finalRadius = home.r * ballScale
        const finalX = width / 2 + (home.x - HORIZON.width / 2) * scale
        const offset = finalX - core.x
        const shoulder = stage.y + radius - Math.sqrt(Math.max(0, radius * radius - offset * offset))
        const homeY = narrow ? shoulder - finalRadius - 14 : stage.y + home.y * scale
        const bob = 7 * Math.sin(time * 0.7 + i * 2.1) * ballScale
        return {
          x: lerp(x, finalX, gather),
          y: lerp(y, homeY + bob, gather),
          r: lerp((TRAIL_RADII[i] ?? home.r) * ballScale, finalRadius, gather),
        }
      })
      // Once they are all below the screen, go straight back to the start, ready to play in full again.
      if (progress === 0 && beads.every((bead) => top + bead.y - bead.r > viewportHeight)) {
        risen = 0
        gathered.fill(0)
      }
      return [core, ...beads]
    },
  }
}
