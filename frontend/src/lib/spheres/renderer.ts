import { FRAGMENT, MAX_BALLS, VERTEX } from './shader'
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
  resize: (width: number, height: number, pixelRatio: number) => void
  draw: (balls: readonly Ball[], merge: number) => void
}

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

  // One triangle big enough to cover the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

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
  const uShown = uniform('uShown')
  const uK = uniform('uK')

  const data = new Float32Array(MAX_BALLS * 4)
  let width = 1
  let height = 1

  return {
    resize(nextWidth, nextHeight, pixelRatio) {
      width = Math.max(1, nextWidth)
      height = Math.max(1, nextHeight)
      const w = Math.max(1, Math.round(width * pixelRatio))
      const h = Math.max(1, Math.round(height * pixelRatio))
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      gl.viewport(0, 0, w, h)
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
      gl.uniform1f(uShown, shown * unit)
      gl.uniform1f(uK, Math.max(merge * unit, 0.001))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
