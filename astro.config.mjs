import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://maonaroda.com.br',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [svelte(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
