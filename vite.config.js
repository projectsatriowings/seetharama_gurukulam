import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// Vite dev plugin to handle /api/send-enquiry in local development
function localApiPlugin() {
  return {
    name: 'local-api-enquiry',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url === '/api/send-enquiry' && req.method === 'POST') {
          try {
            // Load .env into process.env if not already loaded
            const envPath = path.resolve(process.cwd(), '.env')
            if (fs.existsSync(envPath)) {
              const envContent = fs.readFileSync(envPath, 'utf8')
              envContent.split(/\r?\n/).forEach((line) => {
                const trimmed = line.trim()
                if (trimmed && !trimmed.startsWith('#')) {
                  const [key, ...rest] = trimmed.split('=')
                  if (key) {
                    process.env[key.trim()] = rest.join('=').trim()
                  }
                }
              })
            }

            // Read JSON body from stream
            const buffers = []
            for await (const chunk of req) {
              buffers.push(chunk)
            }
            const bodyStr = Buffer.concat(buffers).toString()
            const body = bodyStr ? JSON.parse(bodyStr) : {}

            // Dynamically import the handler
            const { sendEnquiryEmail } = await import('./api/send-enquiry.js')
            const result = await sendEnquiryEmail(body)

            res.statusCode = 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(result))
          } catch (err) {
            console.error('[Local Dev API Error]', err)
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ success: false, error: err.message }))
          }
          return
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    watch: {
      ignored: ['**/.vite-react-ssg-temp/**', '**/dist/**'],
    },
  },
  build: { chunkSizeWarningLimit: 800 },
})
