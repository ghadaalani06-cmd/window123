import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// import { VitePWA } from 'vite-plugin-pwa' // REMOVED - PWA disabled

export default defineConfig({
  plugins: [
    react(),
    // PWA plugin disabled - regular web app only
  ],
  define: {
    'process.env': {},
    // EmailJS template IDs are public browser configuration. Map the
    // unprefixed Vercel variable to the Vite-exposed name at build time.
    'import.meta.env.VITE_EMAILJS_TEMPLATE_ID': JSON.stringify(
      process.env.EMAILJS_TEMPLATE_ID ||
      process.env.VITE_EMAILJS_TEMPLATE_ID ||
      'template_9iv1fkg'
    ),
    // Allow the unprefixed Vercel service ID variable too.
    'import.meta.env.VITE_EMAILJS_SERVICE_ID': JSON.stringify(
      process.env.EMAILJS_SERVICE_ID ||
      process.env.VITE_EMAILJS_SERVICE_ID ||
      'service_g1jubhp'
    )
  },
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ai-vendor': ['@google/generative-ai'],
          'ui-vendor': ['lucide-react']
        }
      }
    }
  }
})
