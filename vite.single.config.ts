// Builds ONE self-contained HTML file (all JS/CSS inlined) that opens by double-click (file://), no server needed.
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { outDir: 'release-single', emptyOutDir: true, chunkSizeWarningLimit: 5000 },
})
