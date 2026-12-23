// Makes the homepage's two example graphs respond. The markup comes from scripts/demos.mjs
// and is complete without this file. Nothing here moves on its own.
(() => {
  const bench = document.querySelector('.bench');
  if (bench) {
    const lit = JSON.parse(bench.dataset.lit), tabs = [...bench.querySelectorAll('[role=tab]')], answers = [...bench.querySelectorAll('.answer')];
    const show = (i, focus) => {
      tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', n === i); tab.tabIndex = n === i ? 0 : -1; });
      answers.forEach((answer, n) => { answer.hidden = n !== i; });
      bench.querySelectorAll('.node').forEach(node => {
        node.classList.toggle('on', lit[i].n.includes(node.dataset.n));
        node.style.setProperty('--size', lit[i].s[node.dataset.n] || 1);
      });
      bench.querySelectorAll('line').forEach(line => line.classList.toggle('on', lit[i].e.includes(line.dataset.e)));
      if (focus) tabs[i].focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => show(i));
      tab.addEventListener('keydown', e => {
        const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault(); show((to + tabs.length) % tabs.length, true);
      });
    });
    bench.classList.add('live');
    show(2); // the path, which the flight above has just followed
  }

  const blast = document.querySelector('.blast');
  if (blast) {
    const nodes = [...blast.querySelectorAll('.node')], result = blast.querySelector('.blast-result');
    nodes.forEach(node => node.addEventListener('click', () => {
      const hit = node.dataset.hit ? node.dataset.hit.split(' ') : [], name = node.dataset.n;
      nodes.forEach(n => { n.classList.toggle('source', n === node); n.classList.toggle('on', hit.includes(n.dataset.n)); n.setAttribute('aria-pressed', n === node); });
      blast.querySelectorAll('line').forEach(l => l.classList.toggle('on', hit.includes(l.dataset.a) && (l.dataset.b === name || hit.includes(l.dataset.b))));
      const [before, after] = (hit.length ? blast.dataset.text : blast.dataset.none).replace('{n}', hit.length).split('{s}'), strong = document.createElement('b');
      strong.textContent = name;
      result.replaceChildren(before, strong, after);
    }));
  }
})();
