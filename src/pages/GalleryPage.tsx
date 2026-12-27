import { useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { resolveMedia } from '../utils/media'
import type { GalleryCategory, GalleryItem, MediaItem } from '../types'

function GalleryTile({
  item,
  index,
  onOpen,
}: {
  item: GalleryItem
  index: number
  onOpen: () => void
}) {
  const [loaded, setLoaded] = useState(false)
  const reduced = useReducedMotion()

  return (
    <motion.button
      type="button"
      className="gallery-tile"
      aria-label={`${item.caption} — ${item.category}`}
      onClick={onOpen}
      layout={!reduced}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.22, delay: reduced ? 0 : Math.min(index * 0.03, 0.24), ease: [0.2, 0.7, 0.25, 1] } }}
      exit={reduced ? { opacity: 0, transition: { duration: 0.08 } } : { opacity: 0, scale: 0.96, transition: { duration: 0.14, delay: 0 } }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
    >
      {!loaded && <span className="skeleton tile-skeleton" aria-hidden="true" />}
      <img
        src={resolveMedia(item.src)}
        alt={item.alt}
        width={item.width}
        height={item.height}
        loading={index > 3 ? 'lazy' : 'eager'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={loaded ? 'is-loaded' : 'is-loading'}
      />
      <span className="tile-caption">
        <strong>{item.caption}</strong>
        <small>{item.category}</small>
      </span>
    </motion.button>
  )
}

export function GalleryPage({
  items,
  categories,
  zoom,
}: {
  items: GalleryItem[]
  categories: readonly GalleryCategory[]
  zoom: (items: MediaItem[], initial: number) => void
}) {
  const [activeCat, setActiveCat] = useState<GalleryCategory>('All')
  const filtered =
    activeCat === 'All' ? items : items.filter((item) => item.category === activeCat)

  const asMedia: MediaItem[] = filtered.map((g) => ({
    id: g.id,
    src: g.src,
    alt: g.alt,
    caption: g.caption,
    width: g.width,
    height: g.height,
    type: g.kind === 'illustrative' ? 'concept' : 'photo',
    isDummy: g.kind === 'illustrative',
  }))

  const hasIllustrative = items.some((i) => i.kind === 'illustrative')

  return (
    <>
      <div className="stripe" />
      <section className="gallery">
        <div className="bar sectiontitle">
          <h2>Visual Gallery</h2>
          {hasIllustrative && <span className="status-chip subtle">Curated Visuals</span>}
        </div>
        {hasIllustrative && (
          <p className="muted-copy gallery-intro">
            Curated visual inspiration and original illustrations covering technology, workspaces,
            industrial environments, and landscapes — not personal event documentation.
          </p>
        )}

        <div className="filters" role="group" aria-label="Filter gallery">
          {categories.map((cat) => {
            const count =
              cat === 'All' ? items.length : items.filter((i) => i.category === cat).length
            if (cat !== 'All' && count === 0) return null
            return (
              <button
                type="button"
                key={cat}
                aria-pressed={activeCat === cat}
                onClick={() => setActiveCat(cat)}
              >
                {cat} <span>{count}</span>
              </button>
            )
          })}
        </div>

        <motion.div
          className={'album' + (filtered.length === 4 || filtered.length === 2 ? ' cols-2' : '')}
          layout="position"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((g, i) => (
              <GalleryTile key={g.id} item={g} index={i} onOpen={() => zoom(asMedia, i)} />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </>
  )
}
