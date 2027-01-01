// Slibningen på Frederiks Lyngby-glas, tegnet ud fra mønstret: blade, ruder og riller. Alt regnes som vinkel (-90 til 90 grader)
// og højde (0 øverst til 1 nederst), så mønstret bliver smallere ud mod siderne ligesom på et rigtigt rundt glas.
const RAD = Math.PI / 180;
const flade = (d, farve, styrke) => `<path d="${d}" fill="${farve}" fill-opacity="${styrke}"/>`;
const streg = (d, styrke, bred = 1) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${styrke}" stroke-width="${bred}" stroke-linecap="round"/>`;
const sti = punkter => 'M' + punkter.map(p => p.map(t => t.toFixed(1)).join(' ')).join('L');

// Et slebet blad har en lys og en mørk side med en skarp kant i midten
function blad(p, [v0, h0], [v1, h1], tyk) {
  const a = p(v0, h0), c = p(v1, h1), m = [a[0] + (c[0] - a[0]) * 0.42, a[1] + (c[1] - a[1]) * 0.42];
  const l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, n = [-(c[1] - a[1]) / l * tyk, (c[0] - a[0]) / l * tyk];
  const side = f => `M${a}Q${m[0] + n[0] * f * 2} ${m[1] + n[1] * f * 2} ${c}Z`;
  return flade(side(1), '#fff', 0.34) + flade(side(-1), '#000', 0.3) + streg(`M${a}L${c}`, 0.6, 0.9);
}

const vifte = (p, v, h, laengde, antal, spred, tyk) => Array.from({ length: antal }, (_, i) => {
  const t = antal > 1 ? (i / (antal - 1)) * 2 - 1 : 0;
  return blad(p, [v, h], [v + t * spred, h - laengde * (1 - 0.42 * Math.abs(t))], tyk * (1 - 0.25 * Math.abs(t)));
}).join('');

// Krydsende riller giver ruder. Hver anden rude får en mørk flade, så de fanger lyset
function ruder(p, fra, til, h0, h1, kolonner, raekker) {
  const dv = (til - fra) / kolonner, dh = (h1 - h0) / raekker, ud = [];
  for (let r = 0; r < raekker; r++) for (let k = 0; k < kolonner; k++) {
    const v = fra + k * dv, h = h0 + r * dh, midt = p(v + dv / 2, h + dh / 2), hj = [p(v + dv / 2, h), p(v + dv, h + dh / 2), p(v + dv / 2, h + dh), p(v, h + dh / 2)];
    ud.push(flade(sti([hj[0], hj[1], midt]) + 'Z', '#fff', 0.3), flade(sti([hj[2], hj[3], midt]) + 'Z', '#000', 0.34), streg(sti([...hj, hj[0]]), 0.45, 0.8));
  }
  return ud.join('');
}
const riller = (p, vinkler, h0, h1) => vinkler.map(v => streg(sti([p(v, h0), p(v, (h0 + h1) / 2), p(v, h1)]), 0.26, 1.3)).join('');

// Et ansigt i relief: hver linje får en mørk skygge lige under en lys kant. Punkterne er [vinkel, højde] og spejles i begge sider
const blød = (p, punkter) => { const q = punkter.map(([v, h]) => p(v, h)); return q.slice(1, -1).reduce((d, a, i) => { const b = q[i + 2], slut = i === q.length - 3; return d + `Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${slut ? b[0].toFixed(1) : ((a[0] + b[0]) / 2).toFixed(1)} ${slut ? b[1].toFixed(1) : ((a[1] + b[1]) / 2).toFixed(1)}`; }, `M${q[0].map(t => t.toFixed(1)).join(' ')}`); };
const relief = (p, linjer, bred = 2.6) => linjer.flatMap(l => [l, l.map(([v, h]) => [-v, h])]).map(l => {
  const d = blød(p, l);
  return `<path d="${d}" transform="translate(1.2 2)" fill="none" stroke="#000" stroke-opacity=".34" stroke-width="${bred + 1}" stroke-linecap="round"/>` + streg(d, 0.62, bred);
}).join('');

const MOENSTRE = {
  // Melodia: en vifte af blade over en stjerne, ruder på siderne og spidse blade i bunden
  melodia: p => riller(p, [-78, -58, 58, 78], 0.04, 0.34)
    + [-68, 68].map(v => vifte(p, v, 0.62, 0.34, 3, 9, 3)).join('')
    + ruder(p, -72, -12, 0.5, 0.8, 3, 2) + ruder(p, 12, 72, 0.5, 0.8, 3, 2)
    + vifte(p, 0, 0.64, 0.44, 7, 40, 4.2)
    + [-60, -36, -14, 14, 36, 60].map(v => blad(p, [v * 0.72, 0.74], [v, 0.95], 3.6)).join('')
    + vifte(p, 0, 0.64, -0.24, 3, 16, 3.2),
  // Lounge: brede riller foroven, enkelte høje blade og en krans af store ruder forneden
  lounge: p => riller(p, [-74, -48, -24, 24, 48, 74], 0.05, 0.42)
    + [-66, -34, 0, 34, 66].map((v, i) => blad(p, [v, 0.74], [v, i % 2 ? 0.36 : 0.26], 5.2)).join('')
    + [-50, -17, 17, 50].map(v => blad(p, [v, 0.76], [v - 7, 0.56], 3.4) + blad(p, [v, 0.76], [v + 7, 0.56], 3.4)).join('')
    + ruder(p, -84, 84, 0.68, 0.95, 5, 1) + ruder(p, -67, 67, 0.8, 0.95, 4, 1),
  // Tiki: pandebånd, tunge bryn, lang næse og en bred mund med tænder
  tiki: p => relief(p, [[[0, 0.1], [30, 0.08], [60, 0.12], [80, 0.1]], [[0, 0.16], [26, 0.13], [56, 0.19], [80, 0.16]]], 1.6)
    + relief(p, [[[7, 0.3], [22, 0.2], [50, 0.21], [72, 0.33]], [[7, 0.3], [24, 0.27], [46, 0.28], [70, 0.38]]], 2.8)
    + relief(p, [[[14, 0.38], [28, 0.31], [44, 0.35], [52, 0.4]], [[14, 0.38], [30, 0.43], [44, 0.42], [52, 0.4]]], 1.8)
    + flade(sti([[-6, 0.27], [6, 0.27], [10, 0.53], [0, 0.57], [-10, 0.53]].map(([v, h]) => p(v, h))) + 'Z', '#fff', 0.2)
    + relief(p, [[[6, 0.27], [7, 0.42], [12, 0.48], [21, 0.5], [20, 0.57], [8, 0.57], [0, 0.56]]], 2.2)
    + relief(p, [[[0, 0.63], [24, 0.6], [50, 0.64], [58, 0.72], [48, 0.82], [22, 0.85], [0, 0.84]], [[0, 0.68], [24, 0.66], [44, 0.7], [47, 0.74], [40, 0.78], [20, 0.8], [0, 0.79]]], 2.6)
    + relief(p, [[[0, 0.68], [0, 0.735], [0, 0.79]], [[14, 0.675], [14, 0.73], [14, 0.79]], [[29, 0.68], [29, 0.73], [29, 0.785]], [[40, 0.7], [40, 0.74], [40, 0.775]]], 1.2)
    + relief(p, [[[62, 0.46], [74, 0.52], [70, 0.62], [78, 0.68]], [[70, 0.74], [78, 0.8], [72, 0.87]]], 2)
    + streg(sti([-80, -40, 0, 40, 80].map(v => p(v, 0.92))), 0.4, 1.4),
  // Shot: glat glas med enkelte lodrette flader
  shot: p => riller(p, [-64, -38, -13, 13, 38, 64], 0.3, 0.8),
};

export function slib(navn, top, bund, halvBredde, midt) {
  if (!MOENSTRE[navn]) return '';
  return MOENSTRE[navn]((v, h) => { const y = top + (bund - top) * h; return [midt + Math.sin(v * RAD) * (halvBredde(y) - 1.5), y]; });
}
