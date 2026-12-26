import { handler, requireAdmin } from '../server/core.js'

export default handler({
  async POST(req) {
    await requireAdmin(req)
    return { ok: true }
  },
})
