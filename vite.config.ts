import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'node:http';

function orionAutoBackendPlugin(): Plugin {
  const attachApi = (middlewares: {
    use: (
      route: string,
      handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
    ) => void;
  }) => {
    middlewares.use('/api', (req, res, next) => {
      // Restore full `/api/...` pathname because Connect strips the mount prefix
      const originalUrl = req.url || '/';
      req.url = `/api${originalUrl.startsWith('/') ? originalUrl : `/${originalUrl}`}`;
      import('./server/handler.mjs')
        .then(({ handleApiRequest }) => handleApiRequest(req, res))
        .catch(() => next());
    });
  };

  return {
    name: 'orion-auto-backend',
    configureServer(server) {
      attachApi(server.middlewares);
    },
    configurePreviewServer(server) {
      attachApi(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), orionAutoBackendPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    cssMinify: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['framer-motion', 'lenis'],
          'vendor-three': ['three'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
