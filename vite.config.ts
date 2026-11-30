
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/richa-shukla-portfolio/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three-core': ['three', '@react-three/fiber', '@react-three/drei'],
          'motion-core': ['gsap', 'lenis', 'framer-motion'],
        },
      },
    },
  },
});
