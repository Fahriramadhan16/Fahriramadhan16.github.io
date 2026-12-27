import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  ExternalLink,
  GitBranch,
  Lock,
  MessageCircle,
  Play,
  Sparkles,
} from 'lucide-react'
import { cycle, filterProjectList, projectLink } from '../utils/catalog'
import { resolveMedia } from '../utils/media'
import { ProjectTags } from '../components/ProjectCard'
import type { CatalogMode, MediaItem, Project } from '../types'

export function DetailPage({
  p,
  list,
  active,
  mode,
  enableWhisper,
  zoom,
  onActionTab,
}: {
  p: Project
  list: Project[]
  active: string[]
  mode: CatalogMode
  enableWhisper: boolean
  zoom: (items: MediaItem[], initial: number) => void
  onActionTab: () => void
}) {
  const [index, setIndex] = useState(0)
  const [dir, setDir] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    setIndex(0)
    setDir(0)
  }, [p.slug])

  const filtered = filterProjectList(list, active)
  const currentIdx = filtered.findIndex((item) => item.slug === p.slug)
  const next = currentIdx >= 0 ? filtered[cycle(currentIdx + 1, filtered.length)] : filtered[0]

  const hasMultipleMedia = p.media.length > 1
  const currentMedia = p.media[index] ?? p.media[0]

  const step = (delta: number) => {
    if (!hasMultipleMedia) return
    setDir(delta)
    setIndex((i) => cycle(i + delta, p.media.length))
  }

  return (
    <article className="case">
      <div className="bar crumb">
        <a href={projectLink(active, undefined, mode)} data-back>
          <ArrowLeft size={15} aria-hidden="true" /> Projects
        </a>
        <em>
          {p.groups[0]} <Sparkles size={16} aria-hidden="true" />
        </em>
      </div>

      <section>
        <div className="case-meta-top">
          {p.status === 'demo' ? (
            <span className="status-chip demo">Demo Archive</span>
          ) : p.status === 'draft' ? (
            <span className="status-chip draft">In Development</span>
          ) : (
            <span className="status-chip published">Project Case Study</span>
          )}
          {p.period && <span className="status-chip">{p.period}</span>}
          {p.sampleBadge && <span className="status-chip subtle">{p.sampleBadge}</span>}
        </div>

        <h2>
          {p.name} · {p.title}
        </h2>
        <p className="case-lead">{p.summary}</p>

        <div className="actions">
          {p.slug === 'whisper' && enableWhisper && (
            <button type="button" className="pill bright" onClick={onActionTab}>
              <MessageCircle size={16} aria-hidden="true" />
              Try Whisper preview
            </button>
          )}
          {p.links.map((link) => (
            <a
              key={link.url}
              className={link.kind === 'repo' ? 'pill bright' : 'pill'}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={link.note}
            >
              {link.kind === 'video' ? (
                <Play size={15} aria-hidden="true" />
              ) : link.kind === 'repo' ? (
                <GitBranch size={15} aria-hidden="true" />
              ) : link.status === 'auth-required' || link.status === 'unconfirmed' ? (
                <Lock size={15} aria-hidden="true" />
              ) : (
                <ExternalLink size={15} aria-hidden="true" />
              )}
              <span>{link.label}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ))}
          {currentMedia && (
            <button type="button" className="pill" onClick={() => zoom(p.media, index)}>
              <Expand size={15} aria-hidden="true" />
              Zoom screen
            </button>
          )}
        </div>

        {p.links.some((l) => l.note) && (
          <ul className="link-notes">
            {p.links
              .filter((l) => l.note)
              .map((l) => (
                <li key={l.url}>
                  <strong>{l.label}:</strong> {l.note}
                </li>
              ))}
          </ul>
        )}

        {currentMedia && (
          <div className="media-block">
            <div
              className={'show' + (hasMultipleMedia ? ' multi' : ' single')}
              onKeyDown={(e) => {
                if (!hasMultipleMedia) return
                if (e.key === 'ArrowRight') step(1)
                else if (e.key === 'ArrowLeft') step(-1)
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.button
                  type="button"
                  className="slide"
                  key={currentMedia.id}
                  aria-label={`Enlarge ${currentMedia.caption}`}
                  onClick={() => zoom(p.media, index)}
                  drag={hasMultipleMedia && !reduced ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (!hasMultipleMedia) return
                    if (info.offset.x < -55) step(1)
                    else if (info.offset.x > 55) step(-1)
                  }}
                  initial={reduced ? { opacity: 0 } : { opacity: 0, x: dir >= 0 ? 16 : -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, x: dir >= 0 ? -16 : 16 }}
                  transition={{ duration: 0.2, ease: [0.2, 0.7, 0.25, 1] }}
                >
                  <img
                    src={resolveMedia(currentMedia.src)}
                    alt={currentMedia.alt}
                    width={currentMedia.width}
                    height={currentMedia.height}
                    style={{
                      objectFit:
                        currentMedia.type === 'mockup' || currentMedia.type === 'diagram'
                          ? 'contain'
                          : 'cover',
                    }}
                  />
                  <span className="expand-badge" aria-hidden="true">
                    <Expand size={16} />
                  </span>
                </motion.button>
              </AnimatePresence>

              {hasMultipleMedia && (
                <>
                  <button
                    type="button"
                    aria-label="Previous screen"
                    className="circle prev"
                    data-back
                    onClick={() => step(-1)}
                  >
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next screen"
                    className="circle next"
                    onClick={() => step(1)}
                  >
                    <ChevronRight aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="media-caption">
              <span className="media-caption-text">
                {currentMedia.badge && (
                  <span className="status-chip subtle">{currentMedia.badge}</span>
                )}
                <span>{currentMedia.caption}</span>
              </span>
              {hasMultipleMedia && (
                <span className="counter-mono">
                  {index + 1} / {p.media.length}
                </span>
              )}
            </div>

            {hasMultipleMedia && (
              <div className="dots" role="group" aria-label="Select screen">
                {p.media.map((m, i) => (
                  <button
                    type="button"
                    key={m.id}
                    aria-label={`View screen ${i + 1}: ${m.caption}`}
                    aria-pressed={index === i}
                    onClick={() => {
                      setDir(i >= index ? 1 : -1)
                      setIndex(i)
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <dl>
          <div>
            <dt>Status</dt>
            <dd>{p.status === 'draft' ? 'In Development' : p.status === 'demo' ? 'Demo' : 'Completed'}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{p.role}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{p.year}</dd>
          </div>
        </dl>

        <div className="case-sections">
          <div>
            <h3>Background &amp; overview</h3>
            <p>{p.caseStudy.context}</p>
          </div>

          {(p.caseStudy.problemStatement || p.caseStudy.objectives?.length) && (
            <div className="two-col">
              {p.caseStudy.problemStatement && (
                <div>
                  <h3>Problem statement</h3>
                  <p>{p.caseStudy.problemStatement}</p>
                </div>
              )}
              {p.caseStudy.objectives && p.caseStudy.objectives.length > 0 && (
                <div>
                  <h3>Objectives</h3>
                  <ul>
                    {p.caseStudy.objectives.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div>
            <h3>Key insight &amp; design decisions</h3>
            <p>{p.insight}</p>
            <ul>
              {p.caseStudy.decisions.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {p.caseStudy.keyFeatures && p.caseStudy.keyFeatures.length > 0 && (
            <div>
              <h3>Key features</h3>
              <ul>
                {p.caseStudy.keyFeatures.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="two-col">
            <div>
              <h3>My role</h3>
              <p>{p.caseStudy.myRole}</p>
            </div>
            <div>
              <h3>Scope &amp; boundaries</h3>
              <p>{p.caseStudy.teamBoundary}</p>
            </div>
          </div>

          <div>
            <h3>System workflow</h3>
            <ol>
              {p.caseStudy.systemFlow.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          </div>

          <div>
            <h3>Implementation &amp; technology stack</h3>
            <div className="tech-grid">
              {p.caseStudy.techChoices.map((tc) => (
                <div key={tc.name} className="tech-item">
                  <strong>{tc.name}</strong>
                  <p>{tc.reason}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3>Testing &amp; validation</h3>
            <ul>
              {p.caseStudy.testEvidence.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {p.caseStudy.results && (
            <div>
              <h3>Results</h3>
              <p>{p.caseStudy.results}</p>
            </div>
          )}

          <div className="two-col">
            <div>
              <h3>Limitations</h3>
              <ul>
                {p.caseStudy.limitations.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Future improvement</h3>
              <ul>
                {p.caseStudy.nextSteps.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <ProjectTags p={p} />

        <div className="bar related">
          <a className="pill" data-back href={projectLink(active, undefined, mode)}>
            Back to projects
          </a>
          {next && next.slug !== p.slug && (
            <a className="pill bright" href={projectLink(active, next, mode)}>
              Next: {next.name} <ArrowRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </section>
    </article>
  )
}
