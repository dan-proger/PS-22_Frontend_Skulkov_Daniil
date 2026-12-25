import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    server: { proxy: { '/api': 'http://127.0.0.1:8090' } },
    build: { rollupOptions: { output: { manualChunks: { pocketbase: ['pocketbase'] } } } },
    plugins: [react()],
});
