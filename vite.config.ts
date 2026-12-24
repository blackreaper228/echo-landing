import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs/promises'
import path from 'node:path'

function localWaitlist(): Plugin {
  return {
    name: 'echo-local-waitlist',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/waitlist', async (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (req.method !== 'POST') { res.statusCode = 405; res.end('{}'); return }
        try {
          let body = ''
          for await (const chunk of req) {
            body += chunk
            if (body.length > 4096) throw Error('Too large')
          }
          const { email, consent } = JSON.parse(body)
          if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || consent !== true) {
            res.statusCode = 400; res.end('{}'); return
          }
          const dir = path.resolve('.local-data')
          await fs.mkdir(dir, { recursive: true })
          await fs.appendFile(path.join(dir, 'waitlist.jsonl'), JSON.stringify({ email: email.trim().toLowerCase(), createdAt: new Date().toISOString(), consent: true }) + '\n')
          res.end('{"ok":true}')
        } catch { res.statusCode = 500; res.end('{}') }
      })
    },
  }
}

export default defineConfig({
  base: './',
  css: { postcss: { plugins: [] } },
  plugins: [react(), tailwindcss(), localWaitlist()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1' },
})
