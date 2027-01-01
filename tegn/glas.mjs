import { slib } from './slib.mjs';
// Glassenes form og væsken i dem. Et glas er en liste af [y, halv bredde] fra kant til bund, så væsken altid følger glasset.
export const B = 288, H = 360, MIDT = 144, BORD = 322;
// Frederiks egne glas fra Lyngby Glas med mål fra Imerco: højde og bredde passer til hinanden i hvert glas.
// Shotglasset er et almindeligt, glat shotglas. Kruset bliver kun brugt til varme drikke, som krystal ikke kan tåle.
const GLAS = {
  highball: { form: [[86, 52], [200, 50], [304, 48], [318, 47]], fyld: 112, bund: 302, slib: 'melodia' },
  vand: { form: [[146, 73], [230, 72], [304, 70], [318, 68]], fyld: 176, bund: 301, slib: 'melodia' },
  whisky: { form: [[146, 73], [230, 73], [304, 72], [318, 70]], fyld: 180, bund: 298, slib: 'lounge' },
  tiki: { form: [[92, 60], [98, 61], [150, 64], [230, 65], [292, 62], [300, 57], [318, 56]], fyld: 118, bund: 303, slib: 'tiki' },
  shot: { form: [[186, 45], [250, 41], [300, 37], [318, 36]], fyld: 204, bund: 290, slib: 'shot' },
  cocktail: { form: [[62, 86], [95, 60], [128, 33], [156, 12], [162, 6]], fyld: 76, bund: 159, slib: 'melodia', stilk: 160,
    ben: [[158, 7], [166, 6], [173, 12], [181, 12], [188, 6], [204, 9], [236, 8], [274, 4], [292, 5], [304, 14], [312, 40]] },
  krus: { form: [[118, 62], [210, 62], [306, 60], [316, 56]], fyld: 134, bund: 304, hank: 1 },
};

export function findGlas(navn) {
  if (!GLAS[navn]) throw new Error('Ukendt glas: ' + navn);
  return GLAS[navn];
}

// Catmull-Rom mellem punkterne giver bløde sider uden at tegne kurverne i hånden
export function bredde({ form }, y) {
  const i = Math.max(0, Math.min(form.length - 2, form.findIndex(p => p[0] > y) - 1 >= 0 ? form.findIndex(p => p[0] > y) - 1 : y <= form[0][0] ? 0 : form.length - 2));
  const [a, b, c, d] = [form[i - 1] ?? form[i], form[i], form[i + 1], form[i + 2] ?? form[i + 1]].map(p => p[1]);
  const t = Math.max(0, Math.min(1, (y - form[i][0]) / (form[i + 1][0] - form[i][0])));
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
}

export function omrids(glas, fra, til, ind = 0) {
  const ys = [];
  for (let y = fra; y < til; y += 2) ys.push(y);
  ys.push(til);
  const side = (f, liste) => liste.map(y => `${(MIDT + f * Math.max(1, bredde(glas, y) - ind)).toFixed(1)} ${y}`);
  const bue = Math.max(1, bredde(glas, til) - ind);
  return `M${side(-1, ys).join('L')}Q${MIDT} ${til + bue * 0.22} ${side(1, [...ys].reverse()).join('L')}Z`;
}

const stop = (sted, farve) => `<stop offset="${sted.toFixed(3)}" stop-color="#${farve}"/>`;
function overgang(farver, lag) {
  const n = farver.length;
  return lag ? farver.map((f, i) => stop(i ? i / n + 0.025 : 0, f) + stop(i < n - 1 ? (i + 1) / n - 0.025 : 1, f)).join('') : farver.map((f, i) => stop(i / (n - 1), f)).join('');
}

const terning = (x, y, s, v) => `<g transform="translate(${x} ${y}) rotate(${v})"><rect x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${s * 0.2}" fill="url(#is)" stroke="#fff" stroke-opacity=".5"/><path d="M${-s * 0.3} ${s * 0.22}V${-s * 0.3}H${s * 0.2}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></g>`;
function isterninger(glas, tal, knust) {
  const s = knust ? 15 : 31, ud = [];
  for (let y = glas.fyld + s * 0.25; y < glas.bund - s * (knust ? 0.4 : 0.9); y += s * (knust ? 0.75 : 1.08)) {
    const w = bredde(glas, y) - s * 0.62, antal = Math.max(1, Math.round((2 * w) / (s * 1.15)));
    for (let k = 0; k < antal; k++) ud.push(terning(MIDT + (antal > 1 ? -w + (2 * w * k) / (antal - 1) : 0) + (tal() - 0.5) * 7, y + (tal() - 0.5) * 11, s * (0.85 + tal() * 0.25), tal() * 70 - 35));
  }
  return ud.join('');
}
const bobler = (glas, tal) => Array.from({ length: 34 }, () => {
  const y = glas.fyld + 6 + tal() * (glas.bund - glas.fyld - 12);
  return `<circle cx="${MIDT + (tal() * 2 - 1) * (bredde(glas, y) - 7)}" cy="${y}" r="${0.9 + tal() * 1.9}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".75" stroke-width=".7"/>`;
}).join('');

export function vaeske(glas, farver, valg, tal) {
  const w = bredde(glas, glas.fyld) - 4, ry = w * 0.15, top = valg.has('skum') ? 'fff3dc' : farver[0];
  return `<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1">${overgang(farver, valg.has('lag'))}</linearGradient><clipPath id="k"><path d="${omrids(glas, glas.fyld, glas.bund, 4)}"/><ellipse cx="${MIDT}" cy="${glas.fyld}" rx="${w}" ry="${ry}"/></clipPath></defs>
  <g clip-path="url(#k)"><rect y="${glas.fyld - ry}" width="${B}" height="${glas.bund - glas.fyld + 2 * ry}" fill="url(#v)"/>
  ${valg.has('is') || valg.has('knust') ? isterninger(glas, tal, valg.has('knust')) : ''}${valg.has('brus') ? bobler(glas, tal) : ''}
  <rect y="${glas.fyld - ry}" width="${B}" height="${H}" fill="url(#rund)"/>
  ${valg.has('skum') ? `<path d="M0 ${glas.fyld - 20}H${B}V${glas.fyld + 9}Q${MIDT} ${glas.fyld + 9 + 2 * ry} 0 ${glas.fyld + 9}Z" fill="#fff3dc"/>` : ''}</g>
  <ellipse cx="${MIDT}" cy="${glas.fyld}" rx="${w}" ry="${ry}" fill="#${top}"/><ellipse cx="${MIDT}" cy="${glas.fyld}" rx="${w}" ry="${ry}" fill="url(#flade)" stroke="#fff" stroke-opacity=".45"/>`;
}

export function glasset(glas) {
  const [y0, w0] = glas.form[0], bund = glas.form.at(-1)[0], ry = w0 * 0.15;
  const glans = (f, ind, fra, til) => { const p = []; for (let y = fra; y <= til; y += 3) p.push(`${MIDT + f * (bredde(glas, y) - ind)} ${y}`); return 'M' + p.join('L'); };
  const slut = y0 + (bund - y0) * (glas.stilk ? 0.6 : 0.86);
  const fod = glas.stilk ? `<path d="${omrids({ form: glas.ben }, glas.ben[0][0], glas.ben.at(-1)[0])}" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".55"/><path d="M${MIDT - 2} 192V284" stroke="#fff" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="${MIDT}" cy="${BORD - 8}" rx="48" ry="9" fill="#fff" fill-opacity=".13" stroke="#fff" stroke-opacity=".6"/>` : '';
  const moenster = slib(glas.slib, y0, glas.stilk ? glas.bund : bund, y => bredde(glas, y), MIDT);
  return `${fod}<path d="${omrids(glas, y0, bund)}" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>${moenster}
  <path d="${glans(-1, 11, y0 + 14, slut)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/><path d="${glans(1, 9, y0 + 20, slut - 12)}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="${MIDT}" cy="${y0}" rx="${w0}" ry="${ry}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.8"/>`;
}
export const hank = glas => glas.hank ? `<path d="M${MIDT + 60} 160C${MIDT + 122} 150 ${MIDT + 122} 272 ${MIDT + 66} 266" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="12"/>` : '';
