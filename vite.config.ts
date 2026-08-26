import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import path from 'node:path'
import { processLeadSubmission } from './src/server/leadHandler.js'

function safeParseJson(body: string): unknown {
  try {
    return JSON.parse(body || '{}')
  } catch {
    return {}
  }
}

/**
 * Dev-only equivalent of api/lead.ts so the lead form works with plain
 * `npm run dev` — Vercel serves api/lead.ts itself in production, this
 * middleware never runs there.
 */
function leadApiDevMiddleware(): Plugin {
  return {
    name: 'nova-gym-lead-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/lead', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
          return
        }

        let body = ''
        req.on('data', (chunk) => {
          body += chunk
        })
        req.on('end', () => {
          processLeadSubmission(safeParseJson(body))
            .then((result) => {
              res.statusCode = result.status
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify(result))
            })
            .catch(() => {
              res.statusCode = 500
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: false, error: 'Unexpected server error.' }))
            })
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix = load every var (not just VITE_*) for server-side use below.
  // These never reach the client bundle — only vite.config.ts and the dev
  // middleware above read process.env.
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['RESEND_API_KEY', 'LEAD_NOTIFY_EMAIL', 'EMAIL_FROM']) {
    if (env[key] && !process.env[key]) process.env[key] = env[key]
  }

  return {
    plugins: [react(), tailwindcss(), leadApiDevMiddleware()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 5173,
    },
  }
})
