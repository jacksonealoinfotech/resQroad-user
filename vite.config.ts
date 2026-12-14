import path from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type PluginOption } from 'vite';

const isAnalyze = process.env.ANALYZE === 'true';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    ...(isAnalyze
      ? [
          visualizer({
            filename: 'stats.html',
            open: false,
            gzipSize: true,
            brotliSize: true,
          }) as PluginOption,
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  // Each SafeRoad app has a fixed dev port so the backend CORS allow-list can name it:
  // resQroad-admin 5173, resQroad-user 5174.
  server: {
    port: 5174,
    open: false,
    strictPort: true,
  },
  preview: {
    port: 4174,
  },
  build: {
    sourcemap: false,
    target: 'es2022',
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules\/(react|react-dom|react-router)/,
            },
            {
              name: 'vendor-antd',
              test: /node_modules\/(antd|@ant-design)/,
            },
            {
              name: 'vendor-charts',
              test: /node_modules\/(recharts|d3-)/,
            },
            {
              name: 'vendor-data',
              test: /node_modules\/(@tanstack|axios|zustand)/,
            },
          ],
        },
      },
    },
  },
});
