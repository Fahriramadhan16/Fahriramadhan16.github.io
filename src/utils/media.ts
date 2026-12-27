// Resolves public asset paths cleanly for offline file:// bundles, root /, or subfolder base paths.
const embedded: Record<string, string> =
  typeof document !== 'undefined'
    ? JSON.parse(document.getElementById('media-bundle')?.textContent ?? '{}')
    : {}

export function resolveMedia(path: string): string {
  const normalized = path.replace(/^\.?\//, '')
  if (embedded[normalized]) return embedded[normalized]
  const base = import.meta.env?.BASE_URL ?? './'
  return base + normalized
}

export function resolveAssetUrl(path: string): string {
  const normalized = path.replace(/^\.?\//, '')
  const base = import.meta.env?.BASE_URL ?? './'
  return base + normalized
}
