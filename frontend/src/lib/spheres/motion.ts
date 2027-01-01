/**
 * Whether the spheres and other decoration may move. Follows the system's reduced motion setting until the visitor
 * uses the pause button, and then remembers their choice.
 */
const KEY = 'motion'
const EVENT = 'motionchange'
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

function stored(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null // storage is blocked
  }
}

let choice = stored()

export const motionAllowed = () => (choice ? choice === 'on' : !reduced.matches)

export function setMotion(on: boolean) {
  choice = on ? 'on' : 'off'
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    // The choice still holds for this page.
  }
  window.dispatchEvent(new Event(EVENT))
}

export function onMotionChange(listener: () => void) {
  window.addEventListener(EVENT, listener)
  reduced.addEventListener('change', listener)
}
