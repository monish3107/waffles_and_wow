import { handler, saveImage, requireAdmin } from '../server/core.js'

export default handler({
  async POST(req) {
    await requireAdmin(req)
    return { url: await saveImage(req.body?.dataUrl) }
  },
})
