import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages serves a project site from /<repo-name>/, so the production
  // build needs that prefix. Change this if the repo is renamed.
  base: command === 'build' ? '/DashBoardPhilBabeWedding/' : '/',
  plugins: [react(), tailwindcss()],
}))
