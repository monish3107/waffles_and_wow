import { handler, readContent, writeContent, requireAdmin } from '../server/core.js'

export default handler({
  async GET(req, res) {
    // Visitors get a CDN-cached copy; a save appears for them within about a minute.
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60')
    return { content: await readContent() }
  },
  async PUT(req) {
    await requireAdmin(req)
    await writeContent(req.body?.content)
    return { ok: true }
  },
})
