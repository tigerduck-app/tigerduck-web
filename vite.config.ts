import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  // Tailwind only reaches the phone mock's own document (phone/index.html), which imports it.
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      // The phone mock runs in its own page, framed by the hero, so the liquid glass reads an unscaled screen.
      input: {
        main: path.resolve(__dirname, 'index.html'),
        phone: path.resolve(__dirname, 'phone/index.html'),
      },
      output: {
        // The site and the phone's page share one React chunk (the browser caches it once).
        manualChunks: {
          react: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'],
        },
      },
    },
  },
});
