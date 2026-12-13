import { defineConfig } from 'astro/config'
import react from '@astrojs/react'

export default defineConfig({
  site: 'https://www.leochai.com',
  output: 'static',
  outDir: './site',
  trailingSlash: 'always',
  integrations: [react()],
  devToolbar: { enabled: false },
})
