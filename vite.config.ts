import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Un alias por módulo (@editor, @blog…). Los mismos están en tsconfig.json
const MODULOS = ['core', 'auth', 'documentos', 'editor', 'plantillas', 'blog', 'dashboard', 'shared'];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: Object.fromEntries(MODULOS.map((m) => [`@${m}`, fileURLToPath(new URL(`./src/${m}`, import.meta.url))])),
  },
  server: { port: 5173 },
});
