// The two graphs a visitor can try on the homepage. Both are real: the AWS example the app
// repository tests against (examples/aws/golden.json, 0.4.0), and the services of Google's
// Online Boutique. Answers are shortened, never changed. home/demos.js makes them respond;
// without it every answer is simply listed.

// id: [name, label, x, y] in percent. On narrow screens x and y swap.
const aws = {
  net: ['Internet', 'Cidr', 9, 40], cidr: ['203.0.113.0/24', 'Cidr', 10, 80], igw: ['igw-shop', 'InternetGateway', 24, 10],
  lb: ['shop', 'LoadBalancer', 32, 36], sgw: ['web', 'SecurityGroup', 34, 66], tg: ['web', 'TargetGroup', 52, 32], vpc: ['shop', 'Vpc', 47, 9],
  web: ['web-1', 'Instance', 70, 42], sgd: ['db', 'SecurityGroup', 54, 88], db: ['db-1', 'Instance', 74, 78], pub: ['public', 'Subnet', 66, 14],
  priv: ['private', 'Subnet', 57, 60], region: ['us-east-1', 'Region', 84, 8], acct: ['123456789012', 'Account', 93, 55], rw: ['web-app', 'Role', 81, 29], rd: ['db-backup', 'Role', 90, 84]
};
const awsEdges = [['db', 'rd'], ['db', 'priv'], ['db', 'sgd'], ['web', 'rw'], ['web', 'pub'], ['web', 'sgw'], ['igw', 'vpc'], ['sgd', 'vpc'], ['sgw', 'sgd'], ['sgw', 'vpc'], ['vpc', 'region'], ['acct', 'rd'], ['acct', 'rw'], ['acct', 'region'], ['priv', 'vpc'], ['pub', 'vpc'], ['lb', 'tg'], ['lb', 'vpc'], ['lb', 'sgw'], ['tg', 'web'], ['cidr', 'sgw'], ['net', 'sgw'], ['net', 'igw'], ['net', 'lb']];
const web1 = 'shop/123456789012:us-east-1:i-web1';
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const facts = rows => `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

// One entry per feature in t.steps: what is lit, the command, and what it answers.
const steps = [
  { nodes: Object.keys(aws), edges: awsEdges, command: 'khonsu plugin sync --source shop', answer: facts([['status', 'complete'], ['nodes_written', 16], ['edges_written', 24], ['skipped_edges', 0]]) },
  { nodes: ['net', 'cidr', 'sgw'], edges: [['net', 'sgw'], ['cidr', 'sgw']], command: 'khonsu query --db graphs/aws --cypher "\n  MATCH (c:Cidr)-[a:ALLOWS]->(g:SecurityGroup)\n  RETURN c.cidr, a.protocol, a.ports, g.name"', answer: table(['c.cidr', 'a.protocol', 'a.ports', 'g.name'], [['0.0.0.0/0', 'tcp', 443, 'web'], ['203.0.113.0/24', 'tcp', 22, 'web']]) },
  { nodes: ['net', 'lb', 'tg', 'web'], edges: [['net', 'lb'], ['lb', 'tg'], ['tg', 'web']], command: `khonsu graph explore --db graphs/aws \\\n  --from shop/cidr:internet \\\n  --to ${web1} \\\n  --type ROUTES_TO,FORWARDS_TO`, answer: `<ol><li>Internet -[ROUTES_TO]-&gt; shop</li><li>shop -[FORWARDS_TO]-&gt; web</li><li>web -[ROUTES_TO]-&gt; web-1</li></ol>` },
  { nodes: ['region', 'vpc', 'sgw', 'sgd', 'web'], edges: [], size: { region: 2.3, vpc: 2.3, sgw: 1.55, sgd: 1.45, web: 1.35 }, command: 'khonsu graph analyze pagerank --db graphs/aws --top 5', answer: table(['name', 'label', 'pagerank'], [['us-east-1', 'Region', '0.217'], ['shop', 'Vpc', '0.216'], ['web', 'SecurityGroup', '0.080'], ['db', 'SecurityGroup', '0.067'], ['web-1', 'Instance', '0.055']]) },
  { nodes: ['web'], edges: [], size: { web: 1.8 }, command: `khonsu graph evidence --db graphs/aws \\\n  --node ${web1}`, answer: facts([['source', 'shop'], ['source_snapshot', 'shop#2'], ['source_coverage', 'complete'], ['assertion', 'explicit'], ['confidence', 'unknown']]) },
  { nodes: ['net', 'cidr', 'sgw', 'web', 'rw', 'sgd', 'db', 'rd'], edges: [['net', 'sgw'], ['cidr', 'sgw'], ['web', 'sgw'], ['web', 'rw'], ['sgw', 'sgd'], ['db', 'sgd'], ['db', 'rd']], command: 'khonsu dash check exposure.dash --db graphs/aws', answer: table(['query', 'rows'], [['open_groups', 2], ['internet_rules', 1], ['exposure', 2], ['roles', 2], ['lateral', 1]]) }
];

// Who calls whom in Online Boutique: 12 services, 16 call paths.
const shop = {
  loadgenerator: [50, 7], frontend: [50, 27], checkoutservice: [31, 49], recommendationservice: [72, 49], adservice: [90, 37],
  cartservice: [12, 70], currencyservice: [39, 72], shippingservice: [61, 72], productcatalogservice: [85, 73], 'redis-cart': [12, 92], paymentservice: [39, 93], emailservice: [64, 93]
};
const calls = [['loadgenerator', 'frontend'], ...['adservice', 'cartservice', 'checkoutservice', 'currencyservice', 'productcatalogservice', 'recommendationservice', 'shippingservice'].map(s => ['frontend', s]), ...['cartservice', 'currencyservice', 'emailservice', 'paymentservice', 'productcatalogservice', 'shippingservice'].map(s => ['checkoutservice', s]), ['recommendationservice', 'productcatalogservice'], ['cartservice', 'redis-cart']];
const impacted = service => { const hit = new Set(), walk = s => calls.forEach(([a, b]) => { if (b === s && !hit.has(a)) { hit.add(a); walk(a); } }); walk(service); return [...hit]; };

const lines = (edges, at, id) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges.map(([a, b]) => { const [p, q] = [at(a), at(b)]; return `<line data-e="${id(a, b)}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join('')}</svg>`;

export const bench = (t, docs) => {
  const key = (a, b) => `${a}-${b}`, at = n => aws[n].slice(2), flip = n => [aws[n][3], aws[n][2]];
  const lit = steps.map(s => ({ n: s.nodes, e: s.edges.map(e => key(...e)), s: s.size || {} }));
  return `<div class="bench" data-lit='${JSON.stringify(lit)}'><div class="bench-tabs" role="tablist" aria-orientation="vertical" aria-label="${t.demo.tabs}">${t.steps.map(([title], i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="answer-${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${title}</button>`).join('')}</div>
<div class="bench-panel"><div class="graph" role="img" aria-label="${t.demo.graph}"><div class="wide">${lines(awsEdges, at, key)}</div><div class="tall">${lines(awsEdges, flip, key)}</div>${Object.entries(aws).map(([id, [name, label, x, y]]) => `<div class="node" data-n="${id}" style="--x:${x}%;--y:${y}%"><i></i><b>${name}</b><small>${label}</small></div>`).join('')}</div>
${steps.map((s, i) => `<div class="answer" role="tabpanel" id="answer-${i}" aria-labelledby="tab-${i}"><div class="answer-text"><h3>${t.steps[i][0]}</h3><p>${t.steps[i][1]}</p><a href="${docs}${t.steps[i][3]}">${t.steps[i][2]}</a></div><div class="answer-run"><pre>${s.command.replaceAll('>', '&gt;')}</pre>${s.answer}</div></div>`).join('')}</div></div>`;
};

export const blast = t => {
  const first = 'redis-cart', hit = impacted(first), key = (a, b) => `${a}-${b}`;
  const on = (a, b) => (b === first || hit.includes(b)) && hit.includes(a);
  return `<div class="blast" data-text="${t.demo.fails}" data-none="${t.demo.nothing}"><div class="graph services">${lines(calls, s => shop[s], key).replace(/data-e="([^"]+)"/g, (m, e) => { const c = calls.find(c => key(...c) === e); return `${m} data-a="${c[0]}" data-b="${c[1]}"${on(...c) ? ' class="on"' : ''}`; })}${Object.entries(shop).map(([name, [x, y]]) => `<button type="button" class="node${name === first ? ' source' : hit.includes(name) ? ' on' : ''}" aria-pressed="${name === first}" data-hit="${impacted(name).join(' ')}" data-n="${name}" style="--x:${x}%;--y:${y}%"><i></i><b>${name.replace(/(service)$/, '<wbr>$1')}</b></button>`).join('')}</div><p class="blast-result" aria-live="polite">${t.demo.fails.replace('{s}', `<b>${first}</b>`).replace('{n}', hit.length)}</p></div>`;
};
