// Adaptor Vercel: memakai ulang logika di functions/api/translate.ts.
// Catatan kuota disimpan di Supabase, menggantikan Cloudflare D1.
import { createClient } from '@supabase/supabase-js'
import { onRequestPost } from '../functions/api/translate.js'
import type { DB } from '../functions/limit.js'

function quotaStore(): DB | undefined {
  const url = process.env.VITE_SUPABASE_URL
  const secret = process.env.SUPABASE_SECRET_KEY
  if (!url || !secret) return undefined
  const supabase = createClient(url, secret, { auth: { persistSession: false } })

  return {
    prepare: () => ({
      run: async () => {}, // tabel sudah dibuat lewat supabase/kuota.sql
      bind: (id, amount, max) => ({
        first: async () => {
          const { data, error } = await supabase.rpc('take_usage', { p_id: id, p_amount: amount, p_max: max })
          if (error) throw error
          return data ? {} : null
        },
      }),
    }),
  }
}

export async function POST(request: Request) {
  // x-forwarded-for diisi oleh Vercel, bukan oleh pengunjung
  const headers = new Headers(request.headers)
  headers.set('CF-Connecting-IP', request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'tak-dikenal')
  return onRequestPost({
    request: new Request(request, { headers }),
    env: { DEEPL_API_KEY: process.env.DEEPL_API_KEY, DB: quotaStore() },
  })
}
