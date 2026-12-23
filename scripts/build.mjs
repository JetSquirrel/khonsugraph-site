import { rm, mkdir, cp, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
// Resolve npm's JavaScript entry point so the build also works on Windows,
// where spawning the `npm` shim directly is not portable.
const npmCli = process.env.npm_execpath || resolve(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js');
const run = (command, args) => {
  const viaNode = command === 'npm' && existsSync(npmCli);
  const r = viaNode
    ? spawnSync(process.execPath, [npmCli, ...args], { stdio: 'inherit' })
    : spawnSync(command, args, { stdio: 'inherit', shell: command === 'npm' });
  if (r.status !== 0) process.exit(r.status || 1);
};
// CI hosts may run `npm run build` directly without installing the docs workspace.
if (!existsSync('docs/node_modules/.bin/vitepress')) run('npm', ['--prefix', 'docs', 'ci']);
run('node', ['scripts/generate-home.mjs']);
await rm('dist/site', { recursive: true, force: true });
await mkdir('dist/site', { recursive: true });
run('npm', ['--prefix', 'docs', 'run', 'build']);
await cp('home', 'dist/site', { recursive: true });
// Minify the published copies with the esbuild that comes with VitePress. home/ stays readable.
const { transform } = createRequire(resolve('docs/node_modules/vitepress/package.json'))('esbuild');
for (const name of ['styles.css', 'landing.css', 'flight.js', 'demos.js']) {
  const { code } = await transform(await readFile(`home/${name}`, 'utf8'), { loader: name.split('.').pop(), minify: true, target: ['chrome111', 'safari16.4', 'firefox114'] });
  await writeFile(`dist/site/${name}`, code);
}
run('node', ['scripts/sitemap.mjs']);
run('node', ['scripts/check.mjs']);
