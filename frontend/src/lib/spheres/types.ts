/** All positions and sizes are in CSS pixels, measured from the canvas's top left corner. */
export interface Ball {
  x: number
  y: number
  r: number
  /** Depth. Only needed when one ball should sit in front of another. */
  z?: number
  /** Drawn as the closing section's dark planet instead of the glossy surface: how much of it shows
   *  once it has risen. One ball per scene. */
  horizon?: number
}

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export interface Frame {
  /** Seconds of animation so far. Stays put while motion is off. */
  time: number
  /** Seconds since the last frame. 1 while motion is off, so every `follow` lands at once. */
  delta: number
  width: number
  height: number
  /** Where the spheres should sit: the section's [data-stage] element, or the whole canvas. */
  stage: Box
  /** Distance from the top of the viewport to the top of the canvas. */
  top: number
  viewportHeight: number
  /** Null when the pointer is elsewhere or has been still for a while. */
  pointer: { x: number; y: number } | null
}

export interface Scene {
  /** How far apart two balls start to merge. */
  merge: (frame: Frame) => number
  update: (frame: Frame) => Ball[]
  /** Set when the scroll position moves the balls, so they answer it without delay. */
  scrolls?: boolean
  /** Set when nothing moves once the balls have caught up with the scroll position, so the scene can stop. */
  rests?: boolean
}

/** Builds a scene for one section, and may set attributes on that section's elements. */
export type SceneFactory = (section: HTMLElement) => Scene
