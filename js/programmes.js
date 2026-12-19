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
  function dose(slot, level, week, cycle, phase) {
    if (phase === 'recup') return null;
    const base = slot.r[LEVELS[level] ?? 1];
    const f = WEEK_F[(week || 1) - 1] * Math.min(1.3, 1 + 0.05 * (cycle || 0));
    let s = slot.s || 1;
    if (week === 4) s = Math.max(1, s - 1);
    if (phase === 'aff') s = Math.max(1, Math.round(s * 0.6));
    return { s, r: Math.max(1, Math.round(base * f)) };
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

  // Exercice d'une case : le remplacement choisi s'il convient, sinon le meilleur
  // exercice du rôle compatible avec le matériel (le plus équipé d'abord).
  function fillSlot(slot, equip, data, swaps, key) {
    const sw = swaps && swaps[key] && data.EXOS.find(e => e.id === swaps[key]);
    if (sw && sw.role === slot.role && sw.eq <= equip) return sw;
    const ok = data.EXOS.filter(e => e.role === slot.role && e.eq <= equip);
    if (!ok.length) return null;
    return ok.reduce((a, b) => (b.eq > a.eq ? b : a));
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
      const slotKey = key + '.' + i, exo = fillSlot(sl, program.equip, data, program.swaps, slotKey);
      const d = dose(sl, program.level, ci.week, ci.cycle, phase);
      if (exo && d) ex.push({ slotKey, exo, s: d.s, r: d.r, unit: exo.unit });
    });
    return { key, n: S.n, type: S.type, dur: (program.dur && program.dur[key]) || S.dur, day, club: false, ex };
  }

  // Semaine du programme qui contient `day`.
  function buildWeek(program, data, day) {
    const ci = cycleInfo(program.start, day), phase = program.phase || null;
    const { sp, po } = findPoste(program, data);
    if (!sp || !po) return { ...ci, phase, sessions: [] };
    const md = sp.club && sp.match && Number.isInteger(program.matchDay) ? program.matchDay : null;
    const club = sp.club ? [...new Set(program.clubDays || [])].filter(d => d !== md) : [];
    const occ = md == null ? club : [...club, md];
    const n0 = Math.max(1, (program.perWeek || 3) - club.length);
    const keys = [];
    for (let i = 0; i < n0; i++) keys.push(po.sessions[i % po.sessions.length]);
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

  const api = { cycleInfo, dose, placeWeek, fillSlot, alternatives, buildWeek, indicators };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetProg = api;
})();
