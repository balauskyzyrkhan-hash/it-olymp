import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' lets the built site work from any sub-folder (e.g. GitHub Pages)
export default defineConfig({
  plugins: [react()],
  base: './',
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  build: {
    rollupOptions: {
      // PGlite (in-browser database) is used only by the demo build
      external: process.env.VITE_DEMO === '1' ? [] : ['@electric-sql/pglite'],
      output: {
        // keep big libraries in their own cached files
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          charts: ['recharts'],
          i18n: ['i18next', 'react-i18next'],
        },
      },
    },
  },
});
