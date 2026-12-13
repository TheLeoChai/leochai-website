// node tests/built/run.mjs <site folder> <preview|root|launch>
import { runChecks } from './checks.mjs'

const [dir = 'site', mode = 'root'] = process.argv.slice(2)
let failed = 0
console.log(`Checking ${dir} as a ${mode} build`)
for (const { name, problems } of runChecks(dir, mode)) {
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${name}`)
  for (const problem of problems.slice(0, 15)) console.log('       ' + problem)
  if (problems.length > 15) console.log(`       …and ${problems.length - 15} more`)
  failed += problems.length ? 1 : 0
}
process.exit(failed ? 1 : 0)
