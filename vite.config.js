import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The sketch pages are built for previews and local checks, never for the live site.
const sketches = process.env.VERCEL_ENV !== 'production'

export default defineConfig({
  plugins: [react()],
  build: sketches
    ? {
        target: 'es2022',
        rollupOptions: { input: ['index.html', 'sketches/journey.html', 'sketches/work.html'] },
      }
    : {},
})
