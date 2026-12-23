// Cuts home/assets/exploration-story.png into its four panels at three times the size, so the
// ink stays sharp on large, dense screens. Nothing is redrawn: each panel is enlarged, then its
// edges are tightened, never past the panel's own ink and paper, so no halo appears around them.
//
//   node artifacts/story-panels.mjs
//
// Needs cwebp and dwebp. Deterministic, a few seconds. Panel bounds repeat `views` in
// scripts/story-content.mjs.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { Worker, isMainThread, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const run = (...a) => { const r = spawnSync(a[0], a.slice(1), { stdio: 'inherit' }); if (r.status) throw new Error(a.join(' ')); };
const dir = isMainThread ? mkdtempSync(join(tmpdir(), 'panels-')) : workerData.dir, S = 3;
const views = [[20, 24, 738, 470], [777, 20, 738, 475], [20, 518, 738, 476], [777, 517, 738, 477]];
if (isMainThread) run('cwebp', '-quiet', '-lossless', 'home/assets/exploration-story.png', '-o', `${dir}/a.webp`);
if (isMainThread) run('dwebp', '-quiet', `${dir}/a.webp`, '-ppm', '-o', `${dir}/a.ppm`);
const ppm = readFileSync(`${dir}/a.ppm`), head = ppm.subarray(0, 40).toString('latin1').match(/^P6\s+(\d+)\s+(\d+)\s+255\s/), W = +head[1], H = +head[2], src = ppm.subarray(head[0].length);

// Where the paper tone sits among each panel's pixels, dark to light: the last panel is nearly all ink.
const PAPER = [.8, .93, .9, .995];

// One separable pass along x that also transposes; twice gives both directions.
const pass = (v, w, h, f) => { const out = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[x * h + y] = f(v, y * w, x, w); return out; };
const both = (v, w, h, f) => pass(pass(v, w, h, f), h, w, f);
const at = (x, w) => x < 0 ? 0 : x >= w ? w - 1 : x;
const gauss = s => { const r = Math.ceil(s * 3), k = []; for (let i = -r; i <= r; i++) k.push(Math.exp(-i * i / (2 * s * s))); const t = k.reduce((a, b) => a + b); return (v, o, x, w) => { let n = 0; for (let i = -r; i <= r; i++) n += v[o + at(x + i, w)] * k[i + r]; return n / t; }; };
const extreme = (r, pick) => (v, o, x, w) => { let n = v[o + x]; for (let i = -r; i <= r; i++) n = pick(n, v[o + at(x + i, w)]); return n; };
const lanczos = t => t === 0 ? 1 : Math.abs(t) >= 3 ? 0 : 3 * Math.sin(Math.PI * t) * Math.sin(Math.PI * t / 3) / (Math.PI * Math.PI * t * t);
const enlarge = (v, w, h) => { const out = new Float32Array(w * S * h); for (let x = 0; x < w * S; x++) { const c = (x + .5) / S - .5, b = Math.floor(c); let ks = [], t = 0; for (let i = -2; i <= 3; i++) { const k = lanczos(c - b - i); ks.push(k); t += k; } for (let y = 0; y < h; y++) { let n = 0; for (let i = -2; i <= 3; i++) n += v[y * w + at(b + i, w)] * ks[i + 2]; out[x * h + y] = n / t; } } return out; };

const panel = p => {
  const [x0, y0, w, h] = views[p];
  const bw = w * S, bh = h * S, out = Buffer.alloc(bw * bh * 3);
  for (let c = 0; c < 3; c++) {
    const v = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v[y * w + x] = src[((y + y0) * W + x + x0) * 3 + c];
    const sorted = v.slice().sort(), ink = sorted[Math.floor(v.length * .2)], paper = sorted[Math.floor(v.length * PAPER[p])];
    const big = both(enlarge(enlarge(v, w, h), h, bw), bw, bh, gauss(1.1));
    const soft = both(big, bw, bh, gauss(3.2)), lo = both(big, bw, bh, extreme(4, Math.min)), hi = both(big, bw, bh, extreme(4, Math.max));
    const flat = n => Math.max(ink, Math.min(paper, n));
    for (let i = 0; i < big.length; i++) out[i * 3 + c] = flat(Math.max(lo[i], Math.min(hi[i], big[i] + 2.2 * (big[i] - soft[i]))));
  }
  writeFileSync(`${dir}/${p}.ppm`, Buffer.concat([Buffer.from(`P6\n${bw} ${bh}\n255\n`), out]));
  run('cwebp', '-quiet', '-q', '80', '-m', '6', '-sharp_yuv', `${dir}/${p}.ppm`, '-o', `home/assets/story-${p + 1}.webp`);
  run('cwebp', '-quiet', '-q', '82', '-m', '6', '-sharp_yuv', '-resize', '1107', '0', `${dir}/${p}.ppm`, '-o', `home/assets/story-${p + 1}-1107.webp`);
};
if (isMainThread) {
  await Promise.all(views.map((_, p) => new Promise((done, fail) => new Worker(fileURLToPath(import.meta.url), { workerData: { dir, p } }).on('error', fail).on('exit', done))));
  rmSync(dir, { recursive: true });
} else panel(workerData.p);
