/**
 * End-to-end smoke test against a running dev server (or production build).
 *
 *   npm run dev            # terminal 1
 *   npm run smoke          # terminal 2
 *
 * Drives a real headless Chrome: sign up, add a section, undo it, save to the
 * cloud, publish, open the public link, check history, share link and Ctrl+K.
 */
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const BASE = process.env.SMOKE_BASE || 'http://localhost:5173'
const CHROME =
  process.env.CHROME_PATH ||
  [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((p) => fs.existsSync(p))

if (!CHROME) {
  console.error('No Chrome/Edge binary found. Set CHROME_PATH.')
  process.exit(1)
}

const results = []
const errors = []
const check = (name, ok, extra = '') => {
  results.push({ name, ok, extra })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  — ${extra}` : ''}`)
  if (!ok) process.exitCode = 1
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1440,900'],
  defaultViewport: { width: 1440, height: 900 },
})

try {
  const page = await browser.newPage()
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text()
      // Fonts / favicons / devtools noise are not app failures.
      if (!/favicon|fonts\.g|net::ERR|Failed to load resource|404/i.test(text)) errors.push(text)
    }
  })

  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60_000 })
  await page.waitForSelector('h1', { timeout: 30_000 })

  const h1 = await page.$eval('h1', (el) => el.textContent || '')
  check('hero renders', h1.includes('Turn a sentence into'), h1.slice(0, 60).trim())

  await page.waitForSelector('[data-section]', { timeout: 30_000 })
  const sectionCount = await page.$$eval('[data-section]', (els) => els.length)
  check('studio renders sections', sectionCount >= 3, `${sectionCount} sections`)

  /* ---------------- sign up ---------------- */
  await page.click('[data-testid="studio-cloud"]')
  await page.waitForSelector('[data-testid="auth-email"]', { timeout: 10_000 })
  const email = `smoke${Date.now().toString(36)}@canvas.local`
  await page.type('[data-testid="auth-name"]', 'Smoke Test')
  await page.type('[data-testid="auth-email"]', email)
  await page.type('[data-testid="auth-password"]', 'canvas123')
  await page.click('[data-testid="auth-submit"]')

  await page.waitForFunction(
    () => document.querySelector('[data-testid="studio-cloud"]')?.textContent?.includes('Projects'),
    { timeout: 30_000 },
  )
  check('sign up + session', true, email)

  /* ---------------- undo / redo ---------------- */
  const before = await page.$$eval('[data-section]', (els) => els.length)
  const added = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'faq' && b.className.includes('capitalize'),
    )
    btn?.click()
    return Boolean(btn)
  })
  check('add-section control found', added)
  await sleep(400)
  const afterAdd = await page.$$eval('[data-section]', (els) => els.length)
  check('add section', afterAdd === before + 1, `${before} → ${afterAdd}`)

  await page.click('[data-testid="studio-undo"]')
  await sleep(400)
  const afterUndo = await page.$$eval('[data-section]', (els) => els.length)
  check('undo removes the section', afterUndo === before, `${afterAdd} → ${afterUndo}`)

  await page.click('[data-testid="studio-redo"]')
  await sleep(400)
  const afterRedo = await page.$$eval('[data-section]', (els) => els.length)
  check('redo restores the section', afterRedo === before + 1, `${afterUndo} → ${afterRedo}`)

  /* ---------------- keyboard: command palette ---------------- */
  await page.click('body')
  await page.keyboard.down('Control')
  await page.keyboard.press('KeyK')
  await page.keyboard.up('Control')
  await page.waitForSelector('[aria-label="Command palette"]', { timeout: 5_000 })
  check('command palette opens (ctrl+k)', true)
  await page.keyboard.press('Escape')
  await sleep(200)

  /* ---------------- cloud save + publish ---------------- */
  await page.click('[data-testid="studio-publish"]')
  await page.waitForSelector('[data-testid="publish-save-cloud"], [data-testid="publish-submit"]', {
    timeout: 10_000,
  })
  const needSave = await page.$('[data-testid="publish-save-cloud"]')
  if (needSave) {
    await needSave.click()
    await page.waitForSelector('[data-testid="publish-submit"]', { timeout: 30_000 })
  }
  await page.click('[data-testid="publish-submit"]')
  await page.waitForFunction(() => document.body.textContent?.includes('Published successfully'), {
    timeout: 30_000,
  })
  const slug = await page.evaluate(() => {
    const link = [...document.querySelectorAll('a')].find((a) => /\/p\/[a-z0-9-]+/i.test(a.getAttribute('href') || ''))
    return link?.getAttribute('href') || ''
  })
  check('publish returns a link', Boolean(slug), slug)

  // Close the publish modal so the rest of the studio is clickable again.
  await page.keyboard.press('Escape')
  await sleep(300)

  /* ---------------- public page ---------------- */
  if (slug) {
    const pub = await browser.newPage()
    const res = await pub.goto(new URL(slug, BASE).toString(), { waitUntil: 'networkidle2', timeout: 30_000 })
    const title = await pub.title()
    const body = await pub.$eval('body', (el) => el.textContent || '')
    check('published page loads', res?.status() === 200, `${res?.status()} ${title.slice(0, 50)}`)
    check('published page has content', body.length > 400 && (await pub.$('h1, h2')) !== null)
    await pub.close()
  }

  /* ---------------- version history ---------------- */
  const versionsTab = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith('Versions'))
    btn?.click()
    return Boolean(btn)
  })
  check('versions tab found', versionsTab)
  await sleep(1200)
  const historyText = await page.$eval('body', (el) => el.textContent || '')
  check('version history lists snapshots', /initial|published|snapshot/i.test(historyText))

  /* ---------------- share link ---------------- */
  await page.click('[data-testid="studio-share"]')
  await sleep(600)
  const hash = await page.evaluate(() => window.location.hash)
  check('share link writes schema hash', hash.startsWith('#build='), `${hash.length} chars`)

  /* ---------------- export ---------------- */
  const downloadDir = fs.mkdtempSync(path.join(os.tmpdir(), 'canvas-export-'))
  const client = await page.createCDPSession()
  await client.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir })
  await page.click('[data-testid="studio-export"]')
  await sleep(1500)
  const files = fs.readdirSync(downloadDir).filter((f) => f.endsWith('.html'))
  check('export downloads standalone HTML', files.length > 0, files[0] || 'none')

  /* ---------------- refresh keeps the session ---------------- */
  await page.goto(BASE, { waitUntil: 'networkidle2' })
  await page.waitForSelector('[data-testid="studio-cloud"]', { timeout: 20_000 })
  const persists = await page.$eval('[data-testid="studio-cloud"]', (el) =>
    (el.textContent || '').includes('Projects'),
  )
  check('session cookie survives reload', persists)

  check('no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '))
} catch (err) {
  check('smoke run completed', false, err instanceof Error ? err.message : String(err))
} finally {
  await browser.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (errors.length) console.log('page errors:\n' + errors.slice(0, 8).join('\n'))
process.exit(failed.length ? 1 : 0)
