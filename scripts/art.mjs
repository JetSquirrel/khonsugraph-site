// Code-drawn artwork for the home page. Everything is deterministic, so regenerating
// the page never changes the output unless these definitions change.
const round = n => Math.round(n * 10) / 10;
const random = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;

// Catmull-Rom spline through the points, as cubic Bézier segments.
const smooth = (points, tension = 6) => points.reduce((d, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const a = points[Math.max(i - 2, 0)], b = points[i - 1], c = points[Math.min(i + 1, points.length - 1)];
  return `${d}C${round(b[0] + (x - a[0]) / tension)} ${round(b[1] + (y - a[1]) / tension)} ${round(x - (c[0] - b[0]) / tension)} ${round(y - (c[1] - b[1]) / tension)} ${x} ${y}`;
}, '');

// A zero-length line with a round cap draws a dot; many of them fit in one compact path.
const dots = nodes => nodes.map(([x, y]) => `M${round(x)} ${round(y)}h0`).join('');

// The hero lights up the gold route painted into hero-traces (coordinates are image
// pixels, 1536 × 1024). hero-glow.webp is that route extracted from the illustration
// (artifacts/hero-glow.py), so it always registers. These strokes only reveal it, and
// are far wider than the line, so their exact position does not matter.
const heroRoute = [[372, 674], [402, 659], [470, 634], [527, 620], [565, 607], [587, 590], [577, 568], [603, 549], [649, 527], [708, 526], [760, 505], [801, 466], [862, 475], [927, 481], [1020, 440], [1094, 358], [1160, 364], [1222, 360], [1282, 320], [1343, 239]];
const heroNodes = [649, 801, 927, 1094, 1222, 1343].map(x => heroRoute.find(p => p[0] === x));
const heroDraw = 3.4, heroDelay = .5;
const heroLengths = heroRoute.reduce((all, p, i) => [...all, i ? all[i - 1] + Math.hypot(p[0] - heroRoute[i - 1][0], p[1] - heroRoute[i - 1][1]) : 0], []);
const heroWhen = point => round(heroDelay + heroDraw * heroLengths[heroRoute.indexOf(point)] / heroLengths.at(-1));

export const heroTrace = () => {
  const d = smooth(heroRoute, 5);
  const mask = (id, className) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024"><path class="${className}" pathLength="1" d="${d}"/></mask>`;
  const glow = (className, id) => `<image class="${className}" href="/assets/hero-glow.webp" width="1536" height="1024" mask="url(#${id})"/>`;
  return `<svg class="hero-trace" viewBox="0 0 1536 1024" aria-hidden="true"><defs>${mask('ht-reveal', 'ht-reveal')}${mask('ht-run', 'ht-run')}</defs><circle class="ht-moon" cx="1018" cy="138" r="70"/>${glow('ht-lit', 'ht-reveal')}${glow('ht-lit-run', 'ht-run')}${heroNodes.map(point => `<circle class="ht-flare" style="--at:${heroWhen(point)}s" cx="${point[0]}" cy="${point[1]}" r="30"/>`).join('')}</svg>`;
};

// Faint stars that carry the illustration's sky across to the left edge of the page.
export const heroSky = () => {
  const next = random(71), tiers = [[], [], []];
  for (let i = 0; i < 150; i++) tiers[next() < .62 ? 0 : next() < .75 ? 1 : 2].push([next() * 1000, next() * 700]);
  return `<svg class="hero-sky" viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${tiers.map((nodes, i) => `<path class="hs-${i}" d="${dots(nodes)}"/>`).join('')}</svg>`;
};
