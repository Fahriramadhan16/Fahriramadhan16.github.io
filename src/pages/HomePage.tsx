import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, Award, ChevronDown } from 'lucide-react'
import { profileConfig } from '../config/site'
import { skillGroups } from '../data/experience'
import { pageLink, projectLink } from '../utils/catalog'
import { ProjectCard } from '../components/ProjectCard'
import type { CatalogMode, Certification, Experience, Project } from '../types'

export function HomePage({
  featured,
  journeyList,
  certifications,
  mode,
  precisePointer,
}: {
  featured: Project[]
  journeyList: Experience[]
  certifications: Certification[]
  mode: CatalogMode
  precisePointer: boolean
}) {
  const reduced = useReducedMotion()

  return (
    <>
      <div className="stripe" />
      <motion.section
        initial={reduced ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.28, ease: [0.2, 0.7, 0.25, 1] }}
      >
        <div className="bar sectiontitle">
          <h2>{mode === 'demo' ? 'Featured Concepts' : 'Selected Work'}</h2>
          <a href={pageLink('projects', mode)}>View all projects</a>
        </div>
        <div className="cards">
          {featured.map((p, i) => (
            <ProjectCard
              key={p.slug}
              p={p}
              index={i}
              active={[]}
              mode={mode}
              precisePointer={precisePointer}
            />
          ))}
        </div>
      </motion.section>

      <div className="stripe" />
      <motion.section
        className="journey"
        initial={reduced ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.28, ease: [0.2, 0.7, 0.25, 1] }}
      >
        <h2>Journey</h2>
        {journeyList.map((exp, i) => (
          <details key={exp.id} open={i === 0}>
            <summary>
              <time>{exp.period}</time>
              <span className={'logo ' + exp.accentClass} aria-hidden="true">
                {exp.organization[0]}
              </span>
              <span>
                <strong>{exp.organization}</strong>
                <small>{exp.role}</small>
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="journey-copy">
              <p>{exp.summary}</p>
              {exp.highlights.length > 0 && (
                <ul>
                  {exp.highlights.map((h, hi) => (
                    <li key={hi}>{h}</li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </motion.section>

      <div className="stripe" />
      <motion.section
        initial={reduced ? false : { opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.28, ease: [0.2, 0.7, 0.25, 1] }}
      >
        <h2>Skills &amp; Evidence</h2>
        {skillGroups.map((group) => (
          <div key={group.label} className="tools">
            <span>{group.label}</span>
            {group.items.map((item) =>
              item.proofSlug && mode === 'pro' ? (
                <a
                  key={item.name}
                  className="skill-link"
                  href={projectLink([], { slug: item.proofSlug }, 'pro')}
                  title={`See evidence in ${item.proofLabel}`}
                >
                  <b>{item.name}</b>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              ) : (
                <b key={item.name}>{item.name}</b>
              ),
            )}
          </div>
        ))}
      </motion.section>

      {certifications.length > 0 && (
        <>
          <div className="stripe" />
          <motion.section
            initial={reduced ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.28, ease: [0.2, 0.7, 0.25, 1] }}
          >
            <div className="bar sectiontitle">
              <h2>Certifications &amp; Training</h2>
              <span className="muted-small">{certifications.length} listed</span>
            </div>
            <ul className="cert-list">
              {certifications.map((c) => (
                <li key={c.id} className="cert-item">
                  <div className="cert-icon" aria-hidden="true">
                    <Award size={18} />
                  </div>
                  <div className="cert-copy">
                    <div className="bar">
                      <strong>{c.name}</strong>
                      {c.status === 'demo' && <span className="status-chip demo">Template</span>}
                    </div>
                    <small>
                      {c.issuer} · {c.issueDate} · {c.category}
                    </small>
                    {c.skills.length > 0 && (
                      <ul className="tags compact-tags">
                        {c.skills.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {c.verifyUrl && (
                    <a
                      className="pill"
                      href={c.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Verify <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </motion.section>
        </>
      )}

      <div className="stripe" />
      <section className="cta-section">
        <h2>Let’s connect</h2>
        <p>
          Open to entry-level opportunities in IT support, IT operations, systems analysis, data
          analytics, and web development across mining, energy, manufacturing, corporate, and
          technology organizations.
        </p>
        <div className="actions">
          <a className="pill bright" href={`mailto:${profileConfig.email}`}>
            Email {profileConfig.email}
          </a>
          <a
            className="pill"
            href={profileConfig.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a
            className="pill"
            href={profileConfig.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  )
}
