import { readdirSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vitest/config'

// Émet dist/sw.js : le modèle sw.template.js + la liste des fichiers de build et des fichiers publics à précharger.
// Les parcours (public/gpx) sont chargés par le service worker lui-même, depuis gpx/index.json.
function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const publicFiles = readdirSync('public', { recursive: true, encoding: 'utf8' })
        .filter((file) => /\.\w+$/.test(file) && !file.startsWith('gpx'))
      const precache = ['./', ...Object.keys(bundle).filter((file) => !file.endsWith('.map')), ...publicFiles]
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: readFileSync('sw.template.js', 'utf8')
          .replace('__VERSION__', Date.now().toString(36))
          .replace('__PRECACHE__', JSON.stringify([...new Set(precache)])),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serviceWorker()],
  test: {
    environment: 'node',
  },
})
