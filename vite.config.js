import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
    plugins: [react()],
    // in development, sign-ups go to the waiting list API (Tillit-waitinglist/server, port 3001)
    server: { proxy: { '/api': 'http://localhost:3001' } },
});
