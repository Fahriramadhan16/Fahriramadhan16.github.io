import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { Layers } from 'lucide-react'
import { filterProjectList, toggleCategory, visibleCategories } from '../utils/catalog'
import { ProjectCard } from '../components/ProjectCard'
import type { CatalogMode, Project } from '../types'

export function ProjectsPage({
  list,
  filters,
  active,
  mode,
  enableDemo,
  precisePointer,
  onChangeFilters,
  onSwitchMode,
}: {
  list: Project[]
  filters: readonly string[]
  active: string[]
  mode: CatalogMode
  enableDemo: boolean
  precisePointer: boolean
  onChangeFilters: (next: string[]) => void
  onSwitchMode?: (next: CatalogMode) => void
}) {
  const selected = filterProjectList(list, active)
  const categories = visibleCategories(list, filters)
  const reduced = useReducedMotion()

  return (
    <>
      <div className="stripe" />
      <section className="catalog">
        <h2 className="sr">Projects</h2>
        {enableDemo && onSwitchMode && (
          <div className="bar catalog-top">
            <div className="mode-banner" role="region" aria-label="Catalog mode">
              <span>
                {mode === 'demo'
                  ? 'Viewing Demo Archive (15 sample concepts)'
                  : 'Review mode · Whisper & Admin Demo enabled'}
              </span>
              <button
                type="button"
                className="mode-switch"
                onClick={() => onSwitchMode(mode === 'demo' ? 'pro' : 'demo')}
              >
                <Layers size={14} aria-hidden="true" />
                {mode === 'demo' ? 'Professional view' : 'View Demo Archive'}
              </button>
            </div>
          </div>
        )}

        <div className="filter-bar">
          <div className="filters" role="group" aria-label="Filter projects">
            {categories.map(({ name, count }) => {
              const pressed = name === 'All' ? !active.length : active.includes(name)
              return (
                <button
                  type="button"
                  key={name}
                  className={pressed ? 'is-active' : undefined}
                  aria-pressed={pressed}
                  onClick={(e) => {
                    e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })
                    onChangeFilters(toggleCategory(active, name))
                  }}
                >
                  {pressed && !reduced && (
                    <motion.span
                      layoutId={`filter-pill-${mode}-${active.length <= 1 ? 'single' : name}`}
                      className="filter-bg"
                      transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="filter-label">
                    {name} <b>{count}</b>
                  </span>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={selected.length}
              className="result-counter"
              aria-live="polite"
              initial={reduced ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.14 }}
            >
              {selected.length} {selected.length === 1 ? 'project' : 'projects'}
            </motion.span>
          </AnimatePresence>
        </div>

        <motion.div className="cards" layout="position">
          <AnimatePresence mode="popLayout" initial={false}>
            {selected.map((p, i) => (
              <ProjectCard
                key={p.slug}
                p={p}
                index={i}
                active={active}
                mode={mode}
                precisePointer={precisePointer}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </>
  )
}
