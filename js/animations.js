// Animations : titre, défilement, apparitions, cartes, frise, boutons
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Titre lettre par lettre (le texte complet reste lisible par les lecteurs d'écran)
  const titre = document.getElementById('titre');
  if (!calme) {
    const texte = titre.textContent; let n = 0;
    titre.innerHTML = `<span class="visually-hidden">${texte}</span><span aria-hidden="true">` + texte.split(' ').map(m =>
      `<span class="mot">${[...m].map(l => `<span class="lettre" style="animation-delay:${(.2 + n++ * .03).toFixed(2)}s">${l}</span>`).join('')}</span>`).join(' ') + '</span>';
  }

  // Barre de progression et frise du parcours
  // (la ligne s'arrête au dernier point de la frise)
  const barre = document.getElementById('progression'), frise = document.querySelector('.frise');
  let attente = false;
  const defiler = () => {
    attente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    frise.style.setProperty('--fin', frise.lastElementChild.offsetHeight - 28 + 'px');
    barre.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (!calme) { const r = frise.getBoundingClientRect(); frise.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight * .75 - r.top) / r.height))); }
  };
  addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(defiler); } }, {passive: true});
  defiler();

  // Scènes des cartes : jouées à l'apparition, rejouées au survol ou au toucher
  const jouer = carte => { if (calme || carte.dataset.joue) return; carte.dataset.joue = 1; carte.classList.add('joue'); setTimeout(() => { carte.classList.remove('joue'); delete carte.dataset.joue; }, 3200); };
  document.querySelectorAll('.carte').forEach(c => {
    c.addEventListener('pointerenter', () => jouer(c));
    if (calme || !matchMedia('(hover: hover)').matches) return;
    c.addEventListener('pointermove', e => {
      const r = c.parentElement.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.transform = `translateY(-6px) rotateX(${(y / r.height - .5) * -7}deg) rotateY(${(x / r.width - .5) * 7}deg)`;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  // Apparition au défilement
  const vus = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    vus.unobserve(e.target); e.target.classList.add('visible'); e.target.dispatchEvent(new Event('revele'));
    const c = e.target.querySelector('.carte'); if (c) jouer(c);
  }), {threshold: .12});
  document.querySelectorAll('.revele').forEach(e => vus.observe(e));

  // Onde au clic sur les boutons
  if (!calme) document.addEventListener('click', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), t = Math.max(r.width, r.height), o = document.createElement('span');
    o.className = 'onde'; o.style.cssText = `width:${t}px;height:${t}px;left:${(e.clientX || r.left + r.width / 2) - r.left - t / 2}px;top:${(e.clientY || r.top + r.height / 2) - r.top - t / 2}px`;
    b.append(o); setTimeout(() => o.remove(), 650);
  });
})();
