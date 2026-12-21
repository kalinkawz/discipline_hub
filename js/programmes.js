/* Moteur des programmes d'entraînement : fonctions pures, sans accès aux données de l'appli.
   Le catalogue (exercices, séances types, sports) est dans js/programmes-data.js.
   Navigateur : window.carnetProg ; Node (tests) : module.exports. */
(function () {
  const DAY = 864e5;
  const toUTC = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const mondayUTC = s => { const t = toUTC(s), wd = (new Date(t).getUTCDay() + 6) % 7; return t - wd * DAY; };
  const LEVELS = { deb: 0, reg: 1, conf: 2 };
  const WEEK_F = [1, 1.1, 1.2, 0.7];

  // Semaine 1 = semaine (lundi → dimanche) du lancement ; cycles de 4 semaines.
  function cycleInfo(start, day) {
    const w = Math.max(0, Math.round((mondayUTC(day) - mondayUTC(start)) / (7 * DAY)));
    return { cycle: Math.floor(w / 4), week: (w % 4) + 1 };
  }

  // Séries et répétitions (ou secondes, minutes…) pour une case de séance.
  // slot.s : nombre de séries, ou [débutant, régulier, confirmé].
  // slot.rx : répétitions propres à un exercice ({ id: [deb, reg, conf] }), sinon slot.r.
  // Exercice avec charge (exo.load) ou case fixe (slot.fix) : les répétitions ne bougent pas,
  // on progresse en ajoutant du poids ; la semaine 4 retire une série.
  // slot.max : plafond (ex. minutes de sortie longue, répétitions de fractionné).
  function dose(slot, level, week, cycle, phase, exo) {
    if (phase === 'recup') return null;
    const li = LEVELS[level] ?? 1;
    const reps = (exo && slot.rx && slot.rx[exo.id]) || slot.r;
    const base = reps[li];
    const fixed = !!(slot.fix || (exo && exo.load));
    let s = Array.isArray(slot.s) ? slot.s[li] : (slot.s || 1);
    let r = base;
    if (!fixed) r = Math.max(1, Math.round(base * WEEK_F[(week || 1) - 1] * Math.min(1.3, 1 + 0.05 * (cycle || 0))));
    if (slot.max) r = Math.min(slot.max, r);
    // semaine 4 allégée : une série de moins ; pour la course et les rounds, seule la durée baisse
    const endu = exo && (exo.unit === 'min' || exo.unit === 'rounds' || exo.t);
    if (week === 4 && (fixed || !endu)) s = Math.max(1, s - 1);
    if (phase === 'aff') s = Math.max(1, Math.round(s * 0.6));
    return { s, r };
  }

  // Repos entre deux séries, en secondes, selon le rôle de l'exercice.
  const REST = { 'force-haut': 90, 'force-bas': 90, tirage: 90, explo: 90, 'puissance-haut': 90, fractionne: 90,
    gainage: 45, prevention: 45, cou: 30, triceps: 75, biceps: 75, mollets: 60, ischios: 90, seuil: 120, 'prevention-jambes': 45, cardio: 30, agilite: 60, vitesse: 90, reaction: 60, intermittent: 120, rounds: 60 };
  function restFor(exo, slot) {
    if (slot && slot.rest && (!slot.rx || !exo || !slot.rx[exo.id])) return slot.rest;
    return (exo && REST[exo.role]) || 60;
  }

  // Durée estimée d'une séance (minutes, arrondie à 5) : effort + repos + 1 min de mise en place
  // par exercice. exo.t = secondes par répétition quand ce n'est pas un mouvement de musculation
  // (fractionné, lignes droites) ; « par jambe / par côté » compte double, « par direction » × 4.
  function estimate(ex) {
    let t = 0;
    for (const e of ex) {
      const c = e.exo.cons || '', k = /par direction/.test(c) ? 4 : /par (jambe|côté|bras)/.test(c) ? 2 : 1;
      if (e.unit === 'min') t += e.s * e.r * 60 + (e.s - 1) * e.rest;
      else if (e.unit === 'rounds') t += e.r * 180;
      else t += e.s * e.r * k * (e.unit === 's' ? 1 : e.exo.t || 4) + (e.s - 1) * e.rest;
      t += 60;
    }
    return Math.max(5, Math.round(t / 300) * 5);
  }

  // Séance guidée : ce qu'on change la prochaine fois, d'après ce qui a été fait à chaque série.
  // Toutes les séries réussies → on monte ; gros écart (plus de 2 reps, ou 10 s, manquées
  // sur au moins la moitié des séries) → on baisse ; sinon on garde.
  function adjust(target, got, unit) {
    const g = (got || []).filter(v => Number.isFinite(v));
    if (!g.length || !target) return { dir: 'same', delta: 0 };
    const step = unit === 's' ? 5 : 1, big = unit === 's' ? 10 : 2;
    if (g.every(v => v >= target)) return { dir: 'up', delta: step };
    const missBig = g.filter(v => target - v > big).length;
    if (missBig * 2 >= g.length) {
      const avg = g.reduce((a, b) => a + b, 0) / g.length;
      return { dir: 'down', delta: -Math.max(step, Math.min(Math.round((target - avg) / step) * step, Math.round(target * 0.3 / step) * step || step)) };
    }
    return { dir: 'same', delta: 0 };
  }

  // Jours (0 = lundi) des séances de prépa : hors jours de club, bien réparties,
  // si possible pas la veille du match.
  function placeWeek(perWeek, clubDays, matchDay) {
    const club = [...new Set(clubDays || [])];
    let free = [0, 1, 2, 3, 4, 5, 6].filter(d => !club.includes(d));
    if (!free.length) free = [0, 1, 2, 3, 4, 5, 6];
    const n = Math.min(free.length, Math.max(1, perWeek - club.length));
    const avoid = matchDay == null ? null : (matchDay + 6) % 7;
    let best = null, bestScore = null;
    const gap = days => {
      const all = [...new Set(days)].sort((a, b) => a - b);
      if (all.length < 2) return 7;
      let g = 7;
      for (let i = 0; i < all.length; i++) g = Math.min(g, (all[(i + 1) % all.length] - all[i] + 7) % 7 || 7);
      return g;
    };
    const combos = (arr, k, from = 0, cur = [], out = []) => {
      if (cur.length === k) { out.push([...cur]); return out; }
      for (let i = from; i < arr.length; i++) { cur.push(arr[i]); combos(arr, k, i + 1, cur, out); cur.pop(); }
      return out;
    };
    for (const c of combos(free, n)) {
      const score = [c.includes(avoid) ? 0 : 1, gap([...c, ...club])];
      if (!bestScore || score[0] > bestScore[0] || (score[0] === bestScore[0] && score[1] > bestScore[1])) { best = c; bestScore = score; }
    }
    return best;
  }

  // Exercice d'une case : le remplacement choisi s'il convient, sinon le premier exercice
  // de slot.pick compatible avec le matériel, sinon le meilleur exercice courant du rôle
  // (le plus équipé d'abord).
  function fillSlot(slot, equip, data, swaps, key) {
    let def = null;
    for (const id of slot.pick || []) {
      const e = data.EXOS.find(x => x.id === id);
      if (e && e.eq <= equip) { def = e; break; }
    }
    if (!def) {
      // exercices courants d'abord ; les « alt » seulement s'il n'y a rien d'autre
      const all = data.EXOS.filter(e => e.role === slot.role && e.eq <= equip), main = all.filter(e => !e.alt);
      const ok = main.length ? main : all;
      if (ok.length) def = ok.reduce((a, b) => (b.eq > a.eq ? b : a));
    }
    const sw = swaps && swaps[key] && data.EXOS.find(e => e.id === swaps[key]);
    if (sw && sw.eq <= equip && (sw.role === slot.role || (def && sw.role === def.role))) return sw;
    return def;
  }

  function alternatives(exoId, equip, data) {
    const e = data.EXOS.find(x => x.id === exoId);
    if (!e) return [];
    return data.EXOS.filter(x => x.role === e.role && x.eq <= equip && x.id !== e.id);
  }

  function findPoste(program, data) {
    const sp = data.SPORTS.find(s => s.id === program.sport);
    const po = sp && (sp.postes.find(p => p.id === program.poste) || sp.postes[0]);
    return { sp, po };
  }

  function makeSession(key, S, program, data, ci, phase, day) {
    const ex = [];
    S.slots.forEach((sl, i) => {
      // sl.k : identifiant stable de la case (les remplacements y sont rattachés)
      const slotKey = key + '.' + (sl.k ?? i), exo = fillSlot(sl, program.equip, data, program.swaps, slotKey);
      const d = exo && dose(sl, program.level, ci.week, ci.cycle, phase, exo);
      if (exo && d) {
        // réglage personnel venu des séances guidées (program.tune : écart en reps ou secondes)
        const t = (exo.unit === 'reps' || exo.unit === 's') && program.tune ? Number(program.tune[exo.id]) || 0 : 0;
        // case de gainage prévue en secondes mais exercice compté en répétitions : ~4 s par répétition
        const conv = sl.role === 'gainage' && exo.unit === 'reps' && !(sl.rx && sl.rx[exo.id]);
        const r0 = conv ? Math.max(1, Math.round(d.r / 4)) : d.r;
        ex.push({ slotKey, exo, s: d.s, r: Math.max(1, r0 + t), unit: exo.unit, rest: restFor(exo, sl), kg: program.kg ? Number(program.kg[exo.id]) || 0 : 0 });
      }
    });
    // séances écrites case par case (S.auto) : durée calculée d'après le contenu du jour
    const dur = (program.dur && program.dur[key]) || (S.auto && ex.length ? estimate(ex) : S.dur);
    return { key, n: S.n, type: S.type, dur, day, club: false, ex };
  }

  // Programme perso (program.custom) : ses séances deviennent des séances types dont chaque case
  // est un exercice choisi (pick) avec séries et répétitions fixes ; sport virtuel 'perso'.
  // program.custom = [{ k, n, type, dur?, ex: [{ k, id, s, r, rest? }] }]
  function withCustom(program, data) {
    if (!program || !Array.isArray(program.custom)) return data;
    const SESSIONS = { ...data.SESSIONS }, keys = [];
    program.custom.forEach((c, i) => {
      const key = 'perso-' + (c.k ?? i);
      keys.push(key);
      SESSIONS[key] = { n: c.n || 'Séance ' + (i + 1), type: c.type || 'muscu', dur: Number(c.dur) || 45, auto: !Number(c.dur),
        slots: (c.ex || []).filter(e => data.EXOS.some(x => x.id === e.id)).map((e, j) => {
          const x = data.EXOS.find(y => y.id === e.id), r = Math.max(1, Number(e.r) || 10);
          return { k: String(e.k ?? j), role: x.role, pick: [x.id], s: Math.max(1, Number(e.s) || 3), r: [r, r, r], fix: true, ...(Number(e.rest) ? { rest: Number(e.rest) } : {}) };
        }) };
    });
    const sp = { id: 'perso', n: program.name || 'Mon programme', club: null, ind: ['poids'], postes: [{ id: 'perso', n: 'Perso', sessions: keys }] };
    return { ...data, SESSIONS, SPORTS: [...data.SPORTS.filter(x => x.id !== 'perso'), sp] };
  }

  // Semaine du programme qui contient `day`.
  function buildWeek(program, data, day) {
    data = withCustom(program, data);
    const ci = cycleInfo(program.start, day), phase = program.phase || null;
    const { sp, po } = findPoste(program, data);
    if (!sp || !po) return { ...ci, phase, sessions: [] };
    const md = sp.club && sp.match && Number.isInteger(program.matchDay) ? program.matchDay : null;
    const club = sp.club ? [...new Set(program.clubDays || [])].filter(d => d !== md) : [];
    const occ = md == null ? club : [...club, md];
    const n0 = Math.max(1, (program.perWeek || 3) - club.length);
    const keys = [];
    if (po.sessions.length) for (let i = 0; i < n0; i++) keys.push(po.sessions[i % po.sessions.length]);
    for (const k of program.removed || []) { const i = keys.indexOf(k); if (i >= 0) keys.splice(i, 1); }
    for (const k of program.added || []) if (data.SESSIONS[k]) keys.push(k);
    const days = keys.length ? placeWeek(keys.length + occ.length, occ, md).slice(0, keys.length) : [];
    // semaine pleine : les séances en trop partagent un jour déjà pris
    for (let i = 0, base = days.slice(); days.length < keys.length; i++) days.push(base[i % base.length]);
    days.sort((a, b) => a - b);
    const out = club.map(d => ({ key: 'club', n: sp.club.n, type: sp.club.type, dur: sp.club.dur || 90, day: d, club: true, ex: [] }));
    if (md != null) out.push({ key: 'match', n: 'Match', type: sp.club.type, dur: sp.club.matchDur || 90, day: md, club: true, ex: [] });
    const mobKey = po.sessions.find(k => data.SESSIONS[k]?.type === 'mobilite')
      || Object.keys(data.SESSIONS).find(k => data.SESSIONS[k].type === 'mobilite');
    keys.forEach((k, i) => {
      if (phase === 'recup' && mobKey) out.push(makeSession(mobKey, data.SESSIONS[mobKey], program, data, ci, null, days[i]));
      else out.push(makeSession(k, data.SESSIONS[k], program, data, ci, phase, days[i]));
    });
    out.sort((a, b) => a.day - b.day);
    return { ...ci, phase, sessions: out };
  }

  // Indicateurs de progrès du sport / poste, selon le matériel.
  function indicators(sport, poste, equip, data) {
    const sp = data.SPORTS.find(s => s.id === sport);
    if (!sp) return [];
    const po = sp.postes.find(p => p.id === poste);
    return ((po && po.ind) || sp.ind || [])
      .map(id => ({ id, ...data.INDICATORS[id] }))
      .filter(i => i.m && (i.eqMin == null || equip >= i.eqMin) && (i.eqMax == null || equip <= i.eqMax));
  }

  const api = { cycleInfo, dose, estimate, placeWeek, fillSlot, alternatives, buildWeek, indicators, restFor, adjust, withCustom };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetProg = api;
})();
