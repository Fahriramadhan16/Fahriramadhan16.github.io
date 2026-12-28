import type { CatalogMode, Project } from '../types/index.ts'

export function filterProjectList(list: readonly Project[], active: readonly string[]): Project[] {
  if (!active.length || active.includes('All')) return [...list]
  return list.filter((item) => item.groups.some((c) => active.includes(c)))
}

export function visibleCategories(
  list: readonly Project[],
  categories: readonly string[],
): { name: string; count: number }[] {
  return categories
    .map((name) => ({ name, count: filterProjectList(list, [name]).length }))
    .filter((entry) => entry.name === 'All' || entry.count > 0)
}

export function toggleCategory(active: readonly string[], key: string): string[] {
  if (key === 'All') return []
  return active.includes(key) ? active.filter((c) => c !== key) : [...active, key]
}

export type Route = {
  page: 'home' | 'projects' | 'gallery' | 'music' | 'chat' | 'admin-demo'
  detail?: Project
  slug?: string
  active: string[]
  whisper: boolean
  mode: CatalogMode
}

export function readRoute(
  hash: string,
  catalog: {
    proProjects: readonly Project[]
    proFilters: readonly string[]
    demoProjects?: readonly Project[]
    demoFilters?: readonly string[]
    allowDemo?: boolean
  },
): Route {
  const [rawPath = '', query = ''] = hash.replace(/^#\/?/, '').split('?')
  const [section = '', slug] = rawPath.split('/')
  const params = new URLSearchParams(query)
  const allowDemo = Boolean(catalog.allowDemo && catalog.demoProjects)
  const mode: CatalogMode = allowDemo && params.get('mode') === 'demo' ? 'demo' : 'pro'
  const list = mode === 'demo' && catalog.demoProjects ? catalog.demoProjects : catalog.proProjects
  const allowedFilters =
    mode === 'demo' && catalog.demoFilters ? catalog.demoFilters : catalog.proFilters
  const requestedFilters = params.getAll('filter')
  const page: Route['page'] =
    section === 'home' || section === 'gallery' || section === 'music' || section === 'chat'
      ? section
      : section === 'admin-demo' && allowDemo
        ? 'admin-demo'
        : 'projects'

  return {
    page,
    slug: section === 'projects' ? slug : undefined,
    detail: section === 'projects' && slug ? list.find((p) => p.slug === slug) : undefined,
    active: allowedFilters.filter((f) => f !== 'All' && requestedFilters.includes(f)),
    whisper: section === 'whisper',
    mode,
  }
}

export function projectLink(
  active: readonly string[],
  item?: Pick<Project, 'slug'>,
  mode: CatalogMode = 'pro',
): string {
  const params = new URLSearchParams()
  if (mode === 'demo') params.set('mode', 'demo')
  active.forEach((c) => {
    if (c !== 'All') params.append('filter', c)
  })
  return (
    '#/projects' + (item ? '/' + item.slug : '') + (params.size ? '?' + params.toString() : '')
  )
}

export function pageLink(
  page: 'home' | 'projects' | 'gallery' | 'music' | 'chat' | 'admin-demo',
  mode: CatalogMode = 'pro',
): string {
  return '#/' + page + (mode === 'demo' && page !== 'admin-demo' ? '?mode=demo' : '')
}

export function cycle(index: number, count: number): number {
  if (count <= 0) return 0
  return ((index % count) + count) % count
}

export const noteLimit = 1000
export function validNote(value: string): boolean {
  return value.trim().length > 0 && value.length <= noteLimit
}

export function sanitizeNotePreview(value: string): string {
  return value.replace(/\r\n/g, '\n').trim()
}
