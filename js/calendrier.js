// Calendrier : calculs purs (dates en 'AAAA-MM-JJ', heures en minutes depuis minuit).
// Testé par tests/calendrier.test.js. L'affichage est dans js/app.js.
(function () {
  const DAY = 864e5, H0 = 360, H1 = 1380, PAS = 15;
  const utc = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const plus = (s, n) => new Date(utc(s) + n * DAY).toISOString().slice(0, 10);
  const ecart = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
  const jour = s => (new Date(utc(s)).getUTCDay() + 6) % 7; // 0 = lundi
  const lundi = s => plus(s, -jour(s));
  const semaine = s => Array.from({ length: 7 }, (_, i) => plus(lundi(s), i));
  const mois = s => { const p = s.slice(0, 8) + '01', g = lundi(p), n = []; for (let d = g; d < p || d.slice(0, 7) === p.slice(0, 7) || n.length % 7; d = plus(d, 1)) n.push(d); return n; };
  const moisPlus = (s, n) => { const [y, m] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10); };
  const hm = m => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
  const duree = m => m < 60 ? `${m} min` : hm(m);
  const cale = (m, dur) => Math.max(H0, Math.min(H1 - Math.min(dur || PAS, H1 - H0), Math.round(m / PAS) * PAS));

  // le bloc a-t-il lieu ce jour-là ?
  const lieu = (e, d) => {
    if (e.ex && e.ex[d]) return false;
    if (!e.days) return e.date === d;
    return d >= e.date && !(e.to && d > e.to) && e.days.includes(jour(d));
  };

  // blocs qui se chevauchent : côte à côte. Rend [{ e, col, n }]
  function colonnes(l) {
    const out = [], long = e => Math.max(e.dur || 0, 30);
    let g = [], fin = -1;
    const ferme = () => { const c = []; const r = g.map(e => { let k = c.findIndex(x => x <= e.h); if (k < 0) k = c.length; c[k] = e.h + long(e); return { e, col: k }; }); for (const x of r) out.push({ ...x, n: c.length }); g = []; };
    for (const e of [...l].sort((a, b) => a.h - b.h)) {
      if (g.length && e.h >= fin) { ferme(); fin = -1; }
      g.push(e); fin = Math.max(fin, e.h + long(e));
    }
    if (g.length) ferme();
    return out;
  }

  // heure libre la plus naturelle pour une séance
  const libre = (pris, dur) => [1080, 1140, 720, 600, 960, 420, 1200].find(h => !pris.some(e => e.h != null && e.h < h + dur && h < e.h + (e.dur || 30))) ?? 1080;

  // séances du programme encore à placer : `prises` = clés déjà placées ou faites (une fois chacune)
  function aPlacer(sessions, prises) {
    const p = [...prises];
    return sessions.filter(s => { const i = p.indexOf(s.key); if (i < 0) return true; p.splice(i, 1); return false; });
  }

  // Changements à enregistrer : { id: document ou null (supprimé) }.
  // ce jour seulement : le bloc sort de la série
  const seul = (e, d, nv, id) => {
    const { days, to, ex, ...b } = e;
    return { [e.id]: { ...e, ex: { ...e.ex, [d]: 1 } }, [id]: { ...b, ...nv, id } };
  };
  // ce jour et les suivants : la série s'arrête la veille, une autre prend la suite
  const suite = (e, d, nv, id) => {
    const avant = Array.from({ length: Math.max(0, Math.min(ecart(e.date, d), 7)) }, (_, i) => plus(e.date, i)).some(x => e.days.includes(jour(x)));
    if (!avant) return { [e.id]: nv && { ...e, ...nv } };
    return { [e.id]: { ...e, to: plus(d, -1) }, ...(nv ? { [id]: { ...e, date: d, ...nv, id } } : {}) };
  };

  const api = { H0, H1, PAS, plus, ecart, jour, lundi, semaine, mois, moisPlus, hm, duree, cale, lieu, colonnes, libre, aPlacer, seul, suite };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetCalendrier = api;
})();
