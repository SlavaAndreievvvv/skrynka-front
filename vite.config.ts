import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ')

/**
 * Injects the Content-Security-Policy <meta> into the production build only.
 * The dev server relies on an inline script for Fast Refresh, which CSP would block.
 */
function cspPlugin(): Plugin {
  return {
    name: 'skrynka-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP },
        injectTo: 'head-prepend',
      },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspPlugin()],
  server: {
    port: 5173,
    strictPort: true,
    // Same origin for the SPA and the API, so the SameSite=Strict refresh cookie works.
    proxy: { '/api': 'http://localhost:3000' },
  },
})
