import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function collectDistFiles(dir: string, root: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectDistFiles(full, root));
    } else if (entry.name !== 'service-worker.js') {
      const rel = './' + path.relative(root, full).split(path.sep).join('/');
      results.push(rel);
    }
  }
  return results;
}

export default defineConfig(() => {
  return {
    // Relative base ensures GitHub Pages subpath hosting (e.g. /wonderkids-ai/) works identically to root.
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          // Inject exact precache asset manifest into dist/service-worker.js so all lazy chunks work offline
          const swPath = path.resolve(distDir, 'service-worker.js');
          if (fs.existsSync(swPath)) {
            const files = collectDistFiles(distDir, distDir).filter(
              (f) => !f.endsWith('.map') && !f.includes('src/assets/images/')
            );
            const precache = Array.from(new Set(['./', './index.html', ...files]));
            const swSource = fs.readFileSync(swPath, 'utf8');
            const updated = swSource.replace(
              '/*__PRECACHE_MANIFEST__*/[]',
              JSON.stringify(precache, null, 2)
            );
            fs.writeFileSync(swPath, updated, 'utf8');
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
