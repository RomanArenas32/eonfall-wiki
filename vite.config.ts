import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const serverDir = path.join(root, 'eonfall-server');
const iconsDir = path.join(root, 'eonfall-client/Assets/_Project/Resources/Icons');

/**
 * Sirve los íconos del juego en /icons/{código}.png: primero el PNG propio
 * (Resources/Icons) y si no, el generado (Resources/Icons/Generados).
 */
function gameIcons(): Plugin {
  return {
    name: 'eonfall-icons',
    configureServer(server) {
      server.middlewares.use('/icons', (req, res, next) => {
        const name = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\//, '');
        if (!/^[a-z0-9_]+\.png$/i.test(name)) return next();
        const file = [path.join(iconsDir, name), path.join(iconsDir, 'Generados', name)].find((f) =>
          fs.existsSync(f),
        );
        if (!file) {
          res.statusCode = 404;
          return res.end();
        }
        res.setHeader('Content-Type', 'image/png');
        fs.createReadStream(file).pipe(res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Puerto del backend (eonfall-server/.env). La web solo lee rutas públicas de datos del juego.
  const serverEnv = loadEnv(mode, serverDir, 'PORT');
  const apiPort = serverEnv.PORT ?? '3000';

  return {
    plugins: [react(), gameIcons()],
    server: {
      host: '127.0.0.1',
      port: 5174,
      proxy: {
        '/api': {
          target: `http://localhost:${apiPort}`,
          rewrite: (p) => p.replace(/^\/api/, '/v1'),
        },
      },
    },
  };
});
