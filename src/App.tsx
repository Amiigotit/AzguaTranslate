import { useState } from 'react'
import { Languages } from 'lucide-react'
import Account from './components/Account'
import DocumentTranslator from './components/DocumentTranslator'
import Glossary from './components/Glossary'
import SavedList from './components/SavedList'
import Translator from './components/Translator'
import ThemeToggle from './components/ThemeToggle'
import { useUserId, type Entry } from './lib/library'
import { supabase } from './lib/supabase'

const TABS = [
  { id: 'translate', label: 'Penerjemah' },
  { id: 'documents', label: 'Dokumen' },
  { id: 'history', label: 'Riwayat' },
  { id: 'favorites', label: 'Favorit' },
  { id: 'glossary', label: 'Glosarium' },
] as const

export default function App() {
  const userId = useUserId()
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('translate')
  const [guestHistory, setGuestHistory] = useState<Entry[]>([])
  const [saveError, setSaveError] = useState('')
  const loggedIn = userId !== null

  async function record(entry: Entry) {
    setSaveError('')
    if (!loggedIn || !supabase) {
      setGuestHistory((current) => [{ ...entry, id: crypto.randomUUID() }, ...current])
      return
    }
    const { error } = await supabase.from('history').insert(entry)
    if (error) setSaveError('Terjemahan berhasil, tetapi gagal disimpan ke riwayat.')
  }

  return (
    <div className="min-h-screen">
      <header className="bg-header text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-sun p-2 text-header">
              <Languages className="size-5" aria-hidden />
            </span>
            <span className="font-display text-xl font-bold">AzguaTranslate</span>
          </div>
          <div className="flex min-w-0 items-center gap-1">
            <ThemeToggle />
            <Account />
          </div>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`border-b-4 px-3 py-2 font-semibold ${tab === t.id ? 'border-sun' : 'border-transparent text-white/70'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-6 font-display text-3xl font-bold md:text-4xl">
          {tab === 'translate' ? 'Terjemahkan teks Anda' : TABS.find((t) => t.id === tab)!.label}
        </h1>
        {/* Penerjemah tetap terpasang agar teks tidak hilang saat pindah tab */}
        <div hidden={tab !== 'translate'}>
          <Translator onTranslated={record} />
          {saveError && <p role="alert" className="mt-3 text-red-700">{saveError}</p>}
        </div>
        <div hidden={tab !== 'documents'}>
          <DocumentTranslator />
        </div>
        {(tab === 'history' || tab === 'favorites') && (
          <SavedList
            key={`${tab}-${userId}`}
            table={tab}
            loggedIn={loggedIn}
            guestItems={guestHistory}
            onGuestDelete={(id) => setGuestHistory((current) => current.filter((e) => e.id !== id))}
          />
        )}
        {tab === 'glossary' && <Glossary key={String(userId)} loggedIn={loggedIn} />}
      </main>
    </div>
  )
}