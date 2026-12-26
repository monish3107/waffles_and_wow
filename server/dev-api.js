// Runs the /api functions inside `npm run dev`, so the admin page works locally.
import { createReadStream, existsSync } from 'node:fs'
import path from 'node:path'

export default function devApi() {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const { pathname } = new URL(req.url, 'http://localhost')
        const upload = /^\/uploads\/([\w-]+\.(webp|png|jpg))$/.exec(pathname)
        if (upload) {
          const file = path.resolve('.data/uploads', upload[1])
          if (!existsSync(file)) return next()
          res.setHeader('Content-Type', `image/${upload[2] === 'jpg' ? 'jpeg' : upload[2]}`)
          return createReadStream(file).pipe(res)
        }
        const route = /^\/api\/(content|upload|login|health|google-reviews)$/.exec(pathname)
        if (!route) return next()
        res.status = (code) => { res.statusCode = code; return res }
        res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
        const chunks = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 4_500_000) return res.status(413).json({ error: 'Upload is too large.' })
          chunks.push(chunk)
        }
        try { req.body = chunks.length ? JSON.parse(Buffer.concat(chunks)) : {} }
        catch { return res.status(400).json({ error: 'Invalid request.' }) }
        const { default: run } = await server.ssrLoadModule(`/api/${route[1]}.js`)
        await run(req, res)
      })
    },
  }
}
