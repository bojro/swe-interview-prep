import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Dev-only backup sink. The app POSTs its state to /__backup a few seconds after each
// change; we write it into
// ../my/backups (the user's folder at the kit root) and keep only the newest
// MAX_BACKUPS files so it never accumulates. In a production/static build this plugin is
// inactive (apply: 'serve'), so the app's fetch simply no-ops.
const MAX_BACKUPS = 30;
function backupWriter() {
  return {
    name: 'backup-writer',
    apply: 'serve',
    configureServer(server) {
      // lets `npm start` tell this kit's site from another program on the same port
      server.middlewares.use('/__kit', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ kit: 'swe-prep', root: path.resolve(__dirname, '..') }));
      });
      server.middlewares.use('/__backup', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          try {
            const dir = path.resolve(__dirname, '..', 'my', 'backups');
            fs.mkdirSync(dir, { recursive: true });
            const date = String(req.headers['x-backup-date'] || '').replace(/[^0-9-]/g, '') || 'undated';
            fs.writeFileSync(path.join(dir, `progress-${date}.json`), body);
            // rotation: filenames are date-sorted, so drop the oldest beyond MAX_BACKUPS
            const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
            for (const f of files.slice(0, Math.max(0, files.length - MAX_BACKUPS))) {
              fs.unlinkSync(path.join(dir, f));
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, kept: Math.min(files.length, MAX_BACKUPS) }));
          } catch (e) {
            res.statusCode = 500;
            res.end(JSON.stringify({ ok: false, error: String(e) }));
          }
        });
      });
    },
  };
}

// base './' so the built app also works opened directly as static files (file://).
// The hub reads three files that live outside it, at the kit root: my/plan.json,
// my/stories.json and engines/manifest.json. server.fs.allow lets the dev server
// serve them, and editing any of them reloads the page.
export default defineConfig({
  plugins: [react(), backupWriter()],
  base: './',
  build: { outDir: 'dist' },
  server: {
    port: 5173,
    strictPort: true,
    fs: { allow: [path.resolve(__dirname, '..')] },
  },
});
