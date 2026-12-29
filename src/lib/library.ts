import { useEffect, useState } from 'react'
import { languages } from '../languages'
import { supabase } from './supabase'

export type Entry = {
  id?: string
  source_lang: string
  target_lang: string
  source_text: string
  translated_text: string
}

export const langName = (code: string) => languages.find((l) => l.code === code)?.name ?? code.toUpperCase()

export function useUserId() {
  const [userId, setUserId] = useState<string | null>(null)
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUserId(session?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])
  return userId
}