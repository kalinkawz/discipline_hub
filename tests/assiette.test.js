// Tests des quantités et des repas composés : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../js/assiette.js');

const F = (id, type, kc, pr, gl, li, name = id) => ({ id, name, type, kc, pr, gl, li });
const poulet = F('poulet', 'viande', 121, 23, 0, 2), saumon = F('saumon', 'poisson', 200, 20, 0, 13), oeufs = F('oeufs', 'oeuf', 140, 12.5, 1, 10), feta = F('feta', 'laitier', 260, 15, 1, 21),
  skyr = F('skyr', 'laitier', 60, 10, 4, 0), riz = F('riz', 'feculent', 350, 7, 77, 1), pdt = F('pdt', 'feculent', 77, 2, 16, 0, 'pommes de terre'), avoine = F('avoine', 'feculent', 370, 13, 59, 7, 'flocons d\'avoine'),
  lentilles = F('lentilles', 'legsec', 340, 24, 50, 1.5), brocoli = F('brocoli', 'legume', 34, 3, 3, 0), tomate = F('tomate', 'legume', 18, 1, 3, 0), huile = F('huile', 'gras', 900, 0, 0, 100), noix = F('noix', 'gras', 650, 15, 10, 60), banane = F('banane', 'fruit', 89, 1, 20, 0);
const nico = { kcal: 1022, prot: 61, w: 85 }, petit = { kcal: 640, prot: 32, w: 55 };
const calc = (l, o, q) => { const Q = A.portions(l.map((x, i) => ({ ...x, q: q?.[i] ?? A.portionBase(x) })), o), t = k => l.reduce((s, x, i) => s + x[k] * Q[i] / 100, 0); return { q: Object.fromEntries(l.map((x, i) => [x.id, Q[i]])), kc: t('kc'), pr: t('pr'), li: t('li') }; };
const near = (v, t, p, m) => assert.ok(Math.abs(v - t) <= t * p, `${m} : ${v.toFixed(0)} au lieu de ${t}`);

test('une assiette complète vise les calories, les protéines et assez de lipides', () => {
  for (const o of [nico, petit]) { const r = calc([poulet, riz, brocoli, huile], o); near(r.kc, o.kcal, .06, 'kcal'); near(r.pr, o.prot, .12, 'prot'); assert.ok(r.li * 9 / r.kc >= .2 && r.li * 9 / r.kc <= .41, 'lipides ' + r.li * 9 / r.kc); }
});
test('le fromage ne sert pas à remplir l\'assiette', () => {
  const r = calc([feta, tomate, huile], nico, [80, 200, 10]); assert.ok(r.q.feta <= 75, 'feta ' + r.q.feta);
});
test('chaque aliment reste dans les limites de son type', () => {
  for (const o of [nico, petit, { kcal: 2500, prot: 200, w: 120 }, { kcal: 100, prot: 5, w: 45 }]) for (const p of [poulet, saumon, oeufs, lentilles]) for (const c of [riz, pdt]) {
    const l = [p, c, brocoli, huile, feta], r = calc(l, o); for (const x of l) assert.ok(r.q[x.id] <= A.limites(x).q[2] * 1.25 + .01 && r.q[x.id] > 0, `${x.id} ${r.q[x.id]}`);
  }
});
test('le saumon est gras : on met moins d\'huile qu\'avec le poulet', () => {
  assert.ok(calc([saumon, riz, brocoli, huile], nico).q.huile < calc([poulet, riz, brocoli, huile], nico).q.huile);
});
test('jour de séance : à calories égales, plus de féculents', () => {
  const o = { kcal: 450, prot: 32, w: 75 }; assert.ok(calc([poulet, riz, brocoli, huile], { ...o, sport: true }).q.riz > calc([poulet, riz, brocoli, huile], o).q.riz);
});
test('sans poids connu, on garde les quantités de la recette', () => {
  assert.deepEqual(A.portions([{ ...riz, q: 80 }], { kcal: 0, prot: 0, w: 0 }), [80]);
});
test('un repas composé n\'utilise que les aliments choisis', () => {
  const pool = [poulet, riz, brocoli, huile, avoine, skyr, banane];
  for (let n = 0; n < 50; n++) {
    const r = A.compose(pool, 'repas').map(x => x.id); assert.deepEqual(r.slice(0, 4), ['poulet', 'riz', 'brocoli', 'huile']);
    assert.deepEqual(A.compose(pool, 'pdj').map(x => x.id), ['skyr', 'avoine', 'banane']);
  }
});
test('un aliment pas encore prévu ou un manque de calories ajoute un accompagnement', () => {
  const pool = [poulet, riz, brocoli, huile, banane, noix];
  assert.ok(A.compose(pool, 'repas', { neuf: i => i.id === 'banane' }).includes(banane));
  assert.equal(A.compose(pool, 'repas', { court: () => true }).length, 6);
});
test('pas de quoi faire un repas : null, et on dit ce qui manque', () => {
  assert.equal(A.compose([huile], 'repas'), null);
  assert.deepEqual(A.manque([poulet, huile]), ['un féculent', 'un légume']);
  assert.deepEqual(A.manque([lentilles, brocoli]), []);
});
test('les lipides demandés pour le repas sont respectés, les féculents font le reste', () => {
  const r = calc([poulet, riz, brocoli, huile], { kcal: 700, prot: 50, w: 85, lip: 20 }); near(r.li, 20, .1, 'lipides'); near(r.kc, 700, .05, 'kcal');
});
