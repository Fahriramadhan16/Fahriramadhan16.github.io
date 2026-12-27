import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Eye,
  Github,
  Linkedin,
  Mail,
  Moon,
  Sun,
} from 'lucide-react'
import { profileConfig, siteConfig } from '../config/site'
import { resolveAssetUrl, resolveMedia } from '../utils/media'
import { soundService } from '../services/audio'
import type { PreferencesControls } from '../hooks/usePreferences'
import type { MediaItem } from '../types'

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: profileConfig.timezone,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function Clock() {
  const [now, setNow] = useState(() => new Date())
  const reduced = useReducedMotion()

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <time
      dateTime={now.toISOString()}
      aria-label={`Local time in ${profileConfig.shortLocation} (WIB)`}
      title={`Current time in ${profileConfig.shortLocation} (WIB)`}
    >
      <span aria-hidden="true" className="clock-digits">
        {timeFmt
          .format(now)
          .split('')
          .map((digit, i) => (
            <span key={i} className="digit-slot">
              {reduced ? (
                <span>{digit}</span>
              ) : (
                <motion.span
                  key={digit}
                  initial={{ y: 7, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.2, ease: [0.2, 0.7, 0.25, 1] }}
                >
                  {digit}
                </motion.span>
              )}
            </span>
          ))}
        <span className="clock-zone"> WIB</span>
      </span>
    </time>
  )
}

export function ProfileHeader({
  prefs,
  zoom,
  demoMode,
  demoAvatar,
  hasProfilePhoto,
  hasCvPdf,
  onPreviewCv,
}: {
  prefs: PreferencesControls
  zoom: (items: MediaItem[], initial: number) => void
  demoMode: boolean
  demoAvatar?: string
  hasProfilePhoto: boolean
  hasCvPdf: boolean
  onPreviewCv: () => void
}) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>('idle')
  const [imgFailed, setImgFailed] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (copyStatus !== 'idle') {
      const id = setTimeout(() => setCopyStatus('idle'), 2600)
      return () => clearTimeout(id)
    }
  }, [copyStatus])

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(profileConfig.email)
      setCopyStatus('copied')
      soundService.play('copy')
    } catch {
      const label = document.getElementById('address')
      if (label) {
        const range = document.createRange()
        range.selectNodeContents(label)
        const sel = getSelection()
        sel?.removeAllRanges()
        sel?.addRange(range)
      }
      setCopyStatus('fallback')
    }
  }

  const avatarSrc =
    demoMode && demoAvatar
      ? demoAvatar
      : hasProfilePhoto && !imgFailed
        ? profileConfig.profilePhotoPath
        : undefined

  const avatarAlt = demoMode
    ? 'Fictional sample portrait (v0.1.0 demo archive)'
    : `${profileConfig.name} profile portrait`

  const statusText =
    copyStatus === 'copied'
      ? 'Email copied'
      : copyStatus === 'fallback'
        ? 'Select & copy'
        : ''

  return (
    <header>
      <div className="topbar">
        <span className="topbar-loc">{profileConfig.shortLocation}</span>
        <b aria-hidden="true">·</b>
        <Clock />
        <button
          type="button"
          role="switch"
          aria-label="Light mode"
          aria-checked={prefs.light}
          data-audio-self="true"
          onClick={prefs.toggleTheme}
          className="toggle theme"
          title="Switch light / dark theme"
        >
          <Sun aria-hidden="true" />
          <Moon aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        className="banner"
        aria-label="Enlarge coastal cover illustration"
        onClick={() =>
          zoom(
            [
              {
                id: 'banner',
                src: profileConfig.cover,
                alt: profileConfig.coverAlt,
                caption: 'Illustrative coastal cover',
                width: 2172,
                height: 724,
                type: 'concept',
                isDummy: true,
              },
            ],
            0,
          )
        }
      >
        <img
          src={resolveMedia(profileConfig.cover)}
          alt={profileConfig.coverAlt}
          width={2172}
          height={724}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
        />
      </button>

      <div className="bio">
        {avatarSrc ? (
          <motion.button
            type="button"
            className="avatar"
            whileHover={reduced ? undefined : { scale: 1.045, rotate: -2 }}
            whileTap={reduced ? undefined : { scale: siteConfig.motion.cardTapScale }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.25, 1] }}
            aria-label={demoMode ? 'View sample portrait' : 'Enlarge profile photo'}
            onClick={() =>
              zoom(
                [
                  {
                    id: 'avatar',
                    src: avatarSrc,
                    alt: avatarAlt,
                    caption: demoMode ? 'Sample portrait (fictional · demo mode)' : profileConfig.name,
                    width: 1000,
                    height: 1000,
                    type: demoMode ? 'concept' : 'photo',
                    isDummy: demoMode,
                  },
                ],
                0,
              )
            }
          >
            <img
              src={resolveMedia(avatarSrc)}
              alt={avatarAlt}
              width={104}
              height={104}
              onError={() => setImgFailed(true)}
            />
          </motion.button>
        ) : (
          <div
            className="avatar monogram"
            role="img"
            aria-label={`${profileConfig.name} monogram — profile photo fallback`}
          >
            <span>{profileConfig.monogram}</span>
          </div>
        )}

        <div className="name-row">
          <h1>{profileConfig.name}</h1>
          {demoMode && <span className="status-chip demo">Demo Archive</span>}
        </div>

        <p className="role">
          {profileConfig.headline} · {profileConfig.education} · GPA {profileConfig.gpa}
        </p>

        <p className="intro">
          {demoMode ? (
            <>
              I like to find the <mark>small things that take time</mark> in someone’s day and
              figure out how to <em className="wave">make them easier</em>. Sometimes that means a
              clearer <em className="ring">chart</em>, sometimes a{' '}
              <em className="underline">better workflow</em>, and sometimes a little{' '}
              <em className="frame">software</em> built around{' '}
              <em className="pencil">real people</em>.
            </>
          ) : (
            <>
              I’m an <mark>Informatics Management graduate</mark> from Universitas Sriwijaya with
              experience in <em className="underline">data validation</em>, dashboard development,
              and web-based <em className="wave">information systems</em>. I enjoy turning
              operational challenges into practical <em className="ring">digital solutions</em>{' '}
              supporting business processes and{' '}
              <em className="frame">industrial operations</em>.
            </>
          )}
        </p>

        <div className="contacts">
          <div className="mail-group">
            <button
              type="button"
              onClick={copyAddress}
              data-audio-self="true"
              className="pill mail"
              title="Copy email address"
            >
              <span id="address">{profileConfig.email}</span>
              {copyStatus === 'copied' ? (
                <motion.span
                  key="check"
                  initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-icon"
                >
                  <Check aria-hidden="true" />
                </motion.span>
              ) : (
                <Copy aria-hidden="true" />
              )}
              <span aria-live="polite" className={copyStatus === 'idle' ? 'sr' : 'hint'}>
                {statusText}
              </span>
            </button>
            <a
              className="pill mailto-btn"
              href={`mailto:${profileConfig.email}`}
              aria-label={`Send email to ${profileConfig.email}`}
              title="Open email client"
            >
              <Mail aria-hidden="true" />
            </a>
          </div>

          <a
            className="pill social"
            href={profileConfig.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github aria-hidden="true" />
            <span>GitHub</span>
          </a>

          <a
            className="pill social linkedin"
            href={profileConfig.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin aria-hidden="true" />
            <span>LinkedIn</span>
            <ArrowUpRight aria-hidden="true" />
          </a>

          {hasCvPdf && !demoMode && (
            <>
              <button
                type="button"
                className="pill social"
                onClick={onPreviewCv}
                aria-haspopup="dialog"
              >
                <Eye aria-hidden="true" />
                <span>Preview CV</span>
              </button>
              <a
                className="pill social"
                href={resolveAssetUrl(profileConfig.cvPdfPath)}
                download={profileConfig.cvFileName}
              >
                <Download aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
