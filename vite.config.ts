import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import rapidApiProxy from './api/proxy'
import ratingsHandler from './api/ratings'
import player2kHandler from './api/player2k'

// Runs the real Vercel functions (api/*.ts) inside the dev server, so /api/*
// behaves the same locally as in production. Keys come from .env
// (RAPIDAPI_KEY, NBA2K_API_KEY) and never ship to the browser.
function vercelFunctionsInDev(): Plugin {
  return {
    name: 'vercel-functions-in-dev',
    configureServer(server) {
      server.middlewares.use('/api/ratings', (req, res) => {
        void ratingsHandler(req, vercelResponse(res))
      })
      server.middlewares.use('/api/player2k', (req, res) => {
        void player2kHandler(
          { url: (req as IncomingMessage & { originalUrl?: string }).originalUrl ?? req.url },
          vercelResponse(res)
        )
      })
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
  // Load all env vars (empty prefix) so the dev functions can read the keys.
  const env = loadEnv(mode, process.cwd(), '')
  process.env.RAPIDAPI_KEY ||= env.RAPIDAPI_KEY || env.VITE_RAPIDAPI_KEY || ''
  process.env.NBA2K_API_KEY ||= env.NBA2K_API_KEY || ''

  return {
    plugins: [react(), tailwindcss(), vercelFunctionsInDev()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      rollupOptions: {
        output: {
          // Libraries change far less often than our code. In their own files
          // they stay in visitors' browser caches across our deploys.
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined
            // React and Chakra share one chunk: split apart, Rollup's shared
            // CommonJS helpers make them import each other and the app crashes on load.
            if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run|@chakra-ui|@emotion|framer-motion|@popperjs|stylis|radix-ui|@radix-ui|@floating-ui|tailwind-merge|clsx|react-remove-scroll[a-z-]*|aria-hidden|use-callback-ref|use-sidecar|react-style-singleton|detect-node-es|get-nonce|tslib)\//.test(id)) return 'vendor'
            if (/node_modules\/@tanstack\//.test(id)) return 'query'
            return undefined
          },
        },
      },
    },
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
