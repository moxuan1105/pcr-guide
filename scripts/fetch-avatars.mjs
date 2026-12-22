import { readFile, writeFile, mkdir, access } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'docs', 'public', 'avatars', 'cn')
const dataFile = path.join(root, 'docs', '.vitepress', 'data', 'characters.json')
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; pcr-guide-sync)' }

await mkdir(outDir, { recursive: true })
const characters = JSON.parse(await readFile(dataFile, 'utf8'))
let ok = 0, fail = 0, cached = 0

async function exists(file) { try { await access(file); return true } catch { return false } }

for (const ch of characters) {
  const local = `/avatars/cn/${ch.id}.png`
  const file = path.join(outDir, `${ch.id}.png`)
  ch.avatar = local
  if (await exists(file)) { cached++; continue }
  if (!ch.avatarUrl) { fail++; continue }
  try {
    const res = await fetch(ch.avatarUrl, { headers: UA, signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    await writeFile(file, Buffer.from(await res.arrayBuffer()))
    ok++
  } catch {
    fail++
  }
  if ((ok + fail) % 50 === 0) console.log(`progress ${ok + fail}/${characters.length}`)
}

await writeFile(dataFile, JSON.stringify(characters, null, 2), 'utf8')
console.log(`avatars: ok=${ok} cached=${cached} fail=${fail} total=${characters.length}`)
