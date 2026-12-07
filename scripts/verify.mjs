/**
 * One-command verification: tests → production build → API smoke.
 * Starts its own API on port 3101 so it never disturbs a dev server.
 */
import { spawnSync, spawn } from 'node:child_process'
import process from 'node:process'

const npmCli = process.env.npm_execpath
if (!npmCli) {
  console.error('npm_execpath is missing — run verify through npm.')
  process.exit(1)
}

const run = (args) => {
  const res = spawnSync(process.execPath, [npmCli, ...args], { stdio: 'inherit', cwd: process.cwd() })
  if (res.status !== 0) {
    console.error(`\nverify failed: npm ${args.join(' ')}`)
    process.exit(res.status ?? 1)
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const BASE = 'http://127.0.0.1:3101'

async function checkPage() {
  const health = await fetch(`${BASE}/api/health`)
  const h = await health.json()
  if (!health.ok || !h.ok || !h.db) throw new Error('health endpoint did not report ok + db')

  const home = await fetch(`${BASE}/`)
  const html = await home.text()
  if (!home.ok || !html.includes('<div id="root">')) throw new Error('SPA fallback did not serve index.html')

  const missing = await fetch(`${BASE}/p/this-slug-should-not-exist`)
  if (missing.status !== 404) throw new Error(`unknown publish slug returned ${missing.status}, expected 404`)

  console.log(`\nAPI smoke on ${BASE}: health ✅  SPA ✅  404 page ✅`)
}

console.log('\n=== 1/3 unit tests ===')
run(['test'])

console.log('\n=== 2/3 typecheck + production build ===')
run(['run', 'build'])

console.log('\n=== 3/3 API smoke on its own port ===')
const server = spawn(process.execPath, ['server/index.mjs'], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: '3101' },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let serverLog = ''
server.stdout.on('data', (d) => {
  serverLog += d.toString()
})
server.stderr.on('data', (d) => {
  serverLog += d.toString()
})

try {
  let ready = false
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`${BASE}/api/health`)
      if (res.ok) {
        ready = true
        break
      }
    } catch {
      /* not up yet */
    }
    await sleep(250)
  }
  if (!ready) throw new Error(`API did not start in 10s\n${serverLog}`)
  await checkPage()
  console.log('\nAll verification checks passed. ✅')
} catch (err) {
  console.error(`\nAPI smoke failed: ${err instanceof Error ? err.message : String(err)}`)
  console.error(serverLog.slice(0, 2000))
  process.exitCode = 1
} finally {
  server.kill('SIGTERM')
}
