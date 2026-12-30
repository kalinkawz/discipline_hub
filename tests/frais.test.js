// Tests des aliments sans code-barres : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../js/frais.js'), A = require('../js/aliments.js'), d = require('../data/ciqual.json');
const noms = q => F.chercher(d, q).map(f => f.name);

test('chaque aliment de la liste existe dans la table, avec un type et des valeurs qui se tiennent', () => {
  const l = F.liste(d); assert.equal(l.flatMap(g => g.l).length, F.LISTE.flatMap(g => g[1]).length);
  for (const f of l.flatMap(g => g.l)) { assert.ok(A.byK[f.type] && f.type !== 'autre', f.name); assert.ok(Math.abs(f.pr * 4 + f.gl * 4 + f.li * 9 - f.kc) <= Math.max(15, f.kc * .15), f.name); }
});
test('noms raccourcis', () => {
  assert.equal(F.court('Pêche, chair et peau, sans noyau, crue'), 'Pêche');
  assert.equal(F.court('Boeuf, bavette d\'aloyau crue'), 'Bœuf, bavette d\'aloyau');
  assert.equal(F.court('Poulet, cuisse, viande et peau crues'), 'Poulet, cuisse, avec peau');
  assert.equal(F.court('Oeuf cru'), 'Œuf');
});
test('la recherche trouve le frais, pas les plats préparés', () => {
  assert.equal(noms('poireaux')[0], 'Poireau'); assert.equal(noms('comté')[0], 'Comté'); assert.equal(noms('Œufs')[0], 'Œufs'); assert.ok(noms('ail').includes('Ail'));
  assert.ok(noms('petits pois')[0] === 'Petits pois'); assert.ok(!noms('poulet').some(n => /préemball|sauce|cuit/i.test(n)));
  assert.deepEqual(noms('nutella'), []); assert.deepEqual(noms('  '), []);
});
test('poisson et viande gardent leur type, même avec un nom peu courant', () => {
  assert.equal(F.chercher(d, 'flétan')[0].type, 'poisson'); assert.equal(F.chercher(d, 'agneau')[0].type, 'viande');
});
