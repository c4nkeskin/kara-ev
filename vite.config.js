import { defineConfig } from 'vite';

// Kara Ev — Vite yapılandırması.
// base: './' sayesinde üretim çıktısı (dist/) herhangi bir klasörden/statik sunucudan çalışır.
export default defineConfig({
  base: './',
  server: {
    port: 5173,
    strictPort: false,
    host: 'localhost',
  },
  preview: {
    port: 4173,
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    chunkSizeWarningLimit: 2500,
    sourcemap: false,
  },
});
