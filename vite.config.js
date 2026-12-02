import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    __VUE_OPTIONS_API__: 'false',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  build: {
    outDir: 'public/assets',
    emptyOutDir: false,
    lib: { entry: 'admin-src/builder/history-controls.ts', formats: ['es'], fileName: () => 'builder-history.js' },
  },
});
