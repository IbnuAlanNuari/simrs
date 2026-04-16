import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (err, _req, res) => {
            if (res && !res.headersSent && typeof res.writeHead === 'function') {
              res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' })
              res.end(
                JSON.stringify({
                  status: 'error',
                  message:
                    'Backend tidak berjalan. Dari folder backend: venv\\Scripts\\python.exe main.py (atau python main.py)',
                  detail: String(err?.code || err?.message || err),
                }),
              )
            }
          })
        },
      },
    },
  },
})
