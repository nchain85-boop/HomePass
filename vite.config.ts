import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `base: './'` keeps every asset path relative, so the build works on
// GitHub Pages project sites (https://<user>.github.io/<repo>/) without
// hard-coding the repository name.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
