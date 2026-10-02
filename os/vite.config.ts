import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Built into the main site's static/ folder so it is served at /os/ inside the monitor.
// Port 3000: the 3D site loads http://localhost:3000/ in the monitor when opened with ?dev
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/os/' : '/',
  server: { port: 3000, strictPort: true },
  build: { outDir: '../static/os', emptyOutDir: true },
}))
