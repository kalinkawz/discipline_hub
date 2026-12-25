// Records : 1RM estimé, charge de travail, moment des tests.
// Fonctions pures, sans accès à la page ni aux données : testées par tests/records.test.js.
// Un record saisi ou testé est un doc { kind: 'measure', m: 'rm', exo, label, date, v, unit: 'kg' | 'reps', kg, reps, src: 'saisi' | 'test' }.
(() => {
  const DAY = 864e5, MAXR = 10;
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const days = (a, b) => Math.round((Date.parse(b + 'T00:00Z') - Date.parse(a + 'T00:00Z')) / DAY);
  const to = (v, s) => Math.round(v / s) * s;

  // 1RM estimé d'une série menée près de l'échec (formule d'Epley). Au-delà de 10 répétitions : trop imprécis, 0.
  const rm = (kg, reps) => (!(kg > 0) || !(reps >= 1) || reps > MAXR ? 0 : reps === 1 ? kg : to(kg * (1 + reps / 30), 0.5));

  // Mouvements à la barre : vrai test à une répétition (débutant : série lourde de 3 à 5).
  const BARRE = ['dev-couche', 'squat-barre', 'souleve-terre', 'dev-militaire'];
  // Exercices chargés avec des disques : la charge monte de 2,5 kg en 2,5 kg.
  const SUR_BARRE = [...BARRE, 'rowing-barre', 'curl-barre', 'hip-thrust'];
  // Au poids du corps : le plus de répétitions possible, sans minimum (choix de Nico : ces trois-là).
  const REPS = ['pompes', 'tractions', 'dips'];
  function kind(exo, level) {
    if (BARRE.includes(exo.id)) return level === 'deb' ? 'lourd' : 'rm';
    if (exo.load) return /^(force-haut|force-bas|tirage)$/.test(exo.role) ? 'lourd' : null;
    return REPS.includes(exo.id) ? 'max' : null;
  }

  // Haltères réglables : halt = { n: haltères (1 ou 2), barre: kg à vide, disques: [{ kg, n }] }.
  // Charges possibles pour un exercice à h haltères, même poids des deux côtés : [{ kg, cote: [disques d'un côté] }],
  // de la plus légère à la plus lourde, avec le moins de disques possible.
  function charges(halt, h) {
    if (!halt || !(num(halt.barre) > 0)) return [];
    const nb = h === 2 && num(halt.n) !== 1 ? 2 : 1;
    let tot = new Map([[0, []]]); // total d'un côté, en grammes
    for (const d of [...(halt.disques || [])].filter(d => num(d.kg) > 0).sort((a, b) => num(b.kg) - num(a.kg))) {
      const g = Math.round(num(d.kg) * 1000), max = Math.floor(num(d.n) / (2 * nb)), next = new Map(tot);
      for (const [t, l] of tot) for (let k = 1; k <= max; k++) {
        const c = [...l, ...Array(k).fill(num(d.kg))], o = next.get(t + k * g);
        if (!o || c.length < o.length) next.set(t + k * g, c);
      }
      tot = next;
    }
    return [...tot].sort((a, b) => a[0] - b[0]).map(([t, cote]) => ({ kg: Math.round(num(halt.barre) * 1000 + 2 * t) / 1000, cote }));
  }
  // La plus lourde charge possible sans dépasser kg (sinon la plus légère).
  const pose = (list, kg) => list.reduce((a, c) => (c.kg <= kg + 1e-6 ? c : a), list[0]);
  // Toutes les séries réussies aux haltères : que faire la prochaine fois ? tune = répétitions déjà ajoutées.
  // Petit saut de charge : on monte. Gros saut (plus de 20 %) : 4 répétitions de plus d'abord, puis la charge.
  // Au maximum : une répétition de plus.
  function monter(list, kg, tune) {
    const next = list.find(c => c.kg > kg + 1e-6), t = Number(tune) || 0;
    if (!next || (next.kg > kg * 1.2 && t < 4)) return { kg, tune: t + 1 };
    return { kg: next.kg, tune: Math.min(t, 0) };
  }

  // Charge pour des séries de `reps` en gardant 2 ou 3 répétitions en réserve ; barre : pas de 2,5 kg, sinon 1 kg.
  // Avec la liste des charges possibles (haltères réglables) : la plus lourde qui ne dépasse pas.
  const charge = (v, reps, exo, list) => { const x = v / (1 + (reps + 2.5) / 30); if (list?.length) return pose(list, x).kg; const s = SUR_BARRE.includes(exo?.id) ? 2.5 : 1; return Math.max(s, to(x, s)); };
  // Répétitions par série d'après le maximum en une série.
  const series = max => Math.max(1, Math.round(max * 0.65));

  // Meilleure valeur d'un exercice fait en séance : { v, kg, reps } ou null.
  function fait(exo, kg, reps) {
    const l = reps.filter(r => r > 0);
    if (exo.load) return l.map(r => ({ v: rm(kg, r), kg, reps: r })).reduce((a, b) => (b.v > (a?.v || 0) ? b : a), null);
    return REPS.includes(exo.id) && !(kg > 0) && l.length ? { v: Math.max(...l), kg: 0, reps: Math.max(...l) } : null;
  }

  // Histoire des records par exercice : { id: { exo, unit, pts: [{ d, v, kg, reps, src, id }], best } }.
  // Une séance n'y entre que si elle bat tout ce qui précède ; une saisie ou un test y est toujours.
  function histoire(exos, measures, sessions, today) {
    const byN = new Map(exos.map(e => [e.n.toLowerCase(), e])), byId = new Map(exos.map(e => [e.id, e])), raw = {}, out = {};
    const add = (e, p) => (raw[e.id] ??= []).push(p);
    for (const m of measures) if (m.m === 'rm' && byId.has(m.exo) && num(m.v) > 0 && m.date <= today) add(byId.get(m.exo), { d: m.date, v: num(m.v), kg: num(m.kg), reps: num(m.reps), src: m.src || 'saisi', id: m.id });
      // ancien test « Tractions max » du Suivi
      else if (m.m === 'perf' && /^tractions max$/i.test(String(m.label || '').trim()) && byId.has('tractions') && num(m.v) > 0 && m.date <= today) add(byId.get('tractions'), { d: m.date, v: num(m.v), kg: 0, reps: num(m.v), src: 'saisi', id: m.id });
    for (const s of sessions) if (s.status === 'done' && s.date && s.date <= today) for (const x of s.ex || []) {
      const e = byN.get(String(x.n || '').trim().toLowerCase());
      if (!e || e.unit !== 'reps' || x.test) continue;
      const got = String(x.done || '').split(',').map(num).filter(r => r > 0), f = fait(e, num(x.kg), got.length ? got : [num(x.r)]);
      if (f && f.v > 0) add(e, { d: s.date, ...f, src: 'seance' });
    }
    for (const id in raw) {
      // le même jour, la saisie passe avant la séance
      const l = raw[id].sort((a, b) => a.d.localeCompare(b.d) || (a.src === 'seance') - (b.src === 'seance'));
      let best = null;
      const pts = l.filter(p => { const up = !best || p.v > best.v; if (up) best = p; return up || p.src !== 'seance'; });
      out[id] = { exo: byId.get(id), unit: byId.get(id).load ? 'kg' : 'reps', pts, best };
    }
    return out;
  }

  // Tests de la semaine : en semaine 4 (allégée, donc plus frais), hors affûtage et récupération,
  // pour un exercice déjà fait au moins 2 fois en 5 semaines et pas testé depuis 3 semaines.
  // Deux par séance au plus, une fois par exercice. Renvoie { slotKey: 'rm' | 'lourd' | 'max' }.
  function tests(w, level, hist, sessions, today) {
    const out = {}, seen = new Set();
    if (w.week !== 4 || w.phase || w.pending) return out;
    const nb = {};
    for (const s of sessions) if (s.status === 'done' && s.date && days(s.date, today) >= 0 && days(s.date, today) <= 35)
      for (const n of new Set((s.ex || []).map(x => String(x.n || '').trim().toLowerCase()))) nb[n] = (nb[n] || 0) + 1;
    for (const s of w.sessions) {
      if (s.doneId || s.club) continue;
      let k = 0;
      for (const e of s.ex) {
        const t = kind(e.exo, level);
        if (!t || k >= 2 || seen.has(e.exo.id) || (nb[e.exo.n.toLowerCase()] || 0) < 2) continue;
        if ((hist[e.exo.id]?.pts || []).some(p => p.src === 'test' && days(p.d, today) < 21)) continue;
        out[e.slotKey] = t; seen.add(e.exo.id); k++;
      }
    }
    return out;
  }

  // Montée en charge avant un test, d'après le record connu.
  const montee = (v, exo, list) => (v > 0 ? [[5, 0.5], [3, 0.7], [1, 0.85]].map(([r, p]) => ({ r, kg: list?.length ? pose(list, v * p).kg : to(v * p, SUR_BARRE.includes(exo.id) ? 2.5 : 1) })) : [])
    .filter((x, i, l) => !i || x.kg !== l[i - 1].kg);

  const api = { REPS, rm, kind, charge, series, fait, histoire, tests, montee, charges, pose, monter, MAXR };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetRecords = api;
})();
