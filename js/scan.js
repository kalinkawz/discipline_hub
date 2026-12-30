// Scanner un code-barres : caméra ou photo, lecture du code (vendor/zxing, dans la page), puis fiche du produit (Open Food Facts).
// Les fonctions pures du début sont testées par tests/scan.test.js. window.carnetScan.ouvrir() ouvre l'écran.
(() => {
  // chiffre de contrôle d'un EAN-13, EAN-8 ou UPC-A
  function valide(code) {
    if (!/^(\d{8}|\d{12}|\d{13})$/.test(code)) return false;
    const s = [...code].reverse().reduce((t, c, i) => t + c * (i % 2 ? 3 : 1), 0);
    return s % 10 === 0;
  }
  // étiquette imprimée par le magasin (boucherie, fromage à la coupe) : le code change avec le poids, il n'est dans aucune base
  const interne = code => /^(2|02)/.test(code.padStart(13, '0')) && code.length > 8;

  // catégorie Open Food Facts → type d'aliment (js/aliments.js). L'ordre compte : du plus précis au plus général.
  const CATS = [
    ['feculent', /^en:(breakfast-cereals|mueslis|breads|pastas|rices|potatoes|flours|cereal-grains|couscous|gnocchi)$/],
    ['legsec', /^en:(legumes|pulses|tofu|hummus)$/],
    ['oeuf', /^en:(eggs|chicken-eggs)$/],
    ['poisson', /^en:(seafood|fishes|fishes-and-their-products)$/],
    ['gras', /^en:(vegetable-oils|olive-oils|butters|margarines|nuts|nut-butters|nuts-and-their-products)$/],
    ['laitier', /^en:(dairies|cheeses|yogurts|milks|skyrs|fermented-milk-products)$/],
    ['viande', /^en:(meats|meats-and-their-products|poultries|hams|sausages|prepared-meats)$/],
    ['fruit', /^en:(fruits|fresh-fruits|frozen-fruits|compotes)$/],
    ['legume', /^en:(vegetables|fresh-vegetables|frozen-vegetables|canned-vegetables)$/]
  ];
  const typeDe = (nom, tags, parNom) => CATS.find(([, rx]) => (tags || []).some(t => rx.test(t)))?.[0] || parNom?.(nom) || '';

  // réponse d'Open Food Facts → fiche pour 100 g ; null si le produit est inconnu
  function lire(rep, parNom) {
    const p = rep?.product; if (!p || rep.status === 0) return null;
    const n = p.nutriments || {}, v = k => { const x = n[k + '_100g']; return x == null || x === '' || !isFinite(+x) ? null : Math.round(+x * 10) / 10; };
    let kc = v('energy-kcal'); if (kc == null && v('energy') != null) kc = Math.round(v('energy') / 4.184);
    const f = { code: String(p.code || rep.code || ''), name: String(p.product_name_fr || p.product_name || '').trim(), brand: String(p.brands || '').split(',')[0].trim(), qty: String(p.quantity || '').trim(),
      kc, pr: v('proteins'), gl: v('carbohydrates'), li: v('fat') };
    f.type = typeDe(f.name, p.categories_tags, parNom);
    f.manque = ['kc', 'pr', 'gl', 'li'].filter(k => f[k] == null);
    // les calories doivent ressembler à la somme des trois macros ; sinon la fiche a sûrement une erreur
    const e = f.pr * 4 + f.gl * 4 + f.li * 9;
    f.douteux = !f.manque.length && Math.abs(e - kc) > Math.max(40, kc * .25);
    return f;
  }

  const CHAMPS = 'code,product_name,product_name_fr,brands,quantity,categories_tags,nutriments';
  // { etat: 'ok' | 'inconnu' | 'reseau', f }
  async function chercher(code, parNom) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try {
      const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${CHAMPS}`, { signal: c.signal });
      if (r.status === 404) return { etat: 'inconnu' };
      if (!r.ok) return { etat: 'reseau' };
      const f = lire(await r.json(), parNom);
      return f ? { etat: 'ok', f } : { etat: 'inconnu' };
    } catch { return { etat: 'reseau' }; } finally { clearTimeout(t); }
  }

  const api = { valide, interne, typeDe, lire, chercher };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  window.carnetScan = api;

  // ---------- écran ----------
  const $ = id => document.getElementById(id), AL = window.carnetAliments, dlg = $('scdlg'), vid = $('scVid');
  let flux = null, tour = 0, t0 = 0, dernier = '', lib = null;

  // le lecteur (environ 1 Mo) n'est chargé qu'à la première ouverture
  const lecteur = () => lib ||= new Promise((ok, ko) => {
    const s = document.createElement('script'); s.src = 'vendor/zxing/zxing-reader.js'; s.onerror = () => ko(new Error('lecteur'));
    s.onload = () => Promise.resolve(window.ZXingWASM.prepareZXingModule({ overrides: { locateFile: p => new URL('vendor/zxing/' + p, document.baseURI).href }, fireImmediately: true })).then(() => ok(window.ZXingWASM), ko);
    document.head.append(s);
  }).catch(e => { lib = null; throw e; });
  const OPT = { formats: ['EAN13', 'EAN8', 'UPCA'], tryHarder: true, maxNumberOfSymbols: 1 };
  async function decoder(img) { const z = await lecteur(), r = await z.readBarcodes(img, OPT); return r.map(x => x.text).find(valide) || ''; }

  // les pixels d'une image ou d'une vidéo, réduits à `max` de large ; part : bande du milieu à garder (0 à 1)
  const toile = document.createElement('canvas');
  function pixels(src, w, h, max, part = 1) {
    const sh = h * part, k = Math.min(1, max / w); toile.width = Math.round(w * k); toile.height = Math.round(sh * k);
    const c = toile.getContext('2d', { willReadFrequently: true }); c.drawImage(src, 0, (h - sh) / 2, w, sh, 0, 0, toile.width, toile.height);
    return c.getImageData(0, 0, toile.width, toile.height);
  }

  function vue(v) { for (const x of dlg.querySelectorAll('[data-sc]')) x.hidden = x.dataset.sc !== v; }
  function couper() { tour++; flux?.getTracks().forEach(t => t.stop()); flux = null; vid.srcObject = null; }
  const dire = t => { $('scMsg').textContent = t; };

  async function filmer() {
    couper(); const moi = tour; vue('cam'); dernier = ''; dire('J\'ouvre la caméra…');
    if (!navigator.mediaDevices?.getUserMedia) return dire('La caméra n\'est pas disponible ici. Prends plutôt le code en photo.');
    let f;
    try { f = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
    catch (e) { if (moi === tour) dire(e.name === 'NotAllowedError' ? 'La caméra est bloquée. Autorise-la dans les réglages du téléphone, ou prends le code en photo.' : 'La caméra ne s\'ouvre pas. Prends plutôt le code en photo.'); return; }
    if (moi !== tour) return f.getTracks().forEach(t => t.stop());
    flux = f; vid.srcObject = f;
    try { await vid.play(); } catch {}
    // un petit zoom évite de coller le téléphone au produit, là où l'image devient floue
    try { const p = f.getVideoTracks()[0], z = p.getCapabilities?.().zoom; if (z && z.max >= 2) await p.applyConstraints({ advanced: [{ zoom: 2 }] }); } catch {}
    try { await lecteur(); } catch { if (moi === tour) dire('Le lecteur ne s\'est pas chargé. Vérifie ta connexion, puis réessaie.'); return; }
    if (moi !== tour) return;
    t0 = performance.now(); dire('Place le code dans le cadre, à une vingtaine de centimètres.');
    while (moi === tour) {
      if (vid.readyState >= 2 && vid.videoWidth) {
        let c = ''; try { c = await decoder(pixels(vid, vid.videoWidth, vid.videoHeight, 1280, .6)); } catch {}
        if (moi !== tour) return;
        // le même code lu deux fois de suite, pour écarter une mauvaise lecture
        if (c && c === dernier) return trouver(c, (performance.now() - t0) / 1000);
        if (c) dernier = c;
      }
      await new Promise(r => setTimeout(r, 90));
    }
  }

  async function photo(file) {
    couper(); const moi = tour; vue('cam'); dire('Je lis la photo…');
    const u = URL.createObjectURL(file), im = new Image();
    try {
      await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = u; });
      let c = ''; for (const m of [1600, 900, 2600]) { c = await decoder(pixels(im, im.naturalWidth, im.naturalHeight, m)); if (c) break; }
      if (moi !== tour) return;
      if (c) return trouver(c, null);
      dire('Je ne vois pas de code sur cette photo. Rapproche-toi un peu et évite les reflets.');
    } catch { if (moi === tour) dire('Je n\'arrive pas à ouvrir cette photo. Essaie encore.'); } finally { URL.revokeObjectURL(u); }
  }

  const nb = v => v == null ? '?' : String(v).replace('.', ',');
  async function trouver(code, sec) {
    couper(); const moi = tour; navigator.vibrate?.(60); vue('fiche');
    const lu = 'Code ' + code + (sec == null ? ', lu sur une photo' : `, lu en ${nb(Math.round(sec * 10) / 10)} s`);
    const ecrire = (t, s, m, f) => { $('scNom').textContent = t; $('scSous').textContent = s; $('scNote').textContent = m; $('scVal').hidden = !f;
      if (f) for (const k of ['kc', 'pr', 'gl', 'li']) $('sc_' + k).textContent = nb(f[k]); };
    $('scLu').textContent = lu; ecrire('Je cherche…', '', '', null); $('scRe').hidden = true;
    const r = await chercher(code, AL?.byName); if (moi !== tour || !dlg.open) return;
    if (r.etat === 'reseau') { $('scRe').hidden = false; $('scRe').onclick = () => trouver(code, sec); return ecrire('Pas de réponse', '', 'Le code est bien lu, mais la base de produits ne répond pas. Vérifie ta connexion.', null); }
    if (r.etat === 'inconnu') return ecrire('Produit inconnu', '', interne(code) ? 'C\'est une étiquette du magasin, comme à la boucherie : son code n\'est dans aucune base.' : 'Le code est bien lu, mais ce produit n\'est pas dans Open Food Facts.', null);
    const f = r.f, t = AL?.byK[f.type]?.b;
    ecrire(f.name || 'Produit sans nom', [f.brand, f.qty, t && 'rangé dans « ' + t + ' »'].filter(Boolean).join(', '),
      f.manque.length ? 'Il manque des valeurs dans la base pour ce produit.' : f.douteux ? 'Les calories ne collent pas avec les macros : compare avec l\'étiquette.' : 'Compare avec l\'étiquette du produit.', f);
  }

  api.ouvrir = () => { dlg.showModal(); filmer(); };
  $('scBack').onclick = () => dlg.close();
  $('scNext').onclick = filmer;
  $('scPh').onclick = () => $('scFile').click();
  $('scFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) photo(f); };
  dlg.addEventListener('close', couper);
  // téléphone verrouillé ou autre appli : la caméra s'arrête, puis repart au retour
  document.addEventListener('visibilitychange', () => { if (!dlg.open) return; if (document.hidden) { if (flux) { couper(); dlg.dataset.pause = 1; } } else if (dlg.dataset.pause) { delete dlg.dataset.pause; filmer(); } });
  $('scOpen').onclick = api.ouvrir;
})();
