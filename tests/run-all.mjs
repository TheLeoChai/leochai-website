// `npm test`: type check, unit tests, three builds (preview, root, launch) and the site checks on each.
// Builds go to .build/, never to site/, so a test run cannot disturb a build waiting to be published.
import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { runChecks } from './built/checks.mjs'

const astro = ['node_modules/astro/bin/astro.mjs']
const quiet = { PUBLIC_CHAT_ENDPOINT: '', ASTRO_TELEMETRY_DISABLED: '1' }
const builds = [
  ['preview', ['--base', '/leochai-website/'], { PUBLIC_INDEXING: 'false' }],
  ['root', [], { PUBLIC_INDEXING: 'false' }],
  ['launch', [], { PUBLIC_INDEXING: 'true' }],
]
let failed = 0

function step(name, command, args, env = {}) {
  const started = Date.now()
  const run = spawnSync(command, args, { encoding: 'utf8', env: { ...process.env, ...quiet, ...env }, maxBuffer: 1 << 28 })
  const ok = run.status === 0
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${((Date.now() - started) / 1000).toFixed(1)}s)`)
  if (!ok) {
    failed++
    console.log((run.stdout + run.stderr).split('\n').slice(-40).join('\n'))
  }
  return ok
}

step('type check (astro check)', process.execPath, [...astro, 'check'])
step('unit and integration tests', process.execPath, ['--test', 'tests/**/*.test.mjs'])

for (const [mode, flags, env] of builds) {
  const dir = '.build/test-' + mode
  rmSync(dir, { recursive: true, force: true })
  if (!step(`build: ${mode}`, process.execPath, [...astro, 'build', '--outDir', dir, ...flags], env)) continue
  const results = runChecks(dir, mode)
  for (const { name, problems } of results) {
    console.log(`${problems.length ? 'FAIL' : 'ok  '} ${mode}: ${name}`)
    for (const problem of problems.slice(0, 10)) console.log('       ' + problem)
    if (problems.length > 10) console.log(`       …and ${problems.length - 10} more`)
    failed += problems.length ? 1 : 0
  }
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
