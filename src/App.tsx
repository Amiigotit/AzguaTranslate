import { Languages } from 'lucide-react'
import Account from './components/Account'
import Translator from './components/Translator'

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-sun p-2 text-ink">
              <Languages className="size-5" aria-hidden />
            </span>
            <span className="font-display text-xl font-bold">AzguaTranslate</span>
          </div>
          <Account />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-6 font-display text-3xl font-bold md:text-4xl">Terjemahkan teks Anda</h1>
        <Translator />
      </main>
    </div>
  )
}