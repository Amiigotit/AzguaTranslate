import { AUTO, languages } from '../languages'

type Props = {
  label: string
  value: string
  onChange: (code: string) => void
  allowAuto?: boolean
}

export default function LanguageSelect({ label, value, onChange, allowAuto }: Props) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-w-0 flex-1 rounded-lg bg-transparent px-3 py-2 font-semibold hover:bg-foam"
    >
      {allowAuto && <option value={AUTO}>Deteksi otomatis</option>}
      {languages.map((l) => (
        <option key={l.code} value={l.code}>
          {l.name}
        </option>
      ))}
    </select>
  )
}