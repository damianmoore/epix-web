import type { SceneFactory } from '../types'
import { closing } from './closing'
import { hero } from './hero'
import { pipeline } from './pipeline'
import { takeover } from './takeover'

export const scenes = { hero, takeover, pipeline, closing } satisfies Record<string, SceneFactory>

export type SceneName = keyof typeof scenes
