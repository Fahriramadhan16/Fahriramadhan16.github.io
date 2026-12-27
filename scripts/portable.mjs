// Build a single self-contained offline HTML preview from an output directory using scripts/media-manifest.json.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const mode = process.env.VITE_APP_MODE === 'review' ? 'review' : 'production'
const outDir = process.env.VITE_OUT_DIR ?? (mode === 'review' ? 'dist-review' : 'dist-public')
const outFile = mode === 'review' ? 'preview.html' : 'preview-public.html'

const manifest = JSON.parse(readFileSync('scripts/media-manifest.json', 'utf8'))
const allowedFiles =
  mode === 'production' ? manifest.public : [...manifest.public, ...manifest.reviewExtras]

const jsAssets = readdirSync(`${outDir}/assets`).filter((f) => f.endsWith('.js'))
assert.equal(
  jsAssets.length,
  1,
  `Expected exactly 1 self-contained JS chunk in ${outDir}/assets, found ${jsAssets.length}: ${jsAssets.join(', ')}`,
)

const read = (name) => readFileSync(`${outDir}/${name}`, 'utf8')
const inline = (name, mime) =>
  'data:' + mime + ';base64,' + readFileSync(`${outDir}/${name}`).toString('base64')

function mimeFor(path) {
  if (path.endsWith('.svg')) return 'image/svg+xml'
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg'
  if (path.endsWith('.gif')) return 'image/gif'
  return 'image/webp'
}

const mediaBundle = {}
for (const rel of allowedFiles) {
  const full = `${outDir}/${rel}`
  if (!existsSync(full)) {
    if (rel === 'assets/profile/profile-photo.webp') continue
    throw new Error(`Manifest asset missing in ${outDir}/: ${rel} (mode=${mode})`)
  }
  mediaBundle[rel] = inline(rel, mimeFor(rel))
}

let html = read('index.html')

const styleMatches = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)]
assert(styleMatches.length >= 1, 'Build must emit at least one stylesheet')
for (const match of styleMatches) {
  const cssPath = match[1].replace(/^\.\//, '')
  const css = read(cssPath).replace(
    /url\(\.\/([\w.-]+\.(woff2?))\)/g,
    (_, f, ext) => 'url(' + inline('assets/' + f, 'font/' + ext) + ')',
  )
  html = html.replace(match[0], () => '<style>' + css + '</style>')
}

const scriptMatches = [
  ...html.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g),
]
assert(scriptMatches.length >= 1, 'Build must emit at least one JS module')

let injected = false
for (const match of scriptMatches) {
  const jsPath = match[1].replace(/^\.\//, '')
  const js = read(jsPath).replace(/<\/script/gi, '<\\/script')
  const prefix = injected
    ? ''
    : '<script type="application/json" id="media-bundle">' +
      JSON.stringify(mediaBundle) +
      '</script>'
  injected = true
  html = html.replace(match[0], () => prefix + '<script type="module">' + js + '</script>')
}

html = html
  .replaceAll('./mark.svg', inline('mark.svg', 'image/svg+xml'))
  .replaceAll('./favicon-32.png', inline('favicon-32.png', 'image/png'))
  .replaceAll('./apple-touch-icon.png', inline('apple-touch-icon.png', 'image/png'))
  .replace(/<link[^>]*rel="manifest"[^>]*>\s*/g, '')
writeFileSync(outFile, html)
console.log(
  `Offline preview (${outFile}, mode=${mode}, from=${outDir}) ready with ${Object.keys(mediaBundle).length} inline asset(s) and 1 JS chunk.`,
)
