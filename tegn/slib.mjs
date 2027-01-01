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
};

export function slib(navn, top, bund, halvBredde, midt) {
  if (!MOENSTRE[navn]) return '';
  return MOENSTRE[navn]((v, h) => { const y = top + (bund - top) * h; return [midt + Math.sin(v * RAD) * (halvBredde(y) - 1.5), y]; });
}
