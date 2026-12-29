import { useEffect, useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { langName } from '../lib/library'
import LanguageSelect from './LanguageSelect'

type Term = { id: string; source_lang: string; target_lang: string; term: string; meaning: string }
const COLUMNS = 'id, source_lang, target_lang, term, meaning'
const field = 'min-w-0 rounded-lg border border-ink/20 bg-white px-3 py-2'

export default function Glossary({ loggedIn }: { loggedIn: boolean }) {
  const [terms, setTerms] = useState<Term[]>([])
  const [source, setSource] = useState('en')
  const [target, setTarget] = useState('id')
  const [term, setTerm] = useState('')
  const [meaning, setMeaning] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!loggedIn || !supabase) return
    supabase
      .from('glossary')
      .select(COLUMNS)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setNotice('Gagal memuat glosarium.')
        else setTerms(data)
      })
  }, [loggedIn])

  if (!loggedIn || !supabase) return <p>Masuk ke akun untuk memakai glosarium.</p>
  const db = supabase

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!term.trim() || !meaning.trim()) return
    const { data, error } = await db
      .from('glossary')
      .insert({ source_lang: source, target_lang: target, term: term.trim(), meaning: meaning.trim() })
      .select(COLUMNS)
      .single()
    if (error) return setNotice('Gagal menambah istilah.')
    setTerms((current) => [data, ...current])
    setTerm('')
    setMeaning('')
    setNotice('')
  }

  async function remove(id: string) {
    const { error } = await db.from('glossary').delete().eq('id', id)
    if (error) return setNotice('Gagal menghapus istilah.')
    setTerms((current) => current.filter((t) => t.id !== id))
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink/60">Daftar istilah pribadi. Daftar ini belum memengaruhi hasil terjemahan.</p>
      <form onSubmit={add} className="grid gap-2 md:grid-cols-2">
        <LanguageSelect label="Bahasa istilah" value={source} onChange={setSource} />
        <LanguageSelect label="Bahasa arti" value={target} onChange={setTarget} />
        <input aria-label="Istilah" placeholder="Istilah" required maxLength={100} value={term} onChange={(e) => setTerm(e.target.value)} className={field} />
        <input aria-label="Arti" placeholder="Arti" required maxLength={200} value={meaning} onChange={(e) => setMeaning(e.target.value)} className={field} />
        <button className="rounded-xl bg-lagoon py-2.5 font-semibold text-white md:col-span-2">Tambah istilah</button>
      </form>
      <p role="status" className="text-sm text-red-700">{notice}</p>
      {terms.length === 0 && <p>Belum ada istilah.</p>}
      <ul className="flex flex-col gap-2">
        {terms.map((t) => (
          <li key={t.id} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-4">
            <div className="min-w-0 flex-1 break-words">
              <p><strong>{t.term}</strong>: {t.meaning}</p>
              <p className="text-sm text-ink/60">{langName(t.source_lang)} ke {langName(t.target_lang)}</p>
            </div>
            <button onClick={() => remove(t.id)} aria-label={`Hapus ${t.term}`} title="Hapus" className="rounded-lg p-2 hover:bg-foam">
              <Trash2 className="size-5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}