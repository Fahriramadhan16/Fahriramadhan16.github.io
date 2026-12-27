import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react'
import { profileConfig } from '../config/site'
import { soundService } from '../services/audio'
import { Modal } from './MediaViewer'

export function ContactModal({ close }: { close: () => void }) {
  const [copied, setCopied] = useState(false)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2400)
    return () => clearTimeout(id)
  }, [copied])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profileConfig.email)
      setCopied(true)
      soundService.play('copy')
    } catch {
      soundService.play('error')
    }
  }

  return (
    <Modal label="Contact" close={close}>
      <div className="contact-sheet">
        <p className="muted-copy">
          Reach out directly for entry-level opportunities, internships, or project discussions in
          information systems, data analytics, web development, and IT operations.
        </p>

        <div className="contact-grid">
          <a className="contact-card primary" href={`mailto:${profileConfig.email}`}>
            <Mail size={18} aria-hidden="true" />
            <div>
              <strong>Send Email</strong>
              <small>{profileConfig.email}</small>
            </div>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="contact-card"
            data-audio-self="true"
            onClick={() => void copyEmail()}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="ok"
                  initial={reduced ? false : { scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="inline-icon"
                >
                  <Check size={18} aria-hidden="true" />
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={reduced ? false : { scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="inline-icon"
                >
                  <Copy size={18} aria-hidden="true" />
                </motion.span>
              )}
            </AnimatePresence>
            <div>
              <strong>{copied ? 'Email Copied' : 'Copy Email'}</strong>
              <small>{copied ? 'Ready to paste into your email client' : 'Copies address to clipboard'}</small>
            </div>
          </button>

          <a
            className="contact-card"
            href={profileConfig.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin size={18} aria-hidden="true" />
            <div>
              <strong>Connect on LinkedIn</strong>
              <small>Professional profile &amp; updates</small>
            </div>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>

          <a
            className="contact-card"
            href={profileConfig.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github size={18} aria-hidden="true" />
            <div>
              <strong>Visit GitHub</strong>
              <small>github.com/Fahriramadhan16</small>
            </div>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </Modal>
  )
}
