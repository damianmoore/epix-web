import node from '@astrojs/node'
import { defineConfig, fontProviders } from 'astro/config'

// Pages are prerendered unless they set `export const prerender = false`.
// See system/nginx.conf: nginx serves the prerendered files itself and sends
// everything else to the Node server.
export default defineConfig({
  site: 'https://epixstudios.co.uk',
  trailingSlash: 'ignore',
  build: { format: 'file' },
  adapter: node({ mode: 'standalone' }),
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Rethink Sans',
      cssVariable: '--font-display',
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Hanken Grotesk',
      cssVariable: '--font-text',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Arial', 'sans-serif'],
    },
  ],
})
