import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { tabAuth } from '../utils/chatSession'

let sharedClient: SupabaseClient | undefined
export function chatClient(): SupabaseClient | null {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return sharedClient ??= createClient(url, key, { auth: tabAuth(new URL(url).host) })
}
