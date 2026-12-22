import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The repo is named hemesh283.github.io, so the site is served from "/".
export default defineConfig({ base: '/', plugins: [react()] })
