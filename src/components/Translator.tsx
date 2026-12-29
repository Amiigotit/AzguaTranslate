import { useState } from 'react'
import { ArrowLeftRight, Copy, X } from 'lucide-react'
import { AUTO } from '../languages'
import LanguageSelect from './LanguageSelect'

const MAX_CHARS = 500
const iconButton =
  'rounded-lg p-2 hover:bg-foam disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'

export default function Translator() {
  const [source, setSource] = useState(AUTO)
  const [target, setTarget] = useState('en')
  const [text, setText] = useState('')
  const [result, setResult] = useState('')

  function swap() {
    setSource(target)
    setTarget(source)
    if (result) {
      setText(result)
      setResult(text)
    }
  }

  function clear() {
    setText('')
    setResult('')
  }

  return (
    <section aria-label="Penerjemah">
      <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
        <div className="flex items-center gap-2 border-b border-ink/10 p-2">
          <LanguageSelect label="Bahasa sumber" value={source} onChange={setSource} allowAuto />
          <button onClick={swap} disabled={source === AUTO} aria-label="Tukar bahasa" title="Tukar bahasa" className={iconButton}>
            <ArrowLeftRight className="size-5" />
          </button>
          <LanguageSelect label="Bahasa tujuan" value={target} onChange={setTarget} />
        </div>

        <div className="grid md:grid-cols-2">
          <div className="flex min-h-64 flex-col">
            <textarea
              aria-label="Teks asli"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                setResult('')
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
              {result || 'Terjemahan akan muncul di sini'}
            </p>
            <div className="flex justify-end px-3 pb-3">
              <button
                onClick={() => navigator.clipboard.writeText(result)}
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
      </div>

      <div className="mt-4 flex flex-col items-end gap-2">
        <button disabled className="w-full rounded-xl bg-lagoon px-8 py-3 font-semibold text-white disabled:opacity-40 md:w-auto">
          Terjemahkan
        </button>
        <p className="text-sm text-ink/60">Tombol ini aktif setelah layanan terjemahan dipasang di Tahap 3.</p>
      </div>
    </section>
  )
}