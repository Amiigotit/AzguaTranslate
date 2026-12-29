import { useEffect, useState } from 'react'
import { Star, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { langName, type Entry } from '../lib/library'

type Props = {
  table: 'history' | 'favorites'
  loggedIn: boolean
  guestItems?: Entry[]
  onGuestDelete?: (id: string) => void
}

export default function SavedList({ table, loggedIn, guestItems = [], onGuestDelete }: Props) {
  const [rows, setRows] = useState<Entry[]>([])
  const [loading, setLoading] = useState(loggedIn)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!loggedIn || !supabase) return
    supabase
      .from(table)
      .select('id, source_lang, target_lang, source_text, translated_text')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (error) setNotice('Gagal memuat data. Coba buka ulang halaman ini.')
        else setRows(data)
        setLoading(false)
      })
  }, [table, loggedIn])

  async function remove(id: string) {
    if (!loggedIn || !supabase) return onGuestDelete?.(id)
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) return setNotice('Gagal menghapus. Coba lagi.')
    setRows((current) => current.filter((r) => r.id !== id))
  }

  async function favorite({ id: _, ...entry }: Entry) {
    if (!supabase) return
    const { error } = await supabase.from('favorites').insert(entry)
    setNotice(error ? 'Gagal menyimpan favorit.' : 'Disimpan ke favorit.')
  }

  if (table === 'favorites' && !loggedIn) return <p>Masuk ke akun untuk memakai favorit.</p>

  const items = loggedIn ? rows : guestItems
  const q = query.toLowerCase()
  const shown = items.filter((r) => `${r.source_text} ${r.translated_text}`.toLowerCase().includes(q))

  return (
    <div className="flex flex-col gap-3">
      {!loggedIn && <p className="text-sm text-ink/60">Mode tamu: riwayat hilang saat halaman ditutup atau dimuat ulang.</p>}
      <input
        aria-label="Cari"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari teks"
        className="rounded-lg border border-ink/20 bg-white px-3 py-2"
      />
      <p aria-live="polite" className="text-sm text-ink/60">{notice}</p>
      {loading ? (
        <p>Memuat...</p>
      ) : shown.length === 0 ? (
        <p>{items.length ? 'Tidak ada yang cocok.' : 'Belum ada terjemahan di sini.'}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((r) => (
            <li key={r.id} className="flex gap-3 rounded-xl border border-ink/10 bg-white p-4">
              <div className="min-w-0 flex-1 break-words">
                <p className="text-sm text-ink/60">{langName(r.source_lang)} ke {langName(r.target_lang)}</p>
                <p className="whitespace-pre-wrap">{r.source_text}</p>
                <p className="font-semibold whitespace-pre-wrap text-lagoon">{r.translated_text}</p>
              </div>
              <div className="flex flex-col gap-1">
                {table === 'history' && loggedIn && (
                  <button onClick={() => favorite(r)} aria-label="Simpan ke favorit" title="Simpan ke favorit" className="rounded-lg p-2 hover:bg-foam">
                    <Star className="size-5" />
                  </button>
                )}
                <button onClick={() => remove(r.id!)} aria-label="Hapus" title="Hapus" className="rounded-lg p-2 hover:bg-foam">
                  <Trash2 className="size-5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}