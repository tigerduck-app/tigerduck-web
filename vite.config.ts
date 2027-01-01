import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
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
      output: {
        // The build of src/prerender.tsx takes React from node_modules.
        manualChunks: isSsrBuild ? undefined : { react: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'] },
      },
    },
  },
}));
