// Self-contained CDP QA script for Fahri Studio v0.3.0 using headless Brave + Node 24 native WebSocket.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const PROJECT_DIR = process.cwd()
const SHOT_DIR = resolve('qa-screenshots')
mkdirSync(SHOT_DIR, { recursive: true })

const PORT = 4173
const CDP_PORT = 9229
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
    if (res.exceptionDetails) {
      throw new Error('Eval exception: ' + JSON.stringify(res.exceptionDetails))
    }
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

  const server = spawn('node', [resolve('node_modules/vite/bin/vite.js'), 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
  cwd: PROJECT_DIR,
  stdio: ['ignore', 'pipe', 'pipe'],
})

const profileDir = mkdtempSync(join(tmpdir(), 'brave-qa-'))
let browser
let cdp

try {
  await waitForHttp(BASE_URL)
  browser = spawn('/snap/bin/brave', [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--disable-extensions',
    '--disable-background-networking',
    '--window-size=1366,900',
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] })

  await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`, 20000)
  const targetRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`, { method: 'PUT' })
  const target = await targetRes.json()

  cdp = new CDP(target.webSocketDebuggerUrl)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Network.enable')
  await cdp.send('Log.enable')

  // 1. Desktop initial view (1366x900 dark mode)
  await cdp.setViewport(1366, 900, false)
  await cdp.navigate(BASE_URL)
  await sleep(600)

  const initial = await cdp.eval(`(() => {
    const imgs = [...document.querySelectorAll('img')].map(img => ({
      src: img.getAttribute('src'),
      complete: img.complete,
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
    }));
    const text = document.body.innerText;
    const footerCols = document.querySelectorAll('footer > div').length;
    const cards = document.querySelectorAll('.card').length;
    const counter = document.querySelector('.result-counter')?.textContent?.trim();
    const theme = document.documentElement.dataset.theme;
    const hasPreviewCv = [...document.querySelectorAll('button,a')].some(el => el.textContent.includes('Preview CV'));
    const hasDownloadCv = [...document.querySelectorAll('a')].some(el => el.textContent.includes('Download CV'));
    return { imgs, cards, counter, footerCols, theme, hasPreviewCv, hasDownloadCv, hasName: text.includes('M. Fahri Ramadhan'), title: document.title };
  })()`)

  const profileImg = initial.imgs.find((i) => i.src?.includes('profile-photo.webp'))
  const brokenInitial = initial.imgs.filter((i) => !i.complete || i.naturalWidth === 0)
  record('Desktop profile photo loaded', Boolean(profileImg && profileImg.naturalWidth === 1000), JSON.stringify(profileImg))
  record('Desktop initial images intact', brokenInitial.length === 0, `total=${initial.imgs.length}, broken=${brokenInitial.length}`)
  record('Desktop CV Preview & Download buttons visible', initial.hasPreviewCv && initial.hasDownloadCv, `preview=${initial.hasPreviewCv}, download=${initial.hasDownloadCv}`)
  record('Desktop catalog shows 7 projects & 3-col footer', initial.cards === 7 && initial.footerCols === 3 && initial.counter === '7 projects', `cards=${initial.cards}, counter=${initial.counter}, footerCols=${initial.footerCols}`)

  results.screenshots.push(await cdp.screenshot('desktop-projects-dark-1366.png'))

  // Scroll down slightly to capture cards nicely
  await cdp.eval(`window.scrollTo(0, document.querySelector('header').offsetHeight)`)
  await sleep(300)
  results.screenshots.push(await cdp.screenshot('desktop-projects-cards-1366.png'))

  // 2. Detail page: Employee Management System (5 distinct SVG mockups)
  await cdp.eval(`location.hash = '#/projects/employee-management-system'`)
  await sleep(600)
  const detail1 = await cdp.eval(`(() => ({
    h2: document.querySelector('.case h2')?.textContent?.trim(),
    caption: document.querySelector('.media-caption')?.textContent?.trim(),
    dots: document.querySelectorAll('.dots button').length,
    imgSrc: document.querySelector('.slide img')?.getAttribute('src'),
    imgOk: document.querySelector('.slide img')?.naturalWidth > 0,
    hasGithub: [...document.querySelectorAll('a')].some(a => a.href === 'https://github.com/Fahriramadhan16/employee-management'),
    hasUnconfirmedStreamlit: document.body.innerText.includes('Access Unconfirmed'),
  }))()`)
  record('Detail EMS initial slide (1 / 5)', detail1.dots === 5 && detail1.caption?.includes('1 / 5') && detail1.imgOk && detail1.hasGithub && detail1.hasUnconfirmedStreamlit, JSON.stringify(detail1))

  await cdp.eval(`document.querySelector('.show .next').click()`)
  await sleep(350)
  const detail2 = await cdp.eval(`document.querySelector('.media-caption')?.textContent?.trim()`)
  await cdp.eval(`document.querySelectorAll('.dots button')[4].click()`)
  await sleep(350)
  const detail5 = await cdp.eval(`document.querySelector('.media-caption')?.textContent?.trim()`)
  record('Detail EMS carousel Next & Dot #5', detail2?.includes('2 / 5') && detail5?.includes('5 / 5'), `${detail2} -> ${detail5}`)
  await cdp.eval(`document.querySelector('.media-block')?.scrollIntoView({ behavior: 'instant', block: 'center' })`)
  await sleep(250)
  results.screenshots.push(await cdp.screenshot('desktop-detail-ems-1366.png'))

  // Lightbox zoom + Escape
  await cdp.eval(`document.querySelector('.slide').click()`)
  await sleep(350)
  const lbOpen = await cdp.eval(`document.querySelector('dialog')?.open === true && document.body.style.overflow === 'hidden'`)
  await cdp.eval(`[...document.querySelectorAll('dialog button')].find(b => b.textContent.includes('Zoom'))?.click()`)
  await sleep(250)
  const zoomed = await cdp.eval(`document.querySelector('.large')?.classList.contains('is-zoomed')`)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(300)
  const lbClosed = await cdp.eval(`!document.querySelector('dialog') && document.body.style.overflow !== 'hidden'`)
  record('Lightbox open, Zoom toggle, Escape restore scroll lock', lbOpen && zoomed && lbClosed, `open=${lbOpen}, zoomed=${zoomed}, closed=${lbClosed}`)

  // 3. Home page
  await cdp.eval(`location.hash = '#/home'`)
  await sleep(600)
  const home = await cdp.eval(`(() => ({
    featuredCards: document.querySelectorAll('.card').length,
    journeyCount: document.querySelectorAll('.journey details').length,
    certsCount: document.querySelectorAll('.cert-item').length,
    hasBpjs: document.body.innerText.includes('BPJS Kesehatan, Palembang Branch Office'),
    hasLab: document.body.innerText.includes('Jun 2024 – Jun 2025'),
    hasToefl: document.body.innerText.includes('TOEFL ITP'),
    hasTemplateCert: document.body.innerText.includes('Sample Verified Credential (Template)'),
  }))()`)
  record('Home page CV timeline, featured work, & certs (review)', home.featuredCards === 3 && home.journeyCount === 5 && home.certsCount === 5 && home.hasBpjs && home.hasLab && home.hasToefl && home.hasTemplateCert, JSON.stringify(home))
  await cdp.eval(`window.scrollTo(0, document.querySelector('.journey')?.offsetTop - 70 || 0)`)
  await sleep(400)
  results.screenshots.push(await cdp.screenshot('desktop-home-1366.png'))

  // 4. Gallery page (10 items, filter, reset)
  await cdp.eval(`location.hash = '#/gallery'`)
  await sleep(700)
  const galAll = await cdp.eval(`(() => {
    const tiles = [...document.querySelectorAll('.gallery-tile')];
    const broken = [...document.querySelectorAll('.gallery-tile img')].filter(i => !i.complete || i.naturalWidth === 0).length;
    return { count: tiles.length, broken };
  })()`)
  await cdp.eval(`[...document.querySelectorAll('.filters button')].find(b => b.textContent.includes('Technology & Workspace'))?.click()`)
  await sleep(450)
  const galTech = await cdp.eval(`document.querySelectorAll('.gallery-tile').length`)
  await cdp.eval(`[...document.querySelectorAll('.filters button')][0].click()`)
  await sleep(450)
  const galReset = await cdp.eval(`document.querySelectorAll('.gallery-tile').length`)
  record('Gallery 10 items, category filter & reset', galAll.count === 10 && galAll.broken === 0 && galTech === 3 && galReset === 10, `all=${galAll.count}, broken=${galAll.broken}, tech=${galTech}, reset=${galReset}`)
  results.screenshots.push(await cdp.screenshot('desktop-gallery-1366.png'))

  // 5. Settings dropdown, Test Sound, Reset, Light mode
  await cdp.eval(`location.hash = '#/projects'`)
  await sleep(500)
  await cdp.eval(`document.querySelector('button[aria-label="Settings"]').click()`)
  await sleep(300)
  const settings = await cdp.eval(`(() => {
    const panel = document.querySelector('.preferences');
    return {
      open: Boolean(panel),
      text: panel?.innerText || '',
      volValue: document.querySelector('#sound-volume')?.value,
    };
  })()`)
  record('Settings dropdown includes Sound, Volume 30%, Test Sound, Reset', settings.open && settings.text.includes('Test Sound') && settings.text.includes('Reset') && settings.volValue === '0.3', `vol=${settings.volValue}`)

  // Switch to Light mode and screenshot
  await cdp.eval(`document.querySelector('.preferences button[aria-label="Light mode"]').click()`)
  await sleep(350)
  const lightTheme = await cdp.eval(`document.documentElement.dataset.theme`)
  await cdp.eval(`window.scrollTo(0, document.querySelector('header').offsetHeight)`)
  await sleep(200)
  results.screenshots.push(await cdp.screenshot('desktop-projects-light-1366.png'))
  // Switch back to Dark & close settings
  await cdp.eval(`document.querySelector('.preferences button[aria-label="Light mode"]').click()`)
  await sleep(200)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(200)
  record('Theme toggle switches Dark ↔ Light cleanly', lightTheme === 'light', `light=${lightTheme}`)

  // 6. CV Modal
  await cdp.eval(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Preview CV')).click()`)
  await sleep(400)
  const cvOpen = await cdp.eval(`Boolean(document.querySelector('dialog iframe.cv-frame'))`)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(250)
  const cvClosed = await cdp.eval(`!document.querySelector('dialog') && document.body.style.overflow !== 'hidden'`)
  record('CV Preview modal opens iframe & closes cleanly', cvOpen && cvClosed, `open=${cvOpen}, closed=${cvClosed}`)

  // 7. Whisper modal flow (blank disabled, error, retry, done)
  await cdp.eval(`document.querySelector('button[aria-label="Whisper"]').click()`)
  await sleep(350)
  const blankDisabled = await cdp.eval(`[...document.querySelectorAll('dialog button')].find(b => b.textContent.includes('Review note')).disabled`)
  await cdp.eval(`(() => {
    const ta = document.querySelector('dialog textarea');
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, 'QA automated note test');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  })()`)
  await sleep(150)
  await cdp.eval(`[...document.querySelectorAll('dialog button')].find(b => b.textContent.includes('Review note')).click()`)
  await sleep(300)
  await cdp.eval(`document.querySelector('dialog input[type="checkbox"]').click()`)
  await sleep(100)
  await cdp.eval(`[...document.querySelectorAll('dialog button')].find(b => b.textContent.includes('Simulate send')).click()`)
  await sleep(500)
  const hasRetry = await cdp.eval(`document.querySelector('dialog')?.innerText?.includes('Retry simulation')`)
  await cdp.eval(`document.querySelector('dialog input[type="checkbox"]').click()`)
  await sleep(100)
  await cdp.eval(`[...document.querySelectorAll('dialog button')].find(b => b.textContent.includes('Retry simulation')).click()`)
  await sleep(550)
  const doneText = await cdp.eval(`document.querySelector('dialog')?.innerText?.includes('Preview complete')`)
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 })
  await sleep(250)
  record('Whisper modal blank guard, error, retry, & simulated done', blankDisabled && hasRetry && doneText, `blankDisabled=${blankDisabled}, retry=${hasRetry}, done=${doneText}`)

  // 8. Admin Demo (#/admin-demo)
  await cdp.eval(`location.hash = '#/admin-demo'`)
  await sleep(750)
  const adminOverview = await cdp.eval(`(() => {
    const kpis = [...document.querySelectorAll('.kpi-card')].map(c => c.innerText.replace(/\\n+/g, ': '));
    return kpis;
  })()`)
  results.screenshots.push(await cdp.screenshot('desktop-admin-demo-1366.png'))
  await cdp.eval(`[...document.querySelectorAll('.admin-demo .filters button')].find(b => b.textContent.includes('Inbox')).click()`)
  await sleep(450)
  await cdp.eval(`(() => {
    const input = document.querySelector('input[type="search"]');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'Mount Dempo');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`)
  await sleep(450)
  const searchCount = await cdp.eval(`document.querySelectorAll('.inbox-row').length`)
  await cdp.eval(`(() => {
    const input = document.querySelector('input[type="search"]');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`)
  await sleep(450)
  await cdp.eval(`document.querySelector('.inbox-row').click()`)
  await sleep(250)
  await cdp.eval(`[...document.querySelectorAll('.detail-card button')].find(b => b.textContent.includes('Mark as read')).click()`)
  await sleep(400)
  const nowUnreadBtn = await cdp.eval(`[...document.querySelectorAll('.detail-card button')].some(b => b.textContent.includes('Mark as unread'))`)
  await cdp.eval(`[...document.querySelectorAll('.detail-card button')].find(b => b.textContent.includes('Delete')).click()`)
  await sleep(150)
  await cdp.eval(`[...document.querySelectorAll('.detail-card button')].find(b => b.textContent.includes('Confirm delete')).click()`)
  await sleep(450)
  const remainingTotal = await cdp.eval(`document.querySelector('.pagination')?.textContent?.trim()`)
  record('Admin Demo KPIs, search, read toggle, delete confirm', adminOverview.length === 6 && searchCount === 1 && nowUnreadBtn && remainingTotal?.includes('(6 items)'), `kpis=${adminOverview.join(', ')} | search=${searchCount} | unreadBtn=${nowUnreadBtn} | pag=${remainingTotal}`)

  // 9. Full 10-viewport responsive overflow matrix
  const widths = [320, 360, 375, 390, 414, 768, 1024, 1366, 1440, 1920]
  const routes = ['#/projects', '#/home', '#/gallery', '#/admin-demo']
  let overflowFailures = 0
  const navClips = []
  for (const r of routes) {
    await cdp.eval(`location.hash = '${r}'`)
    await sleep(450)
    for (const w of widths) {
      const h = w < 600 ? 844 : 900
      await cdp.setViewport(w, h, w < 600)
      const metrics = await cdp.eval(`(() => {
        const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        const navLabel = document.querySelector('nav a[aria-current="page"] b');
        const labelSpan = document.querySelector('nav a[aria-current="page"] span');
        let clipped = false;
        let labelText = '';
        if (navLabel && labelSpan) {
          labelText = navLabel.textContent || '';
          const lr = labelSpan.getBoundingClientRect();
          const br = navLabel.getBoundingClientRect();
          clipped = br.width > lr.width + 1.5;
        }
        return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, overflow, labelText, clipped };
      })()`)
      if (metrics.overflow > 0) overflowFailures++
      if (r === '#/projects' && [320, 360, 390].includes(w) && metrics.clipped) {
        navClips.push(`${w}px: ${metrics.labelText}`)
      }
      results.overflowMatrix.push({ route: r, width: w, ...metrics })
      if (r === '#/projects' && w === 390) {
        await cdp.eval(`window.scrollTo(0, 0)`)
        await sleep(200)
        results.screenshots.push(await cdp.screenshot('mobile-projects-390.png'))
        await cdp.eval(`window.scrollTo(0, document.querySelector('header').offsetHeight)`)
        await sleep(200)
        results.screenshots.push(await cdp.screenshot('mobile-projects-cards-390.png'))
      }
    }
  }
  record('10-viewport responsive matrix (40 checks)', overflowFailures === 0, overflowFailures === 0 ? '0px overflow everywhere' : `${overflowFailures} failure(s)`)
  record('Mobile nav active label unclipped (320/360/390)', navClips.length === 0, navClips.length ? navClips.join(', ') : 'All unclipped')

  // 10. Test offline preview.html directly via file://
  const fileUrl = 'file://' + resolve('preview.html')
  await cdp.setViewport(1366, 900, false)
  await cdp.navigate(fileUrl)
  await sleep(600)
  const offlineOk = await cdp.eval(`(() => {
    const imgs = [...document.querySelectorAll('img')];
    const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).length;
    return { cards: document.querySelectorAll('.card').length, totalImgs: imgs.length, broken };
  })()`)
  record('Offline preview.html (file://) loads with zero broken assets', offlineOk.cards === 7 && offlineOk.broken === 0, JSON.stringify(offlineOk))

  // Gather console & network events
  for (const ev of cdp.events) {
    if (ev.method === 'Runtime.exceptionThrown') {
      results.consoleErrors.push(ev.params.exceptionDetails?.text || JSON.stringify(ev.params))
    } else if (ev.method === 'Runtime.consoleAPICalled') {
      const text = (ev.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ')
      if (ev.params.type === 'error') results.consoleErrors.push(text)
      else if (ev.params.type === 'warning') results.consoleWarnings.push(text)
    } else if (ev.method === 'Network.responseReceived') {
      const { status, url } = ev.params.response
      if (status >= 400 && url.startsWith(BASE_URL)) {
        results.failedRequests.push(`${status} ${url}`)
      }
    } else if (ev.method === 'Network.loadingFailed') {
      if (!ev.params.canceled) {
        results.failedRequests.push(`FAILED: ${ev.params.errorText || 'unknown'}`)
      }
    }
  }
  record('Zero console/runtime errors', results.consoleErrors.length === 0, JSON.stringify(results.consoleErrors))
  record('Zero failed HTTP/asset requests', results.failedRequests.length === 0, JSON.stringify(results.failedRequests))

  writeFileSync(join(SHOT_DIR, 'qa-report.json'), JSON.stringify(results, null, 2))
  console.log('\nScreenshots saved to:', SHOT_DIR)
  console.log('Warnings:', results.consoleWarnings.length, results.consoleWarnings.slice(0, 5))

  const failed = results.checks.filter((c) => !c.pass)
  if (failed.length > 0) {
    console.error(`\nFAILED CHECKS (${failed.length}):`, failed)
    process.exitCode = 1
  }
} finally {
  if (cdp) cdp.close()
  if (browser) browser.kill('SIGKILL')
  server.kill('SIGKILL')
  await sleep(250)
  rmSync(profileDir, { recursive: true, force: true })
  process.exit(process.exitCode || 0)
}
