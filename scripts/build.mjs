import { cp, mkdir, rm } from 'node:fs/promises';
import { watch as watchFs } from 'node:fs';
import { build, context } from 'esbuild';

const OUT = 'dist';
const isWatch = process.argv.includes('--watch');

async function copyStatic() {
  await cp('manifest.json', `${OUT}/manifest.json`);
  await cp('src/popup/popup.html', `${OUT}/popup.html`);
  await cp('icons', `${OUT}/icons`, { recursive: true });
}

/** @type {import('esbuild').BuildOptions} */
const options = {
  entryPoints: {
    background: 'src/background.ts',
    content: 'src/content/index.ts',
    popup: 'src/popup/popup.ts',
  },
  bundle: true,
  outdir: OUT,
  platform: 'browser',
  target: ['firefox115'],
  format: 'iife',
  sourcemap: isWatch ? 'inline' : false,
  minify: !isWatch,
  legalComments: 'none',
  logLevel: 'info',
};

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await copyStatic();

if (isWatch) {
  const ctx = await context(options);
  await ctx.watch();

  let pending;
  watchFs(['manifest.json', 'src/popup/popup.html', 'icons'], { recursive: true }, () => {
    clearTimeout(pending);
    pending = setTimeout(() => {
      copyStatic().catch((error) => console.error('[link-unveil] copy failed', error));
    }, 100);
  });

  console.log('[link-unveil] watching for changes…');
} else {
  await build(options);
  console.log(`[link-unveil] built → ${OUT}/`);
}
