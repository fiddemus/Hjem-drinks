#!/usr/bin/env node
// Tegner billederne i drinks.txt til ../billeder og skriver stien i ../drinks.json. Kræver Playwright. Kør: node tegn.cjs
// node tegn.cjs --glas <mappe> tegner i stedet ét billede af hvert glas til drinks, der ikke har et billede
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROD = path.join(__dirname, '..'), LISTE = path.join(ROD, 'drinks.json');
const slug = navn => navn.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Fast tilfældighed pr. navn, så samme drink altid får samme tegning
const tilfaeldig = navn => { let s = [...navn].reduce((a, t) => (a * 31 + t.charCodeAt(0)) >>> 0, 7); return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32; };
const ord = tekst => tekst.trim().split(/\s+/).filter(Boolean);
const opskrifter = () => fs.readFileSync(path.join(__dirname, 'drinks.txt'), 'utf8').split('\n').filter(l => l.trim() && !l.startsWith('#')).map(l => {
  const [navn, glas, farver, pynt, valg = ''] = l.split('|');
  return { navn: navn.trim(), glas: glas.trim(), farver: ord(farver), pynt: ord(pynt), valg: new Set(ord(valg)) };
});

function tegning(o, g, p) {
  const tal = tilfaeldig(o.navn), glas = g.findGlas(o.glas, o.valg.has('shot')), pynten = p.pynt(o.pynt, glas, g.bredde), glød = o.farver[Math.floor(o.farver.length / 2)];
  const lys = Array.from({ length: 9 }, () => `<circle cx="${tal() * g.B}" cy="${tal() * 190}" r="${9 + tal() * 19}" fill="#e9b465" fill-opacity="${0.04 + tal() * 0.09}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${g.B}" height="${g.H}" viewBox="0 0 ${g.B} ${g.H}"><defs>
  <linearGradient id="bag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1512"/><stop offset=".8" stop-color="#2b2019"/></linearGradient><linearGradient id="bord" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3424"/><stop offset="1" stop-color="#1c130d"/></linearGradient>
  <radialGradient id="gloed"><stop offset="0" stop-color="#${glød}" stop-opacity=".5"/><stop offset="1" stop-color="#${glød}" stop-opacity="0"/></radialGradient><linearGradient id="is" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
  <linearGradient id="rund"><stop offset=".2" stop-color="#000" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity=".1"/><stop offset=".8" stop-color="#000" stop-opacity=".28"/></linearGradient><linearGradient id="flade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient></defs>
  <rect width="${g.B}" height="${g.H}" fill="url(#bag)"/>${lys}<rect y="286" width="${g.B}" height="74" fill="url(#bord)"/><ellipse cx="144" cy="200" rx="160" ry="150" fill="url(#gloed)"/>
  <ellipse cx="144" cy="${g.BORD}" rx="86" ry="11" fill="#000" fill-opacity=".45"/><ellipse cx="144" cy="${g.BORD + 12}" rx="70" ry="12" fill="url(#gloed)"/>
  ${g.hank(glas)}${pynten.bag}${g.vaeske(glas, o.farver, o.valg, tal)}${g.glasset(glas)}${pynten.foran}</svg>`;
}

const UDEN_BILLEDE = ['highball', 'vand', 'whisky', 'cocktail'].map(glas => ({ navn: glas, glas, farver: ['f6cf7c', 'd9963a'], pynt: [], valg: new Set(['highball', 'whisky'].includes(glas) ? ['is'] : []) }));
async function gemTegning(side, o, g, p, sti) {
  await side.setContent(`<style>body{margin:0}svg{display:block}</style>${tegning(o, g, p)}`);
  await side.screenshot({ path: sti, type: 'jpeg', quality: 90 });
}

(async () => {
  const [g, p] = await Promise.all([import('./glas.mjs'), import('./pynt.mjs')]);
  const drinks = JSON.parse(fs.readFileSync(LISTE, 'utf8')), efterNavn = new Map(drinks.map(d => [d.n, d]));
  const browser = await chromium.launch(), side = await browser.newPage({ viewport: { width: g.B, height: g.H } });
  if (process.argv[2] === '--glas') {
    for (const o of UDEN_BILLEDE) await gemTegning(side, o, g, p, path.join(process.argv[3], `${o.glas}.jpg`));
    return browser.close();
  }
  for (const o of opskrifter()) {
    const drink = efterNavn.get(o.navn), sti = `billeder/${slug(o.navn)}.jpg`;
    if (!drink) throw new Error('Findes ikke i drinks.json: ' + o.navn);
    // Et foto eller en andens billede må aldrig blive overskrevet af en tegning
    if (drink.g ? drink.g !== sti : fs.existsSync(path.join(ROD, sti))) throw new Error('Har allerede et billede: ' + o.navn);
    await gemTegning(side, o, g, p, path.join(ROD, sti));
    drink.g = sti;
  }
  await browser.close();
  fs.writeFileSync(LISTE, JSON.stringify(drinks, null, 1) + '\n');
})().catch(e => { console.error(e.message); process.exit(1); });
