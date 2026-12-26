// Fils dispersés (les besoins) qui se rangent vers les trois repères (les outils)
(() => {
  const svg = document.getElementById('fils'), zone = svg.parentElement;
  const liens = [...document.querySelectorAll('.reperes a')], photo = document.querySelector('.portrait');
  const ordre = [1, 0, 2, 0, 2, 1, 2, 0, 1];
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tracer() {
    const z = zone.getBoundingClientRect(), large = innerWidth >= 992, p = photo.getBoundingClientRect();
    let cibles, fin, H;
    if (large) {
      cibles = liens.map(a => { const r = a.getBoundingClientRect(); return r.top - z.top + r.height / 2; });
      fin = liens[0].getBoundingClientRect().left - z.left - 24; H = z.height;
    } else {
      const c = p.top - z.top + p.height / 2;
      cibles = [c - 34, c, c + 34]; fin = z.width + 10; H = p.bottom - z.top;
    }
    svg.innerHTML = ordre.map((o, i) => {
      const y = H * (i / 8 * 1.1 - .05), f = cibles[o];
      return `<path id="fil${i}" pathLength="1" stroke-opacity="${[.35, .6, .9][i % 3]}" d="M-10 ${y} C ${fin * .3} ${y + (i % 2 ? -80 : 90)}, ${fin * (.5 + (i % 4) * .04)} ${f}, ${fin * .88} ${f} L ${fin} ${f}"/>`;
    }).join('') + (large ? cibles.map(y => `<circle cx="${fin + 3}" cy="${y}" r="6" fill="#fff"/>`).join('') : '')
      // Impulsions lumineuses : l'information circule des services vers les outils
      + (calme ? '' : [0, 2, 3, 5, 7].map((n, i) => `<circle r="4" fill="#fff" opacity="0"><animateMotion dur="5s" begin="${1.5 + i}s" repeatCount="indefinite"><mpath href="#fil${n}"/></animateMotion><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.1;.85;1" dur="5s" begin="${1.5 + i}s" repeatCount="indefinite"/></circle>`).join(''));
  }
  tracer();
  document.fonts?.ready.then(tracer);
  addEventListener('resize', tracer);
})();
