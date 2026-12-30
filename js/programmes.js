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
    // slot.haut : haut de la fourchette, même écart pour un exercice à répétitions propres (rx)
    const ecart = slot.haut ? (exo && exo.unit === 's' && slot.rx ? Math.round(base * 0.5) : slot.haut[li] - slot.r[li]) : 0;
    const fixed = !!(slot.fix || slot.haut || (exo && exo.load));
    let s = Array.isArray(slot.s) ? slot.s[li] : (slot.s || 1);
    let r = base;
    if (!fixed) r = Math.max(1, Math.round(base * WEEK_F[(week || 1) - 1] * Math.min(1.3, 1 + 0.05 * (cycle || 0))));
    if (slot.max) r = Math.min(slot.max, r);
    // mobilité : deux séries = les deux côtés, on n'en retire jamais une
    if (exo && exo.role === 'souplesse') return { s, r };
    // semaine 4 allégée : une série de moins ; pour la course et les rounds, seule la durée baisse
    const endu = exo && (exo.unit === 'min' || exo.unit === 'rounds' || exo.t);
    if (week === 4 && (fixed || !endu)) s = Math.max(1, s - 1);
    if (phase === 'aff') s = Math.max(1, Math.round(s * 0.6));
    return ecart ? { s, r, haut: r + ecart } : { s, r };
  }

  // Repos entre deux séries, en secondes, selon le rôle de l'exercice.
  const REST = { souplesse: 10, 'force-haut': 90, 'force-bas': 90, tirage: 90, explo: 90, 'puissance-haut': 90, fractionne: 90,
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

  // Consignes ajoutées quand tout passe en haut de la fourchette sans charge suivante (program.tech).
  const TECH = { charge: ['Descends en 3 secondes.', 'Descends en 3 secondes, puis 2 secondes de pause en bas.'],
    corps: ['Avec un sac à dos chargé, 2 à 5 kg pour commencer.', 'Avec le sac à dos, et une descente en 3 secondes.'] };
  const techTxt = (exo, t) => (t > 0 && exo.unit === 'reps' ? TECH[exo.load ? 'charge' : 'corps'][Math.min(t, 2) - 1] : '');

  // Exercice à fourchette : réglages de la prochaine séance.
  // o = { dir, delta (adjust), min (plus petite série faite), target, base, haut, tune, kg, charges, tech, unit, load }
  // Réussi : les répétitions montent jusqu'en haut, puis la charge suivante en repartant du bas ;
  // plus de charge : une consigne plus dure, puis encore des répétitions. Raté : moins de répétitions, puis moins de charge.
  function suite(o) {
    const l = o.charges || [], marge = o.haut - o.base, tune = Number(o.tune) || 0, tech = o.tech || 0, kg = o.kg > 0 ? o.kg : 0, same = { kg, tune, tech };
    if (o.dir === 'up') {
      const pas = Math.max(o.delta || 1, (o.min || 0) - o.target);
      if (tune < marge) return { ...same, tune: Math.min(marge, tune + pas) };
      const next = !kg ? 0 : l.length ? (l.find(c => c.kg > kg + 1e-6) || {}).kg || 0 : kg + (o.load ? 2.5 : 1);
      if (next) return { kg: next, tune: 0, tech: 0 };
      if (o.unit === 'reps' && tech < 2 && (kg || !o.load)) return { kg, tune: 0, tech: tech + 1 };
      return { ...same, tune: tune + (o.delta || 1) };
    }
    if (o.dir === 'down') {
      if (tune > 0) return { ...same, tune: Math.max(0, tune + o.delta) };
      if (tech > 0) return { ...same, tech: tech - 1, tune: Math.floor(marge / 2) };
      const prev = kg && l.length ? l.filter(c => c.kg < kg - 1e-6).pop() : null;
      if (prev) return { kg: prev.kg, tune: 0, tech: 0 };
      return { ...same, tune: tune + o.delta };
    }
    return same;
  }

  // Jours (0 = lundi) des séances de prépa : hors jours de club, bien réparties,
  // si possible pas la veille du match.
  // off = jours de repos complet : jamais de séance, et la semaine raccourcit.
  function placeWeek(perWeek, clubDays, matchDay, off = []) {
    const club = [...new Set(clubDays || [])];
    let free = [0, 1, 2, 3, 4, 5, 6].filter(d => !club.includes(d) && !off.includes(d));
    if (!free.length) free = [0, 1, 2, 3, 4, 5, 6].filter(d => !off.includes(d));
    if (!free.length) return [];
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

  // Exercice faisable avec ce matériel ? gear = liste précise (['halteres', 'banc'…]) ;
  // sans liste, on compare seulement au niveau equip (0 rien, 1 petit matériel, 2 salle).
  const canDo = (e, equip, gear) => (Array.isArray(gear) ? (e.need || []).every(n => gear.includes(n)) : e.eq <= equip);

  // Exercice d'une case : le remplacement choisi s'il convient, sinon le premier exercice
  // de slot.pick compatible avec le matériel, sinon le meilleur exercice courant du rôle
  // (le plus équipé d'abord). used = exercices déjà pris dans la séance, à éviter.
  function fillSlot(slot, equip, data, swaps, key, gear, used) {
    // exo.choix : faisable à la maison, mais seulement si on l'a choisi (remplacement, ou case slot.choisi)
    const ok = e => canDo(e, equip, gear), auto = e => ok(e) && (slot.choisi || !e.choix || !Array.isArray(gear)), free = e => !used || !used.has(e.id);
    const picks = (slot.pick || []).map(id => data.EXOS.find(x => x.id === id)).filter(e => e && auto(e));
    let def = picks.find(free);
    if (!def) {
      // exercices courants d'abord ; les « alt » seulement s'il n'y a rien d'autre
      const all = data.EXOS.filter(e => e.role === slot.role && auto(e)), best = l => (l.length ? l.reduce((a, b) => (b.eq > a.eq ? b : a)) : null);
      def = best(all.filter(e => !e.alt && free(e))) || best(all.filter(free)) || picks[0] || best(all.filter(e => !e.alt)) || best(all);
    }
    const sw = swaps && swaps[key] && data.EXOS.find(e => e.id === swaps[key]);
    if (sw && ok(sw) && (sw.role === slot.role || (def && sw.role === def.role))) return sw;
    return def;
  }

  function alternatives(exoId, equip, data, gear) {
    const e = data.EXOS.find(x => x.id === exoId);
    if (!e) return [];
    return data.EXOS.filter(x => x.role === e.role && canDo(x, equip, gear) && x.id !== e.id);
  }

  // Matériel qui change en cours de programme : program.gears = [{ from, equip, gear, swaps }], trié par date.
  // Le reste du programme (départ, réglages, charges) est commun à toutes les périodes.
  // Renvoie le programme tel qu'il est ce jour-là ; gi = numéro de la période (-1 : matériel de départ).
  function at(program, day) {
    const l = program.gears || [];
    let gi = -1;
    l.forEach((g, i) => { if (g.from <= day) gi = i; });
    const g = gi < 0 ? program : l[gi];
    return { ...program, equip: g.equip, gear: g.gear || null, swaps: g.swaps || {}, gears: null, gi };
  }

  // Situation qui change : program.periodes = [{ id, type, from, to, clubDays, n }], jours inclus, to vide = sans fin.
  // type : 'coupure' (pas de club), 'club' (nouveaux jours de club), 'rythme' (n séances par semaine),
  // 'repos' (aucune séance). Deux périodes du même type : la dernière ajoutée compte.
  // program.annules = { 'AAAA-MM-JJ': 'footing' | 'shadow' | 'repos' } : séance de club annulée, et ce qu'on fait à la place.
  const periode = (program, type, day) => (program.periodes || []).filter(p => p.type === type && p.from <= day && (!p.to || p.to >= day)).pop() || null;
  // Jours de club (0 = lundi) valables ce jour-là.
  const clubDays = (program, day) => (periode(program, 'coupure', day) ? [] : (periode(program, 'club', day) || program).clubDays || []);
  // Nombre de séances de la semaine : un changement de rythme compte pour toute semaine qu'il touche.
  const rythme = (program, mon, sun) => ((program.periodes || []).filter(p => p.type === 'rythme' && p.from <= sun && (!p.to || p.to >= mon)).pop() || {}).n || program.perWeek || 3;
  const REMPLACE = { footing: 'club-footing', shadow: 'club-shadow' };

  // Semaine type avec toutes les séances du programme, sans tenir compte des coupures ni des repos :
  // sert à comparer deux matériels et à demander les records.
  function complet(program, data) {
    const { po } = findPoste(program, withCustom(program, data));
    return { ...program, phase: null, periodes: null, annules: null, ...(po && po.prio ? { clubDays: [], perWeek: po.prio.sans.length } : {}) };
  }

  const ymdUTC = t => new Date(t).toISOString().slice(0, 10);

  // Nouvelle liste de périodes : ce matériel à partir de `from`, et l'ancien après `to` si c'est temporaire.
  // Un remplacement choisi à la main est gardé s'il reste faisable et n'est pas moins équipé
  // que ce que le nouveau matériel permet.
  function changeGear(program, data, { from, to, equip, gear }) {
    const old = at(program, from), swaps = {}, l = program.gears || [];
    const w = buildWeek(complet({ ...old, equip, gear: gear || null, swaps: {} }, data), data, from);
    for (const s of w.sessions) for (const e of s.ex) {
      const sw = data.EXOS.find(x => x.id === old.swaps[e.slotKey]);
      if (sw && canDo(sw, equip, gear) && sw.eq >= e.exo.eq) swaps[e.slotKey] = sw.id;
    }
    const out = [...l.filter(g => g.from < from), { from, equip, gear: gear || null, swaps }];
    if (to) {
      const next = ymdUTC(toUTC(to) + DAY), b = at(program, next);
      out.push({ from: next, equip: b.equip, gear: b.gear, swaps: b.swaps }, ...l.filter(g => g.from > next));
    }
    return out;
  }

  // Exercices qui changent entre deux versions du programme : [{ n, ex: [{ a, b }] }] par séance.
  function gearDiff(before, after, data, day) {
    const wk = p => buildWeek(complet(p, data), data, day).sessions, A = {}, out = [], seen = new Set();
    let same = 0;
    for (const s of wk(before)) for (const e of s.ex) A[e.slotKey] = e;
    for (const s of wk(after)) {
      if (seen.has(s.key)) continue;
      seen.add(s.key);
      const ex = s.ex.map(b => ({ a: A[b.slotKey], b })).filter(x => (x.a && x.a.exo.id === x.b.exo.id ? (same++, false) : true));
      if (ex.length) out.push({ n: s.n, ex });
    }
    return { list: out, same };
  }

  function findPoste(program, data) {
    const sp = data.SPORTS.find(s => s.id === program.sport);
    const po = sp && (sp.postes.find(p => p.id === program.poste) || sp.postes[0]);
    return { sp, po };
  }

  function makeSession(key, S, program, data, ci, phase, day) {
    const ex = [], used = program.gear ? new Set() : null;
    S.slots.forEach((sl, i) => {
      // sl.k : identifiant stable de la case (les remplacements y sont rattachés)
      const slotKey = key + '.' + (sl.k ?? i), exo = fillSlot(sl, program.equip, data, program.swaps, slotKey, program.gear, used);
      const d = exo && dose(sl, program.level, ci.week, ci.cycle, phase, exo);
      if (exo && d) {
        if (used) used.add(exo.id);
        // réglage personnel venu des séances guidées (program.tune : écart en reps ou secondes)
        const t = !sl.stable && (exo.unit === 'reps' || exo.unit === 's') && program.tune ? Number(program.tune[exo.id]) || 0 : 0;
        // case de gainage prévue en secondes mais exercice compté en répétitions : ~4 s par répétition
        const conv = sl.role === 'gainage' && exo.unit === 'reps' && !(sl.rx && sl.rx[exo.id]);
        const r0 = conv ? Math.max(1, Math.round(d.r / 4)) : d.r;
        // répétitions de départ de la case ; un réglage négatif suit en proportion (1 traction reste 1 traction)
        const b0 = dose(sl, program.level, 1, 0, null, exo).r, base = conv ? Math.max(1, Math.round(b0 / 4)) : b0;
        const tech = d.haut && program.tech ? Number(program.tech[exo.id]) || 0 : 0, say = techTxt(exo, tech);
        ex.push({ slotKey, exo: say ? { ...exo, cons: exo.cons + ' ' + say } : exo, ...(d.haut ? { haut: d.haut, tech } : {}), ...(sl.stable ? { stable: true } : {}), s: d.s, r: Math.max(1, t < 0 && base > 0 ? Math.round(r0 * Math.max(0, base + t) / base) : r0 + t), base, unit: exo.unit, rest: restFor(exo, sl), kg: program.kg ? Number(program.kg[exo.id]) || 0 : 0, salle: program.equip === 2 && !program.gear });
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
          return { k: String(e.k ?? j), role: x.role, pick: [x.id], choisi: true, s: Math.max(1, Number(e.s) || 3), r: [r, r, r], fix: true, ...(Number(e.rest) ? { rest: Number(e.rest) } : {}) };
        }) };
    });
    const sp = { id: 'perso', n: program.name || 'Mon programme', club: null, ind: ['poids'], postes: [{ id: 'perso', n: 'Perso', sessions: keys }] };
    return { ...data, SESSIONS, SPORTS: [...data.SPORTS.filter(x => x.id !== 'perso'), sp] };
  }

  // Semaine du programme qui contient `day`. Chaque séance prend le matériel de son jour
  // (ou de `day` si elle est en retard) ; asOf force le matériel d'une date pour toutes.
  function buildWeek(program, data, day, asOf) {
    data = withCustom(program, data);
    const ci = cycleInfo(program.start, day), phase = program.phase || null;
    const { sp, po } = findPoste(program, data);
    if (!sp || !po) return { ...ci, phase, sessions: [] };
    const md = sp.club && sp.match && Number.isInteger(program.matchDay) ? program.matchDay : null;
    const mon = mondayUTC(day), dateDe = d => ymdUTC(mon + d * DAY), SEM = [0, 1, 2, 3, 4, 5, 6];
    const off = SEM.filter(d => periode(program, 'repos', dateDe(d)));
    const club = sp.club ? SEM.filter(d => d !== md && !off.includes(d) && clubDays(program, dateDe(d)).includes(d)) : [];
    const occ = md == null ? club : [...club, md], perWeek = rythme(program, dateDe(0), dateDe(6));
    // semaine avec du repos : pas plus d'une séance par jour restant
    const libres = SEM.filter(d => !off.includes(d) && !occ.includes(d)).length;
    const n0 = off.length ? Math.min(libres, Math.max(1, perWeek - club.length)) : Math.max(1, perWeek - club.length);
    const keys = [];
    // poste avec priorités : les n séances les plus importantes, dans l'ordre de la semaine
    const cas = club.length ? 'club' : 'sans';
    if (po.prio) { const k = po.prio[cas].slice(0, n0); keys.push(...po.ordre[cas].filter(x => k.includes(x))); }
    else if (po.sessions.length) for (let i = 0; i < n0; i++) keys.push(po.sessions[i % po.sessions.length]);
    for (const k of program.removed || []) { const i = keys.indexOf(k); if (i >= 0) keys.splice(i, 1); }
    for (const k of program.added || []) if (data.SESSIONS[k] && (!off.length || keys.length < libres)) keys.push(k);
    const days = keys.length ? placeWeek(keys.length + occ.length, occ, md, off).slice(0, keys.length) : [];
    // semaine pleine : les séances en trop partagent un jour déjà pris
    for (let i = 0, base = days.slice(); days.length < keys.length; i++) days.push(base[i % base.length]);
    days.sort((a, b) => a - b);
    const pAt = d => { const x = dateDe(d); return at(program, asOf || (x > day ? x : day)); };
    const out = [], annules = [];
    for (const d of club) {
      const non = (program.annules || {})[dateDe(d)], k = REMPLACE[non];
      if (non) annules.push({ day: d, date: dateDe(d), choix: non });
      if (!non) out.push({ key: 'club', n: sp.club.n, type: sp.club.type, dur: sp.club.dur || 90, day: d, club: true, ex: [] });
      else if (k && data.SESSIONS[k] && phase !== 'recup') out.push({ ...makeSession(k, data.SESSIONS[k], pAt(d), data, ci, phase, d), annule: true });
    }
    if (md != null && !off.includes(md)) out.push({ key: 'match', n: 'Match', type: sp.club.type, dur: sp.club.matchDur || 90, day: md, club: true, ex: [] });
    const mobKey = po.sessions.find(k => data.SESSIONS[k]?.type === 'mobilite')
      || Object.keys(data.SESSIONS).find(k => data.SESSIONS[k].type === 'mobilite');
    keys.forEach((k, i) => {
      if (phase === 'recup' && mobKey) out.push(makeSession(mobKey, data.SESSIONS[mobKey], pAt(days[i]), data, ci, null, days[i]));
      else out.push(makeSession(k, data.SESSIONS[k], pAt(days[i]), data, ci, phase, days[i]));
    });
    // semaine allégée exprès (moins de séances que prévu au départ) : pas de séance en plus
    if (club.length && phase !== 'recup' && perWeek >= (program.perWeek || 3)) for (const x of po.plus || []) {
      const i = keys.indexOf(x.avec);
      if (i >= 0 && !(program.removed || []).includes(x.key)) out.push(makeSession(x.key, data.SESSIONS[x.key], pAt(days[i]), data, ci, phase, days[i]));
    }
    out.sort((a, b) => a.day - b.day);
    return { ...ci, phase, sessions: out, annules, repos: off.length };
  }

  // Séances déplacées : une séance prévue enregistrée (docs, avec blk = séance, de = jour d'origine) donne son nouveau jour.
  // sessions : [{ key, date }] d'une semaine. Renvoie des copies { …, date, date0: jour d'origine, planId },
  // dans l'ordre des jours, une séance déplacée passant après celles déjà prévues ce jour-là.
  function deplacer(sessions, docs) {
    const l = sessions.map(s => ({ ...s, date: s.date0 || s.date, date0: s.date0 || s.date, planId: null })), pris = new Set();
    for (const ok of [(x, s) => x.de === s.date0, () => true]) for (const s of l) {
      const x = s.club || s.planId ? null : docs.find(x => !pris.has(x.id) && x.blk === s.key && ok(x, s));
      if (x) { pris.add(x.id); s.planId = x.id; s.date = x.date; }
    }
    return l.sort((a, b) => a.date.localeCompare(b.date) || (a.date !== a.date0) - (b.date !== b.date0));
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

  const api = { canDo, cycleInfo, dose, estimate, placeWeek, fillSlot, alternatives, buildWeek, deplacer, indicators, restFor, adjust, suite, withCustom, at, periode, clubDays, complet, changeGear, gearDiff };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.carnetProg = api;
})();
