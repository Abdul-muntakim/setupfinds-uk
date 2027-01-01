import { build } from 'esbuild';

await build({
  entryPoints: ['src/planner.js'],
  outfile: 'planner.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2021'],
  legalComments: 'eof',
});
