import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 650,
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
          if (id.includes('/src/data/ssw/') || id.includes('\\src\\data\\ssw\\')) {
            return 'data-ssw';
          }
          if (id.includes('/src/data/materi/') || id.includes('\\src\\data\\materi\\')) {
            return 'data-materi';
          }
          if (id.includes('/src/data/kotobaData') || id.includes('\\src\\data\\kotobaData')) {
            return 'data-kotoba';
          }
          if (id.includes('kanjiDataN5')) {
            return 'data-kanji-n5';
          }
          if (id.includes('kanjiDataN4A')) {
            return 'data-kanji-n4-a';
          }
          if (id.includes('kanjiDataN4B')) {
            return 'data-kanji-n4-b';
          }
          if (id.includes('kanjiExpandedN3N2')) {
            return 'data-kanji-n3-n2';
          }
          if (id.includes('kanjiExpandedN2B')) {
            return 'data-kanji-n2-b';
          }
          if (id.includes('kanjiExpandedN1A')) {
            return 'data-kanji-n1-a';
          }
          if (id.includes('kanjiExpandedN1B')) {
            return 'data-kanji-n1-b';
          }
          if (id.includes('kanjiExpandedN1C')) {
            return 'data-kanji-n1-c';
          }
          if (id.includes('kanjiExpandedN1D')) {
            return 'data-kanji-n1-d';
          }
          if (id.includes('kanjiExpandedN3toN1')) {
            return 'data-kanji-n3-n1';
          }
          if (id.includes('jukugoExpandedPart1')) {
            return 'data-jukugo-1';
          }
          if (id.includes('jukugoExpandedPart2')) {
            return 'data-jukugo-2';
          }
          if (id.includes('jukugoExpandedPart3')) {
            return 'data-jukugo-3';
          }
          if (id.includes('jukugoExpandedPart4')) {
            return 'data-jukugo-4';
          }
          if (id.includes('jukugoExpandedPart5')) {
            return 'data-jukugo-5';
          }
          if (id.includes('jukugoExpandedData')) {
            return 'data-jukugo';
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
