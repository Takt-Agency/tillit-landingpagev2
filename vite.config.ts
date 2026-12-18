import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// (no @types/node in this project: only the environment variables are read)
declare const process: { env: Record<string, string | undefined> };

// The share image (og:image) needs a full address. Netlify gives the site's address in URL at
// build time; SITE_URL can override it (another host, a custom domain).
const siteUrl = (process.env.SITE_URL || process.env.URL || 'https://tillitv2.netlify.app').replace(/\/$/, '');

const siteUrlInHtml = (): Plugin => ({
  name: 'site-url',
  transformIndexHtml: (html) => html.split('%SITE_URL%').join(siteUrl),
});

export default defineConfig({
  plugins: [react(), siteUrlInHtml()],
  // in development, sign-ups go to the waiting list API (Tillit-waitinglist/server, port 3001)
  server: { proxy: { '/api': 'http://localhost:3001' } },
});
