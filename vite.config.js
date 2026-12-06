import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import analyzeHandler from './api/analyze.js'

const MAX_LOCAL_BODY_BYTES = 4.2 * 1024 * 1024

function localAnalyzeApi() {
  return {
    name: 'trustlens-local-analyze-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        let pathname
        try {
          pathname = new URL(req.url, 'http://localhost').pathname
        } catch {
          next()
          return
        }
        if (pathname !== '/api/analyze') {
          next()
          return
        }

        const sendJson = (status, body) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.setHeader('Cache-Control', 'no-store, max-age=0')
          res.end(JSON.stringify(body))
        }

        const run = async () => {
          try {
            if (req.method === 'POST') {
              const chunks = []
              let size = 0
              let oversized = false
              for await (const chunk of req) {
                size += chunk.length
                if (size > MAX_LOCAL_BODY_BYTES) {
                  oversized = true
                  chunks.length = 0
                  continue
                }
                if (!oversized) chunks.push(chunk)
              }
              if (oversized) {
                sendJson(413, { error: 'request_too_large', message: 'The request body exceeds the local API size limit.' })
                return
              }
              try {
                req.body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : undefined
              } catch {
                sendJson(400, { error: 'invalid_json', message: 'Request body must be valid JSON.' })
                return
              }
            }

            const response = {
              status(code) {
                res.statusCode = code
                return this
              },
              setHeader(name, value) {
                res.setHeader(name, value)
              },
              json(body) {
                if (!res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8')
                if (!res.headersSent) res.end(JSON.stringify(body))
                return this
              },
            }
            await analyzeHandler(req, response)
          } catch {
            if (!res.headersSent) {
              sendJson(500, { error: 'local_api_error', message: 'The local analysis endpoint encountered an unexpected error.' })
            }
          }
        }

        void run()
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL']) {
    if (!process.env[key] && env[key]) process.env[key] = env[key]
  }
  return {
    plugins: [react(), localAnalyzeApi()],
  }
})
