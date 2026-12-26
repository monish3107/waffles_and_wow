// Shared by the Vercel functions in /api and the local dev server.
// Live site: Vercel Blob (public store). Local `npm run dev`: files in .data/
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const onVercel = () => Boolean(process.env.VERCEL)
const hasBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

export function setupProblems() {
  if (!onVercel()) return []
  const password = process.env.ADMIN_PASSWORD || ''
  return [
    !password && 'ADMIN_PASSWORD is not set. Add it in Vercel > Settings > Environment Variables, then redeploy.',
    password && password.length < 10 && 'ADMIN_PASSWORD is shorter than 10 characters. Use a longer one, then redeploy.',
    !hasBlob() && 'No storage connected, so saving will fail. In Vercel > Storage, create a public Blob store, connect it to this project, then redeploy.',
  ].filter(Boolean)
}

function needBlob() {
  if (!hasBlob()) throw new HttpError(500, 'No storage connected. In Vercel, create a public Blob store and connect it to this project, then redeploy.')
}

export async function requireAdmin(req) {
  const expected = process.env.ADMIN_PASSWORD || (onVercel() ? '' : 'admin')
  if (!expected || (onVercel() && expected.length < 10))
    throw new HttpError(500, 'Set ADMIN_PASSWORD (10 characters or more) in Vercel > Settings > Environment Variables, then redeploy.')
  const hash = (s) => createHash('sha256').update(String(s)).digest()
  if (!timingSafeEqual(hash(decodeURIComponent(req.headers['x-admin-password'] || '')), hash(expected))) {
    await new Promise((r) => setTimeout(r, 1000)) // slow down guessing
    throw new HttpError(401, 'Wrong password.')
  }
}

export async function readContent() {
  if (hasBlob()) {
    const { get } = await import('@vercel/blob')
    const file = await get('content.json', { access: 'public', useCache: false })
    return file ? JSON.parse(await new Response(file.stream).text()) : null
  }
  if (onVercel()) return null
  try { return JSON.parse(await readFile('.data/content.json', 'utf8')) }
  catch (e) { if (e.code === 'ENOENT') return null; throw e }
}

export async function writeContent(content) {
  if (!content || !Array.isArray(content.sections) || !content.menu) throw new HttpError(400, 'That does not look like site content.')
  const json = JSON.stringify(content)
  if (json.length > 500_000) throw new HttpError(413, 'Content is too large.')
  if (hasBlob()) {
    const { put } = await import('@vercel/blob')
    await put('content.json', json, { access: 'public', allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 })
    return
  }
  if (onVercel()) needBlob()
  await mkdir('.data', { recursive: true })
  await writeFile('.data/content.json', json)
}

const types = {
  'image/webp': ['webp', (b) => b.subarray(8, 12).toString() === 'WEBP'],
  'image/png': ['png', (b) => b.subarray(1, 4).toString() === 'PNG'],
  'image/jpeg': ['jpg', (b) => b[0] === 0xff && b[1] === 0xd8],
}

export async function saveImage(dataUrl) {
  const match = /^data:(image\/(?:webp|png|jpeg));base64,(.+)$/.exec(dataUrl || '')
  const bytes = match && Buffer.from(match[2], 'base64')
  if (!match || !types[match[1]][1](bytes)) throw new HttpError(400, 'Upload a JPG, PNG or WebP image.')
  if (bytes.length > 3_000_000) throw new HttpError(413, 'Image is too large. Use one under 3 MB.')
  const name = `${randomUUID()}.${types[match[1]][0]}`
  if (hasBlob()) {
    const { put } = await import('@vercel/blob')
    return (await put(`uploads/${name}`, bytes, { access: 'public', contentType: match[1] })).url
  }
  if (onVercel()) needBlob()
  await mkdir('.data/uploads', { recursive: true })
  await writeFile(`.data/uploads/${name}`, bytes)
  return `/uploads/${name}`
}

export const handler = (methods) => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const run = methods[req.method]
    if (!run) throw new HttpError(405, 'Method not allowed.')
    res.status(200).json(await run(req, res))
  } catch (e) {
    if (!e.status) console.error(e)
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong on the server. Check the logs.' })
  }
}
