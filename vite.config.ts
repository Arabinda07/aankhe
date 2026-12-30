import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { gzipSync } from 'node:zlib';
import {defineConfig} from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { composeManual } from './src/lib/manualComposer';
import { SAMPLE_PERSONAL_STATE } from './src/lib/sampleState';
import deployment from './vercel.json';

export default defineConfig(({ command }) => {
  if (command === 'serve') {
    process.env.CI = 'true';
  }
  return {
    // Keep the question bank out of the Home bundle.
    define: {
      __SAMPLE_EXCERPT__: JSON.stringify(composeManual(SAMPLE_PERSONAL_STATE, { viewMode: 'included' }).sections[0].details[0].text),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'check-home-bundle',
        apply: 'build',
        generateBundle(_, bundle) {
          const entries = Object.values(bundle).filter(chunk => chunk.type === 'chunk' && chunk.isEntry);
          if (!entries.length) this.error('Missing application entry');
          const eager = new Set(entries.map(chunk => chunk.fileName));
          let bytes = 0;
          for (const name of eager) {
            const chunk = bundle[name];
            if (chunk?.type !== 'chunk') continue;
            chunk.imports.forEach(file => eager.add(file));
            bytes += gzipSync(chunk.code).length;
            for (const id of chunk.moduleIds) {
              if (/\/(?:motion|motion-dom|framer-motion|questionBank|html-to-image)\/|\/ManualBuilder\.tsx$/.test(id)) {
                this.error(`Unexpected eager import: ${id}`);
              }
            }
          }
          console.log(`Home JS (static imports included): ${bytes} bytes gzip`);
          if (bytes > 145_000) this.error('Home JS exceeds 145 kB gzip');
        },
      },
      VitePWA({
        registerType: 'prompt',
        injectRegister: false,
        manifest: false,
        workbox: {
          cleanupOutdatedCaches: true,
          globPatterns: [
            'index.html', 'site.webmanifest', 'postbox.png', 'assets/*.{js,css}', 'fonts/*.{woff2,otf,ttf}',
            'illustrations/{light,dark}/*.svg', 'favicon.svg', 'icons/icon-{192,512}.png',
          ],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
    preview: {
      headers: Object.fromEntries(deployment.headers[0].headers.map(({ key, value }) => [key, value])),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR can be disabled during agent edits to prevent flickering.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
