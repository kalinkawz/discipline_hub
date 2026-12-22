// Bilan de l'effort : ce que l'appli « dit » en haut des écrans (style « Le mur »).
// Fonctions pures, sans accès à la page ni aux données : testées par tests/bilan.test.js.
(() => {
  const DAY = 864e5;
  const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const days = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };

  // « Plus fort » : meilleure charge des 4 dernières semaines, comparée à celle d'il y a 8 semaines
  // (à défaut, la plus ancienne qui date d'au moins 3 semaines). Le plus gros progrès en premier.
  function gains(sessions, today) {
    const by = {};
    for (const s of sessions) {
      if (s.status !== 'done' || !s.date || s.date > today) continue;
      for (const e of s.ex || []) {
        const n = String(e.n || '').trim().replace(/\s+/g, ' '), kg = num(e.kg);
        if (n && kg > 0) (by[n.toLowerCase()] ??= []).push({ n, d: s.date, kg, r: parseInt(e.r) || 0 });
      }
    }
    const out = [];
    for (const l of Object.values(by)) {
      const best = a => a.reduce((x, y) => (!x || y.kg > x.kg ? y : x), null);
      const before = l.filter(x => days(x.d, today) >= 21).sort((a, b) => a.d.localeCompare(b.d));
      if (!before.length) continue;
      const ref = (before.filter(x => days(x.d, today) >= 56).pop() || before[0]).d;
      const old = best(before.filter(x => x.d === ref));
      // une charge soulevée bien moins de fois ne prouve pas un progrès
      const now = best(l.filter(x => x.d > ref && days(x.d, today) <= 28 && (!old.r || !x.r || x.r >= old.r - 2)));
      if (now && now.kg > old.kg) out.push({ n: now.n, old: old.kg, now: now.kg, oldDate: old.d, nowDate: now.d });
    }
    return out.sort((a, b) => b.now / b.old - a.now / a.old);
  }

  // « en octobre », ou « il y a 3 semaines » si c'est le mois en cours
  function quand(k, today) {
    if (k.slice(0, 7) === today.slice(0, 7)) { const w = Math.max(1, Math.round(days(k, today) / 7)); return `il y a ${w} semaine${w > 1 ? 's' : ''}`; }
    const o = { month: 'long', timeZone: 'UTC' };
    if (days(k, today) > 330) o.year = 'numeric';
    return 'en ' + toDate(k).toLocaleDateString('fr-FR', o);
  }

  // Phrase de l'accueil. n : séances des 30 derniers jours, total : toutes, todo : une séance attend aujourd'hui
  function phrase({ n, total, doneToday, todo }) {
    if (doneToday) return 'C\'est fait. ' + (total <= 1 ? 'Ton premier bâton est sur le mur.' : n <= 1 ? 'Tu es reparti.' : `${n} séances en 30 jours.`);
    if (!total) return 'Ton premier bâton t\'attend.';
    if (!n) return 'On s\'y remet ?';
    return (n === 1 ? 'Une séance de faite.' : `Déjà ${n} séances.`) + (todo ? ` La ${n + 1}e t'attend.` : ' Aujourd\'hui, repos.');
  }

  // Bâtons comptés par cinq, tracés comme à la main (toujours les mêmes d'un affichage à l'autre)
  function batons(count, next) {
    const n = Math.min(30, count), tot = n + (next && n < 30 ? 1 : 0), g = Math.max(1, Math.ceil(tot / 5));
    const j = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    let h = '';
    for (let i = 0; i < tot; i++) {
      const x = 12 + Math.floor(i / 5) * 86, k = i % 5, f = v => v.toFixed(1), nx = i >= n;
      const d = k < 4
        ? (nx ? `M${x + k * 15} 7V61` : `M${f(x + k * 15 + j(i, 1) * 3 - 1.5)} ${f(4 + j(i, 2) * 3)}Q${f(x + k * 15 + j(i, 3) * 4 - 2)} 32 ${f(x + k * 15 + j(i, 4) * 3 - 1.5)} ${f(60 + j(i, 5) * 3)}`)
        : `M${x - 9} 50Q${x + 22} 32 ${x + 54} 15`;
      h += nx ? `<path class="nx" d="${d}"/>` : `<path class="b${i === n - 1 ? ' last' : ''}" pathLength="1" d="${d}" stroke-width="${f(5.5 + j(i, 6) * 1.3)}"/>`;
    }
    return `<svg class="tally" viewBox="0 0 ${g * 86} 68" style="--g:${g}" aria-hidden="true">${h}</svg>`;
  }

  // Un bâton par semaine de programme : plein si tout est fait, partiel sinon, pointillés pour la suite.
  // parts : part faite de chaque semaine commencée (0 à 1). total : 0 pour un programme sans fin (blocs de 4).
  function semaines(parts, total) {
    const tot = total || Math.max(4, Math.ceil(parts.length / 4) * 4), from = Math.max(0, tot - 12);
    const n = tot - from, W = 340, gap = n > 1 ? Math.min(46, (W - 12) / (n - 1)) : 0;
    let h = '';
    for (let i = 0; i < n; i++) {
      const x = (6 + i * gap).toFixed(1), v = Math.min(1, parts[from + i] || 0);
      if (v < 1) h += `<path class="nx" d="M${x} 5V${(v ? 61 - 56 * v - 10 : 61).toFixed(1)}"/>`;
      if (v > 0) h += `<path class="b" d="M${x} ${(61 - 56 * v).toFixed(1)}V61" stroke-width="9"/>`;
    }
    const full = parts.filter(v => v >= 1).length;
    return `<svg class="tally wk" viewBox="0 0 ${W} 66" role="img" aria-label="${full} semaine${full > 1 ? 's' : ''} complète${full > 1 ? 's' : ''}${total ? ' sur ' + total : ''}">${h}</svg>`;
  }

  const api = { gains, quand, phrase, batons, semaines };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetBilan = api;
})();
