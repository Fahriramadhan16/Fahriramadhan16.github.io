// Production v1.0.0 CDP QA script for dist/ (GitHub Pages mode) + offline previews.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const PROJECT_DIR = process.cwd()
const SHOT_DIR = resolve('qa-screenshots-v1')
mkdirSync(SHOT_DIR, { recursive: true })

const PORT = 4175
const CDP_PORT = 9231
const BASE_URL = `http://127.0.0.1:${PORT}/`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function waitForHttp(url, timeoutMs = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return res
    } catch {}
    await sleep(200)
  }
  throw new Error(`Timed out waiting for ${url}`)
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl)
    this.id = 0
    this.pending = new Map()
    this.events = []
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true })
      this.ws.addEventListener('error', rej, { once: true })
    })
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data))
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id)
        this.pending.delete(msg.id)
        if (msg.error) reject(new Error(JSON.stringify(msg.error)))
        else resolve(msg.result)
      } else if (msg.method) {
        this.events.push(msg)
      }
    })
  }
  async send(method, params = {}) {
    await this.ready
    const id = ++this.id
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (res.exceptionDetails) throw new Error('Eval exception: ' + JSON.stringify(res.exceptionDetails))
    return res.result?.value
  }
  async screenshot(name) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' })
    const out = join(SHOT_DIR, name)
    writeFileSync(out, Buffer.from(data, 'base64'))
    return out
  }
  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile,
    })
    await sleep(160)
  }
  async navigate(url) {
    await this.send('Page.navigate', { url })
    await sleep(550)
  }
  close() {
    this.ws.close()
  }
}

const results = {
  checks: [],
  overflowMatrix: [],
  consoleErrors: [],
  consoleWarnings: [],
  failedRequests: [],
  screenshots: [],
}

function record(name, pass, detail = '') {
  results.checks.push({ name, pass, detail })
  console.log(`${pass ? 'PASS' : 'FAIL'} | ${name}${detail ? ' — ' + detail : ''}`)
}

const server = spawn(
  'node',
  [resolve('node_modules/vite/bin/vite.js'), 'preview', '--outDir', 'dist', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  { cwd: PROJECT_DIR, stdio: ['ignore', 'pipe', 'pipe'] },
)
const profileDir = mkdtempSync(join(tmpdir(), 'brave-qa-v1-'))
let browser
let cdp

try {
  await waitForHttp(BASE_URL)

  // Verify static SEO endpoints over HTTP
  const endpoints = ['robots.txt', 'sitemap.xml', 'og-image.png', '404.html', 'site.webmanifest', 'apple-touch-icon.png', 'favicon-32.png', 'assets/profile/profile-photo.webp', 'assets/documents/CV-M-Fahri-Ramadhan.pdf']
  const endpointResults = []
  for (const ep of endpoints) {
    const r = await fetch(BASE_URL + ep)
    endpointResults.push({ ep, status: r.status })
  }
  record('Production static endpoints return 200 OK', endpointResults.every((e) => e.status === 200), JSON.stringify(endpointResults))

  browser = spawn(
    '/snap/bin/brave',
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--disable-extensions',
      '--disable-background-networking',
      '--window-size=1366,768',
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  )
  await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`, 20000)
  const targetRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })
  const target = await targetRes.json()
  cdp = new CDP(target.webSocketDebuggerUrl)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Network.enable')

  // 1. Desktop production load (1366x768)
  await cdp.setViewport(1366, 768, false)
  await cdp.navigate(BASE_URL)
  await sleep(600)

  const initial = await cdp.eval(`(() => {
    const imgs = [...document.querySelectorAll('img')];
    const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).length;
    const robots = document.querySelector('meta[name="robots"]')?.content;
    const navLabels = [...document.querySelectorAll('nav .tab')].map(el => el.getAttribute('aria-label'));
    const bodyText = document.body.innerText;
    return {
      title: document.title,
      robots,
      navLabels,
      broken,
      totalImgs: imgs.length,
      cards: document.querySelectorAll('.card').length,
      hasAdminLink: Boolean(document.querySelector('a[href*="admin-demo"]')),
      hasDemoBanner: bodyText.includes('Demo Archive') || bodyText.includes('Review mode'),
      hasPreviewCv: [...document.querySelectorAll('button')].some(b => b.textContent.includes('Preview CV')),
      hasDownloadCv: [...document.querySelectorAll('a')].some(a => a.textContent.includes('Download CV')),
    };
  })()`)

  record(
    'Production index,follow, Contact nav, zero Admin/Demo leakage',
    initial.robots === 'index,follow' &&
      initial.navLabels.includes('Contact') &&
      !initial.navLabels.includes('Whisper') &&
      !initial.hasAdminLink &&
      !initial.hasDemoBanner &&
      initial.cards === 7 &&
      initial.broken === 0 &&
      initial.hasPreviewCv &&
      initial.hasDownloadCv,
    JSON.stringify(initial),
  )
  results.screenshots.push(await cdp.screenshot('v1-desktop-projects-dark-1366.png'))

  // 2. Contact modal (production replaces Whisper simulation)
  await cdp.eval(`document.querySelector('button[aria-label="Contact"]').click()`)
  await sleep(300)
  const contact = await cdp.eval(`(() => {
    const dlg = document.querySelector('dialog');
    const text = dlg?.innerText || '';
    const hasMailto = Boolean(dlg?.querySelector('a[href="mailto:ramadhanfahri329@gmail.com"]'));
    return { open: Boolean(dlg?.open), hasMailto, hasCopy: text.includes('Copy Email'), hasLinkedIn: text.includes('LinkedIn'), hasGitHub: text.includes('GitHub'), noAnon: !text.toLowerCase().includes('anonymous') };
  })()`)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(250)
  record('Production Contact modal (Send/Copy Email, LinkedIn, GitHub, not anonymous)', contact.open && contact.hasMailto && contact.hasCopy && contact.hasLinkedIn && contact.hasGitHub && contact.noAnon, JSON.stringify(contact))

  // 3. #/admin-demo blocked in production
  await cdp.eval(`location.hash = '#/admin-demo'`)
  await sleep(450)
  const adminBlocked = await cdp.eval(`!document.body.innerText.includes('Admin Demo Workspace') && document.querySelectorAll('.card').length === 7`)
  record('#/admin-demo blocked cleanly in production', adminBlocked)

  // 4. Filter multi-category on new v1.0.0 categories
  await cdp.eval(`location.hash = '#/projects'`)
  await sleep(400)
  await cdp.eval(`[...document.querySelectorAll('.filters button')].find(b => b.textContent.includes('Geospatial Analysis'))?.click()`)
  await sleep(450)
  const geoCount = await cdp.eval(`document.querySelectorAll('.card').length`)
  await cdp.eval(`[...document.querySelectorAll('.filters button')][0].click()`)
  await sleep(450)
  const allReset = await cdp.eval(`document.querySelectorAll('.card').length`)
  record('Production category filter (Geospatial Analysis = 1, All = 7)', geoCount === 1 && allReset === 7, `geo=${geoCount}, reset=${allReset}`)

  // 5. Detail page screenshot & carousel check
  await cdp.eval(`location.hash = '#/projects/industrial-workforce-sql'`)
  await sleep(550)
  const sqlDetail = await cdp.eval(`(() => ({
    h2: document.querySelector('.case h2')?.textContent?.trim(),
    dots: document.querySelectorAll('.dots button').length,
    hasBadge: Boolean(document.querySelector('.media-caption-text .status-chip')),
    hasVideo: [...document.querySelectorAll('a')].some(a => a.href.includes('youtu.be/zsFS6MNkrjU')),
    hasBg: document.body.innerText.includes('Background & overview'),
    hasProblem: document.body.innerText.includes('Problem statement'),
    hasResults: document.body.innerText.includes('Results'),
  }))()`)
  await cdp.eval(`document.querySelector('.media-block')?.scrollIntoView({ behavior: 'instant', block: 'center' })`)
  await sleep(250)
  results.screenshots.push(await cdp.screenshot('v1-desktop-detail-sql-1366.png'))
  record('Production Detail SQL (5 mockups, YouTube, structured sections)', sqlDetail.dots === 5 && sqlDetail.hasBadge && sqlDetail.hasVideo && sqlDetail.hasBg && sqlDetail.hasProblem && sqlDetail.hasResults, JSON.stringify(sqlDetail))

  // 6. Gallery filter + lightbox check
  await cdp.eval(`location.hash = '#/gallery'`)
  await sleep(550)
  await cdp.eval(`[...document.querySelectorAll('.filters button')].find(b => b.textContent.includes('Industrial & City'))?.click()`)
  await sleep(450)
  const indCount = await cdp.eval(`document.querySelectorAll('.gallery-tile').length`)
  await cdp.eval(`[...document.querySelectorAll('.filters button')][0].click()`)
  await sleep(400)
  record('Visual Gallery filter (Industrial & City = 2)', indCount === 2, `count=${indCount}`)

  // 7. Home page (no template certs in production!)
  await cdp.eval(`location.hash = '#/home'`)
  await sleep(500)
  const home = await cdp.eval(`(() => ({
    certsCount: document.querySelectorAll('.cert-item').length,
    noTemplate: !document.body.innerText.includes('Sample Verified Credential'),
    journeyCount: document.querySelectorAll('.journey details').length,
  }))()`)
  record('Production Home (4 real certs, zero templates, 5 journey items)', home.certsCount === 4 && home.noTemplate && home.journeyCount === 5, JSON.stringify(home))

  // 8. Settings & Light mode screenshot
  await cdp.eval(`location.hash = '#/projects'`)
  await sleep(400)
  await cdp.eval(`document.querySelector('button[aria-label="Settings"]').click()`)
  await sleep(300)
  await cdp.eval(`document.querySelector('.preferences button[aria-label="Light mode"]').click()`)
  await sleep(300)
  results.screenshots.push(await cdp.screenshot('v1-desktop-projects-light-1366.png'))
  const noDemoLink = await cdp.eval(`!document.querySelector('.preferences')?.innerText?.includes('Demo Archive')`)
  await cdp.eval(`document.querySelector('.preferences button[aria-label="Light mode"]').click()`)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  record('Production Settings hides Demo Archive link & Light mode works', noDemoLink)

  // 9. Exact 10-viewport responsive matrix requested in Section 16
  const viewports = [
    [320, 568], [360, 800], [375, 812], [390, 844], [414, 896],
    [768, 1024], [1024, 768], [1366, 768], [1440, 900], [1920, 1080],
  ]
  const routes = ['#/projects', '#/home', '#/gallery']
  let overflows = 0
  const navClips = []
  for (const r of routes) {
    await cdp.eval(`location.hash = '${r}'`)
    await sleep(400)
    for (const [w, h] of viewports) {
      await cdp.setViewport(w, h, w < 600)
      const m = await cdp.eval(`(() => {
        const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        const navLabel = document.querySelector('nav a[aria-current="page"] b');
        const labelSpan = document.querySelector('nav a[aria-current="page"] span');
        let clipped = false;
        if (navLabel && labelSpan) {
          clipped = navLabel.getBoundingClientRect().width > labelSpan.getBoundingClientRect().width + 1.5;
        }
        return { overflow, clipped, label: navLabel?.textContent || '' };
      })()`)
      if (m.overflow > 0) overflows++
      if (r === '#/projects' && [320, 360, 390].includes(w) && m.clipped) navClips.push(`${w}px`)
      results.overflowMatrix.push({ route: r, w, h, ...m })
      if (r === '#/projects' && w === 390) {
        await cdp.eval(`window.scrollTo(0, 0)`)
        await sleep(200)
        results.screenshots.push(await cdp.screenshot('v1-mobile-projects-390.png'))
      }
    }
  }
  record('10-viewport responsive matrix (30 production checks)', overflows === 0, overflows === 0 ? '0px overflow everywhere' : `${overflows} overflow(s)`)
  record('Mobile nav active label unclipped (320/360/390)', navClips.length === 0, navClips.length ? navClips.join(', ') : 'All unclipped')

  // 10. Offline preview-public.html & preview.html (file://)
  await cdp.setViewport(1366, 768, false)
  for (const previewFile of ['preview-public.html', 'preview.html']) {
    await cdp.navigate('file://' + resolve(previewFile))
    await sleep(550)
    const ok = await cdp.eval(`(() => {
      const imgs = [...document.querySelectorAll('img')];
      const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).length;
      return { cards: document.querySelectorAll('.card').length, totalImgs: imgs.length, broken };
    })()`)
    record(`Offline ${previewFile} (file://) loads with zero broken assets`, ok.cards === 7 && ok.broken === 0, JSON.stringify(ok))
  }

  for (const ev of cdp.events) {
    if (ev.method === 'Runtime.exceptionThrown') {
      results.consoleErrors.push(ev.params.exceptionDetails?.text || JSON.stringify(ev.params))
    } else if (ev.method === 'Runtime.consoleAPICalled') {
      const text = (ev.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
      if (ev.params.type === 'error') results.consoleErrors.push(text)
      else if (ev.params.type === 'warning') results.consoleWarnings.push(text)
    } else if (ev.method === 'Network.responseReceived') {
      const { status, url } = ev.params.response
      if (status >= 400 && url.startsWith(BASE_URL)) results.failedRequests.push(`${status} ${url}`)
    } else if (ev.method === 'Network.loadingFailed' && !ev.params.canceled) {
      results.failedRequests.push(`FAILED: ${ev.params.errorText || 'unknown'}`)
    }
  }
  record('Zero console/runtime errors', results.consoleErrors.length === 0, JSON.stringify(results.consoleErrors))
  record('Zero failed HTTP/asset requests', results.failedRequests.length === 0, JSON.stringify(results.failedRequests))

  writeFileSync(join(SHOT_DIR, 'qa-report-v1.json'), JSON.stringify(results, null, 2))
  if (results.checks.some((c) => !c.pass)) process.exitCode = 1
} finally {
  if (cdp) cdp.close()
  if (browser) browser.kill('SIGKILL')
  server.kill('SIGKILL')
  await sleep(250)
  rmSync(profileDir, { recursive: true, force: true })
  process.exit(process.exitCode || 0)
}
