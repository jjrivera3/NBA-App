import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import rapidApiProxy from './api/proxy'

// Runs the real Vercel function (api/proxy.ts) inside the dev server, so
// /api/rapidapi behaves the same locally as in production. The key comes from
// .env (RAPIDAPI_KEY) and never ships to the browser.
function rapidApiDevProxy(): Plugin {
  return {
    name: 'rapidapi-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/rapidapi', (req, res) => {
        void rapidApiProxy(
          // Connect strips the mount path from req.url; the handler expects the full path.
          { ...req, headers: req.headers, method: req.method, url: (req as IncomingMessage & { originalUrl?: string }).originalUrl ?? req.url },
          vercelResponse(res)
        )
      })
    },
  }
}

// The few Vercel response helpers api/proxy.ts uses, on a plain Node response.
function vercelResponse(res: ServerResponse) {
  const vres = {
    status(code: number) {
      res.statusCode = code
      return vres
    },
    setHeader(name: string, value: string) {
      res.setHeader(name, value)
      return vres
    },
    json(body: unknown) {
      res.setHeader('content-type', 'application/json; charset=utf-8')
      res.end(JSON.stringify(body))
    },
    send(body: string) {
      res.end(body)
    },
  }
  return vres
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load all env vars (empty prefix) so the dev proxy can read RAPIDAPI_KEY.
  const env = loadEnv(mode, process.cwd(), '')
  process.env.RAPIDAPI_KEY ||= env.RAPIDAPI_KEY || env.VITE_RAPIDAPI_KEY || ''

  return {
    plugins: [react(), rapidApiDevProxy()],
    server: {
      proxy: {
        // Live-updates WebSocket served by server/ (run `npm run dev` in server/).
        '/live': {
          target: 'ws://localhost:8787',
          ws: true,
        },
      },
    },
  }
})
