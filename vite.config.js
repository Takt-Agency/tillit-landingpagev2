import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// The share image (og:image) needs a full address. Netlify gives the site's address in URL at
// build time; SITE_URL can override it (another host, a custom domain).
var siteUrl = (process.env.SITE_URL || process.env.URL || 'https://tillitv2.netlify.app').replace(/\/$/, '');
var siteUrlInHtml = function () { return ({
    name: 'site-url',
    transformIndexHtml: function (html) { return html.split('%SITE_URL%').join(siteUrl); },
}); };
export default defineConfig({
    plugins: [react(), siteUrlInHtml()],
    // in development, sign-ups go to the waiting list API (Tillit-waitinglist/server, port 3001)
    server: { proxy: { '/api': 'http://localhost:3001' } },
});
