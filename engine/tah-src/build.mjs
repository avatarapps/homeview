import { build } from 'esbuild';
await build({ entryPoints: ['src/tah.js'], bundle: true, minify: true, format: 'iife', outfile: 'dist/tah-render.js', target: ['es2019'], legalComments: 'none' });
