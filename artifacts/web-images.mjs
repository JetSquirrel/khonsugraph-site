// Writes the AVIF versions of the homepage pictures, and the small copies of the logo. AVIF is what
// nearly every browser downloads; the WebP files beside them are for the rest.
//
//   node artifacts/web-images.mjs
//
// Needs avifenc, dwebp, cwebp and macOS sips. Run it after replacing any of the pictures.
import { execFile, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
const run = (...a) => { const r = spawnSync(a[0], a.slice(1), { stdio: ['ignore', 'ignore', 'inherit'] }); if (r.status) throw new Error(a.join(' ')); };
const dir = mkdtempSync(join(tmpdir(), 'web-images-')), assets = 'home/assets/', size = f => Math.round(statSync(assets + f).size / 1024);
// Quality 52 without colour subsampling measures slightly closer to the hero PNG than its WebP does, at 60% of the size.
const jobs = [['hero-traces', `${assets}hero-traces.png`, 52], ['hero-traces-960', join(dir, 'hero-960.png'), 52]];
run('sips', '-Z', '960', `${assets}hero-traces.png`, '--out', jobs[1][1]);
for (const name of [1, 2, 3, 4].flatMap(n => [`story-${n}`, `story-${n}-1107`]).concat('trust-network', 'trust-network-1200')) {
  jobs.push([name, join(dir, `${name}.png`), 50]);
  run('dwebp', '-quiet', `${assets}${name}.webp`, '-o', jobs.at(-1)[1]);
}
const encode = async () => {
  for (let job; (job = jobs.shift());) {
    const [name, png, quality] = job;
    await promisify(execFile)('avifenc', ['-q', `${quality}`, '-s', '4', '-y', '444', '-j', '2', png, `${assets}${name}.avif`]);
    console.log(`${name}: ${size(name + '.webp')} KB WebP, ${size(name + '.avif')} KB AVIF`);
  }
};
await Promise.all([encode(), encode(), encode(), encode()]);
run('cwebp', '-quiet', '-q', '90', '-resize', '114', '114', `${assets}logo.png`, '-o', `${assets}logo-114.webp`);
run('sips', '-Z', '48', `${assets}logo.png`, '--out', `${assets}favicon.png`);
rmSync(dir, { recursive: true });
