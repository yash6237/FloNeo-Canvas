import puppeteer from 'puppeteer-core'

const exe =
  process.env.CHROME_PATH ||
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'

const browser = await puppeteer.launch({
  executablePath: exe,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 900 })
try {
  const resp = await page.goto('https://floneo.app', {
    waitUntil: 'networkidle2',
    timeout: 60000,
  })
  console.log('STATUS', resp && resp.status())
  console.log('URL', page.url())
  console.log('TITLE', await page.title())
  const text = await page.evaluate(() => document.body.innerText.slice(0, 2500))
  console.log('TEXT_START\n' + text + '\nTEXT_END')
  const els = await page.evaluate(() =>
    Array.from(document.querySelectorAll('input,button,a,select'))
      .slice(0, 50)
      .map((e) => ({
        tag: e.tagName,
        type: e.type || '',
        name: e.name || '',
        id: e.id || '',
        ph: e.placeholder || '',
        text: (e.innerText || '').trim().slice(0, 50),
        href: e.href || '',
      }))
  )
  console.log('ELS\n' + JSON.stringify(els, null, 1))
} catch (err) {
  console.log('ERROR', err && err.message)
}
await browser.close()
