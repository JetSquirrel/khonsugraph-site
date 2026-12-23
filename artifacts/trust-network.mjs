// Draws home/assets/trust-network.webp: every account and rating in the Bitcoin OTC trust
// network (SNAP, Kumar et al. 2016), laid out by force. Gold is trusted; red accounts are
// the ones the most other accounts rated below zero. Nothing is sampled or invented.
//
//   node artifacts/trust-network.mjs soc-sign-bitcoinotc.csv.gz home/assets/trust-network.webp
//
// Needs cwebp. Deterministic, about 20 seconds. Prints the figures the homepage quotes.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { spawnSync } from 'node:child_process';
const [, , input, output] = process.argv;
const rows = gunzipSync(readFileSync(input)).toString().trim().split('\n').map(l => l.split(',').map(Number));
const ids = new Map(), id = k => ids.get(k) ?? (ids.set(k, ids.size), ids.size - 1);
const edges = rows.map(([a, b, r]) => [id(a), id(b), r]), N = ids.size, names = [...ids.keys()];
const degree = new Float64Array(N), received = new Float64Array(N), warned = new Float64Array(N);
for (const [a, b, r] of edges) { degree[a]++; degree[b]++; received[b]++; if (r < 0) warned[b]++; }
const top = [...warned.keys()].sort((a, b) => warned[b] - warned[a]).slice(0, 25);
console.log({ accounts: N, ratings: edges.length, negative: edges.filter(e => e[2] < 0).length, everWarned: warned.filter(Boolean).length });
console.log('most warned', top.slice(0, 5).map(i => `#${names[i]}: ${warned[i]} of ${received[i]} ratings`));

// ForceAtlas-style layout with a Barnes–Hut tree.
let seed = 7; const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const x = new Float64Array(N), y = new Float64Array(N), fx = new Float64Array(N), fy = new Float64Array(N), mass = degree.map(d => d + 1);
for (let i = 0; i < N; i++) { const a = random() * 6.283, r = Math.sqrt(random()) * 900; x[i] = Math.cos(a) * r; y[i] = Math.sin(a) * r; }
const px = new Float64Array(N), py = new Float64Array(N);
const M = N * 8, child = new Int32Array(M * 4), cm = new Float64Array(M), cx = new Float64Array(M), cy = new Float64Array(M), leaf = new Int32Array(M);
let used;
const cell = () => { child.fill(-1, used * 4, used * 4 + 4); cm[used] = cx[used] = cy[used] = 0; leaf[used] = -1; return used++; };
const tree = () => {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < N; i++) { lo = Math.min(lo, x[i], y[i]); hi = Math.max(hi, x[i], y[i]); }
  used = 0; cell(); const size = hi - lo + 1;
  for (let i = 0; i < N; i++) {
    let c = 0, x0 = lo, y0 = lo, s = size, p = i, depth = 0;
    for (;;) {
      const empty = cm[c] === 0;
      cx[c] += x[p] * mass[p]; cy[c] += y[p] * mass[p]; cm[c] += mass[p];
      if (empty || depth > 40) { if (empty) leaf[c] = p; break; }
      if (leaf[c] >= 0) { const q = leaf[c]; leaf[c] = -1; const h = s / 2, k = (x[q] > x0 + h ? 1 : 0) + (y[q] > y0 + h ? 2 : 0), n = child[c * 4 + k] = cell(); cx[n] = x[q] * mass[q]; cy[n] = y[q] * mass[q]; cm[n] = mass[q]; leaf[n] = q; }
      s /= 2; const k = (x[p] > x0 + s ? 1 : 0) + (y[p] > y0 + s ? 2 : 0);
      if (k & 1) x0 += s; if (k & 2) y0 += s;
      if (child[c * 4 + k] < 0) child[c * 4 + k] = cell();
      c = child[c * 4 + k]; depth++;
    }
  }
  return size;
};
const stack = new Int32Array(4096), sizes = new Float64Array(4096), ROUNDS = 420;
for (let t = 0; t < ROUNDS; t++) {
  const size = tree(); fx.fill(0); fy.fill(0);
  for (let i = 0; i < N; i++) {
    let n = 1; stack[0] = 0; sizes[0] = size;
    while (n) {
      const c = stack[--n], s = sizes[n]; if (!cm[c] || leaf[c] === i) continue;
      const dx = x[i] - cx[c] / cm[c], dy = y[i] - cy[c] / cm[c], d2 = dx * dx + dy * dy + 1;
      if (leaf[c] >= 0 || s * s < d2 * .8) { const f = 9 * mass[i] * cm[c] / d2; fx[i] += dx * f; fy[i] += dy * f; }
      else for (let k = 0; k < 4; k++) if (child[c * 4 + k] >= 0) { stack[n] = child[c * 4 + k]; sizes[n++] = s / 2; }
    }
    const d = Math.hypot(x[i], y[i]) + 1; fx[i] -= x[i] / d * mass[i] * 26; fy[i] -= y[i] / d * mass[i] * 62; // a wide picture
  }
  for (const [a, b] of edges) { const dx = x[b] - x[a], dy = y[b] - y[a]; fx[a] += dx; fy[a] += dy; fx[b] -= dx; fy[b] -= dy; }
  const heat = 34 * (1 - t / ROUNDS) + .5;
  for (let i = 0; i < N; i++) {
    const vx = fx[i] / mass[i], vy = fy[i] / mass[i], swing = Math.hypot(vx - px[i], vy - py[i]), l = Math.hypot(vx, vy) + 1e-9, s = Math.min(heat / l, .7 / (1 + .25 * Math.sqrt(swing)));
    x[i] += vx * s; y[i] += vy * s; px[i] = vx; py[i] = vy;
  }
}

// Additive drawing at twice the final size, then averaged down.
const W = 2400, H = 1200, S = 2, w = W * S, h = H * S, buffer = new Float32Array(w * h * 3);
const q = (v, p) => [...v].sort((a, b) => a - b)[Math.floor(p * (N - 1))];
const [x0, x1, y0, y1] = [q(x, .02), q(x, .98), q(y, .006), q(y, .97)], z = Math.min(w * .86 / (x1 - x0), h * .95 / (y1 - y0));
const X = i => w / 2 + (x[i] - (x0 + x1) / 2) * z, Y = i => h / 2 + (y[i] - (y0 + y1) / 2) * z;
const plot = (a, b, c, k) => { const i = a | 0, j = b | 0; if (i < 0 || j < 0 || i >= w || j >= h) return; const o = (j * w + i) * 3; buffer[o] += c[0] * k; buffer[o + 1] += c[1] * k; buffer[o + 2] += c[2] * k; };
const GOLD = [.945, .7, .32], IVORY = [.9, .84, .68], RED = [1, .26, .12], loud = new Set(top);
for (const [a, b, r] of edges) {
  const ax = X(a), ay = Y(a), dx = X(b) - ax, dy = Y(b) - ay, l = Math.hypot(dx, dy), n = Math.ceil(l), hot = r < 0 && loud.has(b);
  const k = (hot ? .2 : r < 0 ? .05 : .05) * Math.min(1, 260 / (l + 60)) ** (hot ? .3 : 1);
  for (let i = 0; i <= n; i++) plot(ax + dx * i / n, ay + dy * i / n, r < 0 ? RED : GOLD, k);
}
const disc = (i, radius, colour, k) => { const a = X(i), b = Y(i), r = Math.ceil(radius); for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const d = Math.hypot(u, v) / radius; if (d < 1) plot(a + u, b + v, colour, k * (1 - d ** 4)); } };
for (let i = 0; i < N; i++) if (!loud.has(i)) disc(i, 1.6 + Math.sqrt(degree[i]) * .62, warned[i] > received[i] / 2 ? RED : degree[i] > 40 ? GOLD : IVORY, .55);
for (const i of top) { disc(i, 26, RED, .16); disc(i, 5 + Math.sqrt(warned[i]) * .7, [1, .5, .3], 1.1); }
const image = Buffer.alloc(W * H * 3), base = [13, 15, 12];
for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let c = 0; c < 3; c++) {
  let v = 0; for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) v += buffer[((j * S + b) * w + i * S + a) * 3 + c];
  image[(j * W + i) * 3 + c] = Math.min(255, base[c] + (255 - base[c]) * (1 - Math.exp(-v / (S * S) * 2.3)));
}
writeFileSync(output + '.ppm', Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), image]));
spawnSync('cwebp', ['-quiet', '-q', '74', '-m', '6', output + '.ppm', '-o', output], { stdio: 'inherit' });
spawnSync('cwebp', ['-quiet', '-q', '74', '-m', '6', '-resize', '1200', '0', output + '.ppm', '-o', output.replace('.webp', '-1200.webp')], { stdio: 'inherit' });
rmSync(output + '.ppm');
const at = i => [(X(i) / w * 100).toFixed(1), (Y(i) / h * 100).toFixed(1)];
console.log('positions, % of the picture', top.slice(0, 5).map(i => [names[i], ...at(i)].join(' ')));
