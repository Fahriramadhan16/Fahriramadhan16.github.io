import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { proFilters, profileConfig, siteConfig } from '../src/config/site.ts'
import { projects } from '../src/data/projects.ts'
import { galleryItems } from '../src/data/gallery.ts'
import { demoAvatar, demoFilters, demoGallery, demoProjects } from '../src/data/demo.ts'
import { INITIAL_SYNTHETIC_MESSAGES } from '../src/data/demoInbox.ts'
import {
  cycle,
  filterProjectList,
  projectLink,
  readRoute,
  sanitizeNotePreview,
  toggleCategory,
  validNote,
  visibleCategories,
} from '../src/utils/catalog.ts'
import { clampVolume, synthesize } from '../src/services/audio.ts'
import { createMockWhisperRepository } from '../src/services/whisper.ts'
import { isChatGmailAddress, isValidChatUsername } from '../src/utils/chat.ts'

const manifest = JSON.parse(readFileSync('scripts/media-manifest.json', 'utf8'))

test('Release version is 1.0.0 across siteConfig and package.json', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
  assert.equal(pkg.version, '1.0.0')
  assert.equal(siteConfig.version, '1.0.0')
})

test('Required production SEO assets, profile photo, and CV PDF exist', () => {
  const required = [
    'public/og-image.png',
    'public/apple-touch-icon.png',
    'public/favicon-32.png',
    'public/site.webmanifest',
    'public/robots.txt',
    'public/sitemap.xml',
    'public/404.html',
    'public/assets/profile/profile-photo.webp',
    'public/assets/documents/CV-M-Fahri-Ramadhan.pdf',
  ]
  for (const file of required) {
    assert(existsSync(file), `Missing required production asset: ${file}`)
  }
  const ogBytes = readFileSync('public/og-image.png')
  assert.equal(ogBytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'og-image.png must be a valid PNG')
})

test('All project mockups, gallery assets, and demo images exist and are valid WebP/SVG', () => {
  const paths = new Set([
    profileConfig.cover,
    profileConfig.frame,
    demoAvatar,
    ...projects.flatMap((p) => p.media.map((m) => m.src)),
    ...galleryItems.map((g) => g.src),
    ...demoProjects.flatMap((p) => p.media.map((m) => m.src)),
    ...demoGallery.map((g) => g.src),
  ])
  for (const rel of paths) {
    const full = 'public/' + rel
    assert(existsSync(full), `Missing asset: ${full}`)
    const data = readFileSync(full)
    if (rel.endsWith('.webp')) {
      assert.equal(data.toString('ascii', 8, 12), 'WEBP', `Invalid WebP header: ${rel}`)
    } else if (rel.endsWith('.svg')) {
      const text = data.toString('utf8')
      assert(text.includes('<svg') && text.includes('</svg>'), `Invalid SVG: ${rel}`)
    }
  }
})

test('Public manifest excludes fictional portrait photo-0.webp and demo work-*.webp files', () => {
  assert(!manifest.public.includes('images/photo-0.webp'))
  assert(manifest.public.every((p) => !p.startsWith('images/work-')))
  for (const p of projects) {
    for (const m of p.media) {
      assert(manifest.public.includes(m.src), `Public manifest missing ${m.src}`)
    }
  }
})

test('Core projects include all 30 mockups and accurate external link statuses', () => {
  const bySlug = new Map(projects.map((p) => [p.slug, p]))
  assert.equal(projects.length, 7)
  assert.equal(bySlug.get('employee-management-system')?.media.length, 5)
  assert.equal(bySlug.get('scholarcomp')?.media.length, 5)
  assert.equal(bySlug.get('industrial-workforce-sql')?.media.length, 5)
  assert.equal(bySlug.get('whisper')?.media.length, 5)
  assert.equal(bySlug.get('mount-dempo-terrain')?.media.length, 4)
  assert.equal(bySlug.get('d-rebook')?.media.length, 3)
  assert.equal(bySlug.get('healthcare-service-quality-dashboard')?.media.length, 3)

  const streamlit = bySlug.get('employee-management-system')?.links.find((l) => l.kind === 'demo')
  assert.equal(streamlit?.status, 'auth-required')
})

test('Professional and demo routes resolve and block admin-demo in production', () => {
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length)
  for (const item of projects) {
    const r = readRoute(projectLink(item.groups, item, 'pro'), {
      proProjects: projects,
      proFilters,
      allowDemo: true,
    })
    assert.equal(r.detail?.slug, item.slug)
    assert.equal(r.mode, 'pro')
    assert.deepEqual(r.active.sort(), [...item.groups].sort())
  }

  // Demo archive preserves original 15 projects and [15, 11, 2, 4] counts
  assert.equal(new Set(demoProjects.map((p) => p.slug)).size, 15)
  assert.deepEqual(
    demoFilters.map((f) => filterProjectList(demoProjects, [f]).length),
    [15, 11, 2, 4],
  )
  assert.equal(filterProjectList(demoProjects, toggleCategory(['AI & Data'], 'Client Work')).length, 12)

  // Production build must block admin-demo and ignore mode=demo
  assert.equal(readRoute('#/admin-demo', { proProjects: projects, proFilters, allowDemo: false }).page, 'projects')
  assert.equal(
    readRoute('#/projects?mode=demo', {
      proProjects: projects,
      proFilters,
      demoProjects,
      demoFilters,
      allowDemo: false,
    }).mode,
    'pro',
  )
  assert.equal(
    readRoute('#/chat', { proProjects: projects, proFilters, allowDemo: false }).page,
    'chat',
  )
})

test('Visible categories compute dynamic counts and hide empty groups', () => {
  const counts = visibleCategories(projects, proFilters)
  assert.equal(counts[0].name, 'All')
  assert.equal(counts[0].count, projects.length)
  assert(counts.every((c) => c.name === 'All' || c.count > 0))
  assert.deepEqual(
    counts.map((c) => c.name),
    ['All', 'Web Development', 'Data Analytics', 'Information Systems', 'Database', 'Geospatial Analysis'],
  )
})

test('Gallery provides 10 diverse items and wraps cleanly', () => {
  assert.equal(galleryItems.length, 10)
  assert.equal(cycle(-1, galleryItems.length), 9)
  assert.equal(cycle(galleryItems.length, galleryItems.length), 0)
  assert.equal(cycle(5, 0), 0)
})

test('Whisper repository handles validation, double-send, retry, search, pagination, read toggle, and delete', async () => {
  assert(!validNote('   \n\t'))
  assert(validNote('Local test note'))
  assert(validNote('x'.repeat(1000)))
  assert(!validNote('x'.repeat(1001)))
  assert.equal(sanitizeNotePreview('  a\r\nb  '), 'a\nb')

  const repo = createMockWhisperRepository(20, INITIAL_SYNTHETIC_MESSAGES)
  assert.equal((await repo.sendNote('   ')).ok, false)

  const [first, dup] = await Promise.all([repo.sendNote('One'), repo.sendNote('Two')])
  assert.equal(first.ok, true)
  assert.equal(dup.ok, false)
  if (!dup.ok) assert.equal(dup.code, 'IN_FLIGHT')

  assert.equal((await repo.sendNote('Retry me', { simulateFailure: true })).ok, false)
  assert.equal((await repo.sendNote('Retry me', { simulateFailure: false })).ok, true)

  const p1 = await repo.listInbox({ page: 1, pageSize: 4, filter: 'all' })
  assert.equal(p1.allTotal, 7)
  assert.equal(p1.totalPages, 2)
  assert.equal((await repo.listInbox({ page: 1, pageSize: 10, filter: 'all', search: 'Mount Dempo' })).total, 1)

  await assert.rejects(() => repo.listInbox({ page: 1, pageSize: 4, filter: 'all', simulateFailure: true }))

  assert.equal(await repo.setReadStatus('syn-001', true), true)
  assert.equal((await repo.listInbox({ page: 1, pageSize: 4, filter: 'all' })).unreadCount, p1.unreadCount - 1)
  assert.equal(await repo.deleteMessage('syn-007'), true)
  assert.equal((await repo.listInbox({ page: 1, pageSize: 4, filter: 'all' })).allTotal, 6)
})

test('Social links match verified profile and no phone number leaks in source config', () => {
  assert.equal(new URL(profileConfig.github).href, 'https://github.com/Fahriramadhan16')
  assert.equal(
    new URL(profileConfig.linkedin).href,
    'https://www.linkedin.com/in/muhammad-fahri-ramadhan-024b1029b/',
  )
  assert.equal(profileConfig.email, 'ramadhanfahri329@gmail.com')
  assert(!JSON.stringify(profileConfig).includes('877 7665 0252'))
})

test('Chat registration validates exact Gmail domains and reserved usernames', () => {
  assert.equal(isChatGmailAddress('Person@gmail.com'), true)
  assert.equal(isChatGmailAddress('person@sub.gmail.com'), false)
  assert.equal(isChatGmailAddress('person@gmail.com.evil'), false)
  assert.equal(isChatGmailAddress('person@notgmail.com'), false)
  assert.equal(isChatGmailAddress('person@fake@gmail.com'), false)
  assert.equal(isValidChatUsername('visitor_12'), true)
  assert.equal(isValidChatUsername('ab'), false)
  assert.equal(isValidChatUsername('fahri'), false)
  assert.equal(isValidChatUsername('bad-name'), false)
})

test('All 9 synthesized UI sounds are short, unclipped, distinct, and volume clamps safely', () => {
  const kinds = ['tap', 'nav', 'switch', 'back', 'modalOpen', 'modalClose', 'copy', 'success', 'error']
  for (const rate of [44100, 48000]) {
    const tracks = kinds.map((k) => synthesize(rate, k))
    for (const wave of tracks) {
      const peak = Math.max(...wave.map(Math.abs))
      assert(peak > 0.05 && peak < 0.9, `Peak out of range: ${peak}`)
      assert(wave.length / rate < 0.11, `Sound too long: ${wave.length / rate}s`)
      assert(Math.abs(wave.at(-1)) < 0.005, 'Tail must settle near zero')
    }
    assert.notDeepEqual(tracks[0], tracks[1])
    assert.notDeepEqual(tracks[4], tracks[5])
    assert.notDeepEqual(tracks[6], tracks[8])
  }
  assert.equal(clampVolume(-1), 0)
  assert.equal(clampVolume(2), 1)
  assert.equal(clampVolume(0.3), 0.3)
  assert.equal(clampVolume(Number.NaN), 0.3)
})
