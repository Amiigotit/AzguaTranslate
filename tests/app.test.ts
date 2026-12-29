import { afterEach, describe, expect, it, vi } from 'vitest'
import { onRequestPost } from '../functions/api/translate'
import { splitText } from '../src/lib/documents'

const fakeDb = (ok: boolean) => ({
  prepare: () => ({ run: async () => ({}), bind: () => ({ first: async () => (ok ? { used: 1 } : null) }) }),
})
const call = (body: unknown, key: string | undefined = 'uji:fx') =>
  onRequestPost({
    request: new Request('http://test', { method: 'POST', body: JSON.stringify(body) }),
    env: { DEEPL_API_KEY: key, DB: fakeDb(true) },
  })
const valid = { text: 'Halo', source: 'id', target: 'en' }
const deepl = (status: number) =>
  vi.stubGlobal('fetch', vi.fn(async () =>
    Response.json({ translations: [{ text: 'Hello', detected_source_language: 'ID' }] }, { status })))

afterEach(() => vi.unstubAllGlobals())

describe('backend terjemahan', () => {
  it('mengembalikan hasil terjemahan', async () => {
    deepl(200)
    expect(await (await call(valid)).json()).toEqual({ translation: 'Hello', detected: 'id' })
  })

  it.each([
    { ...valid, text: '  ' },
    { ...valid, text: 'a'.repeat(501) },
    { ...valid, target: 'xx' },
    { ...valid, source: 'xx' },
    null,
  ])('menolak input salah %#', async (body) => {
    expect((await call(body)).status).toBe(400)
  })

  it('memberi pesan jika kunci belum dipasang', async () => {
    expect((await call(valid, '')).status).toBe(500)
  })

  it.each([[403, 'ditolak'], [456, 'habis'], [429, 'Terlalu banyak'], [500, 'gagal']])(
    'menangani error DeepL %i', async (status, word) => {
      deepl(status)
      const data = (await (await call(valid)).json()) as { error: string }
      expect(data.error).toContain(word)
    })
})

describe('pemecah dokumen', () => {
  it('tiap potongan tidak melebihi batas dan bisa digabung utuh', () => {
    const text = 'kata '.repeat(300).trim() + '\n\n' + 'baris\n'.repeat(100).trim()
    const parts = splitText(text)
    expect(parts.every((p) => p.text.length <= 500)).toBe(true)
    expect(parts.map((p) => p.sep + p.text).join('')).toBe(text)
  })

  it('teks kosong tidak menghasilkan potongan', () => {
    expect(splitText('   ')).toEqual([])
  })
})

describe('pembatas kuota', () => {
  it('menolak tanpa memanggil DeepL jika kuota habis', async () => {
    const spy = vi.fn()
    vi.stubGlobal('fetch', spy)
    const res = await onRequestPost({
      request: new Request('http://test', { method: 'POST', body: JSON.stringify(valid) }),
      env: { DEEPL_API_KEY: 'uji:fx', DB: fakeDb(false) },
    })
    expect(res.status).toBe(429)
    expect(spy).not.toHaveBeenCalled()
  })
})
