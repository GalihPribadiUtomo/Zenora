import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('@supabase/supabase-js')) {
            return 'vendor-supabase';
          }
          if (id.includes('lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('kanjivg') || id.includes('kanji-data')) {
            return 'data-kanjivg';
          }
          if (id.includes('/src/data/kotobaData') || id.includes('\\src\\data\\kotobaData')) {
            return 'data-kotoba';
          }
          if (id.includes('/src/data/kanjiData') || id.includes('\\src\\data\\kanjiData')) {
            return 'data-kanji';
          }
          if (id.includes('/src/data/jlptExamData') || id.includes('\\src\\data\\jlptExamData')) {
            return 'data-jlpt-exam';
          }
        },
      },
    },
  },
})
