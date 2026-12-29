// Backend: kunci DeepL hanya dibaca di sini, tidak pernah dikirim ke browser.
import { allow, type DB } from '../limit.js'

type Context = { request: Request; env: { DEEPL_API_KEY?: string; DB?: DB } }

const MAX_CHARS = 500
const SOURCES = ['id', 'en', 'ar', 'zh', 'ja', 'ko', 'fr', 'de', 'es']
const TARGETS: Record<string, string> = {
  id: 'ID', en: 'EN-US', ar: 'AR', zh: 'ZH-HANS', ja: 'JA', ko: 'KO', fr: 'FR', de: 'DE', es: 'ES',
}

const reply = (body: object, status = 200) => Response.json(body, { status })

export async function onRequestPost({ request, env }: Context) {
  const key = env.DEEPL_API_KEY
  if (!key) return reply({ error: 'Kunci DeepL belum dipasang di server.' }, 500)

  const body = (await request.json().catch(() => null)) as { text?: unknown; source?: unknown; target?: unknown } | null
  const text = typeof body?.text === 'string' ? body.text : ''
  const source = String(body?.source)
  const target = TARGETS[String(body?.target)]

  if (!text.trim() || text.length > MAX_CHARS) return reply({ error: `Teks harus berisi 1 sampai ${MAX_CHARS} karakter.` }, 400)
  if (!target || (source !== 'auto' && !SOURCES.includes(source))) return reply({ error: 'Bahasa tidak didukung.' }, 400)

  if (!env.DB) return reply({ error: 'Pembatas kuota belum dipasang di server.' }, 500)
  try {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'lokal'
    if (!(await allow(env.DB, ip, text.length))) return reply({ error: 'Batas pemakaian hari ini tercapai. Coba lagi besok.' }, 429)
  } catch {
    return reply({ error: 'Pembatas kuota bermasalah. Coba lagi.' }, 500)
  }

  const host = key.endsWith(':fx') ? 'https://api-free.deepl.com' : 'https://api.deepl.com'
  try {
    const res = await fetch(`${host}/v2/translate`, {
      method: 'POST',
      headers: { Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: [text],
        target_lang: target,
        ...(source !== 'auto' && { source_lang: source.toUpperCase() }),
      }),
    })

    if (res.status === 403) return reply({ error: 'Kunci DeepL ditolak. Periksa kembali kuncinya.' }, 502)
    if (res.status === 456) return reply({ error: 'Kuota DeepL sudah habis.' }, 502)
    if (res.status === 429) return reply({ error: 'Terlalu banyak permintaan. Coba lagi sebentar.' }, 429)
    if (!res.ok) return reply({ error: `DeepL gagal (kode ${res.status}). Coba lagi.` }, 502)

    const data = (await res.json()) as { translations: { text: string; detected_source_language: string }[] }
    const first = data.translations[0]
    return reply({ translation: first.text, detected: first.detected_source_language.toLowerCase() })
  } catch {
    return reply({ error: 'Tidak bisa menghubungi DeepL. Coba lagi.' }, 502)
  }
}