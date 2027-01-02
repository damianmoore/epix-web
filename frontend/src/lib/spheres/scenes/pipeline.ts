import { clamp, ease, followSlowly, lerp } from '../math'
import type { Ball, SceneFactory } from '../types'

/** The most stations the ball may pass in a second, however fast the page scrolls. */
const MAX_SPEED = 2.6

/**
 * A single ball travels the line from station to station as the section scrolls past. The line and
 * the stations are HTML, so this works for the row on wide screens and the column on phones.
 */
export const pipeline: SceneFactory = (section) => {
  const line = section.querySelector<HTMLElement>('[data-line]')
  const stations = [...section.querySelectorAll<HTMLElement>('[data-station]')]
  const dots = stations.map((station) => station.querySelector<HTMLElement>('[data-dot]') ?? station)
  let position = 0

  return {
    scrolls: true,
    rests: true,
    merge: () => 1,
    update({ delta, width, height, top, viewportHeight }) {
      const column = height > width
      const progress = column
        ? clamp((viewportHeight * 0.6 - top) / height)
        : clamp((viewportHeight * 0.82 - top - height / 2) / (viewportHeight * 0.5))
      const end = stations.length - 1
      // Once the line is below the screen, go straight back to the start, ready to play in full again.
      if (top >= viewportHeight) position = 0
      position = followSlowly(position, progress * end, 4, MAX_SPEED, delta)

      const index = Math.min(end - 1, Math.floor(position))
      stations.forEach((station, i) => {
        station.dataset['state'] = i <= position + 0.1 ? 'done' : 'ahead'
      })

      const canvasLeft = section.querySelector('canvas')?.getBoundingClientRect().left ?? 0
      const centre = (i: number) => {
        const box = (dots[i] as HTMLElement).getBoundingClientRect()
        return { x: box.left + box.width / 2 - canvasLeft, y: box.top + box.height / 2 - top }
      }
      // Lingers at each station on the way.
      const t = ease(position - index)
      const from = centre(index)
      const to = centre(index + 1)
      line?.style.setProperty('--progress', String((index + t) / end))
      const ball: Ball = { x: lerp(from.x, to.x, t), y: lerp(from.y, to.y, t), r: column ? 18 : 32 }
      return [ball]
    },
  }
}
