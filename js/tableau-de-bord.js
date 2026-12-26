// Tableau de bord RH de démonstration. Toutes les données sont fictives et générées ici.
(() => {
  const $ = id => document.getElementById(id);
  const MOIS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const COURT = ['Janv.','Févr.','Mars','Avr.','Mai','Juin','Juil.','Août','Sept.','Oct.','Nov.','Déc.'];
  const SAISON = [1.25,1.3,1.1,.95,.9,.85,.7,.65,.9,1.05,1.15,1.25];
  const DIRECTIONS = [['Éducation et enfance',214,1.15],['Services techniques',168,1.1],['Solidarités',96,1],['Culture et sports',74,.85],['Administration générale',58,.75],['Informatique',22,.6]];
  const TRANCHES = [['Moins de 30 ans',0,29],['30 à 39 ans',30,39],['40 à 49 ans',40,49],['50 à 59 ans',50,59],['60 ans et plus',60,99]];
  const BLEU = '#1c74b0', PALE = '#c3d3e3';
  const nb = (v, d = 0) => v.toLocaleString('fr-FR', {minimumFractionDigits: d, maximumFractionDigits: d});

  // Générateur à graine fixe : les mêmes agents fictifs à chaque visite
  let g = 2026;
  const alea = () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const agents = DIRECTIONS.flatMap(([direction, n, risque]) => Array.from({length: n}, () => ({
    direction,
    statut: alea() < .76 ? 'Titulaire' : 'Contractuel',
    age: Math.round(22 + (alea() + alea() + alea()) / 3 * 46),
    forme: alea() < .58,
    absences: SAISON.map(s => alea() < .17 * s * risque ? 1 + Math.floor(alea() ** 1.3 * 30) : 0)
  })));

  $('f-direction').innerHTML = '<option value="">Toutes les directions</option>' + DIRECTIONS.map(d => `<option>${d[0]}</option>`).join('');

  const bulle = $('bulle');
  const montrer = (texte, x, y) => { bulle.textContent = texte; bulle.hidden = false; const b = bulle.getBoundingClientRect(); bulle.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, x - b.width / 2)) + 'px'; bulle.style.top = Math.max(8, y - b.height - 14) + 'px'; };
  const cacher = () => { bulle.hidden = true; };

  function calculer() {
    const direction = $('f-direction').value, statut = $('f-statut').value;
    const parStatut = agents.filter(a => !statut || a.statut === statut);
    const sel = parStatut.filter(a => !direction || a.direction === direction), n = sel.length;
    const jours = MOIS.map((_, m) => sel.reduce((s, a) => s + a.absences[m], 0));
    return {direction, statut, n, jours,
      taux: jours.map(j => 100 * j / (n * 30)),
      annuel: 100 * jours.reduce((a, b) => a + b, 0) / (n * 360),
      formes: 100 * sel.filter(a => a.forme).length / n,
      age: sel.reduce((s, a) => s + a.age, 0) / n,
      directions: DIRECTIONS.map(([d]) => [d, parStatut.filter(a => a.direction === d).length]),
      tranches: TRANCHES.map(([t, a, b]) => [t, sel.filter(x => x.age >= a && x.age <= b).length])};
  }

  function courbe(r) {
    const hote = $('g-mois'), L = hote.clientWidth, H = 250, m = {g: 44, d: 26, h: 24, b: 30};
    const max = Math.max(4, Math.ceil(Math.max(...r.taux) / 4) * 4);
    const x = i => m.g + i * (L - m.g - m.d) / 11, y = v => H - m.b - v / max * (H - m.h - m.b);
    const pas = L < 560 ? 3 : 1, haut = r.taux.indexOf(Math.max(...r.taux));
    hote.innerHTML = `<svg height="${H}" viewBox="0 0 ${L} ${H}" role="img" tabindex="0" aria-label="Absentéisme mensuel : maximum de ${nb(r.taux[haut], 1)} % en ${MOIS[haut].toLowerCase()}. Flèches gauche et droite pour lire chaque mois.">
      ${[0, 1, 2, 3, 4].map(k => { const v = max * k / 4; return `<line x1="${m.g}" x2="${L - m.d}" y1="${y(v)}" y2="${y(v)}" stroke="#e3eaf2"/><text x="${m.g - 8}" y="${y(v) + 5}" text-anchor="end">${nb(v)} %</text>`; }).join('')}
      ${COURT.map((c, i) => i % pas ? '' : `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${c}</text>`).join('')}
      <path d="${r.taux.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join('')}" class="ligne" pathLength="1" fill="none" stroke="${BLEU}" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="${x(haut)}" cy="${y(r.taux[haut])}" r="4.5" fill="${BLEU}" stroke="#fff" stroke-width="2"/>
      <text class="val" x="${x(haut)}" y="${y(r.taux[haut]) - 11}" text-anchor="middle">${nb(r.taux[haut], 1)} %</text>
      <g class="repere" visibility="hidden"><line y1="${m.h}" y2="${H - m.b}" stroke="#8ba0b8"/><circle r="5" fill="${BLEU}" stroke="#fff" stroke-width="2"/></g>
      <rect x="0" y="0" width="${L}" height="${H}" fill="transparent"/></svg>`;
    const svg = hote.firstElementChild, rep = svg.querySelector('.repere'); let actif = 0;
    const viser = i => { actif = Math.max(0, Math.min(11, i)); rep.setAttribute('visibility', 'visible'); const [l, c] = rep.children;
      l.setAttribute('x1', x(actif)); l.setAttribute('x2', x(actif)); c.setAttribute('cx', x(actif)); c.setAttribute('cy', y(r.taux[actif]));
      const b = svg.getBoundingClientRect(); montrer(`${MOIS[actif]} : ${nb(r.taux[actif], 1)} % (${nb(r.jours[actif])} jours)`, b.left + x(actif), b.top + y(r.taux[actif])); };
    const quitter = () => { rep.setAttribute('visibility', 'hidden'); cacher(); };
    svg.addEventListener('pointermove', e => viser(Math.round((e.clientX - svg.getBoundingClientRect().left - m.g) / (L - m.g - m.d) * 11)));
    svg.addEventListener('pointerleave', quitter); svg.addEventListener('blur', quitter);
    svg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') viser(actif + 1); else if (e.key === 'ArrowLeft') viser(actif - 1); else return; e.preventDefault(); });
  }

  function barres(hote, lignes, total, choisi, clic) {
    const L = hote.clientWidth, h = 40, G = Math.min(178, L * .56), max = Math.max(...lignes.map(l => l[1]), 1);
    hote.innerHTML = `<svg height="${lignes.length * h}" viewBox="0 0 ${L} ${lignes.length * h}" role="img" aria-label="${lignes.map(l => `${l[0]} : ${l[1]}`).join(', ')}">` + lignes.map(([nom, v], i) => {
      const w = v / max * (L - G - 48), r = Math.min(4, w / 2), y = i * h + 10;
      return `<g data-i="${i}" class="${clic ? 'cliquable' : ''}"><rect y="${i * h}" width="${L}" height="${h}" fill="transparent"/><text x="0" y="${y + 15}">${nom}</text>
        ${v ? `<path class="barre" fill="${choisi && choisi !== nom ? PALE : BLEU}" d="M${G} ${y}h${w - r}q${r} 0 ${r} ${r}v${20 - 2 * r}q0 ${r} ${-r} ${r}h${r - w}z"/>` : ''}
        <text class="val" x="${G + w + 8}" y="${y + 15}">${nb(v)}</text></g>`; }).join('') + '</svg>';
    hote.querySelectorAll('g').forEach(e => { const [nom, v] = lignes[e.dataset.i];
      e.addEventListener('pointermove', ev => montrer(`${nom} : ${nb(v)} agents, ${nb(100 * v / total)} %`, ev.clientX, ev.clientY));
      e.addEventListener('pointerleave', cacher);
      if (clic) e.addEventListener('click', () => { cacher(); clic(nom); }); });
  }

  function requete(r) {
    const f = [r.direction && `ag.direction = '${r.direction}'`, r.statut && `ag.statut = '${r.statut}'`].filter(Boolean);
    return `-- absence : une ligne par agent et par mois (jours = 0 si aucune absence)
SELECT ab.mois,
       SUM(ab.jours) AS jours_absence,
       ROUND(100.0 * SUM(ab.jours) / (COUNT(*) * 30), 1) AS taux
FROM   absence ab
JOIN   agent ag ON ag.id = ab.agent_id
${f.length ? 'WHERE  ' + f.join('\n  AND  ') + '\n' : ''}GROUP  BY ab.mois
ORDER  BY ab.mois;`;
  }

  // Les chiffres défilent de l'ancienne valeur à la nouvelle
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, avant = [0, 0, 0, 0];
  function compter(dd, i, fin, d, unite) {
    const de = avant[i], t0 = performance.now(), ecrire = v => { dd.textContent = nb(v, d) + unite; };
    avant[i] = fin; ecrire(calme ? fin : de); if (calme) return;
    let fini = false;
    const pas = t => { if (fini) return; const p = Math.min(1, Math.max(0, (t - t0) / 800)); ecrire(de + (fin - de) * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(pas); };
    requestAnimationFrame(pas); setTimeout(() => { fini = true; ecrire(fin); }, 900);
  }

  let r;
  function afficher() {
    r = calculer();
    const val = [['Agents', r.n, 0, ''], ['Absentéisme sur l’année', r.annuel, 1, ' %'], ['Agents formés dans l’année', r.formes, 0, ' %'], ['Âge moyen', r.age, 0, ' ans']];
    $('chiffres').innerHTML = val.map(([t]) => `<div class="col-6 col-lg-3"><dt>${t}</dt><dd></dd></div>`).join('');
    $('chiffres').querySelectorAll('dd').forEach((dd, i) => compter(dd, i, ...val[i].slice(1)));
    $('annonce').textContent = val.map(([t, v, d, u]) => `${t} : ${nb(v, d)}${u}`).join(', ');
    courbe(r);
    barres($('g-direction'), r.directions, r.directions.reduce((s, d) => s + d[1], 0), r.direction, nom => { $('f-direction').value = r.direction === nom ? '' : nom; afficher(); });
    barres($('g-age'), r.tranches, r.n);
    $('t-mois').innerHTML = '<thead><tr><th scope="col">Mois</th><th scope="col" class="text-end">Jours d’absence</th><th scope="col" class="text-end">Taux</th></tr></thead><tbody>' + MOIS.map((m, i) => `<tr><th scope="row" class="fw-normal">${m}</th><td class="text-end">${nb(r.jours[i])}</td><td class="text-end">${nb(r.taux[i], 1)} %</td></tr>`).join('') + '</tbody>';
    $('sql').textContent = requete(r);
  }

  $('filtres').addEventListener('change', afficher);
  $('filtres').addEventListener('submit', e => e.preventDefault());
  $('filtres').addEventListener('reset', () => setTimeout(afficher));
  $('export').addEventListener('click', () => {
    const lignes = [['Données fictives', r.direction || 'Toutes les directions', r.statut || 'Tous les statuts'], ['Mois', 'Jours d’absence', 'Taux (%)'], ...MOIS.map((m, i) => [m, r.jours[i], nb(r.taux[i], 1)])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lignes.map(l => l.join(';')).join('\r\n')], {type: 'text/csv;charset=utf-8'}));
    a.download = 'absenteisme_demo.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  addEventListener('scroll', () => { cacher(); $('g-mois').querySelector('.repere')?.setAttribute('visibility', 'hidden'); }, {passive: true});
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(afficher, 120); });
  afficher();
  document.querySelector('.panneau').addEventListener('revele', () => { avant.fill(0); afficher(); });
})();
