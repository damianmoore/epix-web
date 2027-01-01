export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t

export const ease = (t: number) => {
  const c = clamp(t)
  return c * c * (3 - 2 * c)
}

/** Moves `current` toward `target` at a rate that doesn't depend on the frame rate. Lands at once while motion is off. */
export const follow = (current: number, target: number, rate: number, delta: number) =>
  delta >= 1 ? target : current + (target - current) * (1 - Math.exp(-rate * delta))
