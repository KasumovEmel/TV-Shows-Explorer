import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { readFileSync } from 'node:fs';

import en from './src/lib/localization/locales/en';
import ru from './src/lib/localization/locales/ru';


const webPort = process.env.SEASON_ONE_WEB_PORT;
const apiPort = Number(process.env.PORT ?? 3001);

export default defineConfig({
  plugins: [pluginReact()],
  html: {
    template: './html/index.html',
    templateParameters: {
      startupScreenScript: readFileSync(
        new URL('./html/startupScreen.js', import.meta.url),
        'utf8',
      ),
      en,
      ru,
    },
  },
  output: { assetPrefix: '/' },
  // Start downloading the catalog alongside the entry without blocking the HTML loader.
  performance: { preload: { type: 'async-chunks', include: /\.(css|js)$/, exclude: /locale-ru/ } },
  server: {
    host: '127.0.0.1',
    ...(webPort ? { port: Number(webPort), strictPort: true } : {}),
    proxy: { '/api/': `http://127.0.0.1:${apiPort}` },
  },
});
