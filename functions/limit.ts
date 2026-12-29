// Kuota harian (karakter), dicatat di Cloudflare D1.
export const PER_VISITOR = 10_000
export const GLOBAL = 30_000

export type DB = {
  prepare(sql: string): {
    bind(...values: unknown[]): { first(): Promise<unknown> }
    run(): Promise<unknown>
  }
}

async function hash(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
}

// Menambah pemakaian hanya jika masih di bawah batas. Satu perintah SQL, jadi aman dari balapan.
async function take(db: DB, id: string, amount: number, limit: number) {
  const row = await db
    .prepare(
      `INSERT INTO usage (id, used) VALUES (?1, ?2)
       ON CONFLICT (id) DO UPDATE SET used = used + ?2 WHERE used + ?2 <= ?3
       RETURNING used`,
    )
    .bind(id, amount, limit)
    .first()
  return row !== null
}

export async function allow(db: DB, ip: string, amount: number) {
  await db.prepare('CREATE TABLE IF NOT EXISTS usage (id TEXT PRIMARY KEY, used INTEGER NOT NULL)').run()
  const day = new Date().toISOString().slice(0, 10)
  // Alamat IP tidak disimpan mentah.
  const visitor = `${day}:${await hash(`${day}:${ip}`)}`
  return (await take(db, visitor, amount, PER_VISITOR)) && (await take(db, `${day}:all`, amount, GLOBAL))
}
