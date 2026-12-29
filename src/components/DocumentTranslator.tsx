import { useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { AUTO } from '../languages'
import { extractText, splitText } from '../lib/documents'
import LanguageSelect from './LanguageSelect'

const MAX_CHARS = 5000
const MAX_BYTES = 5 * 1024 * 1024
const button = 'rounded-xl bg-lagoon px-6 py-2.5 font-semibold text-white disabled:opacity-40'

export default function DocumentTranslator() {
  const [source, setSource] = useState(AUTO)
  const [target, setTarget] = useState('en')
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [result, setResult] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const cancelled = useRef(false)

  async function choose(file: File | undefined) {
    setText('')
    setResult('')
    setStatus('')
    setError('')
    if (!file) return
    if (file.size > MAX_BYTES) return setError('Ukuran file maksimal 5 MB.')
    setBusy(true)
    try {
      const content = (await extractText(file)).trim()
      if (!content) setError('Tidak ada teks yang terbaca. PDF hasil scan atau foto belum didukung.')
      else if (content.length > MAX_CHARS)
        setError(`Isi file ${content.length} karakter. Batasnya ${MAX_CHARS} karakter agar kuota hemat.`)
      else {
        setName(file.name.replace(/\.[^.]+$/, ''))
        setText(content)
      }
    } catch {
      setError('File tidak bisa dibaca. Gunakan TXT, DOCX, atau PDF yang tidak dikunci.')
    } finally {
      setBusy(false)
    }
  }

  async function translate() {
    setBusy(true)
    setError('')
    setResult('')
    cancelled.current = false
    const parts = splitText(text)
    let output = ''
    let done = 0
    try {
      for (const [i, part] of parts.entries()) {
        if (cancelled.current) break
        setStatus(`Menerjemahkan bagian ${i + 1} dari ${parts.length}...`)
        const res = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: part.text, source, target }),
        })
        const data = await res.json().catch(() => ({}))
        if (!res.ok || typeof data.translation !== 'string') {
          setError(data.error ?? 'Server terjemahan tidak merespons.')
          break
        }
        output += part.sep + data.translation
        done++
      }
    } catch {
      setError('Tidak ada koneksi ke server.')
    }
    setResult(output)
    setStatus(done === parts.length ? 'Selesai.' : `Berhenti: ${done} dari ${parts.length} bagian selesai.`)
    setBusy(false)
  }

  function download() {
    const url = URL.createObjectURL(new Blob([result], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${name}-${target}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink/60">
        TXT, DOCX, atau PDF, maksimal 5.000 karakter. Teksnya dikirim ke DeepL untuk diterjemahkan dan tidak disimpan
        oleh aplikasi ini. Hasil berupa file TXT tanpa format asli.
      </p>
      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-ink/10 bg-card p-4">
        <input type="file" aria-label="Pilih dokumen" accept=".txt,.docx,.pdf" onChange={(e) => choose(e.target.files?.[0])} />
        <div className="flex gap-2">
          <LanguageSelect label="Bahasa sumber" value={source} onChange={(c) => { setSource(c); setResult(''); setStatus('') }} allowAuto />
          <LanguageSelect label="Bahasa tujuan" value={target} onChange={(c) => { setTarget(c); setResult(''); setStatus('') }} />
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <button onClick={translate} disabled={busy || !text} className={button}>
          Terjemahkan dokumen
        </button>
        {busy && text && (
          <button onClick={() => (cancelled.current = true)} className="font-semibold underline">
            Batalkan
          </button>
        )}
        <span aria-live="polite" className="text-sm text-ink/60">
          {status || (text ? `${text.length} karakter akan memakai kuota` : '')}
        </span>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-800">{error}</p>}

      {result && (
        <>
          <p className="max-h-80 overflow-y-auto rounded-2xl border border-ink/10 bg-card p-4 whitespace-pre-wrap">{result}</p>
          <button onClick={download} className={`${button} flex items-center gap-2 self-start`}>
            <Download className="size-4" /> Unduh TXT
          </button>
        </>
      )}
    </div>
  )
}
