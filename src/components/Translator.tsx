import { useState } from 'react'
import { ArrowLeftRight, Copy, X } from 'lucide-react'
import { AUTO, languages } from '../languages'
import LanguageSelect from './LanguageSelect'
import type { Entry } from '../lib/library'

const MAX_CHARS = 500
const iconButton =
  'rounded-lg p-2 hover:bg-foam disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'

export default function Translator({ onTranslated }: { onTranslated: (entry: Entry) => void }) {
  const [source, setSource] = useState(AUTO)
  const [target, setTarget] = useState('en')
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [detected, setDetected] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const detectedName = languages.find((l) => l.code === detected)?.name

  function resetOutput() {
    setResult('')
    setDetected('')
    setError('')
    setCopied(false)
  }

  async function translate() {
    resetOutput()
    setLoading(true)
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, source, target }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || typeof data.translation !== 'string') {
        setError(data.error ?? 'Server terjemahan tidak merespons. Coba lagi.')
        return
      }
      setResult(data.translation)
      if (source === AUTO) setDetected(data.detected)
      onTranslated({
        source_lang: source === AUTO ? data.detected : source,
        target_lang: target,
        source_text: text,
        translated_text: data.translation,
      })
    } catch {
      setError('Tidak ada koneksi ke server. Periksa internet Anda.')
    } finally {
      setLoading(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
    } catch {
      setError('Gagal menyalin. Blok teksnya lalu salin manual.')
    }
  }

  function swap() {
    setError('')
    setDetected('')
    setCopied(false)
    setSource(target)
    setTarget(source)
    if (result) {
      setText(result)
      setResult(text)
    }
  }

  function clear() {
    setText('')
    resetOutput()
  }

  return (
    <section aria-label="Penerjemah">
      <fieldset disabled={loading} className="min-w-0 overflow-hidden rounded-2xl border border-ink/10 bg-white">
        <div className="flex items-center gap-2 border-b border-ink/10 p-2">
          <LanguageSelect label="Bahasa sumber" value={source} onChange={(code) => { setSource(code); resetOutput() }} allowAuto />
          <button onClick={swap} disabled={source === AUTO} aria-label="Tukar bahasa" title="Tukar bahasa" className={iconButton}>
            <ArrowLeftRight className="size-5" />
          </button>
          <LanguageSelect label="Bahasa tujuan" value={target} onChange={(code) => { setTarget(code); resetOutput() }} />
        </div>

        <div className="grid md:grid-cols-2">
          <div className="flex min-h-64 flex-col">
            <textarea
              aria-label="Teks asli"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                resetOutput()
              }}
              maxLength={MAX_CHARS}
              placeholder="Ketik atau tempel teks di sini"
              className="w-full flex-1 resize-none p-5 text-xl"
            />
            <div className="flex items-center justify-between px-3 pb-3">
              <button onClick={clear} disabled={!text} aria-label="Hapus teks" title="Hapus teks" className={iconButton}>
                <X className="size-5" />
              </button>
              <span className="text-sm text-ink/60">
                {text.length} / {MAX_CHARS}
              </span>
            </div>
          </div>

          <div className="flex min-h-64 flex-col border-t border-ink/10 bg-foam/60 md:border-t-0 md:border-l">
            <p aria-live="polite" className={`flex-1 p-5 text-xl whitespace-pre-wrap ${result ? '' : 'text-ink/50'}`}>
              {loading ? 'Menerjemahkan...' : result || 'Terjemahan akan muncul di sini'}
            </p>
            <div className="flex items-center justify-between gap-2 px-3 pb-3">
              <span aria-live="polite" className="px-2 text-sm text-ink/60">
                {copied ? 'Tersalin' : detectedName ? `Terdeteksi: ${detectedName}` : ''}
              </span>
              <button
                onClick={copy}
                disabled={!result}
                aria-label="Salin terjemahan"
                title="Salin terjemahan"
                className={iconButton}
              >
                <Copy className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-col items-end gap-2">
        <button
          onClick={translate}
          disabled={loading || !text.trim()}
          className="w-full rounded-xl bg-lagoon px-8 py-3 font-semibold text-white disabled:opacity-40 md:w-auto"
        >
          {loading ? 'Menerjemahkan...' : 'Terjemahkan'}
        </button>
      </div>
    </section>
  )
}