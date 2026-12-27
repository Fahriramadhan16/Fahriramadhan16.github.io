import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react'
import { siteConfig } from '../config/site'
import { cycle } from '../utils/catalog'
import { resolveMedia } from '../utils/media'
import { soundService } from '../services/audio'
import type { MediaItem } from '../types'

export function Modal({
  label,
  children,
  close,
  wide = false,
}: {
  label: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    triggerRef.current = document.activeElement as HTMLElement | null
    const el = ref.current!
    const prevOverflow = document.body.style.overflow
    el.showModal()
    document.body.style.overflow = 'hidden'
    soundService.play('modalOpen')
    return () => {
      if (el.open) el.close()
      document.body.style.overflow = prevOverflow
      triggerRef.current?.focus({ preventScroll: true })
    }
  }, [])

  function handleClose() {
    soundService.play('modalClose')
    close()
  }

  return (
    <dialog
      className={wide ? 'wide' : 'composer'}
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        handleClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <motion.div
        className="dialog-body"
        initial={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, scale: siteConfig.motion.modalInitialScale, y: 5 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, scale: siteConfig.motion.modalInitialScale, y: 3 }
        }
        transition={{ duration: siteConfig.motion.modalDuration, ease: [0.2, 0.7, 0.25, 1] }}
      >
        <div className="bar dialog-header">
          <h2>{label}</h2>
          <button
            type="button"
            className="circle"
            data-audio-self="true"
            onClick={handleClose}
            aria-label="Close dialog"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        {children}
      </motion.div>
    </dialog>
  )
}

export function MediaViewer({
  items,
  initial,
  close,
}: {
  items: MediaItem[]
  initial: number
  close: () => void
}) {
  const [idx, setIdx] = useState(initial)
  const [dir, setDir] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const reduced = useReducedMotion()

  const move = (delta: number) => {
    if (items.length <= 1) return
    setZoomed(false)
    setLoaded(false)
    setDir(delta)
    setIdx((i) => cycle(i + delta, items.length))
    soundService.play(delta < 0 ? 'back' : 'tap')
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (items.length > 1 && e.key === 'ArrowRight') move(1)
      else if (items.length > 1 && e.key === 'ArrowLeft') move(-1)
      else if (e.key === '+' || e.key === '=') setZoomed(true)
      else if (e.key === '-' || e.key === '0') setZoomed(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [items.length])

  const current = items[idx]

  return (
    <Modal wide label={current.caption} close={close}>
      <div className={'viewer-stage' + (zoomed ? ' zoomed' : '')}>
        {!loaded && <div className="skeleton viewer-skeleton" aria-hidden="true" />}
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            className={'large' + (zoomed ? ' is-zoomed' : '')}
            key={current.id + ':' + idx}
            src={resolveMedia(current.src)}
            alt={current.alt}
            width={current.width}
            height={current.height}
            onLoad={() => setLoaded(true)}
            onClick={() => setZoomed((z) => !z)}
            drag={items.length > 1 && !zoomed && !reduced ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            onDragEnd={(_, info) => {
              if (items.length <= 1 || zoomed) return
              if (info.offset.x < -55 || info.velocity.x < -300) move(1)
              else if (info.offset.x > 55 || info.velocity.x > 300) move(-1)
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir >= 0 ? 18 : -18 }}
            animate={{ opacity: 1, x: 0, scale: zoomed ? 1.7 : 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir >= 0 ? -18 : 18 }}
            transition={{ duration: 0.2, ease: [0.2, 0.7, 0.25, 1] }}
          />
        </AnimatePresence>
      </div>

      <div className="bar viewer-footer">
        <span className="viewer-note">
          {current.isDummy ? 'Illustrative / synthetic visual · ' : ''}
          {current.alt}
        </span>
        <button
          type="button"
          className="pill"
          data-audio-self="true"
          onClick={() => {
            setZoomed((z) => !z)
            soundService.play('tap')
          }}
          aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
        >
          {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
          <span>{zoomed ? '1×' : 'Zoom'}</span>
        </button>
      </div>

      {items.length > 1 && (
        <div className="bar viewer-nav">
          <button
            type="button"
            className="circle"
            data-audio-self="true"
            onClick={() => move(-1)}
            aria-label="Previous image"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <span aria-live="polite">
            {idx + 1} / {items.length}
          </span>
          <button
            type="button"
            className="circle"
            data-audio-self="true"
            onClick={() => move(1)}
            aria-label="Next image"
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </Modal>
  )
}
