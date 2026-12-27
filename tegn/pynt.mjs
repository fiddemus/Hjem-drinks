// Pynten. Hver funktion tegner om (0,0); STED siger, om den sidder på kanten eller ligger i drinken.
const skive = (skal, kod, r = 27) => `<circle r="${r}" fill="${skal}"/><circle r="${r - 3}" fill="#fff6dc"/>${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" d="M0 -3L${r * 0.29} ${-r * 0.74}Q0 ${-r * 0.92} ${-r * 0.29} ${-r * 0.74}Z" fill="${kod}" stroke="${kod}" stroke-width="1.5" stroke-linejoin="round"/>`).join('')}`;
const blad = (v, l, farve) => `<g transform="rotate(${v})"><path d="M0 0C${-l * 0.42} ${-l * 0.3} ${-l * 0.32} ${-l * 0.8} 0 ${-l}C${l * 0.32} ${-l * 0.8} ${l * 0.42} ${-l * 0.3} 0 0Z" fill="${farve}"/><path d="M0 -3V${-l * 0.85}" stroke="#1f5c2a" stroke-opacity=".6" stroke-width="1.2"/></g>`;
const kugle = (x, y, r, farve) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${farve}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.25}" fill="#fff" fill-opacity=".7"/>`;
const spyd = indhold => `<g transform="rotate(-24)"><path d="M-46 0H52" stroke="#e2c489" stroke-width="2.4" stroke-linecap="round"/>${indhold}</g>`;
const klynge = (farve, r = 5) => [[0, 0], [-6, -4], [6, -4], [0, -8], [-7, 4], [7, 4], [0, 8]].map(([x, y]) => kugle(x, y, r, farve)).join('');
const twist = farve => `<path d="M-6 26C-26 10 14 2 -2 -12S22 -30 26 -14" fill="none" stroke="#fff3cf" stroke-width="11" stroke-linecap="round"/><path d="M-6 26C-26 10 14 2 -2 -12S22 -30 26 -14" fill="none" stroke="${farve}" stroke-width="7.5" stroke-linecap="round"/>`;
const kvist = (stilk, naal) => `<g transform="rotate(16)"><path d="M0 34V-52" stroke="${stilk}" stroke-width="2.6"/>${Array.from({ length: 13 }, (_, i) => naal(-50 + i * 5.6, i)).join('')}</g>`;
const prikker = (farver, n, tegn) => Array.from({ length: n }, (_, i) => { const v = i * 2.4, r = Math.sqrt((i + 0.5) / n); return tegn(Math.cos(v) * r, Math.sin(v) * r, farver[i % farver.length]); }).join('');

const PAA_KANT = {
  lime: skive('#4f9e2c', '#b8dc62'), citron: skive('#f0c420', '#fbe676'), appelsin: skive('#ee7f16', '#fdb04a'), blod: skive('#c8481c', '#c2283a'),
  agurk: `<circle r="24" fill="#3c7f34"/><circle r="21" fill="#dcefb4"/>${prikker(['#a9cb7c'], 10, (x, y, f) => `<ellipse cx="${x * 11}" cy="${y * 11}" rx="1.6" ry="3" fill="${f}"/>`)}`,
  kiwi: `<ellipse rx="26" ry="24" fill="#7a5a30"/><ellipse rx="23" ry="21" fill="#8cc63c"/><ellipse rx="8" ry="7" fill="#f2f3cc"/>${Array.from({ length: 16 }, (_, i) => `<ellipse transform="rotate(${i * 22.5}) translate(0 -12)" rx="1.3" ry="2.6" fill="#20240f"/>`).join('')}`,
  ananas: `<path d="M-4 -10L-20 -44M0 -12L0 -52M5 -10L22 -42" stroke="#3f8f3a" stroke-width="7" stroke-linecap="round"/><path d="M-30 -8Q0 -26 30 -8L4 34Q0 38 -4 34Z" fill="#c98a1c"/><path d="M-25 -5Q0 -19 25 -5L3 28Q0 31 -3 28Z" fill="#fddc5a"/><path d="M-14 0L-1 24M0 -6V24M14 0L1 24" stroke="#e8b52c" stroke-width="1.6"/>`,
  aeble: [-20, 0, 20].map(v => `<g transform="rotate(${v} 0 34)"><path d="M0 -30C24 -26 26 14 0 28C-10 12 -10 -14 0 -30Z" fill="#c8322c"/><path d="M-1 -26C15 -22 17 10 -1 24C-9 10 -9 -12 -1 -26Z" fill="#fff3cf"/></g>`).join(''),
  mynte: blad(-62, 34, '#3f9c4a') + blad(58, 34, '#3f9c4a') + blad(-28, 42, '#54b85c') + blad(30, 42, '#54b85c') + blad(0, 46, '#6ccc6c'),
  rosmarin: kvist('#6a7a4a', (y, i) => `<path d="M0 ${y + 8}L-12 ${y - 4}M0 ${y + 8}L12 ${y - 4}" stroke="${i % 2 ? '#5f9a63' : '#7db57c'}" stroke-width="3" stroke-linecap="round"/>`),
  lavendel: kvist('#6f8a55', (y, i) => i < 8 ? kugle(-5, y, 4.4, '#8f6fd0') + kugle(5, y + 2, 4.4, '#a98ae4') : ''),
  slik: `<path d="M-8 30C-30 6 18 0 -6 -18S20 -46 30 -26" fill="none" stroke="#2c8ce8" stroke-width="13" stroke-linecap="round"/><path d="M-8 30C-30 6 18 0 -6 -18S20 -46 30 -26" fill="none" stroke="#e6f6ff" stroke-width="12" stroke-dasharray="1.6 4.4"/>`,
  floss: [[0, -12, 24], [-20, 0, 18], [20, 0, 19], [-10, -28, 17], [12, -30, 16], [0, 6, 18]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#ffb9de' : '#ffd0ea'}"/>`).join('') + '<path d="M-16 -8Q0 -22 16 -8M-12 -28Q2 -40 14 -26" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>',
  skalorange: twist('#f08a1c'), skalcitron: twist('#f6d02c'), skallime: twist('#6db33a'), skalroed: twist('#c43a2c'),
};
const I_DRINK = {
  baer: spyd(kugle(-8, 0, 10, '#a81228') + kugle(14, 0, 10, '#c01a34')), oliven: spyd([-20, 2, 24].map(x => kugle(x, 0, 10, '#93a23c') + `<circle cx="${x + 6}" r="3" fill="#d8402c"/>`).join('')),
  brombaer: spyd(`<g transform="translate(-10)">${klynge('#43184f')}</g><g transform="translate(16)">${klynge('#54205f')}</g>`), hindbaer: spyd(`<g transform="translate(-10)">${klynge('#d92c50')}</g>${kugle(16, 0, 12, '#f7ece4')}`),
  tranebaer: kugle(-15, 2, 8, '#c4142c') + kugle(3, -3, 8.5, '#dc2238') + kugle(20, 3, 7.5, '#b81028'), blaabaer: kugle(-16, 2, 8, '#3a4a9c') + kugle(2, -3, 8.5, '#4a5cb4') + kugle(19, 3, 7.5, '#34428c'),
  melon: spyd(kugle(-20, 0, 11, '#c8e08c') + kugle(3, 0, 11, '#fbb56c') + kugle(26, 0, 11, '#c8e08c')),
  boenner: [[-13, 2, 20], [2, -5, 90], [15, 3, -25]].map(([x, y, v]) => `<g transform="translate(${x} ${y}) rotate(${v})"><ellipse rx="8.5" ry="5.4" fill="#3a1c0c"/><path d="M-7 0Q0 -3 7 0" stroke="#8a5a34" fill="none" stroke-width="1.4"/></g>`).join(''),
  mandler: [[-15, 1, -20], [2, -5, 35], [17, 2, -40]].map(([x, y, v]) => `<path transform="translate(${x} ${y}) rotate(${v})" d="M-11 0Q-2 -9 11 0Q-2 9 -11 0Z" fill="#c98a4a" stroke="#935c28"/>`).join(''),
  sukker: '',
};

const kant = (y, w, farver) => Array.from({ length: 190 }, (_, i) => { const v = i * 0.0331, s = Math.sin(i * i * 7.3) * 2.2; return `<circle cx="${144 + Math.cos(v) * w}" cy="${y + Math.sin(v) * w * 0.15 + s}" r="${1.6 + (i % 3) * 0.5}" fill="${farver[i % farver.length]}"/>`; }).join('');

export function pynt(navne, glas, bredde) {
  const [y0, w0] = glas.form[0], bag = [], for_ = [], paaKant = navne.filter(n => PAA_KANT[n]);
  for (const n of navne) {
    const w = bredde(glas, glas.fyld) - 6;
    if (n === 'chilikant') for_.push(kant(y0, w0, ['#d8482c', '#fff', '#f08a4a']));
    else if (n === 'sukkerkant') for_.push(kant(y0, w0, ['#fff', '#d8a05c', '#f6dfb8']));
    else if (n === 'pulver') for_.push(prikker(['#6a3a18', '#8a5226'], 70, (x, y, f) => `<circle cx="${144 + x * w * 0.75}" cy="${glas.fyld + y * w * 0.1}" r="1.3" fill="${f}"/>`));
    else if (n === 'sukker') bag.push(`<rect x="137" y="${glas.bund - 38}" width="14" height="14" rx="2" fill="#d08a4a" stroke="#fff" stroke-opacity=".6"/>`);
    else if (PAA_KANT[n]) {
      const side = paaKant.indexOf(n) ? -1 : 1, urt = ['mynte', 'rosmarin', 'lavendel', 'floss'].includes(n);
      (urt ? bag : for_).push(`<g transform="translate(${144 + side * w0 * (urt ? 0.5 : 0.86)} ${y0 + (urt ? 8 : -4)})">${PAA_KANT[n]}</g>`);
    } else if (n in I_DRINK) for_.push(`<g transform="translate(${144 - w * (paaKant.length ? 0.25 : 0)} ${glas.fyld - 3})">${I_DRINK[n]}</g>`);
    else throw new Error('Ukendt pynt: ' + n);
  }
  return { bag: bag.join(''), foran: for_.join('') };
}
