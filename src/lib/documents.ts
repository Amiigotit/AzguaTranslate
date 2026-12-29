// File dibaca di browser; tidak diunggah atau disimpan.
export async function extractText(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (ext === 'txt') return file.text()

  if (ext === 'docx') {
    const mammoth = (await import('mammoth')).default
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })
    return value
  }

  if (ext === 'pdf') {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
    const task = pdfjs.getDocument({ data: await file.arrayBuffer() })
    try {
      const pdf = await task.promise
      const pages: string[] = []
      for (let n = 1; n <= pdf.numPages; n++) {
        const content = await (await pdf.getPage(n)).getTextContent()
        pages.push(content.items.map((i) => ('str' in i ? i.str + (i.hasEOL ? '\n' : '') : '')).join(''))
      }
      return pages.join('\n\n')
    } finally {
      await task.destroy()
    }
  }

  throw new Error('Format tidak didukung')
}

// Memecah teks menjadi potongan maksimal `max` karakter, diutamakan di baris baru atau spasi.
export function splitText(text: string, max = 500): string[] {
  const parts: string[] = []
  let rest = text.replace(/\r\n/g, '\n').trim()
  while (rest.length > max) {
    let cut = rest.lastIndexOf('\n', max)
    if (cut < 1) cut = rest.lastIndexOf(' ', max)
    if (cut < 1) cut = max
    parts.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trim()
  }
  if (rest) parts.push(rest)
  return parts
}
