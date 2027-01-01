import { defineConfig } from 'vite'

// The site is two pages: the walk, and the longer page about the work.
export default defineConfig({
  build: {
    target: 'es2022',
    rollupOptions: { input: ['index.html', 'work.html'] },
  },
})
