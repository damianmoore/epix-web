import type { Ball } from './types'

/** The homepage design's sphere positions, shared by the WebGL scenes and the still posters. */
export interface Arrangement {
  width: number
  height: number
  balls: readonly Ball[]
}

/** Head first. Hangs off the right edge of the page. */
export const TRAIL: Arrangement = {
  width: 1440,
  height: 500,
  balls: [
    { x: 1270, y: 320, r: 220 },
    { x: 960, y: 230, r: 150 },
    { x: 745, y: 310, r: 113 },
    { x: 578, y: 222, r: 83 },
    { x: 457, y: 288, r: 60 },
    { x: 368, y: 232, r: 43 },
    { x: 306, y: 268, r: 30 },
    { x: 262, y: 242, r: 21 },
    { x: 231, y: 258, r: 14 },
    { x: 210, y: 247, r: 9 },
  ],
}

/** The trail is never drawn as if the page were narrower than this, so phones see its head. */
export const TRAIL_MIN_WIDTH = 760

/**
 * On short screens the trail may outgrow its stage down to this share of its full size. Only its
 * head then hangs lower than the stage, to the right of the headline.
 */
export const TRAIL_OVERHANG = 0.68

/** Wider pages than this don't make the trail outgrow its stage any further. */
export const TRAIL_OVERHANG_MAX_WIDTH = 1920

/** One ball per step, first step first. */
export const STEPS_TALL: Arrangement = {
  width: 520,
  height: 820,
  balls: [
    { x: 170, y: 690, r: 44 },
    { x: 330, y: 560, r: 70 },
    { x: 190, y: 385, r: 98 },
    { x: 330, y: 150, r: 124 },
  ],
}

export const STEPS_WIDE: Arrangement = {
  width: 560,
  height: 280,
  balls: [
    { x: 60, y: 176, r: 24 },
    { x: 148, y: 112, r: 42 },
    { x: 268, y: 168, r: 64 },
    { x: 430, y: 134, r: 92 },
  ],
}

/** The horizon ball first, then the five that float above it. y is measured from the horizon's top. */
export const HORIZON: Arrangement = {
  width: 1440,
  height: 260,
  balls: [
    { x: 720, y: 2200, r: 2200 },
    { x: 1150, y: -75, r: 86 },
    { x: 236, y: -36, r: 60 },
    { x: 1296, y: 14, r: 37 },
    { x: 372, y: -120, r: 23 },
    { x: 1036, y: -140, r: 15 },
  ],
}
