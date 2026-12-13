import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'

const source = stripTypeScriptTypes(readFileSync(new URL('../../src/features/ask/adapter.ts', import.meta.url), 'utf8'))

// Astro injects import.meta.env at build time; supply the public config the same way.
export function loadAdapter(config = {}) {
  const moduleSource = `import.meta.env = ${JSON.stringify(config)};\n${source}`
  return import(`data:text/javascript,${encodeURIComponent(moduleSource)}`)
}
