// Tests des types d'aliments : node --test tests/*.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../js/aliments.js');

test('type deviné d\'après le nom, y compris les noms composés', () => {
  const cas = { 'Poulet fermier': 'viande', 'Bœuf haché 5 %': 'viande', 'Œufs': 'oeuf', 'Pommes de terre': 'feculent', 'Pomme': 'fruit', 'Haricots verts': 'legume', 'Haricots rouges': 'legsec',
    'Beurre de cacahuète': 'gras', 'Lait de coco': 'gras', 'Lait demi-écrémé': 'laitier', 'Manchego': 'laitier', 'Thon à l\'huile d\'olive': 'poisson', 'Pain au lait': 'feculent', 'Noix de Saint-Jacques': 'poisson',
    'Sauce tomate': 'autre', 'Tomates': 'legume', 'Lentilles corail': 'legsec', 'Huile d\'olive': 'gras', 'Avocat': 'gras', 'Skyr': 'laitier', 'Truc inconnu': '' };
  for (const [n, t] of Object.entries(cas)) assert.equal(A.byName(n), t, n);
});
test('le type choisi passe avant le type deviné', () => {
  assert.equal(A.typeOf({ name: 'Poulet', type: 'autre' }), 'autre');
  assert.equal(A.typeOf({ name: 'Poulet', type: 'inconnu' }), 'viande');
});
test('sans nom connu : la catégorie, puis les valeurs', () => {
  assert.equal(A.typeOf({ name: 'Zorglub', cat: 'Viandes' }), 'viande');
  assert.equal(A.typeOf({ name: 'Zorglub', cat: 'Espagne', kc: 350, gl: 75, pr: 8, li: 1 }), 'feculent');
  assert.equal(A.typeOf({ name: 'Zorglub', kc: 600, li: 55, pr: 10, gl: 10 }), 'gras');
  assert.equal(A.typeOf({ name: 'Zorglub' }), 'autre');
});
test('chaque type a un nom, un bouton et un rayon', () => { for (const t of A.TYPES) assert.ok(t.n && t.b && t.r, t.k); });
