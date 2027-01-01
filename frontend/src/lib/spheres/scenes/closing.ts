import { HORIZON } from '../arrangements'
import { clamp, ease, follow, lerp } from '../math'
import type { Ball, SceneFactory } from '../types'

const [horizon, ...floating] = HORIZON.balls as [Ball, ...Ball[]]
const TRAIL_RADII = [58, 48, 40, 33, 27, 21, 16, 12, 9]

/** A trail gathers into one huge sphere that rises like a horizon as the page ends. */
export const closing: SceneFactory = () => {
  let scale = 1
  // The balls follow the scroll position instead of sticking to it, each a little behind the last.
  let risen = 0
  const gathered = TRAIL_RADII.map(() => 0)

  return {
    merge: () => 36 * scale,
    update({ time, delta, width, stage, top, viewportHeight }) {
      scale = width / HORIZON.width
      const ballScale = Math.max(scale, 0.42)
      const radius = horizon.r * Math.max(scale, 0.5)
      const progress = clamp((viewportHeight - top - stage.y) / stage.height)
      risen = follow(risen, progress, 5, delta)
      const rise = ease((risen - 0.15) / 0.85)
      const horizonTop = lerp(stage.y + stage.height + 60 * scale, stage.y, rise)

      const core: Ball = {
        x: width / 2,
        y: horizonTop + radius,
        r: radius,
        // Only its front should reach the balls, however wide the screen is.
        z: -radius,
        horizon: true,
      }

      const beads = TRAIL_RADII.map((trailRadius, i): Ball => {
        const behind = follow(gathered[i] ?? 0, progress, 4.5 - i * 0.3, delta)
        gathered[i] = behind
        const x = width / 2 + ((3.4 - i) * 78 + 70 * Math.sin(time * 0.25)) * ballScale
        const y = stage.y + stage.height * 0.42 + 26 * Math.sin(time * 0.6 - i * 0.7) * ballScale
        // Narrow screens only have room for two, above the horizon's shoulders.
        const narrow = scale < 0.7
        const home = narrow && i > 1 ? undefined : floating[i]
        // The ones that set are gone before the horizon shows, so none are left sitting on its edge.
        const gather = home ? ease((behind - 0.1 - i * 0.02) / 0.7) : ease((behind - 0.1) / 0.4)
        const bob = 7 * Math.sin(time * 0.7 + i * 2.1) * ballScale
        // The beads without a place of their own set behind the horizon at full size. Shrinking them
        // instead would leave a few specks on it.
        const finalRadius = (home?.r ?? trailRadius) * ballScale
        const finalX = home ? width / 2 + (home.x - HORIZON.width / 2) * scale : width / 2 + (i - 7) * 60 * scale
        const offset = finalX - core.x
        const shoulder = stage.y + radius - Math.sqrt(Math.max(0, radius * radius - offset * offset))
        const homeY = narrow ? shoulder - finalRadius - 14 : stage.y + (home?.y ?? 0) * scale
        const finalY = home ? homeY + bob : horizonTop + finalRadius * 4
        return {
          x: lerp(x, finalX, gather),
          y: lerp(y, finalY, gather),
          r: lerp(trailRadius * ballScale, finalRadius, gather),
          // Level with the horizon's rim well before they reach it, so its front covers them.
          z: home ? 0 : -radius * clamp(gather * 5),
        }
      })
      return [core, ...beads]
    },
  }
}
