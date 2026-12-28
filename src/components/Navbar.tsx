import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import {
  AudioLines,
  ChevronDown,
  FolderClosed,
  Music2,
  House,
  Image as GalleryIcon,
  Mail,
  MessageCircle,
  MessageCircleMore,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { siteConfig } from '../config/site'
import { pageLink } from '../utils/catalog'
import type { CatalogMode } from '../types'
import type { PreferencesControls } from '../hooks/usePreferences'

const ICONS = {
  home: House,
  projects: FolderClosed,
  gallery: GalleryIcon,
  music: Music2,
} as const

export function Navbar({
  page,
  mode,
  showGallery,
  enableDemo,
  enableWhisper,
  enableSound,
  prefs,
  onActionTab,
  onSameTabScroll,
  enableChat = true,
  onChatTab,
}: {
  page: string
  mode: CatalogMode
  showGallery: boolean
  enableDemo: boolean
  enableWhisper: boolean
  enableSound: boolean
  prefs: PreferencesControls
  onActionTab: () => void
  onSameTabScroll: (top: boolean) => void
  enableChat?: boolean
  onChatTab?: () => void
}) {
  const [open, setOpen] = useState(false)
  const group = useRef<HTMLDivElement>(null)
  const gear = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const onOutside = (e: Event) => {
      if (!group.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        gear.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const navPages = siteConfig.navItems.filter((item) => item.id !== 'gallery' || showGallery)
  const totalCols = navPages.length + (enableChat ? 3 : 2)
  const pct = Math.round(prefs.volume * 100)
  const actionLabel = enableWhisper ? 'Whisper' : 'Contact'

  return (
    <nav
      aria-label="Main navigation"
      style={{ gridTemplateColumns: `repeat(${totalCols}, minmax(0, 1fr))` }}
    >
      {navPages.map(({ id, label }) => {
        const Icon = ICONS[id]
        const active = page === id
        return (
          <a
            key={id}
            aria-current={active ? 'page' : undefined}
            aria-label={label}
            className="tab"
            href={pageLink(id, mode)}
            data-audio-kind="nav"
            onClick={() => {
              setOpen(false)
              if (active) onSameTabScroll(id === 'home')
            }}
          >
            <Icon aria-hidden="true" />
            <span>
              <b>{label}</b>
            </span>
            {active && (
              <motion.i
                layoutId="nav-active-tab"
                className="tab-indicator"
                transition={reduced ? { duration: 0 } : siteConfig.motion.navSpring}
              />
            )}
          </a>
        )
      })}

      {enableChat && (
        <button
          type="button"
          className={'tab' + (page === 'chat' ? ' active' : '')}
          onClick={() => {
            setOpen(false)
            onChatTab?.()
          }}
          aria-label="Chat"
          aria-current={page === 'chat' ? 'page' : undefined}
        >
          <MessageCircleMore aria-hidden="true" />
          <span><b>Chat</b></span>
          {page === 'chat' && (
            <motion.i
              layoutId="nav-active-tab"
              className="tab-indicator"
              transition={reduced ? { duration: 0 } : siteConfig.motion.navSpring}
            />
          )}
        </button>
      )}

      <button
        type="button"
        className="tab"
        onClick={() => {
          setOpen(false)
          onActionTab()
        }}
        aria-label={actionLabel}
        aria-haspopup="dialog"
      >
        {enableWhisper ? (
          <MessageCircle aria-hidden="true" />
        ) : (
          <Mail aria-hidden="true" />
        )}
        <span>
          <b>{actionLabel}</b>
        </span>
      </button>

      <div className="gear" ref={group}>
        <button
          ref={gear}
          type="button"
          className="tab"
          aria-label="Settings"
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((v) => !v)}
        >
          <Settings aria-hidden="true" />
          <span>
            <b>Settings</b>
          </span>
          <ChevronDown size={14} aria-hidden="true" />
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              className="preferences"
              role="region"
              aria-label="Display and sound settings"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
              transition={{ duration: 0.16, ease: [0.2, 0.7, 0.25, 1] }}
            >
              {enableSound && (
                <>
                  <div>
                    <span>Sound Effects</span>
                    <button
                      type="button"
                      role="switch"
                      aria-label="Sound effects"
                      aria-checked={prefs.sound}
                      data-audio-self="true"
                      onClick={prefs.toggleSound}
                      className="toggle audio"
                    >
                      <AudioLines aria-hidden="true" />
                      <VolumeX aria-hidden="true" />
                    </button>
                  </div>

                  <div className="volume-row">
                    <label htmlFor="sound-volume" className="volume-label">
                      <Volume2 size={15} aria-hidden="true" />
                      <span>Volume</span>
                      <span className="volume-pct">{prefs.sound ? `${pct}%` : 'Muted'}</span>
                    </label>
                    <input
                      id="sound-volume"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={prefs.volume}
                      disabled={!prefs.sound}
                      data-audio-self="true"
                      onChange={(e) => prefs.setVolume(Number(e.target.value))}
                      aria-label="Interface sound volume"
                      className="volume-slider"
                    />
                  </div>

                  <div className="pref-actions">
                    <button
                      type="button"
                      className="pill pref-btn"
                      data-audio-self="true"
                      onClick={prefs.testSound}
                    >
                      <Volume2 size={14} aria-hidden="true" /> Test Sound
                    </button>
                    <button
                      type="button"
                      className="pill pref-btn"
                      data-audio-self="true"
                      onClick={prefs.resetPreferences}
                      title="Reset theme and sound preferences to defaults"
                    >
                      <RotateCcw size={14} aria-hidden="true" /> Reset
                    </button>
                  </div>
                </>
              )}

              <div>
                <span>Theme</span>
                <button
                  type="button"
                  role="switch"
                  aria-label="Light mode"
                  aria-checked={prefs.light}
                  data-audio-self="true"
                  onClick={prefs.toggleTheme}
                  className="toggle theme"
                >
                  <Sun aria-hidden="true" />
                  <Moon aria-hidden="true" />
                </button>
              </div>

              {enableDemo && (
                <div className="pref-meta">
                  <a
                    href={mode === 'demo' ? '#/projects' : '#/projects?mode=demo'}
                    onClick={() => setOpen(false)}
                    className="pref-link"
                  >
                    {mode === 'demo' ? 'Switch to Professional view' : 'Open Demo Archive'}
                  </a>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
