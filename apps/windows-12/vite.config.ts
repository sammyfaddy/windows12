import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  clearScreen: false,
  plugins: [react()],
  resolve: {
    alias: {
      '@os-core/window-manager': path.resolve(__dirname, '../../packages/@os-core/window-manager/src/index.ts'),
      '@os-core/vfs': path.resolve(__dirname, '../../packages/@os-core/vfs/src/index.ts'),
      '@os-core/app-registry': path.resolve(__dirname, '../../packages/@os-core/app-registry/src/index.ts'),
      '@os-core/hotkey-bus': path.resolve(__dirname, '../../packages/@os-core/hotkey-bus/src/index.ts'),
      '@os-core/tauri-bridge': path.resolve(__dirname, '../../packages/@os-core/tauri-bridge/src/index.ts'),
      '@os-core/ui-tokens': path.resolve(__dirname, '../../packages/@os-core/ui-tokens/src/index.ts'),
    },
  },
  build: {
    outDir: './dist',
    emptyOutDir: true,
  },
  server: {
    port: 1420,
    strictPort: true,
    fs: {
      strict: false,
    },
  },
});
