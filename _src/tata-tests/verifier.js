const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const lang = process.argv[2] || 'fr';
  const tests = JSON.parse(fs.readFileSync(__dirname + '/' + lang + '.json'));
  const b = await chromium.launch(); const p = await b.newPage();
  /* le compteur de la pétition est sur windila.org : chiffre d'essai */
  await p.route('**/signer.php*', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ ok: true, total: 37 }) }));
  await p.goto('http://localhost:8765/' + (lang === 'en' ? 'en/' : '') + 'index.html'); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(500);
  const res = await p.evaluate(async (tests) => {
    const out = [];
    for (const [q, att] of tests) {
      const r = await window.AYNEHA_TATA.analyser(q);
      let got = (r.type === 'rien' && r.html && /AYNEHA/.test(r.html) && /tata-ay-texte/.test(r.html)) ? 'RIEN+AYNEHA' : r.type === 'rien' || r.type === 'court' ? 'RIEN' : r.type === 'salut' ? 'SALUT' : r.type === 'merci' ? 'MERCI' : r.type === 'tata' ? 'TATA' : r.type === 'chiffres' ? 'CHIFFRES' : r.type === 'traduction' ? 'TRADUCTION' : r.type === 'petition' ? 'PETITION' : r.type === 'transcrire' ? 'TRANSCRIRE' : r.type === 'nombre' ? 'NOMBRE' : r.type === 'calcul' ? 'CALCUL' : r.type === 'heure' ? 'HEURE' : (r.e ? r.e.p : (r.mot ? 'lexique.html' : '?'));
      const ok = att.split('|').includes(got) || (got === 'lexique.html' && att.includes('lexique'));
      out.push({ q, att, got, ok, s: r.e ? r.e.s : '', x: (r.extrait || r.texte || '').slice(0, 110) });
    }
    return out;
  }, tests);
  const ko = res.filter(r => !r.ok);
  ko.forEach(r => console.log('KO', JSON.stringify(r.q), '→', r.got, '[' + r.s + ']', '| attendu', r.att, '|', r.x));
  console.log(`${lang}: ${res.length - ko.length}/${res.length} bonnes réponses`);
  fs.writeFileSync(__dirname + '/res-' + lang + '.json', JSON.stringify(res, null, 1));
  await b.close();
})();
