// Supabase normally shares localStorage and auth broadcasts across same-origin tabs.
// Each page gets a unique channel, but reloads in that tab use its own sessionStorage.
export function tabAuth(project: string) {
  const key = 'fahri-chat-' + crypto.randomUUID()
  const prefix = 'fahri-chat-v2:' + project
  const memory = new Map<string, string>()
  const slot = (name: string) => prefix + name.slice(key.length)
  return {
    storageKey: key,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storage: {
      getItem(name: string) {
        try { return sessionStorage.getItem(slot(name)) }
        catch { return memory.get(name) ?? null }
      },
      setItem(name: string, value: string) {
        memory.set(name, value)
        try { sessionStorage.setItem(slot(name), value) } catch { /* memory only */ }
      },
      removeItem(name: string) {
        memory.delete(name)
        try { sessionStorage.removeItem(slot(name)) } catch { /* memory only */ }
      },
    },
  }
}
