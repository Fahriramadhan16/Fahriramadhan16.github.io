import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { AlertCircle, Loader2, Mail, RotateCcw } from 'lucide-react'
import { noteLimit, sanitizeNotePreview, validNote } from '../utils/catalog'
import { defaultWhisperRepository } from '../services/whisper'
import { soundService } from '../services/audio'
import { Modal } from './MediaViewer'

export function WhisperModal({
  close,
  allowQaControls = false,
  onOpenAdminDemo,
}: {
  close: () => void
  allowQaControls?: boolean
  onOpenAdminDemo?: () => void
}) {
  const [value, setValue] = useState('')
  const [stage, setStage] = useState<'write' | 'review' | 'sending' | 'error' | 'done'>('write')
  const [feedback, setFeedback] = useState('')
  const [simulateError, setSimulateError] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (stage === 'write') field.current?.focus()
  }, [stage])

  function handleClose() {
    setValue('')
    close()
  }

  async function handleSend() {
    if (stage === 'sending') return
    if (!validNote(value)) {
      setFeedback(`Please enter between 1 and ${noteLimit} characters.`)
      setStage('error')
      soundService.play('error')
      return
    }
    setStage('sending')
    setFeedback('')
    const res = await defaultWhisperRepository.sendNote(value, {
      simulateFailure: allowQaControls && simulateError,
    })
    if (res.ok) {
      setValue('')
      setFeedback(res.message)
      setStage('done')
      soundService.play('success')
    } else {
      setFeedback(res.message)
      setStage('error')
      soundService.play('error')
    }
  }

  return (
    <Modal label="Whisper (Local Preview)" close={handleClose}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          className="letter"
          key={stage}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {stage === 'done' ? (
            <div className="whisper-state">
              <Mail size={30} aria-hidden="true" />
              <h3>Preview complete</h3>
              <p>
                {feedback ||
                  'No message was sent, logged, or stored. Your draft has been cleared from memory.'}
              </p>
              <div className="actions">
                <button
                  type="button"
                  className="pill bright"
                  onClick={() => {
                    setFeedback('')
                    setStage('write')
                  }}
                >
                  Write another
                </button>
                <button type="button" className="pill" data-back onClick={handleClose}>
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="whisper-banner">
                <strong>Simulation only</strong> · Draft stays in memory and clears when closed.
                Nothing is sent over the network or saved to storage.
              </div>

              {stage === 'write' && (
                <textarea
                  ref={field}
                  aria-label="Your anonymous note"
                  maxLength={noteLimit}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Write a short note to preview the Whisper flow..."
                />
              )}

              {(stage === 'review' || stage === 'sending' || stage === 'error') && (
                <div className="note" role="region" aria-label="Note preview">
                  {sanitizeNotePreview(value)}
                </div>
              )}

              {stage === 'error' && (
                <div className="whisper-error" role="alert">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span>{feedback}</span>
                </div>
              )}

              {allowQaControls && (stage === 'review' || stage === 'error') && (
                <label className="qa-check">
                  <input
                    type="checkbox"
                    checked={simulateError}
                    onChange={(e) => setSimulateError(e.target.checked)}
                  />
                  <span>QA: simulate network failure to test retry flow</span>
                </label>
              )}

              <div className="bar whisper-actions">
                {stage === 'write' ? (
                  <>
                    <small aria-live="polite">
                      {value.length} / {noteLimit}
                    </small>
                    <button
                      type="button"
                      className="pill bright"
                      disabled={!validNote(value)}
                      onClick={() => setStage('review')}
                    >
                      Review note
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="pill"
                      data-back
                      disabled={stage === 'sending'}
                      onClick={() => setStage('write')}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="pill bright"
                      data-audio-self="true"
                      disabled={stage === 'sending'}
                      onClick={() => void handleSend()}
                    >
                      {stage === 'sending' ? (
                        <>
                          <Loader2 size={15} className="spin" aria-hidden="true" /> Simulating...
                        </>
                      ) : stage === 'error' ? (
                        <>
                          <RotateCcw size={15} aria-hidden="true" /> Retry simulation
                        </>
                      ) : (
                        'Simulate send'
                      )}
                    </button>
                  </>
                )}
              </div>

              {allowQaControls && onOpenAdminDemo && stage === 'write' && (
                <button
                  type="button"
                  className="admin-link-inline"
                  onClick={() => {
                    handleClose()
                    onOpenAdminDemo()
                  }}
                >
                  Open isolated Admin Demo (synthetic inbox) →
                </button>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </Modal>
  )
}
