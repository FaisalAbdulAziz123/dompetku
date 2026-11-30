import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// Untuk GitHub Pages ubah menjadi: base: '/nama-repo/'
export default defineConfig({ plugins: [react()], base: '/' });
