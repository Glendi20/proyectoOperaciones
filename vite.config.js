import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => {
  const isProd = command === 'build';
  const base = isProd ? '/proyectoOperaciones/' : '/';

  return {
    plugins: [react()],
    base: base
  };
});