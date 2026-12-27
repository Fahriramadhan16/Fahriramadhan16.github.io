import { defineConfig } from 'vite'
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const appMode = process.env.VITE_APP_MODE === 'review' ? 'review' : 'production'
const isProd = appMode === 'production'
const enableAdminDemo =
  process.env.VITE_ENABLE_ADMIN_DEMO !== undefined
    ? process.env.VITE_ENABLE_ADMIN_DEMO === 'true'
    : !isProd
const enableWhisper =
  process.env.VITE_ENABLE_WHISPER !== undefined
    ? process.env.VITE_ENABLE_WHISPER === 'true'
    : !isProd
const enableChat = process.env.VITE_ENABLE_CHAT !== 'false'
const enableSound = process.env.VITE_ENABLE_SOUND !== 'false'

const basePath = process.env.VITE_BASE_PATH ?? (isProd ? '/' : './')
const outDir = process.env.VITE_OUT_DIR ?? (isProd ? 'dist' : 'dist-review')
const singleChunk = process.env.VITE_INLINE_CHUNKS === 'true' || basePath === './'
const robotsValue = isProd ? 'index,follow' : 'noindex,nofollow'

const hasProfilePhoto = existsSync(resolve('public/assets/profile/profile-photo.webp'))
const hasCvPdf = existsSync(resolve('public/assets/documents/CV-M-Fahri-Ramadhan.pdf'))

function htmlEnvPlugin() {
  return {
    name: 'inject-robots-meta',
    transformIndexHtml: {
      order: 'pre' as const,
      handler(html: string) {
        return html.replace('%VITE_ROBOTS%', robotsValue)
      },
    },
  }
}

function prunePublicImages() {
  return {
    name: 'prune-public-images',
    apply: 'build' as const,
    closeBundle() {
      if (!isProd) return
      const manifest = JSON.parse(readFileSync(resolve('scripts/media-manifest.json'), 'utf8')) as {
        public: string[]
      }
      const allow = new Set(manifest.public)
      const dir = resolve(outDir, 'images')
      try {
        const removed: string[] = []
        for (const file of readdirSync(dir)) {
          if (!allow.has('images/' + file)) {
            rmSync(resolve(dir, file), { force: true })
            removed.push(file)
          }
        }
        writeFileSync(
          resolve(outDir, 'media-manifest.json'),
          JSON.stringify({ mode: appMode, files: [...allow].sort() }, null, 2),
        )
        console.log(`Pruned ${removed.length} demo/unused images from ${outDir}/images.`)
      } catch {
        // Ignore missing directory
      }
    },
  }
}

export default defineConfig({
  base: basePath,
  define: {
    __APP_MODE__: JSON.stringify(appMode),
    __ENABLE_ADMIN_DEMO__: JSON.stringify(enableAdminDemo),
    __ENABLE_WHISPER__: JSON.stringify(enableWhisper),
    __ENABLE_CHAT__: JSON.stringify(enableChat),
    __ENABLE_SOUND__: JSON.stringify(enableSound),
    __HAS_PROFILE_PHOTO__: JSON.stringify(hasProfilePhoto),
    __HAS_CV_PDF__: JSON.stringify(hasCvPdf),
  },
  build: {
    outDir,
    target: 'es2022',
    modulePreload: false,
    cssCodeSplit: false,
    sourcemap: false,
    chunkSizeWarningLimit: 650,
    rollupOptions: singleChunk
      ? {
          output: {
            inlineDynamicImports: true,
          },
        }
      : undefined,
  },
  esbuild: {
    legalComments: 'none',
  },
  plugins: [htmlEnvPlugin(), prunePublicImages()],
})
