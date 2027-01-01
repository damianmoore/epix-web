export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t

export const ease = (t: number) => {
  const c = clamp(t)
  return c * c * (3 - 2 * c)
}

/** Like `ease`, but gets going sooner and takes much longer to come to rest. */
export const settle = (t: number) => ease(1 - (1 - clamp(t)) ** 2)

/** Moves `current` toward `target` at a rate that doesn't depend on the frame rate. Lands at once while motion is off. */
export const follow = (current: number, target: number, rate: number, delta: number) =>
  delta >= 1 ? target : current + (target - current) * (1 - Math.exp(-rate * delta))

/** `follow`, but never faster than `speed` a second. */
export const followSlowly = (current: number, target: number, rate: number, speed: number, delta: number) =>
  delta >= 1
    ? target
    : current + clamp(follow(current, target, rate, delta) - current, -speed * delta, speed * delta)
