import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { proFilters, profileConfig, siteConfig } from './config/site'
import { projects as proProjects } from './data/projects'
import {
  experiences as proExperiences,
  publishedCertifications,
  reviewDemoCertifications,
} from './data/experience'
import { galleryCategories, galleryItems as proGallery } from './data/gallery'
import { pageLink, projectLink, readRoute } from './utils/catalog'
import { usePreferences } from './hooks/usePreferences'
import { soundService } from './services/audio'
import { ProfileHeader } from './components/ProfileHeader'
import { Navbar } from './components/Navbar'
import { MediaViewer } from './components/MediaViewer'
import { CvModal } from './components/CvModal'
import { ContactModal } from './components/ContactModal'
import { HomePage } from './pages/HomePage'
import { ProjectsPage } from './pages/ProjectsPage'
import { DetailPage } from './pages/DetailPage'
import { GalleryPage } from './pages/GalleryPage'
import { MusicPage } from './pages/MusicPage'
import { ChatPage } from './pages/ChatPage'
import type { CatalogMode, MediaItem } from './types'
import '@fontsource-variable/geist'
import '@fontsource/caveat/latin-500.css'
import './styles/main.css'

type DemoModule = typeof import('./data/demo')
type AdminDemoModule = typeof import('./pages/AdminDemoPage')
type WhisperModalModule = typeof import('./components/WhisperModal')

const APP_MODE = __APP_MODE__
const ENABLE_ADMIN_DEMO = __ENABLE_ADMIN_DEMO__
const ENABLE_WHISPER = __ENABLE_WHISPER__
const ENABLE_CHAT = __ENABLE_CHAT__
const ENABLE_SOUND = __ENABLE_SOUND__
const HAS_PROFILE_PHOTO = __HAS_PROFILE_PHOTO__
const HAS_CV_PDF = __HAS_CV_PDF__

function useOptionalDemoData() {
  const [demoData, setDemoData] = useState<DemoModule | null>(null)
  useEffect(() => {
    if (!ENABLE_ADMIN_DEMO) return
    let active = true
    void import('./data/demo').then((mod) => {
      if (active) setDemoData(mod)
    })
    return () => {
      active = false
    }
  }, [])
  return demoData
}

function useOptionalAdminDemo() {
  const [Comp, setComp] = useState<AdminDemoModule['AdminDemoPage'] | null>(null)
  useEffect(() => {
    if (!ENABLE_ADMIN_DEMO) return
    let active = true
    void import('./pages/AdminDemoPage').then((mod) => {
      if (active) setComp(() => mod.AdminDemoPage)
    })
    return () => {
      active = false
    }
  }, [])
  return Comp
}

function useOptionalWhisperModal() {
  const [Comp, setComp] = useState<WhisperModalModule['WhisperModal'] | null>(null)
  useEffect(() => {
    if (!ENABLE_WHISPER) return
    let active = true
    void import('./components/WhisperModal').then((mod) => {
      if (active) setComp(() => mod.WhisperModal)
    })
    return () => {
      active = false
    }
  }, [])
  return Comp
}

function scrollToSection(top = false) {
  const header = document.querySelector('header')
  window.scrollTo({
    top: top || !header ? 0 : header.offsetHeight,
    behavior: 'instant',
  })
}

function usePrecisionPointer(): boolean {
  const [precise, setPrecise] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setPrecise(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return precise
}

function App() {
  const [playerHost, setPlayerHost] = useState<HTMLDivElement | null>(null)
  const [musicStarted, setMusicStarted] = useState(false)
  useEffect(() => { if (playerHost) setMusicStarted(true) }, [playerHost])
  const demoData = useOptionalDemoData()
  const AdminDemoComp = useOptionalAdminDemo()
  const WhisperComp = useOptionalWhisperModal()
  const prefs = usePreferences()
  const precisePointer = usePrecisionPointer()
  const reduced = useReducedMotion()

  const catalogArgs = {
    proProjects,
    proFilters,
    demoProjects: demoData?.demoProjects,
    demoFilters: demoData?.demoFilters,
    allowDemo: ENABLE_ADMIN_DEMO,
  }

  const [route, setRoute] = useState(() => readRoute(location.hash, catalogArgs))
  const [navigation, setNavigation] = useState(0)
  const [actionOpen, setActionOpen] = useState(ENABLE_WHISPER && route.whisper)
  const [cvOpen, setCvOpen] = useState(false)
  const [photo, setPhoto] = useState<{ items: MediaItem[]; initial: number } | null>(null)
  const lastModeRef = useRef<CatalogMode>(route.mode)

  useEffect(() => {
    if (!demoData) return
    setRoute(readRoute(location.hash, catalogArgs))
  }, [demoData])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onHash = () => {
      const next = readRoute(location.hash, {
        proProjects,
        proFilters,
        demoProjects: demoData?.demoProjects,
        demoFilters: demoData?.demoFilters,
        allowDemo: ENABLE_ADMIN_DEMO,
      })
      setPhoto(null)
      if (ENABLE_WHISPER) setActionOpen(next.whisper)
      setRoute(next)
      setNavigation((i) => i + 1)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [demoData])

  useLayoutEffect(() => {
    const label =
      route.page === 'admin-demo'
        ? 'Admin Demo'
        : route.page === 'chat'
          ? 'Chat'
        : route.detail?.name ??
          (route.page === 'projects' && !location.hash
            ? siteConfig.seo.title
            : `${route.page[0].toUpperCase() + route.page.slice(1)} · ${profileConfig.name}`)
    document.title =
      route.page === 'projects' && !location.hash && !route.detail
        ? siteConfig.seo.title
        : label.includes(profileConfig.name)
          ? label
          : `${label} · ${profileConfig.name}`

    const saved = history.state?.scroll
    if (typeof saved === 'number') {
      window.scrollTo(0, saved)
    } else if (lastModeRef.current !== route.mode) {
      scrollToSection(false)
    } else {
      scrollToSection(route.page === 'home' || !location.hash)
    }
    lastModeRef.current = route.mode

    if (location.hash && !route.whisper) {
      document.querySelector('main')?.focus({ preventScroll: true })
    }
  }, [navigation])

  const activeProjects = route.mode === 'demo' && demoData ? demoData.demoProjects : proProjects
  const activeFilters = route.mode === 'demo' && demoData ? demoData.demoFilters : proFilters
  const activeJourney = route.mode === 'demo' && demoData ? demoData.demoJourney : proExperiences
  const featured =
    route.mode === 'demo'
      ? activeProjects.slice(0, 3)
      : proProjects.filter((p) => p.featured).slice(0, 3)

  const activeGallery = route.mode === 'demo' && demoData ? demoData.demoGallery : proGallery
  const showGallery =
    route.mode === 'demo' || siteConfig.featureFlags.showGalleryInPublic
      ? activeGallery.length > 0
      : false

  const activeCerts =
    ENABLE_ADMIN_DEMO &&
    siteConfig.featureFlags.allowDummyCertificationsInReview &&
    route.mode !== 'demo'
      ? [...publishedCertifications, ...reviewDemoCertifications]
      : publishedCertifications

  function updateFilters(active: string[]) {
    history.replaceState(null, '', projectLink(active, undefined, route.mode))
    setRoute((prev) => ({ ...prev, active }))
  }

  function switchMode(next: CatalogMode) {
    location.hash = pageLink('projects', next)
  }

  const zoom = (items: MediaItem[], initial: number) => setPhoto({ items, initial })
  const openAction = () => setActionOpen(true)
  const mainKey = `${route.mode}:${route.page}:${route.detail?.slug ?? ''}`

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="site"
        onClickCapture={(e) => {
          if (!ENABLE_SOUND) return
          const control = (e.target as Element).closest('button, a, summary')
          if (
            !control ||
            control.hasAttribute('disabled') ||
            control.getAttribute('data-audio-self') === 'true'
          ) {
            return
          }
          const kind = control.hasAttribute('data-back')
            ? 'back'
            : control.getAttribute('data-audio-kind') === 'nav'
              ? 'nav'
              : 'tap'
          soundService.play(kind, { eventTimestamp: e.timeStamp })
        }}
      >
        <button
          type="button"
          className="skip"
          onClick={() => {
            scrollToSection()
            document.querySelector('main')?.focus({ preventScroll: true })
          }}
        >
          Skip to content
        </button>

        <ProfileHeader
          prefs={prefs}
          zoom={zoom}
          demoMode={route.mode === 'demo'}
          demoAvatar={demoData?.demoAvatar}
          hasProfilePhoto={HAS_PROFILE_PHOTO}
          hasCvPdf={HAS_CV_PDF}
          onPreviewCv={() => setCvOpen(true)}
        />

        <Navbar
          page={route.page}
          mode={route.mode}
          showGallery={showGallery}
          enableDemo={ENABLE_ADMIN_DEMO}
          enableWhisper={ENABLE_WHISPER}
          enableSound={ENABLE_SOUND}
          prefs={prefs}
          onActionTab={openAction}
          onSameTabScroll={scrollToSection}
          enableChat={ENABLE_CHAT}
          onChatTab={() => {
            location.hash = '#/chat'
          }}
        />

        {(musicStarted || playerHost) && <MusicPage host={playerHost} />}
      <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={mainKey}
            tabIndex={-1}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: siteConfig.motion.pageOffsetY }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: siteConfig.motion.pageDuration, ease: [0.2, 0.7, 0.25, 1] }}
          >
            {route.page === 'home' ? (
              <HomePage
                featured={featured}
                journeyList={activeJourney}
                certifications={activeCerts}
                mode={route.mode}
                precisePointer={precisePointer}
              />
            ) : route.page === 'gallery' && showGallery ? (
              <GalleryPage items={activeGallery} categories={galleryCategories} zoom={zoom} />
            ) : route.page === 'music' ? (
            <div ref={setPlayerHost} />
          ) : route.page === 'chat' && ENABLE_CHAT ? (
              <ChatPage />
            ) : route.page === 'admin-demo' && ENABLE_ADMIN_DEMO && AdminDemoComp ? (
              <AdminDemoComp
                projects={proProjects}
                galleryItems={proGallery}
                certifications={activeCerts}
                onExit={() => {
                  location.hash = '#/projects'
                }}
              />
            ) : route.detail ? (
              <DetailPage
                p={route.detail}
                list={activeProjects}
                active={route.active}
                mode={route.mode}
                enableWhisper={ENABLE_WHISPER}
                zoom={zoom}
                onActionTab={openAction}
              />
            ) : (
              <ProjectsPage
                list={activeProjects}
                filters={activeFilters}
                active={route.active}
                mode={route.mode}
                enableDemo={ENABLE_ADMIN_DEMO}
                precisePointer={precisePointer}
                onChangeFilters={updateFilters}
                onSwitchMode={ENABLE_ADMIN_DEMO ? switchMode : undefined}
              />
            )}
          </motion.main>
        </AnimatePresence>

        <div className="stripe" />
        <footer className="site-footer">
          <div className="footer-brand">
            <strong>{siteConfig.appName}</strong>
            <span>
              {profileConfig.name} · v{siteConfig.version}
            </span>
            <small>
              {profileConfig.timezone} (UTC+7) ·{' '}
              {APP_MODE === 'production' ? 'Portfolio' : 'Review build (noindex)'}
            </small>
          </div>

          <div className="footer-col">
            <h3>Contact</h3>
            <a href={`mailto:${profileConfig.email}`}>Email</a>
            <a href={profileConfig.github} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight size={12} aria-hidden="true" />
            </a>
            <a href={profileConfig.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </div>

          <div className="footer-col">
            <h3>Index</h3>
            <a href={pageLink('home', route.mode)}>Home</a>
            <a href={pageLink('projects', route.mode)}>Projects</a>
            {showGallery && <a href={pageLink('gallery', route.mode)}>Gallery</a>}
            <a href={pageLink('music', route.mode)}>Music</a>
              {ENABLE_CHAT && <a href={pageLink('chat', route.mode)}>Chat</a>}
            {ENABLE_ADMIN_DEMO && <a href="#/admin-demo">Admin Demo</a>}
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'instant'
                    : 'smooth',
                })
              }
            >
              Back to top ↑
            </button>
          </div>
        </footer>

        <AnimatePresence>
          {actionOpen &&
            (ENABLE_WHISPER && WhisperComp ? (
              <WhisperComp
                allowQaControls={ENABLE_ADMIN_DEMO}
                onOpenAdminDemo={
                  ENABLE_ADMIN_DEMO
                    ? () => {
                        location.hash = '#/admin-demo'
                      }
                    : undefined
                }
                close={() => {
                  setActionOpen(false)
                  if (route.whisper) {
                    history.replaceState(null, '', '#/projects')
                    setRoute(readRoute(location.hash, catalogArgs))
                  }
                }}
              />
            ) : (
              <ContactModal close={() => setActionOpen(false)} />
            ))}
        </AnimatePresence>

        <AnimatePresence>{cvOpen && <CvModal close={() => setCvOpen(false)} />}</AnimatePresence>

        <AnimatePresence>
          {photo && (
            <MediaViewer items={photo.items} initial={photo.initial} close={() => setPhoto(null)} />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
