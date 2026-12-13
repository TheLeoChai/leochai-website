// Regenerates policy.json by running the real evaluator from a checkout of github.com/TheLeoChai/openprojects.
// It classifies the text of each command. Nothing is executed.
//   node src/features/home/evidence/policy.mjs <checkout>
import { build } from 'esbuild'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const repo = path.resolve(process.argv[2])
const outfile = path.join(mkdtempSync(path.join(tmpdir(), 'policy-')), 'evaluate.mjs')
await build({ entryPoints: [path.join(repo, 'src/policy/evaluate.ts')], bundle: true, platform: 'node', format: 'esm', outfile })
const { evaluate, DEFAULT_POLICY } = await import(pathToFileURL(outfile).href)
const commands = [
  'npm test',
  'git push origin search-fix',
  'bash -c "cd web && git push --force origin main"',
  'git commit -m "never git push --force origin main"',
  'cat ~/.codex/auth.json',
]
const results = commands.map(command => {
  const { decision, rule, reason } = evaluate(DEFAULT_POLICY, { cli: 'claude', tool: 'Bash', input: { command }, cwd: '/work/web' })
  return { command, decision, rule, reason }
})
const commit = execFileSync('git', ['-C', repo, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
writeFileSync(new URL('policy.json', import.meta.url), JSON.stringify({ commit, results }, null, 2) + '\n')
