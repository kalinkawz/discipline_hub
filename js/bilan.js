// Bilan de l'effort : ce que l'appli « dit » en haut des écrans (style « Le mur »).
// Fonctions pures, sans accès à la page ni aux données : testées par tests/bilan.test.js.
(() => {
  const DAY = 864e5;
  const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const days = (a, b) => Math.round((toDate(b) - toDate(a)) / DAY);
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };

  const secs = t => { const p = String(t || '').trim().split(':').map(Number); return !t || p.some(isNaN) ? 0 : p.reduce((a, b) => a * 60 + b, 0); };
  const better = (p, a, b) => (p.low ? a < b : a > b);

  // « 5 × 5 », ou « 4 × 7-8 » si les séries faites diffèrent. Ce qui a été fait passe avant ce qui était prévu.
  function format(e) {
    const txt = String(e.r || '').trim(), dn = String(e.done || '').split(',').map(num).filter(v => v > 0);
    if (dn.length) { const lo = Math.min(...dn), hi = Math.max(...dn); return `${dn.length} × ${lo === hi ? hi : lo + '-' + hi}${/\d\s*s/i.test(txt) ? ' s' : ''}`; }
    return parseInt(e.s) > 0 && num(txt) > 0 ? `${parseInt(e.s)} × ${txt}` : '';
  }

  // Toutes les performances comparables, une par exercice (charge, sinon répétitions ou secondes)
  // et une par distance de course (temps). low : plus petit = mieux. pts : la meilleure valeur de chaque jour.
  function perfs(sessions, today) {
    const by = {};
    const add = (key, n, unit, pt) => { const p = (by[key] ??= { key, n, all: [] }); p.n = n; p.all.push({ ...pt, unit }); };
    for (const s of sessions) {
      if (s.status !== 'done' || !s.date || s.date > today) continue;
      for (const e of s.ex || []) {
        const n = String(e.n || '').trim().replace(/\s+/g, ' '), kg = num(e.kg), txt = String(e.r || '');
        if (!n || e.test || /min|round/i.test(txt)) continue; // un test de 1RM ne se compare pas à des séries
        const reps = Math.max(0, ...String(e.done || '').split(',').map(num), num(txt));
        const pt = { d: s.date, r: parseInt(txt) || 0, s: parseInt(e.s) || 0, f: format(e) };
        if (kg > 0) add(n.toLowerCase(), n, 'kg', { ...pt, v: kg });
        else if (reps > 0) add(n.toLowerCase(), n, /\bs/i.test(txt) ? 's' : 'reps', { ...pt, v: reps });
      }
      const km = Math.round(num(s.dist)), t = secs(s.time);
      if (s.type === 'course' && km > 0 && t > 0) add('course-' + km, `Course, ${km} km`, 'temps', { d: s.date, v: t });
    }
    return Object.values(by).map(({ key, n, all }) => {
      const last = all.reduce((x, y) => (y.d >= x.d ? y : x)), unit = all.some(x => x.unit === 'kg') ? 'kg' : last.unit;
      const p = { key, n, unit, low: unit === 'temps' }, day = {};
      p.all = all.filter(x => x.unit === unit).sort((a, b) => a.d.localeCompare(b.d));
      for (const x of p.all) if (!day[x.d] || better(p, x.v, day[x.d].v)) day[x.d] = x;
      p.pts = Object.values(day);
      return p;
    });
  }

  // Meilleure valeur des 4 dernières semaines, comparée à celle d'il y a `back` jours
  // (à défaut la plus ancienne d'au moins `min` jours). null si on ne peut pas comparer.
  function compare(p, today, back = 56, min = 21, max = Infinity) {
    const age = x => days(x.d, today), before = p.all.filter(x => age(x) >= min && age(x) <= max);
    if (!before.length) return null;
    const best = a => a.reduce((x, y) => (!x || better(p, y.v, x.v) ? y : x), null);
    const ref = (before.filter(x => age(x) >= back).pop() || before[0]).d, old = best(before.filter(x => x.d === ref));
    // une charge soulevée bien moins de fois ne prouve pas un progrès
    const now = best(p.all.filter(x => x.d > ref && age(x) <= 28 && (p.unit !== 'kg' || !old.r || !x.r || x.r >= old.r - 2)));
    return now && { old: old.v, now: now.v, oldDate: old.d, nowDate: now.d, f: now.f || '', up: better(p, now.v, old.v), same: now.v === old.v };
  }

  // « Plus fort » : les charges en progrès, le plus gros progrès en premier
  function gains(sessions, today) {
    return perfs(sessions, today).filter(p => p.unit === 'kg').map(p => ({ n: p.n, ...compare(p, today) }))
      .filter(g => g.up).sort((a, b) => b.now / b.old - a.now / a.old);
  }

  // Face-à-face : toi maintenant contre toi il y a `back` jours
  function duel(sessions, today, back) {
    const rows = perfs(sessions, today).map(p => { const c = compare(p, today, back, back, back + 60); return c && { n: p.n, unit: p.unit, ...c }; }).filter(Boolean);
    const count = (a, b) => sessions.filter(s => s.status === 'done' && s.date && days(s.date, today) >= a && days(s.date, today) < b).length;
    const old = count(back, back + 30), now = count(0, 30);
    if (old) rows.push({ n: 'Séances en 30 jours', unit: '', old, now, up: now > old, same: now === old });
    return { rows, win: rows.filter(x => x.up).length, lose: rows.filter(x => !x.up && !x.same).length };
  }

  // Gras perdu estimé : 1 kg de gras ≈ 7 700 kcal. jours : [{ eaten, need }], null pour un jour mal connu (pas compté).
  // kg > 0 : perdu ; kcal > 0 : mangé moins que dépensé.
  function gras(jours) {
    const l = jours.filter(Boolean), kcal = l.reduce((a, x) => a + x.need - x.eaten, 0);
    return { n: l.length, kcal: Math.round(kcal), kg: Math.round(kcal / 770) / 10 };
  }

  // Poids si on ne perdait que le gras estimé : part d'une pesée, puis suit les jours comptés (jours : [{ d, eaten, need }]).
  // Un jour pas compté laisse la courbe plate. pesees : [{ d, v }] triées.
  function poidsGras(pesees, jours) {
    const l = jours.filter(x => x && x.need).sort((a, b) => a.d.localeCompare(b.d));
    if (!l.length || !pesees.length) return [];
    const p0 = pesees.filter(p => p.d <= l[0].d).pop() || pesees[0], next = d => new Date(toDate(d).getTime() + DAY).toISOString().slice(0, 10);
    const pts = [{ d: p0.d, v: p0.v }];
    let v = p0.v;
    for (const x of l) {
      if (x.d < p0.d) continue;
      if (x.d > pts[pts.length - 1].d) pts.push({ d: x.d, v });
      v -= (x.need - x.eaten) / 7700;
      pts.push({ d: next(x.d), v });
    }
    return pts.length > 1 ? pts : [];
  }

  // Courbe du mur : un trait épais, le dernier point en jaune
  function courbe(vals) {
    if (vals.length < 2) return '';
    // 8 points au plus : on montre la tendance, pas chaque séance
    if (vals.length > 8) vals = Array.from({ length: 8 }, (_, i) => vals[Math.round(i * (vals.length - 1) / 7)]);
    const lo = Math.min(...vals), hi = Math.max(...vals), X = i => 6 + i / (vals.length - 1) * 316, Y = v => (hi === lo ? 45 : 78 - (v - lo) / (hi - lo) * 64);
    const P = vals.map((v, i) => [X(i), Y(v)]);
    let d = `M${P[0].map(v => v.toFixed(1)).join(' ')}`;
    for (let i = 1; i < P.length; i++) { const m = ((P[i - 1][0] + P[i][0]) / 2).toFixed(1); d += `C${m} ${P[i - 1][1].toFixed(1)} ${m} ${P[i][1].toFixed(1)} ${P[i].map(v => v.toFixed(1)).join(' ')}`; }
    const [x, y] = P[P.length - 1];
    return `<svg class="courbe" viewBox="0 0 340 92" aria-hidden="true"><path d="${d}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10"/></svg>`;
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
    if (doneToday) return 'C\'est fait. ' + (total <= 1 ? 'Ta première séance est notée.' : n <= 1 ? 'Tu es reparti.' : `${n} séances en 30 jours.`);
    if (!total) return 'Ta première séance t\'attend.';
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

  // Une petite jauge par semaine de programme (12 au plus). La dernière de parts est la semaine en cours.
  // total : 0 pour un programme sans fin (blocs de 4).
  function jauges(parts, total) {
    const tot = total || Math.max(4, Math.ceil(parts.length / 4) * 4), from = Math.max(0, Math.min(tot - 12, parts.length - 6)), n = Math.min(12, tot - from);
    let h = '';
    for (let i = from; i < from + n; i++) h += `<i${i === parts.length - 1 ? ' class="on"' : ''}><b style="width:${Math.round(Math.min(1, parts[i] || 0) * 100)}%"></b></i>`;
    const full = parts.filter(v => v >= 1).length;
    return `<div class="jauges" role="img" aria-label="${full} semaine${full > 1 ? 's' : ''} complète${full > 1 ? 's' : ''}${total ? ' sur ' + total : ''}">${h}</div>`;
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

  // Page « Mon année » : ce qu'on a fait, en quatre familles (dans l'ordre de dessin, la plus grande forme d'abord)
  const FAMILLES = [['muscu', 'Muscu'], ['club', 'Club'], ['course', 'Course et cardio'], ['mobilite', 'Mobilité']];
  const FAM = { muscu: 'muscu', course: 'course', cardio: 'course', natation: 'course', mobilite: 'mobilite' }; // le reste (savate, sports d'équipe) = club

  // Les 12 mois d'une année civile. st d'un jour : 'fait', 'repos', 'avant' (avant la toute première séance notée) ou 'avenir'.
  function annee(sessions, y, today) {
    const dn = sessions.filter(s => s.status === 'done' && s.date && s.date <= today), first = dn.reduce((a, s) => (!a || s.date < a ? s.date : a), '');
    const by = {}, fam = {};
    for (const s of dn) {
      if (+s.date.slice(0, 4) !== y) continue;
      const f = FAM[s.type] || 'club';
      (by[s.date] ??= new Set()).add(f); fam[f] = (fam[f] || 0) + 1;
    }
    const mois = Array.from({ length: 12 }, (_, m) => {
      const k = `${y}-${String(m + 1).padStart(2, '0')}`, nb = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      return { k, n: dn.filter(s => s.date.startsWith(k + '-')).length, lead: (toDate(k + '-01').getUTCDay() + 6) % 7,
        jours: Array.from({ length: nb }, (_, i) => {
          const d = `${k}-${String(i + 1).padStart(2, '0')}`, f = by[d] ? FAMILLES.map(x => x[0]).filter(x => by[d].has(x)) : [];
          return { d, f, st: f.length ? 'fait' : d > today ? 'avenir' : !first || d < first ? 'avant' : 'repos' };
        }) };
    });
    return { y, mois, fam, n: mois.reduce((a, m) => a + m.n, 0), actifs: Object.keys(by).length, first };
  }

  // Une forme par famille : carré, rond, losange, point. Deux séances le même jour : l'une dans l'autre.
  function forme(f, x, y, rang) {
    const c = x + 5, e = y + 5, r = rang ? 2.6 : 5;
    if (f === 'muscu') return `<rect class="f-muscu" x="${x}" y="${y}" width="10" height="10" rx="1.6"/>`;
    if (f === 'course') { const q = rang ? 3.4 : 5.6; return `<path class="f-course" d="M${c} ${e - q}L${c + q} ${e}L${c} ${e + q}L${c - q} ${e}Z"/>`; }
    return `<circle class="f-${f}" cx="${c}" cy="${e}" r="${f === 'mobilite' ? (rang ? 1.8 : 3) : r}"/>`;
  }

  // Un mois en petites cases, du lundi au dimanche
  function moisCases(m, today) {
    let h = '';
    m.jours.forEach((j, i) => {
      const p = m.lead + i, x = 1 + (p % 7) * 12, y = 1 + Math.floor(p / 7) * 12;
      if (j.f[0] !== 'muscu') h += `<rect class="j-${j.st === 'avant' || j.st === 'avenir' ? 'vide' : 'ok'}" x="${x}" y="${y}" width="10" height="10" rx="1.6"/>`;
      j.f.forEach((f, n) => { h += forme(f, x, y, n); });
      if (j.d === today) h += `<rect class="j-auj" x="${x - .6}" y="${y - .6}" width="11.2" height="11.2" rx="2"/>`;
    });
    return `<svg class="an-m" viewBox="0 0 84 73" aria-hidden="true">${h}</svg>`;
  }

  // Un bâton par mois, plus ou moins haut selon le nombre de séances ; pointillés pour les mois vides ou à venir
  function moisBatons(vals) {
    const max = Math.max(1, ...vals);
    return `<svg class="tally wk" viewBox="0 0 340 66" aria-hidden="true">${vals.map((v, i) => { const x = (8 + i * 29.4).toFixed(1); return v ? `<path class="b" d="M${x} ${(61 - 50 * v / max).toFixed(1)}V61" stroke-width="9"/>` : `<path class="nx" d="M${x} 11V61"/>`; }).join('')}</svg>`;
  }

  const api = { FAMILLES, annee, forme, moisCases, moisBatons, perfs, compare, duel, gras, poidsGras, courbe, gains, quand, phrase, batons, jauges, semaines };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetBilan = api;
})();
