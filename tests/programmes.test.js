// Tests du moteur de programmes : node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/programmes.js');

const DATA = {
  EXOS: [
    { id: 'dev-couche', n: 'Développé couché', role: 'force-haut', eq: 2, unit: 'reps' },
    { id: 'dev-halteres', n: 'Développé haltères', role: 'force-haut', eq: 1, unit: 'reps' },
    { id: 'pompes', n: 'Pompes', role: 'force-haut', eq: 0, unit: 'reps' },
    { id: 'pompes-diamant', n: 'Pompes diamant', role: 'force-haut', eq: 0, unit: 'reps' },
    { id: 'gainage', n: 'Gainage', role: 'gainage', eq: 0, unit: 's' },
    { id: 'squat', n: 'Squat', role: 'force-bas', eq: 0, unit: 'reps' },
    { id: 'etirements', n: 'Étirements', role: 'mobilite', eq: 0, unit: 'min' },
  ],
  SESSIONS: {
    haut: { n: 'Force haut', type: 'muscu', dur: 40, slots: [{ role: 'force-haut', s: 4, r: [8, 10, 12] }, { role: 'gainage', s: 3, r: [30, 40, 50] }] },
    bas: { n: 'Force bas', type: 'muscu', dur: 40, slots: [{ role: 'force-bas', s: 4, r: [10, 12, 15] }] },
    mob: { n: 'Mobilité', type: 'mobilite', dur: 20, slots: [{ role: 'mobilite', s: 1, r: [15, 20, 20] }] },
  },
  SPORTS: [
    { id: 'savate', n: 'Savate', club: { type: 'savate', n: 'Club savate', dur: 90 }, match: true, ind: ['poids', 'kg-dev', 'pompes-1min'],
      postes: [{ id: 'combat', n: 'Combat', sessions: ['haut', 'bas', 'mob'] }] },
  ],
  INDICATORS: {
    poids: { n: 'Poids', m: 'poids', unit: 'kg', better: 'down' },
    'kg-dev': { n: 'Développé couché', m: 'max', unit: 'kg', better: 'up', eqMin: 1 },
    'pompes-1min': { n: 'Pompes en 1 min', m: 'perf', unit: 'reps', better: 'up', eqMax: 0 },
  },
};
const prog = o => ({ id: 'pg-x', kind: 'program', sport: 'savate', poste: 'combat', equip: 0, level: 'reg', perWeek: 5,
  clubDays: [0, 3], matchDay: null, start: '2027-01-04', swaps: {}, removed: [], added: [], dur: {}, ...o });

test('cycleInfo : semaine 1 dès le lundi du lancement, cycle suivant après 4 semaines', () => {
  assert.deepEqual(P.cycleInfo('2027-01-06', '2027-01-06'), { cycle: 0, week: 1 });
  assert.deepEqual(P.cycleInfo('2027-01-06', '2027-01-04'), { cycle: 0, week: 1 });
  assert.deepEqual(P.cycleInfo('2027-01-06', '2027-01-11'), { cycle: 0, week: 2 });
  assert.deepEqual(P.cycleInfo('2027-01-06', '2027-02-01'), { cycle: 1, week: 1 });
  assert.deepEqual(P.cycleInfo('2027-01-06', '2026-12-28'), { cycle: 0, week: 1 });
});

test('dose : semaines qui montent, semaine 4 allégée, plafond par cycle, affûtage, récup', () => {
  const sl = { s: 4, r: [8, 10, 12] };
  assert.deepEqual(P.dose(sl, 'reg', 1, 0, null), { s: 4, r: 10 });
  assert.deepEqual(P.dose(sl, 'reg', 2, 0, null), { s: 4, r: 11 });
  assert.deepEqual(P.dose(sl, 'reg', 3, 0, null), { s: 4, r: 12 });
  assert.deepEqual(P.dose(sl, 'reg', 4, 0, null), { s: 3, r: 7 });
  assert.deepEqual(P.dose(sl, 'deb', 1, 10, null), { s: 4, r: 10 }); // 8 × 1,3
  assert.deepEqual(P.dose(sl, 'reg', 1, 0, 'aff'), { s: 2, r: 10 });
  assert.deepEqual(P.dose({ s: 1, r: [5, 5, 5] }, 'reg', 4, 0, null), { s: 1, r: 4 });
  assert.equal(P.dose(sl, 'reg', 1, 0, 'recup'), null);
});

test('placeWeek : hors jours de club, au moins une séance, jamais la veille du match', () => {
  const a = P.placeWeek(5, [0, 3], null);
  assert.equal(a.length, 3);
  assert.ok(a.every(d => d !== 0 && d !== 3 && d >= 0 && d <= 6));
  assert.equal(new Set(a).size, 3);
  assert.equal(P.placeWeek(2, [0, 1, 2], null).length, 1);
  assert.equal(P.placeWeek(2, [0, 1, 2, 3, 4, 5, 6], null).length, 1);
  const b = P.placeWeek(4, [], 5);
  assert.equal(b.length, 4);
  assert.ok(!b.includes(4));
  const c = P.placeWeek(2, [], null); assert.ok(Math.abs(c[1] - c[0]) >= 3);
  assert.equal(P.placeWeek(7, [], 6).length, 7); // impossible d'éviter la veille : on relâche
});

test('fillSlot : jamais au-dessus du matériel, remplacements respectés si compatibles', () => {
  const sl = { role: 'force-haut', s: 4, r: [8, 10, 12] };
  assert.equal(P.fillSlot(sl, 0, DATA, {}, 'haut.0').id, 'pompes');
  assert.equal(P.fillSlot(sl, 1, DATA, {}, 'haut.0').id, 'dev-halteres');
  assert.equal(P.fillSlot(sl, 2, DATA, {}, 'haut.0').id, 'dev-couche');
  assert.equal(P.fillSlot(sl, 0, DATA, { 'haut.0': 'pompes-diamant' }, 'haut.0').id, 'pompes-diamant');
  assert.equal(P.fillSlot(sl, 0, DATA, { 'haut.0': 'dev-couche' }, 'haut.0').id, 'pompes');
  assert.equal(P.fillSlot({ role: 'inconnu', s: 1, r: [1, 1, 1] }, 0, DATA, {}, 'x.0'), null);
});

test('alternatives : même rôle, matériel compatible, sans lui-même', () => {
  assert.deepEqual(P.alternatives('pompes', 0, DATA).map(e => e.id), ['pompes-diamant']);
  assert.deepEqual(P.alternatives('pompes', 2, DATA).map(e => e.id).sort(), ['dev-couche', 'dev-halteres', 'pompes-diamant']);
});

test('buildWeek : séances club + prépa, retraits, ajouts, durées', () => {
  const w = P.buildWeek(prog(), DATA, '2027-01-13');
  assert.equal(w.week, 2); assert.equal(w.cycle, 0);
  assert.equal(w.sessions.filter(s => s.club).length, 2);
  assert.deepEqual(w.sessions.filter(s => s.club).map(s => s.day), [0, 3]);
  const prep = w.sessions.filter(s => !s.club);
  assert.deepEqual(prep.map(s => s.key), ['haut', 'bas', 'mob']);
  assert.equal(prep[0].ex[0].exo.id, 'pompes');
  assert.deepEqual([prep[0].ex[0].s, prep[0].ex[0].r], [4, 11]);
  assert.ok(prep.every(s => s.ex.every(e => e.exo.eq <= 0)));
  const sorted = w.sessions.map(s => s.day); assert.deepEqual(sorted, [...sorted].sort((a, b) => a - b));
  const w2 = P.buildWeek(prog({ removed: ['bas'], added: ['haut'], dur: { haut: 30 } }), DATA, '2027-01-13');
  assert.deepEqual(w2.sessions.filter(s => !s.club).map(s => s.key).sort(), ['haut', 'haut', 'mob']);
  assert.ok(w2.sessions.filter(s => s.key === 'haut').every(s => s.dur === 30));
  const w3 = P.buildWeek(prog({ perWeek: 6, clubDays: [] }), DATA, '2027-01-13');
  assert.deepEqual(w3.sessions.map(s => s.key), ['haut', 'bas', 'mob', 'haut', 'bas', 'mob']);
  const w4 = P.buildWeek(prog({ phase: 'recup' }), DATA, '2027-01-13');
  assert.ok(w4.sessions.filter(s => !s.club).every(s => s.type === 'mobilite'));
});

test('indicators : filtre selon le matériel', () => {
  assert.deepEqual(P.indicators('savate', 'combat', 0, DATA).map(i => i.id), ['poids', 'pompes-1min']);
  assert.deepEqual(P.indicators('savate', 'combat', 2, DATA).map(i => i.id), ['poids', 'kg-dev']);
  assert.deepEqual(P.indicators('inconnu', '', 0, DATA), []);
});

test('buildWeek : plus de séances que de jours libres → chaque séance garde un jour', () => {
  const w = P.buildWeek(prog({ perWeek: 6, clubDays: [0, 1, 2, 3, 4, 5], added: ['mob'] }), DATA, '2027-01-13');
  assert.ok(w.sessions.every(s => Number.isInteger(s.day) && s.day >= 0 && s.day <= 6));
  const w2 = P.buildWeek(prog({ perWeek: 6, clubDays: [], added: ['haut', 'bas'] }), DATA, '2027-01-13');
  assert.equal(w2.sessions.length, 8);
  assert.ok(w2.sessions.every(s => Number.isInteger(s.day)));
});

test('buildWeek : jour de match affiché, jamais de prépa ce jour-là ni la veille', () => {
  const w = P.buildWeek(prog({ perWeek: 4, clubDays: [1, 3], matchDay: 5 }), DATA, '2027-01-13');
  const m = w.sessions.filter(s => s.key === 'match');
  assert.equal(m.length, 1); assert.equal(m[0].day, 5); assert.ok(m[0].club);
  const prep = w.sessions.filter(s => !s.club);
  assert.equal(prep.length, 2);
  assert.ok(prep.every(s => s.day !== 5 && s.day !== 4 && s.day !== 1 && s.day !== 3));
  // match le même jour qu'un entraînement : un seul élément ce jour-là
  const w2 = P.buildWeek(prog({ perWeek: 3, clubDays: [2, 5], matchDay: 5 }), DATA, '2027-01-13');
  assert.equal(w2.sessions.filter(s => s.day === 5).length, 1);
  // sport sans club : pas de match
  const D2 = { ...DATA, SPORTS: [{ ...DATA.SPORTS[0], club: null }] };
  assert.equal(P.buildWeek(prog({ matchDay: 5 }), D2, '2027-01-13').sessions.filter(s => s.key === 'match').length, 0);
});

test('séance guidée : ajustement selon les répétitions faites', () => {
  assert.deepEqual(P.adjust(10, [10, 10, 11, 10], 'reps'), { dir: 'up', delta: 1 });
  assert.deepEqual(P.adjust(10, [10, 10, 9, 8], 'reps'), { dir: 'same', delta: 0 });
  assert.equal(P.adjust(4, [4, 3, 1, 1], 'reps').dir, 'down');
  assert.deepEqual(P.adjust(4, [4, 3, 1, 1], 'reps'), { dir: 'down', delta: -1 });
  assert.deepEqual(P.adjust(40, [40, 40, 40], 's'), { dir: 'up', delta: 5 });
  assert.equal(P.adjust(40, [25, 20, 40], 's').dir, 'down');
  assert.deepEqual(P.adjust(10, [], 'reps'), { dir: 'same', delta: 0 });
});

test('séance guidée : repos par rôle et réglage personnel appliqué', () => {
  assert.equal(P.restFor({ role: 'force-haut' }), 90);
  assert.equal(P.restFor({ role: 'gainage' }), 45);
  assert.equal(P.restFor({ role: 'inconnu' }), 60);
  const prog = { sport: 'savate', poste: 'combat', equip: 0, level: 'reg', perWeek: 4, clubDays: [], start: '2026-12-14', tune: { pompes: 2, gainage: -5 } };
  const w = P.buildWeek(prog, DATA, '2026-12-14');
  const haut = w.sessions.find(s => s.key === 'haut');
  const base = P.buildWeek({ ...prog, tune: {} }, DATA, '2026-12-14').sessions.find(s => s.key === 'haut');
  assert.equal(haut.ex[0].r, base.ex[0].r + 2);
  assert.equal(haut.ex[1].r, base.ex[1].r - 5);
  assert.equal(haut.ex[0].rest, 90);
});

test('gainage compté en répétitions : dose convertie (environ 4 s par répétition)', () => {
  const data = { ...DATA, EXOS: [...DATA.EXOS.filter(e => e.id !== 'gainage'), { id: 'dead-bug', n: 'Dead bug', role: 'gainage', eq: 0, unit: 'reps' }] };
  const w = P.buildWeek({ sport: 'savate', poste: 'combat', equip: 0, level: 'reg', perWeek: 4, clubDays: [], start: '2026-12-14' }, data, '2026-12-14');
  const g = w.sessions.find(s => s.key === 'haut').ex.find(e => e.exo.id === 'dead-bug');
  assert.equal(g.r, 10);
});

const REAL = require('../js/programmes-data.js');

test('programmes proposés : musculation, course, sport de combat ; les autres gardés en réserve', () => {
  assert.deepEqual(REAL.SHOWN, ['athlete', 'muscu', 'course', 'savate']);
  for (const id of ['foot', 'hand', 'footus', 'natation']) assert.ok(REAL.SPORTS.find(s => s.id === id).hidden);
  const mu = REAL.SPORTS.find(s => s.id === 'muscu');
  assert.deepEqual(mu.postes.map(p => p.id), ['force', 'muscle', 'forme']);
});

test('exercices courants choisis d\'office, les « alt » seulement via Remplacer', () => {
  for (const sp of REAL.SPORTS.filter(s => s.id !== 'athlete')) for (const po of sp.postes) for (const equip of [0, 1, 2]) {
    const w = P.buildWeek({ sport: sp.id, poste: po.id, equip, level: 'reg', perWeek: 5, start: '2026-12-21' }, REAL, '2026-12-21');
    for (const s of w.sessions) for (const e of s.ex) {
      const others = REAL.EXOS.filter(x => x.role === e.exo.role && x.eq <= equip && !x.alt);
      if (others.length) assert.ok(!e.exo.alt, `${sp.id}/${po.id}/${equip} : ${e.exo.id}`);
    }
  }
  const alts = P.alternatives('gainage', 1, REAL).map(x => x.id);
  assert.ok(alts.includes('roue-abdos'));
});

test('programme perso : séances et exercices choisis, séries et reps fixes', () => {
  const prog = { sport: 'perso', poste: 'perso', name: 'Mon prog', equip: 2, level: 'reg', perWeek: 3, start: '2026-12-21',
    custom: [{ k: 'a', n: 'Haut', type: 'muscu', ex: [{ k: 0, id: 'pompes', s: 4, r: 12 }, { k: 1, id: 'inconnu', s: 3, r: 8 }] },
             { k: 'b', n: 'Bas', type: 'muscu', ex: [{ k: 0, id: 'squat', s: 3, r: 15, rest: 60 }] }] };
  const w = P.buildWeek(prog, REAL, '2026-12-23');
  assert.equal(w.sessions.length, 3);
  assert.deepEqual(w.sessions.map(s => s.n), ['Haut', 'Bas', 'Haut']);
  const h = w.sessions[0];
  assert.equal(h.ex.length, 1);
  assert.equal(h.ex[0].exo.id, 'pompes');
  assert.equal(h.ex[0].s, 4);
  assert.equal(h.ex[0].r, 12);
  assert.equal(w.sessions[1].ex[0].rest, 60);
  assert.deepEqual(P.buildWeek({ ...prog, custom: [] }, REAL, '2026-12-23').sessions, []);
  assert.deepEqual(P.indicators('perso', 'perso', 2, P.withCustom(prog, REAL)).map(i => i.id), ['poids']);
});
