// Tests du scan (partie sans caméra) : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/scan.js'), A = require('../js/aliments.js');

test('chiffre de contrôle : vrais codes acceptés, erreurs refusées', () => {
  for (const c of ['3017624010701', '3168930010265', '3033710065967', '96385074', '036000291452']) assert.equal(S.valide(c), true, c);
  for (const c of ['3017624010702', '301762401070', '', 'abc', '12345']) assert.equal(S.valide(c), false, c);
});
test('étiquettes du magasin reconnues, codes courts laissés à la base', () => {
  assert.equal(S.interne('2012345006783'), true);
  assert.equal(S.interne('0212345006783'), true);
  assert.equal(S.interne('212345006783'), true);
  assert.equal(S.interne('3017624010701'), false);
  assert.equal(S.interne('20123451'), false);
});
const rep = (nutriments, o = {}) => ({ status: 1, code: '1', product: { product_name: 'Test', nutriments, ...o } });
test('fiche complète', () => {
  const f = S.lire(rep({ 'energy-kcal_100g': 462, proteins_100g: 8.5, carbohydrates_100g: 57, fat_100g: 19 }, { product_name_fr: 'Cruesly mélange de noix', brands: 'Quaker, Autre', quantity: '450 g', categories_tags: ['en:breakfasts', 'en:breakfast-cereals'] }), A.byName);
  assert.deepEqual([f.name, f.brand, f.qty, f.kc, f.pr, f.gl, f.li, f.type, f.manque, f.douteux], ['Cruesly mélange de noix', 'Quaker', '450 g', 462, 8.5, 57, 19, 'feculent', [], false]);
});
test('zéro n\'est pas une valeur manquante, vide oui', () => {
  assert.deepEqual(S.lire(rep({ 'energy-kcal_100g': 899, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 99.9 })).manque, []);
  assert.deepEqual(S.lire(rep({ proteins_100g: '', fat_100g: 1 })).manque, ['kc', 'pr', 'gl']);
});
test('calories tirées des kilojoules, fiche incohérente signalée, produit inconnu', () => {
  assert.equal(S.lire(rep({ energy_100g: 243, proteins_100g: 10, carbohydrates_100g: 4, fat_100g: .2 })).kc, 58);
  assert.equal(S.lire(rep({ 'energy-kcal_100g': 243, proteins_100g: 10, carbohydrates_100g: 4, fat_100g: .2 })).douteux, true);
  assert.equal(S.lire({ status: 0 }), null);
});
test('sans catégorie connue, le type vient du nom', () => {
  assert.equal(S.typeDe('Skyr nature', [], A.byName), 'laitier');
  assert.equal(S.typeDe('Inconnu', ['en:frozen-vegetables']), 'legume');
});
test('étiquette recopiée : on refuse ce qui est vide ou impossible', () => {
  const f = { name: 'Pâtes', kc: 350, pr: 12, gl: 70, li: 2, type: 'feculent' };
  assert.equal(S.verifier(f), ''); assert.equal(S.verifier({ ...f, li: 0 }), '');
  for (const x of [{ name: '' }, { li: null }, { pr: NaN }, { gl: -1 }, { kc: 1450 }, { gl: 95 }, { type: '' }]) assert.notEqual(S.verifier({ ...f, ...x }), '', JSON.stringify(x));
});
