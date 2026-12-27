import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { profileConfig, siteConfig } from '../config/site'
import { projectLink } from '../utils/catalog'
import { resolveMedia } from '../utils/media'
import type { CatalogMode, Project } from '../types'

export function ProjectTags({ p }: { p: Project }) {
  return (
    <ul className="tags" aria-label="Technologies">
      {p.tags.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  )
}

export function ProjectCard({
  p,
  index,
  active,
  mode,
  precisePointer,
}: {
  p: Project
  index: number
  active: string[]
  mode: CatalogMode
  precisePointer: boolean
}) {
  const reduced = useReducedMotion()
  const coverMedia = p.media[0]
  const delay = reduced ? 0 : Math.min(index * siteConfig.motion.staggerStep, siteConfig.motion.staggerCap)

  return (
    <motion.article
      layout={!reduced}
      className="card"
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={
        reduced
          ? { opacity: 0, transition: { duration: 0.08 } }
          : { opacity: 0, scale: 0.97, transition: { duration: 0.14, delay: 0 } }
      }
      transition={{
        layout: reduced ? { duration: 0 } : { duration: 0.25, ease: [0.2, 0.7, 0.25, 1] },
        opacity: { duration: 0.2, delay },
        y: { duration: 0.24, delay, ease: [0.2, 0.7, 0.25, 1] },
      }}
    >
      <motion.a
        href={projectLink(active, p, mode)}
        onClick={() => history.replaceState({ ...history.state, scroll: window.scrollY }, '')}
        aria-label={`Details on ${p.name}`}
        whileHover={precisePointer && !reduced ? { y: siteConfig.motion.cardHoverY } : undefined}
        whileTap={reduced ? undefined : { scale: siteConfig.motion.cardTapScale }}
        transition={{ duration: 0.14, ease: [0.2, 0.7, 0.25, 1] }}
      >
        <div
          className="cover"
          style={{ backgroundImage: `url(${resolveMedia(profileConfig.frame)})` }}
        >
          {coverMedia && (
            <img
              src={resolveMedia(coverMedia.src)}
              width={coverMedia.width}
              height={coverMedia.height}
              loading={index > 5 ? 'lazy' : 'eager'}
              decoding="async"
              alt=""
            />
          )}
          {p.media.length > 1 ? (
            <span className="cover-badge">{p.media.length} screens</span>
          ) : p.status === 'demo' ? (
            <span className="cover-badge">Demo</span>
          ) : null}
        </div>
        <div className="description">
          <h3>{p.name}</h3>
          <p>{p.summary}</p>
          <ProjectTags p={p} />
          <span className="pill bright details">
            Details <ArrowRight size={13} aria-hidden="true" />
          </span>
        </div>
      </motion.a>
    </motion.article>
  )
}
