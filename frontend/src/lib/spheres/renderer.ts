import { EDGES, FRAGMENT, GLOW, MAX_BALLS, SOLID, TILE, VERTEX } from './shader'
import type { Ball } from './types'

/** Uniform name to the style guide token that fills it. */
const COLOURS = {
  uLight: '--lime-light',
  uLime: '--lime',
  uDeep: '--lime-deep',
  uMoss: '--moss',
  uTeal: '--teal-glow',
  uMist: '--mist',
  uPitch: '--pitch',
} as const

function readColour(styles: CSSStyleDeclaration, token: string): [number, number, number] {
  const hex = styles.getPropertyValue(token).trim()
  // The CSS minifier may shorten #aabbcc to #abc.
  const full = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1)
  const n = Number.parseInt(full, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export interface Renderer {
  /** Returns whether the size changed, which also clears the canvas. */
  resize: (width: number, height: number, pixelRatio: number) => boolean
  draw: (balls: readonly Ball[], merge: number) => void
}

/**
 * How deep the horizon's soft edge goes: where 45 steps of raymarching get within a quarter of a
 * pixel of a sphere this big. The shader takes 56, and may spend a few passing the other balls.
 */
function rim(radius: number, px: number) {
  const enough = Math.sqrt((8 * radius) / px)
  let u = 0.002
  while (Math.sinh(45 * u) / u < enough) u += 0.002
  return 2 * radius * u * u + 2 * px
}

/** Numbers per tile, and where its two lists start. See the attributes in the vertex shader. */
const TILE_WORDS = 9
const GLOWING = 3
const NEAR = 6

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/** Resolves to null when the browser can't run the shader. */
export async function createRenderer(canvas: HTMLCanvasElement): Promise<Renderer | null> {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)

  // Let the driver compile in the background where it can, so the page doesn't stutter.
  const parallel = gl.getExtension('KHR_parallel_shader_compile')
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await nextFrame()
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn('Spheres: shader failed', gl.getProgramInfoLog(program))
    return null
  }
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  for (const location of [0, 1, 2]) {
    gl.enableVertexAttribArray(location)
    gl.vertexAttribIPointer(location, 3, gl.UNSIGNED_INT, TILE_WORDS * 4, location * 12)
    gl.vertexAttribDivisor(location, 1)
  }

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const styles = getComputedStyle(document.documentElement)
  for (const [name, token] of Object.entries(COLOURS)) {
    gl.uniform3fv(uniform(name), readColour(styles, token))
  }
  const uRes = uniform('uRes')
  const uPx = uniform('uPx')
  const uB = uniform('uB')
  const uN = uniform('uN')
  const uHorizon = uniform('uHorizon')
  const uRim = uniform('uRim')
  const uShown = uniform('uShown')
  const uK = uniform('uK')

  const data = new Float32Array(MAX_BALLS * 4)
  let tiles = new Uint32Array(0)
  let width = 1
  let height = 1

  /** Fills `tiles` with what each tile holds, and returns how many hold anything. The rest stay clear. */
  function fillTiles(count: number, horizon: number, merge: number, soft: number) {
    const columns = Math.ceil(canvas.width / TILE)
    const rows = Math.ceil(canvas.height / TILE)
    if (tiles.length < columns * rows * TILE_WORDS) tiles = new Uint32Array(columns * rows * TILE_WORDS)
    const px = 2 / canvas.height
    const aspect = canvas.width / canvas.height
    const size = TILE * px
    let used = 0
    for (let row = 0; row < rows; row++) {
      // The whole row is filled in from this tile on, then closed up over the tiles that hold nothing.
      const start = used * TILE_WORDS
      tiles.fill(0, start, start + columns * TILE_WORDS)
      const bottom = row * size - 1

      /** Adds a ball to one of the lists of every tile in the row that's nearer to its middle than `reach`. */
      const add = (i: number, reach: number, list: number) => {
        const x = (data[i * 4] as number) + aspect
        const y = data[i * 4 + 1] as number
        const away = Math.max(bottom - y, 0, y - bottom - size)
        if (away >= reach) return
        const half = Math.sqrt(reach * reach - away * away)
        const last = Math.min(columns - 1, Math.floor((x + half) / size))
        for (let column = Math.max(0, Math.floor((x - half) / size)); column <= last; column++) {
          const at = start + column * TILE_WORDS + list
          const n = tiles[at] as number
          const word = at + 1 + (n >> 3)
          tiles[word] = (tiles[word] as number) | (i << ((n & 7) * 4))
          tiles[at] = n + 1
        }
      }
      for (let i = 0; i < count; i++) {
        const r = data[i * 4 + 3] as number
        // As far as its glow shows (see `glow` in the shader), and as far as it can bend another ball.
        add(i, r + 2.4 * Math.min(r, i === horizon ? 0.22 : 0.5) + px, GLOWING)
        add(i, r + merge * 1.5 + 2 * px, NEAR)
      }

      for (let column = 0; column < columns; column++) {
        const from = start + column * TILE_WORDS
        const near = tiles[from + NEAR] as number
        if (!near && !tiles[from + GLOWING]) continue
        let kind = near ? EDGES : GLOW
        const i = (tiles[from + NEAR + 1] as number) & 15
        if (near === 1) {
          const x = Math.abs((data[i * 4] as number) + aspect - (column + 0.5) * size) + size / 2
          const y = Math.abs((data[i * 4 + 1] as number) - bottom - size / 2) + size / 2
          const inside = (data[i * 4 + 3] as number) - (i === horizon ? soft : 2 * px)
          if (inside > 0 && x * x + y * y < inside * inside) kind = SOLID
        }
        tiles[from] = column | (row << 16)
        tiles[from + 1] = kind
        tiles[from + 2] = i
        const to = used * TILE_WORDS
        if (to !== from) tiles.copyWithin(to, from, from + TILE_WORDS)
        used++
      }
    }
    return used
  }

  return {
    resize(nextWidth, nextHeight, pixelRatio) {
      width = Math.max(1, nextWidth)
      height = Math.max(1, nextHeight)
      const w = Math.max(1, Math.round(width * pixelRatio))
      const h = Math.max(1, Math.round(height * pixelRatio))
      if (canvas.width === w && canvas.height === h) return false
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
      return true
    },
    draw(balls, merge) {
      const unit = 2 / height
      let count = 0
      let horizon = -1
      let shown = 1
      for (const ball of balls) {
        if (count >= MAX_BALLS) break
        if (ball.r < 0.5) continue
        data.set([(ball.x - width / 2) * unit, 1 - ball.y * unit, (ball.z ?? 0) * unit, ball.r * unit], count * 4)
        if (ball.horizon) {
          horizon = count
          shown = ball.horizon
        }
        count++
      }
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uPx, 2 / canvas.height)
      gl.uniform4fv(uB, data)
      gl.uniform1i(uN, count)
      gl.uniform1i(uHorizon, horizon)
      const soft = horizon < 0 ? 0 : rim(data[horizon * 4 + 3] as number, 2 / canvas.height)
      gl.uniform1f(uRim, soft)
      gl.uniform1f(uShown, shown * unit)
      const k = Math.max(merge * unit, 0.001)
      gl.uniform1f(uK, k)
      const used = fillTiles(count, horizon, k, soft)
      if (!used) return
      gl.bufferData(gl.ARRAY_BUFFER, tiles.subarray(0, used * TILE_WORDS), gl.DYNAMIC_DRAW)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, used)
    },
  }
}
