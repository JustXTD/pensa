// node build.mjs  ->  składa gotową stronę do ../pensa (każda podstrona w każdym języku)
import {T, UI} from './tresc.mjs';
import {M} from './tresc-wiecej.mjs';
import {N} from './tresc-nowe.mjs';
import {A} from './tresc-ai.mjs';
import {K} from './tresc-konto.mjs';
import {P} from './tresc-podstrony.mjs';
import {R} from './tresc-media.mjs';
import {ART} from './poradnik.mjs';
import {CENY} from './cennik.mjs';
import {ADD, SLUG} from './jezyki/pliki.mjs';
import {readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

// Wpisz domenę (np. 'https://pensapay.com'), a powstaną sitemap.xml i odnośniki językowe dla Google.
const SITE = 'https://pensapay.com';

// Teksty w dodatkowych językach dopisują się do list [en, pl, lv]
const TEXTS = [T, M, N, A, K, P, R], HERE = dirname(fileURLToPath(import.meta.url));
for (const l in ADD) {
  const J = JSON.parse(readFileSync(join(HERE, 'jezyki', l + '.json'), 'utf8'));
  const add = (v, k) => { if (J[k] === undefined && !process.env.PROBA) throw new Error(`Brak tłumaczenia ${l}: ${k}`); v.push(J[k] ?? v[0]); };
  for (const X of TEXTS) for (const k in X) add(X[k], k);
  for (const k in UI) add(UI[k], 'ui:' + k);
  for (const x of ART) for (const k of ['title', 'desc', 'body']) add(x[k], `art:${x.id}:${k}`);
}

for (const X of [M, N, A, K, P, R, Object.fromEntries(ART.flatMap(x => [["t_" + x.id, x.title], ["d_" + x.id, x.desc]]))]) for (const k in X) { if (T[k]) throw new Error('Klucz jest w dwóch plikach: ' + k); T[k] = X[k]; }

const OUT = join(HERE, existsSync(join(HERE, '../pensa')) ? '../pensa' : '..'); // w repozytorium strona leży piętro wyżej
const L = ['en', 'pl', 'lv', ...Object.keys(ADD)], NAMES = ['English', 'Polski', 'Latviešu', ...Object.values(ADD)];
const FILES = {
  home: ['index.html', 'pl/index.html', 'lv/index.html'],
  card: ['card.html', 'pl/karta.html', 'lv/karte.html'],
  travel: ['travel.html', 'pl/podroze.html', 'lv/celojumi.html'],
  live: ['live-shopping.html', 'pl/zakupy-na-zywo.html', 'lv/tiesraide.html'],
  crypto: ['crypto.html', 'pl/krypto.html', 'lv/kripto.html'],
  wallet: ['crypto-wallet.html', 'pl/krypto-portfel.html', 'lv/kripto-maks.html'],
  xch: ['crypto-exchange.html', 'pl/krypto-gielda.html', 'lv/kripto-birza.html'],
  pay: ['crypto-payments.html', 'pl/krypto-platnosci.html', 'lv/kripto-maksajumi.html'],
  biz: ['crypto-business.html', 'pl/krypto-dla-firm.html', 'lv/kripto-uznemumiem.html'],
  send: ['crypto-transfers.html', 'pl/krypto-przelewy.html', 'lv/kripto-parskaitijumi.html'],
  proof: ['crypto-proofs.html', 'pl/krypto-potwierdzenia.html', 'lv/kripto-apliecinajumi.html'],
  ai: ['pensa-ai.html', 'pl/pensa-ai.html', 'lv/pensa-ai.html'],
  crowd: ['crowdfunding.html', 'pl/crowdfunding.html', 'lv/kolektiva-finansesana.html'],
  steps: ['roadmap.html', 'pl/etapy.html', 'lv/posmi.html'],
  about: ['about.html', 'pl/o-nas.html', 'lv/par-mums.html'],
  safe: ['security.html', 'pl/bezpieczenstwo.html', 'lv/drosiba.html'],
  acc: ['account.html', 'pl/konto.html', 'lv/konts.html'],
  firm: ['business.html', 'pl/dla-firm.html', 'lv/uznemumiem.html'],
  price: ['pricing.html', 'pl/cennik.html', 'lv/cenas.html'],
  press: ['media.html', 'pl/media.html', 'lv/medijiem.html'],
  guide: ['guide.html', 'pl/poradnik.html', 'lv/celvedis.html'],
  ...Object.fromEntries(ART.map(x => [x.id, x.files])),
  help: ['help.html', 'pl/pomoc.html', 'lv/palidziba.html'] // zawsze ostatnia: zbiera pytania ze wszystkich podstron
};
for (const k in FILES) Object.keys(ADD).forEach((l, n) => { if (!SLUG[k]?.[n]) throw new Error('Brak adresu: ' + k); FILES[k].push(`${l}/${SLUG[k][n]}.html`); });
const LOOP = ['metal', 'krypto', 'razem']; // sceny zapętlone bez cięcia
const PIC = {home: 'hero', card: 'metal', travel: 'walizka', live: 'studio', crypto: 'monety', wallet: 'hero', pay: 'krypto', about: 'razem'};
// Podstrony działu krypto, w kolejności z menu
const SUBS = ['wallet', 'xch', 'pay', 'biz', 'send', 'proof'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// Polska typografia: bez wiszących spójników
const DOT = ['de', 'es', 'it'], SEP = i => i ? DOT.includes(L[i]) ? '.' : '\u00a0' : ',', FR = L.indexOf('fr');
const tidy = (s, i) => i === FR ? tidy(s.replace(/\u202f/g, '\u00a0').replace(/ ([:;?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), 2) : i === 1 ? s.replace(/(^|[\s\u00a0(])([aiouwzAIOUWZ]) /g, '$1$2\u00a0').replace(/(\d) (?=\d{3}|€|zł|USDC|EURC|dni)/g, '$1\u00a0') : i ? s.replace(/(\d) (?=\d{3}|€|zł|USDC|EURC)/g, '$1\u00a0') : s;

for (const [k, v] of Object.entries(T)) if (v.length !== L.length || v.some(x => !x)) throw new Error('Brak tłumaczenia: ' + k);
const used = new Set(), ASK = L.map(() => ({}));
// Podstrony pod „O nas” w menu
const INFO = ['price', 'help', 'guide', 'steps', 'safe', 'press'];

function page(name, i) {
  const t = k => { if (!T[k]) throw new Error('Nieznany klucz: ' + k); used.add(k); return esc(tidy(T[k][i], i)); };
  const up = i ? '../' : '', a = p => up + p;
  const href = n => i ? FILES[n][i].split('/')[1] : FILES[n][0];
  const home = h => (name === 'home' ? '' : href('home')) + '#' + h;
  const words = s => s.split(' ').map(w => `<span>${w}</span>`).join(' ');
  const pic = (n, o = '') => `<picture><source media="(max-width:480px)" srcset="${a(`img/${n}-m.webp`)}"><img src="${a(`img/${n}.webp`)}" alt="" width="2040" height="${n === 'hero' ? 1190 : 1147}" ${o}></picture>`;
  // Zdjęcie z animacją 3D: karty kręcą się w pętli, pozostałe sceny grają raz przy każdym wejściu na ekran
  const live3d = (n, o, first) => ['metal', 'walizka', 'studio', 'monety', 'krypto', 'razem'].includes(n) && existsSync(join(OUT, `film/${n}.mp4`)) ? `<div class="pic">${pic(n, o)}${first && !LOOP.includes(n) ? pic(n + '-0', 'fetchpriority="high"').replace('<picture>', '<picture class="zero">') + '<noscript><style>.zero{display:none}</style></noscript>' : ''}<video class="mo" muted playsinline preload="none" tabindex="-1" aria-hidden="true"${LOOP.includes(n) ? ' loop' : n === 'monety' ? ' data-from="2.3334"' : ''} data-src="${a(`film/${n}.mp4`)}"${existsSync(join(OUT, `film/${n}-m.mp4`)) ? ` data-m="${a(`film/${n}-m.mp4`)}"` : ''}></video></div>` : pic(n, o);
  const btn = (h, k, c = '') => `<a class="btn ${c}" href="${h}">${t(k)}</a>`;
  const other = l => (i ? '../' : '') + FILES[name][l];

  const now = k => name === k ? ' aria-current="page"' : '', one = (k, l = 'n_' + k, c = '') => `<a${c} href="${href(k)}"${now(k)}>${t(l)}</a>`;
  const deep = INFO.includes(name) || /^g\d/.test(name), fold = (k, sub, lab, n) => `<div class="has"><a href="${href(k)}"${now(k) || ((n ? deep : SUBS.includes(name)) ? ' class="cur"' : '')}>${t('n_' + k)}</a><button type="button" aria-expanded="false" aria-controls="drop${n}" aria-label="${t(lab)}"></button><div class="drop" id="drop${n}">${sub}</div></div>`;
  const nav = one('ai', 'n_ai', ' class="nai"') + one('acc') + one('card') + one('travel') + one('live') + fold('crypto', SUBS.map(k => one(k, 'm_' + k)).join(''), 'a_sub', 0) + one('firm') + fold('about', INFO.map(k => one(k)).join(''), 'a_sub2', 1);
  const top = `<a class="skip" href="#main">${t('skip')}</a>
<!-- Gdy będą linki do App Store i Google Play, podmień tu href i usuń etykietę. -->
<a class="getapp" href="${home('waitlist')}"><b>${t('app_h')}</b><span>${t('app_s')}</span></a>
<header class="top"><div class="bar">
  <a class="logo" href="${name === 'home' ? '#main' : href('home')}" aria-label="${t('a_home')}"><img src="${a('logo.png')}" width="848" height="265" alt=""></a>
  <nav id="menu" aria-label="${t('a_nav')}">${nav}</nav>
  <details class="lang"><summary aria-label="${t('a_lang')}: ${NAMES[i]}">${L[i].toUpperCase()}</summary><div>${L.map((l, j) => `<a href="${other(j)}" lang="${l}" hreflang="${l}"${j === i ? ' aria-current="true"' : ''}>${NAMES[j]}</a>`).join('')}</div></details>
  <a class="btn white small" href="${home('waitlist')}">${t('join')}</a>
  <button class="burger" id="burger" aria-expanded="false" aria-controls="menu" aria-label="${t('a_menu')}"><i></i><i></i></button>
</div></header>`;

  const faq = (pairs, h = 'fa_h') => (ASK[i][name] = pairs) && `<section class="faq" id="faq"><div class="wrap"><h2>${t(h)}</h2><div>${pairs.map(([q, p], n) => `<details${n ? '' : ' open'}><summary>${t(q)}</summary><p>${t(p)}</p></details>`).join('')}</div></div></section>`;
  // Lista do wyboru z ilustracją (firmy, potwierdzenia)
  const pick = (list, c = '') => `<div class="pick ${c}"><div class="show" aria-hidden="true">${list.map(([, v], n) => `<div class="view${n ? '' : ' on'}">${v}</div>`).join('')}</div><div class="opts">${list.map(([k, , p = k + 'p'], n) => `<div class="opt${n ? '' : ' on'}"><h3><button type="button" aria-expanded="${!n}">${t(k)}</button></h3><div class="fold"><p>${t(p)}</p></div></div>`).join('')}</div></div>`;
  const eur = n => { const s = String(n).replace('.', i ? ',' : '.').replace(/(\d)(?=\d{3}(?:[.,]\d\d)?$)/, '$1' + SEP(i)); return i ? s + '\u00a0€' : '€' + s; }, num = n => eur(n).replace(/[€]|\u00a0€/g, '').trim();
  const qr = () => { let r = 7, o = ''; const eye = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7), mid = (x, y) => Math.abs(x - 10) < 4 && Math.abs(y - 10) < 4; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { r = r * 1103515245 + 12345 & 0x7fffffff; if (!eye(x, y) && !mid(x, y) && r >> 16 & 1) o += `M${x} ${y}h1v1h-1z`; } return `<svg class="qr" viewBox="0 0 21 21"><path d="${o}"/>${[[0, 0], [14, 0], [0, 14]].map(([a, b]) => `<rect x="${a + .5}" y="${b + .5}" width="6" height="6" rx="1.6" fill="none" stroke="currentColor"/><rect x="${a + 2}" y="${b + 2}" width="3" height="3" rx=".8"/>`).join('')}</svg>`; };
  const tick = '<svg class="tick" viewBox="0 0 40 40"><path d="m11 21 6.5 6.5L30 14"/></svg>', veil = ks => `<ul>${ks.map(k => `<li><span>${t(k)}</span><i></i></li>`).join('')}</ul>`;
  const trio = ks => `<section class="trio"><div class="wrap">${ks.map((k, n) => `<article class="rise c${n}"><h3>${t(k)}</h3><p>${t(k + 'p')}</p></article>`).join('')}</div></section>`;
  // Kolejne kroki, zestawienie w dwóch kolumnach i lista sytuacji (dłuższe opisy na stronach krypto)
  const flow = (h, k, n = 4, c = '', x = '') => `<section class="demo flow ${c}"><div class="wrap"><h2>${t(h)}</h2>${x}<ol>${Array.from({length: n}, (_, j) => `<li class="rise"><b aria-hidden="true">${j + 1}</b><h3>${t(k + (j + 1))}</h3><p>${t(k + (j + 1) + 'p')}</p></li>`).join('')}</ol></div></section>`;
  const cmp = (h, k, n, a1, b1) => `<section class="demo cmp"><div class="wrap"><h2>${t(h)}</h2><table><thead><tr><td></td><th scope="col">${a1}</th><th scope="col">${b1}</th></tr></thead><tbody>${Array.from({length: n}, (_, j) => `<tr><th scope="row">${t(k + (j + 1))}</th><td data-h="${a1}">${t(k + (j + 1) + 'a')}</td><td data-h="${b1}">${t(k + (j + 1) + 'b')}</td></tr>`).join('')}</tbody></table></div></section>`;
  const when = (h, k, n = 3, c = '') => `<section class="when ${c}"><div class="wrap"><h2>${t(h)}</h2><dl>${Array.from({length: n}, (_, j) => `<div class="rise"><dt>${t(k + (j + 1))}</dt><dd>${t(k + (j + 1) + 'p')}</dd></div>`).join('')}</dl></div></section>`;
  const HERO = {
    card: ['c_h', 'c_p', 'mid dark'], travel: ['t_h', 't_p', 'side light'], live: ['v_h', 'v_p', 'side light'], crypto: ['kw_h', 'kw_p', 'mid dark'],
    wallet: ['ww_h', 'ww_p', 'side dark'], pay: ['k_h', 'k_p', 'mid dark'], xch: ['x_h', 'x_p', 'vio'], biz: ['kb_h', 'kb_p', 'vio'], send: ['kr_h', 'kr_p', 'night'], proof: ['kp_h', 'kp_p', 'pale'], steps: ['e_h', 'e_p', 'night'], about: ['ab_h', 'ab_p', 'side dark'], safe: ['bz_h', 'bz_p', 'night'], crowd: ['cr_h', 'cr_p', 'vio'], firm: ['fm_h', 'fm_p', 'vio'], price: ['cn_h', 'cn_p', 'pale'], guide: ['pg_h', 'pg_p', 'night'], ai: ['au_h', 'au_p', '']
  };
  const TILE = {card: ['n_card', 'c1p'], travel: ['n_travel', 'ht_p'], live: ['n_live', 'hl_p'], crypto: ['n_crypto', 'hk_p']};
  const call = `<section class="call"><div class="wrap"><h2>${t('wa_h')}</h2>${btn(home('waitlist'), 'join', 'white')}</div></section>`;
  const next = `<section class="next"><div class="wrap">${Object.keys(TILE).filter(k => k !== name).slice(-3).map(k => `<a class="tile ${k}" href="${href(k)}">${pic(PIC[k], 'loading="lazy"').replace(/<source[^>]*>/, `<source srcset="${a(`img/${PIC[k]}-m.webp`)}">`)}<h3>${t(TILE[k][0])}</h3></a>`).join('')}</div></section>
${call}`;
  // Wiersze z odnośnikami do podstron krypto i krótki nagłówek podstrony bez zdjęcia
  const paths = h => `<section class="demo paths"><div class="wrap"><h2>${t(h)}</h2><nav aria-label="${t('a_sub')}">${SUBS.filter(k => k !== name).map(k => `<a class="rise" href="${href(k)}"><b>${t('m_' + k)}</b><span>${t('m_' + k + '_p')}</span><i aria-hidden="true"></i></a>`).join('')}</nav></div></section>`;
  const mailer = list => `<form id="contact" data-api="${a('api/contact')}" novalidate>
    <label for="email">${t('wa_mail')}</label><input id="email" name="email" type="email" autocomplete="email" placeholder="name@company.com" required>
    <label for="topic">${t('l_topic')}</label><select id="topic" name="topic">${list.map(([v, l]) => `<option value="${v}">${t(l)}</option>`).join('')}</select>
    <label for="msg">${t('l_msg')}</label><textarea id="msg" name="msg" rows="4" required></textarea>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="ok"><input type="checkbox" name="ok" value="1" id="cok" required><span>${t('l_ok')}</span></label>
    <button class="btn">${t('send')}</button><p id="cout" role="status"></p>
  </form>`;
  const links = (h, list) => `<section class="demo paths"><div class="wrap"><h2>${t(h)}</h2><nav aria-label="${t(h)}">${list.map(([u, k, p]) => `<a class="rise" href="${u}"><b>${t(k)}</b><span>${t(p)}</span><i aria-hidden="true"></i></a>`).join('')}</nav></div></section>`;
  // Jeden dzień: telefon stoi w miejscu, a ekran zmienia się razem z opisem obok
  const usd = s => `${i ? s.replace('.', ',') : s}\u00a0USDC`, line = (k, v, c = '') => `<li class="${c}"><span>${t(k)}</span><b>${v}</b></li>`;
  const day = () => { const S = [
    ['07:40', 'dy_e', eur('1838.50'), line('dy_t', '−' + eur('1.50'))],
    ['14:05', 'dy_e', eur('1526.50'), line('held', eur(312), 'h') + line('dy_t', '−' + eur('1.50'))],
    ['18:30', 'dy_e', eur('1478.50'), `<li class="buy"><img src="${a('img/wazon.webp')}" width="900" height="1350" alt="" loading="lazy"><span>${t('vase')}</span><b>−${eur(48)}</b></li>`],
    ['21:10', 'dy_u', usd('179.60'), line('dy_d', '−' + usd('70.40')) + line('dy_e', eur('1478.50'), 'q')],
    ['23:50', 'dy_l', '', line('dy_d', '−' + usd('70.40')) + line('vase', '−' + eur(48)) + line('held', eur(312), 'h') + line('dy_t', '−' + eur('1.50'))]];
    return `<section class="day"><div class="wrap"><div class="tale"><header><h2>${t('dy_h')}</h2><p>${t('dy_p')}</p></header>${S.map(([h], n) => `<article class="beat${n ? '' : ' on'}"><time>${h}</time><h3>${t('dy' + (n + 1))}</h3><p>${t('dy' + (n + 1) + 'p')}</p></article>`).join('')}<small>${t('sample')}. ${t('risk')}</small></div>
  <div class="plate" aria-hidden="true"><div class="handset">${S.map(([h, k, v, l], n) => `<div class="scr${n ? '' : ' on'}"><p class="clock">${h}</p><span>${t(k)}</span>${v ? `<strong>${v}</strong>` : '<div class="mix"><i></i><i></i><i></i><i></i></div>'}${n === 2 || n === 4 ? '' : `<img class="mini" src="${a(`img/${n === 3 ? 'karta-k' : 'karta'}.webp`)}" width="900" height="620" alt="" loading="lazy">`}<ul>${l}</ul></div>`).join('')}</div></div></div></section>`; };
  // Kalkulator: każdy słupek to jeden dzień, na dole wydane, na górze zablokowane
  const plan = () => `<section class="demo plan" id="plan"><div class="wrap"><div class="head"><h2>${t('cl_h')}</h2><p>${t('cl_p')}</p></div>
  <div class="board"><div class="knobs">${[['cl1', 1, 10, 1, 4], ['cl2', 40, 300, 10, 90], ['cl3', 0, 600, 10, 150], ['cl4', 0, 800, 50, 300]].map(([k, lo, hi, st, v], n) => `<div><label for="k${n}">${t(k)}</label><output for="k${n}" id="kv${n}">${n ? eur(v) : v}</output><input type="range" id="k${n}" min="${lo}" max="${hi}" step="${st}" value="${v}"></div>`).join('')}</div>
  <div class="days"><p class="peak"><span>${t('cl_n')}</span><b id="kneed">${eur(810)}</b></p><div class="cols" id="cols" aria-hidden="true"></div><p class="ends" aria-hidden="true"><span>${t('cl_a')}</span><span>${t('cl_z')}</span></p><p class="key">${t('cl_w')}</p>
  <div class="purse row"><p class="s"><span>${t('cl_s')}</span><b id="kspent">${eur(510)}</b></p><p class="h"><span>${t('cl_b')}</span><b id="kback">${eur(300)}</b></p></div></div></div><small>${t('cl_x')}</small></div></section>`;
  const fund = () => { const on = 28, all = 48; let q = 7; const ord = [...Array(all).keys()].map(k => [(q = q * 16807 % 2147483647), k]).sort((a, b) => a[0] - b[0]).map(e => e[1]), rank = []; ord.forEach((k, n) => { rank[k] = n; });
    return `<div class="fund" id="fund" data-m0="${t('fu_0')}" data-m1="${t('fu_1')}" data-m2="${t('fu_2')}"><div class="tiles" aria-hidden="true">${rank.map((n, k) => `<i data-n="${n}" class="${n < on ? 'on' : ''}" style="--c:${k % 6};--r:${Math.floor(k / 6)}"><s></s></i>`).join('')}</div>
  <div class="till"><h2>${t('fu_t')}</h2><div class="sums"><p><span>${t('fu_c')}</span><b id="fgot">${eur(7000)}</b></p><p><span>${t('fu_g')}</span><b>${eur(12000)}</b></p></div><div class="gauge" aria-hidden="true"><i id="fbar" style="--p:${on / all}"></i></div><p class="mineline"><span>${t('fu_m')}</span><b id="fmine">${eur(0)}</b></p><p class="tell" id="ftell" role="status">${t('fu_0')}</p><div class="acts"><button type="button" class="btn" id="fput">${t('fu_b')} ${eur(250)}</button><button type="button" class="btn pale" id="fend">${t('fu_e')}</button><button type="button" class="btn ink" id="fnew" hidden>${t('fu_r')}</button></div><small>${t('sample')}</small></div></div>`; };
  // Pensa AI: gotowe odpowiedzi leżą w <template>, skrypt dokłada je do rozmowy
  const reply = n => ({
    1: () => `<p>${t('ai_a1')}</p><dl class="est"><div><dt>${t('ai_f')}</dt><dd>${eur(148)}</dd></div><div class="ho"><dt>${t('ai_o')}</dt><dd class="v1">${eur(312)}</dd><dd class="v2">${eur(228)}</dd></div><div><dt>${t('ai_c')}</dt><dd>${eur(7)}</dd></div><div class="all"><dt>${t('ai_s')}</dt><dd class="v1">${eur(467)}</dd><dd class="v2">${eur(383)}</dd></div><div class="rest"><dt>${t('ai_l')}</dt><dd class="v1">${eur(33)}</dd><dd class="v2">${eur(117)}</dd></div></dl>`,
    2: () => `<p>${t('ai_a2')}</p><ol>${[1, 2, 3].map(k => `<li>${t('ai_2' + k)}</li>`).join('')}</ol>`,
    3: () => `<p>${t('ai_a3')}</p><strong>${eur(1528)}</strong><div class="split" aria-hidden="true"><i class="a" style="flex:1528"></i><i class="h" style="flex:312"></i></div><p class="held">${t('held')}: ${eur(312)}</p>`,
    4: () => `<p>${t('ai_a4')}</p><div class="trey">${[1, 2, 3].map(k => `<button type="button" data-r="${k}">${t('ro_' + k)}</button>`).join('')}</div>`
  })[n]();
  const orb = '<i class="orb" aria-hidden="true"></i>', said = (n, act = '') => `<p class="me">${t('ai_q' + n)}</p><div class="it">${reply(n)}${act}</div>`;
  const chat = live => `<div class="chatbox"${live ? ' id="ai"' : ''}><header>${orb}<b>Pensa AI</b><span>${t('ai_x')}</span></header><div class="talk"${live ? ' id="talk" role="log" tabindex="0" aria-label="' + t('ai_x') + '"' : ''}>${said(1, live ? `<button type="button" class="alt"><span class="v1">${t('ai_b1')}</span><span class="v2">${t('ai_b2')}</span></button>` : '')}</div>${live ? `<div class="chips" role="group" aria-label="${t('ai_t')}">${[2, 3, 4, 1].map(n => `<button type="button" data-q="${n}">${t('ai_q' + n)}</button>`).join('')}</div>${[1, 2, 3, 4].map(n => `<template data-q="${n}">${said(n, n === 1 ? `<button type="button" class="alt"><span class="v1">${t('ai_b1')}</span><span class="v2">${t('ai_b2')}</span></button>` : '')}</template>`).join('')}${[1, 2, 3].map(n => `<template data-r="${n}"><p class="me">${t('ro_' + n)}</p><div class="it"><b>${t(`ro_${n}h`)}</b><p>${t(`ro_${n}p`)}</p></div></template>`).join('')}` : ''}</div>`;
  // Kula Pensa AI: pytanie pisze się w polu czatu i wpada do kuli, a ona rozwija się w panel z kolejnymi pytaniami i kończy planem.
  // [klucz pytania, ikony odpowiedzi, którą odpowiedź wybiera pokaz]
  const ICON = {
    bag: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', me: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 21c0-9 14-9 14 0', two: 'M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.500 20c0-8 12-8 12 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14c2.500.8 3.500 3 3.500 6', fam: 'M7 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 9.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM2 19c0-5 3-7 6-6M22 19c0-5-3-7-6-6M8.500 21c0-4 7-4 7 0',
    tag: 'M3 12V4h8l10 10-8 8zM7.500 8.500h.01', star: 'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z', purse: 'M3 7h16v13H3zM3 7l12-4v4M15 12h6v4h-6z',
    fly: 'M3 13l18-9-6 17-4-7zM11 14l10-10', hop: 'M4 17a2 2 0 1 0 0 .01M20 17a2 2 0 1 0 0 .01M12 9a2 2 0 1 0 0 .01M5.200 15.500l5.300-5M13.500 10.500l5.300 5', sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600L19 19M5 19l1.400-1.400M17.600 6.400L19 5', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
    pin: 'M12 21c-9-9-7-17 0-17s9 8 0 17zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6', back: 'M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3', cal: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', no: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9 9l6 6M15 9l-6 6', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', bank: 'M3 9l9-5 9 5zM5 9v8M10 9v8M14 9v8M19 9v8M3 20h18', loop: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', now: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2'
  };
  const FLOWS = [
    ['ai_q1', [['vq_1a', ['bag', 'me'], 1], ['vq_1b', ['me', 'two', 'fam'], 1], ['vq_1c', ['tag', 'star', 'purse'], 2], ['vq_1d', ['fly', 'hop'], 0], ['vq_1e', ['sun', 'map'], 0]]],
    ['ai_q2', [['vq_2a', ['pin', 'home'], 0], ['vq_2b', ['back', 'fly'], 1], ['vq_2c', ['cal', 'no'], 0]]],
    ['ai_q4', [['vq_3a', ['fam', 'two', 'bag'], 0], ['ro_', ['bolt', 'tag', 'bank'], 1, 'vq_3b'], ['vq_3c', ['now', 'cal', 'loop'], 0]]]];
  // Wiersz planu: kwota to suma liczb przypisanych do odpowiedzi (numer pytania -> cena dla każdej odpowiedzi)
  const byAns = (step, keys) => keys.map((k, n) => `<span data-if="${step}:${n}">${t(k)}</span>`).join('');
  const planRow = (name, sub, sum, c = '') => `<div${c}><dt>${name}${sub ? `<small>${sub}</small>` : ''}</dt><dd${typeof sum === 'string' ? '>' + sum : ` data-sum='${JSON.stringify(sum)}'>`}</dd></div>`;
  const ENDS = [
    () => `<dl>${planRow(t('ve_1f'), byAns(3, ['vq_1d1', 'vq_1d2']), {2: [96, 236, 148], 3: [0, -38]})}${planRow(t('ve_1h'), `${byAns(1, ['ve_1h1', 've_1h2', 've_1h3'])} ${byAns(0, ['ve_1w1', 've_1w2'])}`, {2: [168, 618, 312]})}${planRow(byAns(4, ['ve_1e1', 've_1e2']), byAns(4, ['ve_1e1n', 've_1e2n']), {4: [7, 24]})}</dl><dl class="tot"><div><dt>${t('ve_1s')}</dt><dd data-all></dd></div><div data-if="2:2"><dt>${t('ve_1l')}</dt><dd data-left="500"></dd></div></dl>`,
    () => `<ol>${[[0, ['ve_21a', 've_21b']], [1, ['ve_22a', 've_22b']], [2, ['ve_23a', 've_23b']]].map(([n, k]) => `<li>${byAns(n, k)}</li>`).join('')}</ol>`,
    () => `<dl>${planRow(t('ve_3t'), '', byAns(0, ['vq_3a1', 'vq_3a2', 'vq_3a3']))}${planRow(t('ve_3r'), '', byAns(1, ['ro_1', 'ro_2', 'ro_3']))}${planRow(t('ve_3w'), '', byAns(2, ['vq_3c1', 'vq_3c2', 'vq_3c3']))}${planRow(t('ve_3a'), '', byAns(1, ['ve_3a1', 've_3a2', 've_3a2']))}</dl><dl class="tot"><div><dt>${t('ve_3s')}</dt><dd>${eur(200)}</dd></div></dl>`];
  const mind = () => `<div class="mind" data-eur="${eur(0)}"><div class="field"><i class="shell" aria-hidden="true"></i><canvas class="core" aria-hidden="true"></canvas>${FLOWS.map(([q, st], f) => `<div class="talkflow" data-auto="${st.map(x => x[2]).join()}">
    <p class="face puts" aria-hidden="true">${t(q)}</p>${st.map(([k, ic, , h]) => `
    <div class="face step"><p class="trail" aria-hidden="true"></p><h3 tabindex="-1">${t(h || k)}</h3><div class="answ" style="--c:${ic.length}">${ic.map((i, n) => `<button type="button" style="--n:${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg><b>${t(k + (n + 1))}</b>${k === 'vq_1c' ? `<small>${t(k + (n + 1) + 'n')}</small>` : ''}</button>`).join('')}</div></div>`).join('')}
    <div class="face end"><p class="trail" aria-hidden="true"></p><h3 tabindex="-1">${t('ve_' + (f + 1))}</h3><div class="sheet">${ENDS[f]()}<footer><small>${t('ve_n')}</small><button type="button" class="redo">${t('ve_r')}</button></footer></div></div></div>`).join('')}</div>
  <div class="type" tabindex="-1"><p data-wait="${t('ve_w')}">${t(FLOWS[0][0])}</p><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 19V5M5.500 11.500L12 5l6.500 6.500"/></svg></i></div>
  <div class="asks" role="group" aria-label="${t('ai_t')}">${FLOWS.map(([k], n) => `<button type="button" aria-pressed="${!n}">${t(k)}</button>`).join('')}</div></div>`;
  const intro = (more = '') => { const [h, p, c] = HERO[name]; return `<section class="intro ${c}"><div class="wrap"><h1>${t(h)}</h1><div><p>${t(p)}</p><div class="acts">${btn(home('waitlist'), 'join', c === 'pale' ? 'ink' : 'white')}</div></div>${more}<small>${t('prep')}${name === 'crowd' ? ' ' + t('cr_n') : ['steps', 'safe', 'firm', 'price', 'guide'].includes(name) ? '' : ' ' + t('risk')}</small></div></section>`; };
  const opener = () => { const [h, p, c] = HERO[name]; return `<section class="hero p-${PIC[name]} ${c}">${live3d(PIC[name], 'fetchpriority="high"', true)}<div class="wrap"><div class="say"><h1>${t(h)}</h1><p>${t(p)}</p><div class="acts">${btn(home('waitlist'), 'join', c.includes('dark') ? 'white' : 'ink')}</div>${name === 'crypto' || SUBS.includes(name) ? `<small>${t('risk')}</small>` : `<small>${t('prep')}</small>`}</div></div></section>`; };
  const scene = (n, h, p, c, extra = '') => `<section class="scene ${c}" id="${n}"><div class="clip p-${PIC[n]}">${live3d(PIC[n], 'loading="lazy"')}<div class="wrap"><div class="say"><h2>${t(h)}</h2><p>${t(p)}</p>${btn(href(n), 'more', c.includes('dark') ? 'white' : 'ink')}${extra}</div></div></div></section>`;

  // Globus: trasa to współrzędne obu miast, podpis to ich nazwy
  const TOWN = {waw: [52.23, 21.01], lis: [38.72, -9.14], lon: [51.5, -.13], rix: [56.95, 24.11], nyc: [40.71, -74], ber: [52.52, 13.4], sin: [1.35, 103.8], tyo: [35.68, 139.7], ath: [37.98, 23.73]};
  const globe = () => `<section class="world dark" id="world"><div class="wrap"><div class="say"><h2>${t('gl_h')}</h2><p>${t('gl_p')}</p>
  <div class="routes" role="group" aria-label="${t('gl_l')}">${[['lon', 'waw', 120, 1], ['rix', 'lis', 650, 2], ['waw', 'nyc', 90, 3], ['ber', 'sin', 1200, 4], ['tyo', 'ath', 215, 5]].map(([x, y, v, k], n) => `<button type="button" aria-pressed="${!n}" data-r="${[...TOWN[x], ...TOWN[y]]}" data-c="${t('g_' + x)}|${t('g_' + y)}"><span>${t('g_' + x)}<i aria-hidden="true"></i>${t('g_' + y)}</span><small>${t('gl_' + k)}</small><b>${eur(v)}</b></button>`).join('')}</div>
  ${btn(href('acc'), 'more', 'white')}<small class="fine">${t('gl_n')}</small></div></div>
  <div class="globe" id="globe"><canvas role="img" aria-label="${t('gl_a')}"></canvas>${'<div class="pin" aria-hidden="true"><span></span><b></b></div>'.repeat(2)}</div></section>`;

  const body = {
    home: () => `<section class="reel dark" id="film"><picture><source media="(max-width:600px) and (max-aspect-ratio:4/5)" srcset="${a(`film/start-${L[i]}-m.webp`)}"><img src="${a(`film/start-${L[i]}.webp`)}" alt="" width="1920" height="1080" fetchpriority="high"></picture><video id="video" muted loop playsinline preload="none" aria-label="${t('n_film')}" data-src="${a(`film/start-${L[i]}.mp4`)}" data-m="${a(`film/start-${L[i]}-m.mp4`)}" data-av1></video>
<div class="wrap">${btn('#waitlist', 'join', 'white')}<small>${t('prep')} ${t('risk')} ${t('sample')}.</small><button id="roll" class="rnd" aria-label="${t('n_film')}" title="${t('n_film')}" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="off" d="M8 5.5v13l11-6.5z" fill="currentColor"/><path class="onn" d="M8.5 6v12m7-12v12"/></svg></button><button id="sound" class="rnd" aria-pressed="false" aria-label="${t('fi_snd')}" title="${t('fi_snd')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/><path class="onn" d="M15.5 9a4.2 4.2 0 0 1 0 6m2.6-8.6a8 8 0 0 1 0 11.2"/></svg></button></div></section>
<section class="hero side dark p-hero">${pic('hero', 'loading="lazy"')}<div class="wrap"><div class="say"><h1>${t('h1')}</h1><p>${t('lead')}</p><div class="acts">${btn('#waitlist', 'join', 'white')}</div><small>${t('prep')}</small></div></div></section>
<section class="state"><div class="wrap"><h2>${words(t('st_h'))}</h2><p class="rise">${t('st_p')}</p></div></section>
<section class="minds home dark"><div class="wrap"><h2>${t('au_h')}</h2><p>${t('au_p')}</p>${mind()}<div class="acts">${btn(href('ai'), 'more', 'white')}</div><small>${t('au_n')}</small></div></section>
${day()}
${scene('card', 'hc_h', 'hc_p', 'mid dark')}
${scene('travel', 'ht_h', 'ht_p', 'side light')}
${globe()}
${scene('live', 'hl_h', 'hl_p', 'side light')}
${scene('crypto', 'hk_h', 'hk_p', 'mid dark', `<small>${t('risk')}</small>`)}
${when('wh_h', 'wh', 5)}
${scene('about', 'ho_h', 'ho_p', 'side dark')}
<section class="lic" id="licences"><div class="wrap"><h2>${t('li_h')}</h2><p>${t('li_p')}</p><ul>${[['EMI', 'l1', 'card'], ['CASP', 'l2', 'crypto'], ['', 'l4', 'crowd']].map(([ab, k, to]) => `<li class="rise"><em>${t('li_s')}</em><h3>${t(k)}${ab ? ` <abbr>${ab}</abbr>` : ''}</h3><p>${t(k + 'p')}</p><a href="${href(to)}" aria-label="${t('more')}: ${t(k)}">${t('more')}<i aria-hidden="true"></i></a></li>`).join('')}</ul>${btn(href('steps'), 'li_go', 'ink')}<small>${t('li_n')}</small></div></section>
<section class="wait" id="waitlist"><div class="wrap">
  <div class="left"><h2>${t('wa_h')}</h2><p>${t('wa_p')}</p>
    <form id="join" data-api="${a('api/waitlist')}" novalidate>
      <label for="wmail">${t('wa_mail')}</label><div class="line"><input id="wmail" name="email" type="email" autocomplete="email" placeholder="name@example.com" required><button class="btn ink">${t('wa_go')}</button></div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="ok"><input type="checkbox" name="ok" value="1" id="wok" required><span>${t('wa_ok')}</span></label>
    </form>
    <div id="mine" hidden><p class="big"><span>${t('wa_place')}</span><b id="mplace"></b></p><p id="mfriends"></p><label for="mlink">${t('wa_link')}</label><div class="line"><input id="mlink" readonly><button class="btn ink" type="button" id="mcopy">${t('wa_copy')}</button></div><div class="share" id="mshare"></div></div>
    <p id="wout" role="status"></p>
  </div>
  <div class="queue"><div class="qtop"><span>${t('wa_ex')}</span><p>${t('wa_place')} <b id="qnum">58</b></p></div><div id="dots" aria-hidden="true"></div><button class="btn ink" type="button" id="invite">${t('wa_inv')}</button></div>
</div></section>
${faq([['f1', 'f1p'], ['f2', 'f2p'], ['f3', 'f3p'], ['f6', 'f6p'], ['f7', 'f7p'], ['f4', 'f4p'], ['f5', 'f5p']])}
<section class="part" id="partners"><div class="wrap"><div><h2>${t('pa_h')}</h2><p>${t('pa_p')}</p><dl class="seek">${[['pa1', 'pa1p'], ['wh3', 'pa2p'], ['o_pay', 'pa3p']].map(([k, p]) => `<div class="rise"><dt>${t(k)}</dt><dd>${t(p)}</dd></div>`).join('')}</dl></div>
  ${mailer([['travel', 'o_travel'], ['live', 'o_live'], ['payments', 'o_pay'], ['other', 'o_other']])}</div></section>`,

    card: () => `${opener()}
<section class="demo" id="tapdemo"><div class="wrap"><div class="head"><h2>${t('cd_h')}</h2><p>${t('cd_p')}</p></div>
  <div class="two"><div class="stagebox"><div class="term"><div class="lcd"><b id="tsum">${t('cd_tap')}</b><span id="tmsg">PensaPay</span></div><div class="keys">${'<i></i>'.repeat(9)}</div></div><img id="tcard" src="${a('img/karta.webp')}" width="900" height="620" alt=""></div>
  <div class="ctrl"><div class="seg"><button type="button" data-pay="7">${t('cd_pay')}</button><button type="button" data-hold="312">${t('cd_hold')}</button></div>
    <div class="purse" aria-live="polite"><p><span>${t('avail')}</span><b id="pa"></b></p><p><span>${t('held')}</span><b id="ph"></b></p><p><span>${t('spent')}</span><b id="ps"></b></p></div><div class="split" aria-hidden="true"><i class="a"></i><i class="h"></i><i class="s"></i></div><small>${t('sample')}</small></div></div></div></section>
${trio(['c1', 'c2', 'c3'])}${flow('cf_h', 'cf')}${cmp('cv_h', 'cv_', 3, t('c1'), t('c2'))}${when('cw_h', 'cw', 3, 'ink')}${faq([['cq1', 'cq1p'], ['cq3', 'cq3p'], ['cq2', 'cq2p'], ['f7', 'f7p'], ['f3', 'f3p'], ['f4', 'f4p']])}${next}`,

    travel: () => `${opener()}
<section class="demo" id="stay"><div class="wrap"><div class="head"><h2>${t('td_h')}</h2><p>${t('td_p')}</p></div>
  <div class="stay"><div class="steps">${['ts1', 'ts2', 'ts3', 'ts4'].map((k, n) => `<button type="button" aria-pressed="${!n}">${t(k)}</button>`).join('')}</div>
  <p class="how" id="how" aria-live="polite"></p>
  <div class="split tall" aria-hidden="true"><i class="a"></i><i class="h"></i><i class="s"></i></div>
  <div class="purse row"><p class="a"><span>${t('avail')}</span><b id="pa"></b></p><p class="h"><span>${t('held')}</span><b id="ph"></b></p><p class="s"><span>${t('spent')}</span><b id="ps"></b></p></div><small>${t('sample')}</small></div></div></section>
${trio(['t1', 't2', 't3'])}
<section class="demo trip" id="trip"><div class="wrap"><div class="head"><h2>${t('tr_h')}</h2><p>${t('tr_p')}</p></div>
  <div class="route"><svg viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true"><path class="bed" d="M0 170C70 170 80 60 150 60S330 170 450 170 640 50 750 50 930 160 1050 160 1150 90 1200 70"/><path class="ink" d="M0 170C70 170 80 60 150 60S330 170 450 170 640 50 750 50 930 160 1050 160 1150 90 1200 70"/></svg><i class="plane" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 12c0-.9-.9-1.6-2-1.6h-5L9.4 2H7.2l2.6 8.4H5L3.2 8H1.6l1.2 4-1.2 4h1.6L5 13.6h4.8L7.2 22h2.2L15 13.6h5c1.1 0 2-.7 2-1.6z"/></svg></i>
  <ol>${[['tr1', 148, 0], ['tr2', 7, 0], ['tr3', 312, 1], ['tr4', 200, 1]].map(([k, v, h]) => `<li data-v="${v}" data-h="${h}"><h3>${t(k)}</h3><p>${t(k + 'p')}</p><b>${eur(v)}</b><em class="${h ? 'h' : ''}">${t(h ? 'held' : 'paid')}</em></li>`).join('')}</ol></div>
  <div class="purse row sum"><p class="s"><span>${t('tr_s')}</span><b id="tsp">${eur(155)}</b></p><p class="h"><span>${t('tr_o')}</span><b id="tho">${eur(512)}</b></p></div><small>${t('sample')}</small></div></section>
${plan()}${when('tw_h', 'tw', 3, 'ink')}${faq([['tq1', 'tq1p'], ['tq3', 'tq3p'], ['f6', 'f6p'], ['f1', 'f1p']])}${next}`,

    live: () => `${opener()}
<section class="demo" id="shop"><div class="wrap"><div class="head"><h2>${t('vd_h')}</h2><p>${t('vd_p')}</p></div>
  <div class="two sides"><figure><figcaption>${t('vd_v')}</figcaption><div class="tv"><img src="${a('img/wazon.webp')}" width="900" height="1350" alt="" loading="lazy"><b class="pill">LIVE</b><div id="fly" aria-hidden="true"></div><div class="chat" id="chat"><p><b>marta_k</b> 😍</p></div><div class="buybar"><div><b>${t('vase')}</b><span class="eur" data-v="48"></span></div><button class="btn" type="button" id="buy">${t('buy')}</button></div></div></figure>
  <figure><figcaption>${t('vd_c')}</figcaption><div class="desk"><span>${t('vd_sold')}</span><b id="sold"></b><ol id="orders" aria-live="polite"><li class="none">${t('vd_none')}</li></ol></div></figure></div><small>${t('sample')}</small></div></section>
${trio(['v1', 'v2', 'v3'])}${flow('vf_h', 'vf')}${when('vu_h', 'vu', 3, 'ink')}${faq([['vq1', 'vq1p'], ['vq2', 'vq2p'], ['vq3', 'vq3p'], ['cq2', 'cq2p'], ['f4', 'f4p']])}${next}`,

    crypto: () => `${opener()}${flow('kh_h', 'kh')}
${scene('pay', 'kc_h', 'kc_p', 'mid dark', `<small>${t('risk')}</small>`)}${paths('km_h')}${cmp('kc_c', 'kc_', 3, 'Stablecoin', 'Bitcoin').replace('Stablecoin</th>', (i === 2 ? 'Stabilā monēta' : 'Stablecoin') + '</th>').replaceAll('data-h="Stablecoin"', `data-h="${i === 2 ? 'Stabilā monēta' : 'Stablecoin'}"`)}
<section class="state"><div class="wrap"><h2>${words(t('kx_h')).replace(/\.<\/span> /g, '.</span><br>')}</h2><p class="rise">${t('kx_p')}</p></div></section>
${when('kz_h', 'kz', 3, 'ink')}${faq([['eq3', 'eq3p'], ['f3', 'f3p'], ['kq3', 'kq3p'], ['hq1', 'hq1p'], ['hq2', 'hq2p'], ['kq2', 'kq2p']])}${next}`,

    wallet: () => `${opener()}
<section class="demo own"><div class="wrap"><h2>${t('ww_l')}</h2><dl class="rows">${['kw1', 'kw2', 'kw3', 'kw4'].map(k => `<div class="rise"><dt>${t(k)}</dt><dd>${t(k + 'p')}${k === 'kw3' ? ` <a href="${href('xch')}">${t('more')}</a>` : ''}</dd></div>`).join('')}</dl></div></section>
<section class="demo" id="swap"><div class="wrap"><div class="head"><h2>${t('ks_h')}</h2><p>${t('ks_p')}</p></div>
  <div class="two casc"><div class="ctrl"><div class="seg col" role="group" aria-label="${t('ks_h')}">${['ks_1', 'ks_2', 'ks_3'].map((k, n) => `<button type="button" aria-pressed="${!n}">${t(k)}</button>`).join('')}</div><label for="worth">${t('ks_a')}</label><output id="worthv" for="worth"></output><input type="range" id="worth" min="20" max="1000" step="20" value="300"></div>
  <div class="fallbox deal" aria-live="polite"><p><span>${t('ks_g')}</span><b id="give"></b></p><p><span>${t('ks_r')}</span><b id="get"></b></p><p class="rate"><span>${t('ks_k')}</span><strong id="rate"></strong></p></div></div><small>${t('ks_n')} ${t('risk')}</small></div></section>
${flow('wf_h', 'wf')}${when('wu_h', 'wu')}${faq([['wq1', 'wq1p'], ['wq2', 'wq2p'], ['kq4', 'kq4p'], ['kq3', 'kq3p'], ['hq2', 'hq2p'], ['kq2', 'kq2p']])}${paths('km_o')}${call}`,

    pay: () => `${opener()}
${flow('pf_h', 'pf', 4, 'tape', `<div class="bill" aria-hidden="true"><p><span>${t('pr_1')}</span><b>${eur('4.20')}</b></p><p><span>${t('pr_2')}</span><strong>−${i ? '4,62' : '4.62'} USDC</strong></p><p><span>${t('pr_3')}</span><strong>1 USDC = ${eur('0.91')}</strong></p><p><span>${t('pr_4')}</span><strong>${eur('4.20')}</strong></p><small>${t('sample')}</small></div>`)}${trio(['k1', 'k2', 'k3'])}${when('pu_h', 'pu')}${faq([['yq1', 'yq1p'], ['kq1', 'kq1p'], ['yq2', 'yq2p'], ['f3', 'f3p'], ['hq2', 'hq2p'], ['kq2', 'kq2p']])}${paths('km_o')}${call}`,

    xch: () => { const c = `<i class="btc"><svg viewBox="0 0 24 24"><path d="M8 5.5h5.6a3.2 3.2 0 0 1 0 6.4H8zm0 6.4h6.4a3.3 3.3 0 0 1 0 6.6H8zM5.8 5.5H8m-2.2 13H8M10 3.4v2.1m3-2.1v2.1m-3 13v2.1m3-2.1v2.1"/></svg></i>`, n = i ? '0,005' : '0.005'; return `${intro(`<div class="hop" aria-hidden="true"><div class="slip"><span>${t('x_a')}</span><b>${i ? '0,02' : '0.02'} BTC</b><p><span>${t('x_o')}</span><strong>−${n} BTC</strong></p></div>
  <div class="way">${c}${c}${c}</div>
  <div class="slip to"><span>${t('x_b')}</span><b>${n} BTC</b><p><span>${t('x_i')}</span><strong>+${n} BTC</strong></p><em>${t('x_c')}</em></div></div><small class="ex">${t('sample')}</small>`)}
${flow('xf_h', 'xf')}${trio(['x1', 'x2', 'x3'])}${when('xw_h', 'xw')}${faq([['xq1', 'xq1p'], ['xq2', 'xq2p'], ['xq3', 'xq3p'], ['f4', 'f4p'], ['hq2', 'hq2p']])}${paths('km_o')}${call}`; },

    biz: () => `${intro()}
<section class="demo tools"><div class="wrap">${pick([
  ['kb1', `<div class="slip"><span>${t('ki_pay')}</span><b>48 EURC</b>${qr()}<p><span>${t('ki_get')}</span><strong>${eur(48)}</strong></p></div>`],
  ['kb2', `<div class="slip doc"><span>${t('ki_inv')}</span><s></s><s></s><s></s><p><span>${t('ki_sum')}</span><strong>${eur(1200)}</strong></p><em>${num(1200)} EURC</em><small>${t('ki_fix')}</small></div>`],
  ['kb3', `<div class="handy"><u></u><u></u><u></u><b>${eur('4.20')}</b><svg viewBox="0 0 40 40"><path d="M13 14a11 11 0 0 1 0 12m6-16a18 18 0 0 1 0 20m6-24a25 25 0 0 1 0 28"/></svg><span>${t('ki_tap')}</span></div>`],
  ['kb4', `<div class="slip team"><span>${t('ki_mon')}</span>${[['ki_t1', 12], ['ki_t2', 8], ['ki_t3', 5]].map(([k, n]) => `<p><i></i><span>${t(k)}</span><strong>${n} × 80 EURC</strong></p>`).join('')}</div>`]])}<small>${t('sample')}</small></div></section>
${flow('bf_h', 'bf')}${when('bu_h', 'bu', 4)}${faq([['bq1', 'bq1p'], ['bq2', 'bq2p'], ['bq4', 'bq4p'], ['bq5', 'bq5p'], ['kq3', 'kq3p'], ['bq3', 'bq3p']])}${paths('km_o')}${call}`,

    send: () => `${intro(`<div class="lanes" aria-hidden="true"><div class="lane"><h3>${t('kr_a')}</h3><ol><li>${t('kr_y')}</li><li>${t('kr_k')}</li><li>${t('kr_k')}</li><li>${t('kr_k')}</li><li>${t('kr_o')}</li></ol></div>
  <div class="lane fast"><h3>${t('kr_b')}</h3><ol><li>${t('kr_y')} <b>€</b></li><li><b>EURC</b></li><li>${t('kr_o')} <b>zł</b></li></ol></div></div>`)}
${flow('sf_h', 'sf')}${cmp('sc_h', 'sc_', 4, t('sc_a'), t('sc_b'))}${trio(['kr1', 'kr2', 'kr3'])}${faq([['rq1', 'rq1p'], ['rq2', 'rq2p'], ['rq3', 'rq3p'], ['kq3', 'kq3p'], ['f4', 'f4p']])}${paths('km_o')}${call}`,

    steps: () => `${intro(`<div class="lanes" aria-hidden="true"><div class="lane fast"><ol>${[1, 2, 3].map(n => `<li>${t('e_n')} ${n}</li>`).join('')}</ol></div></div>`)}
<section class="stages"><div class="wrap">${[['e1', 'abcd'], ['e2', 'abcdef'], ['e3', 'abcd']].map(([k, l], n) => `<article class="stage s${n + 1}"><header><b aria-hidden="true">${n + 1}</b><div><p>${t('e_n')} ${n + 1}. ${t(k + 'w')}</p><h2>${t(k)}</h2></div></header><dl>${[...l].map(x => `<div><dt>${t(k + x)}</dt><dd>${t(k + x + 'p')}</dd></div>`).join('')}</dl></article>`).join('')}</div></section>
${faq([['eq1', 'eq1p'], ['eq2', 'eq2p'], ['eq3', 'eq3p']])}${next}`,

    about: () => { const im = n => `<img src="${a(`img/${n}-m.webp`)}" width="960" height="1920" alt="" loading="lazy">`; return `${opener()}
<section class="creed"><div class="wrap"><p>${words(t('am'))}</p></div></section>
<section class="stairs"><div class="wrap"><h2>${t('nu_h')}</h2><ol>${[1, 2, 3].map(n => `<li class="n${n + (n > 2)}"><b>${n}</b><h3>${t('nu' + n)}</h3><p>${t('nu' + n + 'p')}</p></li>`).join('')}</ol></div></section>
<section class="demo tools does"><div class="wrap"><h2>${t('wd_h')}</h2>${pick([['n_travel', im('walizka'), 'wd1p'], ['n_live', im('studio'), 'wd2p'], ['wd3', im('metal'), 'wd3p'], ['n_crypto', im('monety'), 'wd4p']], 'full')}</div></section>
${when('ru_h', 'ru', 4, 'ink')}${flow('wn_h', 'wn')}
<section class="demo own team"><div class="wrap"><h2>${t('te_h')}</h2><dl class="rows">${['te1', 'te2', 'te3'].map(k => `<div class="rise"><dt>${t(k)}</dt><dd>${t(k + 'p')}</dd></div>`).join('')}</dl></div></section>
${links('mo_h', [[href('steps'), 'n_steps', 'mo1p'], [href('safe'), 'n_safe', 'mo2p'], [home('licences'), 'n_lic', 'mo3p'], [home('partners'), 'n_part', 'mo4p']])}${call}`; },

    safe: () => { const pile = (...n) => n.map((c, x) => `<span class="pile">${'<i></i>'.repeat(c)}</span>`).join(''); return `${intro(`<div class="vault" aria-hidden="true"><div class="room mine"><p><b>${t('va_a')}</b><span>${t('va_n')}</span></p><div>${pile(4, 7, 5, 8, 6)}</div></div><div class="wall"></div><div class="room"><p><b>${t('va_b')}</b><span>${t('va_m')}</span></p><div>${pile(3, 2)}</div></div></div>`)}
<section class="demo tools"><div class="wrap"><h2>${t('be_h')}</h2></div></section>${trio(['be1', 'be2', 'be3'])}<div class="gap"></div>
${flow('bs_h', 'bs')}${cmp('bv_h', 'bv_', 3, t('bv_a'), t('bv_b'))}${when('sc_x', 'sx', 3, 'ink')}${faq([['sq1', 'sq1p'], ['sq3', 'hq1p'], ['cq3', 'cq3p'], ['f7', 'f7p'], ['sq2', 'sq2p']])}${links('mo_h', [[href('about'), 'n_about', 'ho_p'], [href('steps'), 'n_steps', 'mo1p'], [home('licences'), 'n_lic', 'mo3p']])}${call}`; },

    ai: () => `<section class="minds dark"><div class="wrap"><h1>${t('au_h')}</h1><p>${t('au_p')}</p>${mind()}<div class="acts">${btn(home('waitlist'), 'join', 'white')}</div><small>${t('au_n')}</small></div></section>
<section class="talkhero dark"><i class="glow" aria-hidden="true"></i><div class="wrap"><div class="say"><h2>${t('ac_h')}</h2><p>${t('ac_p')}</p></div>${chat(true)}</div></section>`,

    acc: () => { const tick2 = '<svg class="tick" viewBox="0 0 40 40"><path d="m11 21 6.5 6.5L30 14"/></svg>', row = (k, v, c = '') => `<li class="${c}"><span>${t(k)}</span><b>${v}</b></li>`; return `<section class="acct dark"><div class="wrap"><div class="say"><h1>${t('kt_h')}</h1><p>${t('kt_p')}</p><div class="acts">${btn(home('waitlist'), 'join', 'white')}</div>
  <div class="tabs" role="group" aria-label="${t('kt_t')}">${[1, 2, 3, 4, 5].map(n => `<button type="button" aria-pressed="${n === 1}">${t('kt_' + n)}</button>`).join('')}</div><small>${t('prep')} ${t('sample')}.</small></div>
  <div class="tel" aria-hidden="true"><div class="glass">
    <div class="sc ph1 on"><span>${t('kt_bal')}</span><strong>${eur('1840.20')}</strong><div class="quick"><i class="q1"></i><i class="q2"></i><i class="q3"></i></div><div class="nr"><span>${t('kt_nr')}</span><b><i>LV00 PNSA 0000</i><i>0000 0000 0</i></b><em>${t('kt_cp')}</em></div></div>
    <div class="sc ph2"><span>${t('kt_to')}</span><div class="who"><i>M</i><b>Marta</b></div><strong class="big">${eur(120)}</strong><ul class="way3">${['f', 'c', 's'].map((k, n) => `<li class="${n ? '' : 'me'}">${t('kt_' + k)}</li>`).join('')}</ul><div class="done">${tick2}<b>${t('kt_ok')}</b></div></div>
    <div class="sc ph3"><div class="note"><i></i><span>${t('kt_in')}</span><b>+${eur(500)}</b></div><span>${t('kt_bal')}</span><strong class="was">${eur('1840.20')}</strong><strong class="is">${eur('2340.20')}</strong><div class="bars">${[38, 52, 30, 64, 46, 92].map(h => `<i style="--h:${h}%"></i>`).join('')}</div></div>
    <div class="sc ph4"><b class="ttl">${t('kt_4')}</b><p class="find"><span>${t('kt_q')}</span></p><ul>${row('kt_l1', '−' + eur(312), 'me')}${row('kt_l3', '−' + eur('1.50'))}${row('kt_l2', '+' + eur(200), 'me')}${row('kt_l4', '−' + eur(64))}</ul></div>
    <div class="sc ph5"><b class="ttl">${t('kt_5')}</b><ul class="cash">${[['kt_e1', '1 240,00 €', '€1,240.00'], ['kt_e2', '860,00 zł', '860.00 zł'], ['kt_e3', '140,00 £', '£140.00'], ['kt_e4', '95,00 $', '$95.00']].map(([k, a1, b1]) => `<li><span>${t(k)}</span><b>${esc(tidy((i ? a1.replace('1 ', '1' + SEP(i)) : b1).replace(/ (?=[^\d]*$)/, '\u00a0'), i))}</b></li>`).join('')}</ul></div>
  </div></div></div></section>
${trio(['ka1', 'ka2', 'ka3'])}
<section class="demo routing"><div class="wrap"><div class="head"><h2>${t('kr3_h')}</h2><p>${t('kr3_p')}</p></div>${pick([
  ['kt_f', `<div class="slip"><span>${t('kt_to')}: Marta</span><b>${eur(200)}</b><div class="rail fast"><u></u><i></i><u></u></div><em>${t('kt_f')}</em></div>`, 'kt_fp'],
  ['kt_c', `<div class="slip"><span>${t('kt_to')}: Marta</span><b>${eur(200)}</b><div class="rail no"><u></u><u></u><u></u><u></u></div><div class="rail"><u></u><i></i><u></u></div><div class="rail no"><u></u><u></u><u></u></div><em>${t('kt_c')}</em></div>`, 'kt_cp2'],
  ['kt_s', `<div class="slip"><span>${t('kt_to')}: Marta</span><b>${eur(200)}</b><div class="rail slow"><u></u><i></i><u></u><u></u></div><em>${t('kt_s')}</em></div>`, 'kt_sp']], 'flip')}</div></section>
${flow('ko_h', 'ko')}${when('ku_h', 'ku', 3, 'ink')}${faq([['kq3a', 'kq3ap'], ['kq2a', 'kq2ap'], ['kq1a', 'kq1ap'], ['f7', 'f7p'], ['f2', 'f2p'], ['f4', 'f4p']])}${links('mo_h', [[href('card'), 'n_card', 'c1p'], [href('price'), 'n_price', 'd_price'], [href('safe'), 'n_safe', 'mo2p']])}${call}`; },

    firm: () => `${intro()}
<section class="demo linker" id="linker"><div class="wrap"><div class="head"><h2>${t('fl_h')}</h2><p>${t('fl_p')}</p></div>
  <div class="two"><div class="make"><label for="lwhat">${t('fl_w')}</label><input id="lwhat" maxlength="34" autocomplete="off" value="${t('fl_d')}"><label for="lsum">${t('fl_a')}</label><input id="lsum" inputmode="decimal" maxlength="8" autocomplete="off" value="48">
    <div class="till2" aria-live="polite"><span>${t('fl_y')}</span><b id="lgot" data-0="${t('fl_e')}">${t('fl_e')}</b></div></div>
  <div class="paper"><div class="slip"><span>${t('fl_s')}</span><b id="lbig">${eur(48)}</b><p><span id="lname">${t('fl_d')}</span></p>${qr()}<button class="btn" type="button" id="lpay" data-0="${t('fl_b')}" data-1="${t('fl_r')}">${t('fl_b')}</button><div class="done">${tick}<strong>${t('fl_ok')}</strong></div></div></div></div><small>${t('fl_n')}</small></div></section>
<section class="demo tools"><div class="wrap"><h2 class="lead2">${t('fw_h')}</h2>${pick([
  ['fw1', `<div class="slip"><span>${t('ki_pay')}</span><b>${eur(48)}</b><p><span>${t('fl_d')}</span></p><em>${t('fl_b')}</em></div>`],
  ['fw2', `<div class="handy"><u></u><u></u><u></u><b>${eur('4.20')}</b><svg viewBox="0 0 40 40"><path d="M13 14a11 11 0 0 1 0 12m6-16a18 18 0 0 1 0 20m6-24a25 25 0 0 1 0 28"/></svg><span>${t('ki_tap')}</span></div>`],
  ['fw3', `<div class="slip"><span>${t('fl_s')}</span>${qr()}</div>`],
  ['fw4', `<div class="slip doc"><span>${t('ki_inv')}</span><s></s><s></s><s></s><p><span>${t('ki_sum')}</span><strong>${eur(1200)}</strong></p><em>${t('fl_b')}</em></div>`],
  ['fw5', `<div class="tv mini2"><img src="${a('img/wazon.webp')}" width="900" height="1350" alt="" loading="lazy"><b class="pill">LIVE</b><div class="buybar"><div><b>${t('vase')}</b><span>${eur(48)}</span></div><i class="btn">${t('buy')}</i></div></div>`]])}<small>${t('sample')}</small></div></section>
${flow('ff_h', 'ff')}${when('fu_h', 'fu', 4, 'ink')}${faq([['fq1', 'fq1p'], ['fq2', 'fq2p'], ['fq3', 'fq3p'], ['fq4', 'fq4p'], ['f4', 'f4p']])}${links('mo_h', [[href('live'), 'n_live', 'hl_p'], [href('biz'), 'n_crypto', 'kb_p'], [home('partners'), 'n_part', 'mo4p']])}${call}`,

    price: () => `${intro()}
<section class="demo prices"><div class="wrap"><div class="bill2"><div class="slip" aria-hidden="true"><p><span>${t('cn_y')}</span><strong>${eur(200)}</strong></p><p class="fee"><span>${t('cn_o')}</span><i></i></p><p><span>${t('cn_g')}</span><i></i></p><em>${t('cn_c')}</em></div></div>
  <div><h2>${t('ce_h')}</h2><dl>${Object.keys(CENY).map(k => `<div class="rise"><dt>${t(k)}</dt><dd>${t(k + 'p')}</dd><dd class="${CENY[k] ? 'is' : ''}">${CENY[k] ? esc(tidy(CENY[k][i] ?? CENY[k][0], i)) : t('ce_n')}</dd></div>`).join('')}</dl></div></div></section>
<section class="demo tools"><div class="wrap"><h2>${t('cp_h')}</h2></div></section>${trio(['cp1', 'cp2', 'cp3'])}<div class="gap"></div>${faq([['nq1', 'nq1p'], ['nq2', 'nq2p'], ['nq3', 'nq3p']])}${links('mo_h', [[href('acc'), 'n_acc', 'd_acc'], [href('firm'), 'n_firm', 'd_firm'], [href('help'), 'n_help', 'd_help']])}${call}`,

    press: () => { const M = 'media/pensa-', get = (f, k, c, w, h) => `<a class="rise ${c}" href="${a(M + f)}" download><img src="${a(M + f)}" width="${w}" height="${h}" alt="${t(k)}" loading="lazy"><span><b>${t(k)}</b><em>${t('md_g')}</em></span></a>`; return `<section class="intro night"><div class="wrap"><h1>${t('md_h')}</h1><div><p>${t('md_p')}</p><div class="acts"><a class="btn white" href="${a(M + 'media.zip')}" download>${t('md_z')}</a> <a class="btn glassy" href="#write">${t('md_c')}</a></div></div><small>${t('prep')}</small></div></section>
<section class="demo kit"><div class="wrap"><div class="head"><h2>${t('md_l')}</h2><p>${t('md_lp')}</p></div><div class="logos">${get('logo-light-bg.png', 'md_l1', 'lite', 1696, 530)}${get('logo-dark-bg.png', 'md_l2', 'deep', 1696, 530)}${get('sign-light-bg.png', 'md_l3', 'lite sm', 800, 800)}${get('sign-dark-bg.png', 'md_l4', 'deep sm', 800, 800)}</div>
  <div class="tones"><div><h3>${t('md_k')}</h3><p>${t('md_kp')}</p></div><div>${['#5B1CF0', '#E14DFF', '#19B9FF', '#CBB2FF', '#0B0714'].map(c => `<button type="button" data-copy="${c}" data-done="${t('md_d')}" style="--c:${c}"${/^#(CB|19|E1)/.test(c) ? ' class="pale"' : ''}>${c}</button>`).join('')}</div></div></div></section>
<section class="demo tell"><div class="wrap"><h2>${t('md_o')}</h2><div>${['md_o1', 'md_o2'].map(k => `<article class="rise"><h3>${t(k)}</h3><p>${t(k + 'p')}</p><button type="button" class="btn ink" data-copy data-done="${t('md_d')}">${t('md_b')}</button></article>`).join('')}</div></div></section>
${when('md_f', 'md_f', 4, 'ink')}
<section class="demo shots"><div class="wrap"><div class="head"><h2>${t('md_i')}</h2><p>${t('md_ip')}</p></div><div>${get('card.jpg', 'md_i1', '', 2040, 1147)}${get('account.jpg', 'md_i2', '', 1920, 1080)}${get('crypto.jpg', 'md_i3', '', 1920, 1080)}</div></div></section>
<section class="part" id="write"><div class="wrap"><div><h2>${t('md_w')}</h2><dl class="seek">${['md_w1', 'md_w2'].map(k => `<div class="rise"><dt>${t(k)}</dt><dd>${t(k + 'p')}</dd></div>`).join('')}</dl><p class="legal">${t('md_n')}</p></div>
  ${mailer([['media', 'md_w1'], ['investor', 'md_w2'], ['other', 'o_other']])}</div></section>`; },

    guide: () => `${intro()}
<section class="demo paths shelf"><div class="wrap"><nav aria-label="${t('n_guide')}">${ART.map(x => `<a class="rise" href="${href(x.id)}"><b>${t('t_' + x.id)}</b><span>${t('d_' + x.id)}</span><i aria-hidden="true"></i></a>`).join('')}</nav></div></section>${call}`,

    help: () => { const seen = new Set(), G = [['home', 'hp_g'], ['acc', 'n_acc'], ['card', 'n_card'], ['travel', 'n_travel'], ['live', 'n_live'], ['firm', 'n_firm'], ['price', 'n_price'], ['safe', 'n_safe'], ['crypto', 'n_crypto'], ...SUBS.map(k => [k, 'm_' + k]), ['crowd', 'l4'], ['steps', 'n_steps']].map(([k, h]) => [k, h, ASK[i][k].filter(([q]) => !seen.has(T[q][i]) && seen.add(T[q][i]))]).filter(g => g[2].length); return `<section class="ask2 dark"><div class="wrap"><h1>${t('hp_h')}</h1><form role="search" onsubmit="return false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zm5-1.500L20 20"/></svg><input id="hq" type="search" autocomplete="off" aria-label="${t('hp_l')}" placeholder="${t('hp_e')}"></form><p id="hn" role="status" data-n="${t('hp_n')}"></p></div></section>
<section class="answers" id="answers"><div class="wrap"><nav aria-label="${t('n_help')}">${G.map(([k, h]) => `<a href="#q-${k}">${t(h)}</a>`).join('')}</nav><div>${G.map(([k, h, qs]) => `<section id="q-${k}"><h2>${k === 'home' || !SUBS.includes(k) ? t(h) : t('n_crypto') + ': ' + t(h)}</h2>${qs.map(([q, p]) => `<details><summary>${t(q)}</summary><p>${t(p)}</p></details>`).join('')}</section>`).join('')}<p class="none" id="h0" hidden>${t('hp_0')}</p><p class="acts">${btn(home('partners'), 'hp_w', 'ink')}</p></div></div></section>${call}`; },

    ...Object.fromEntries(ART.map((x, n) => [x.id, () => { let ul = false; const out = x.body[i].split('\n').map(l => { const li = l.startsWith('- '), h = esc(tidy(l.replace(/^[-#!] /, ''), i)), pre = li && !ul ? '<ul>' : !li && ul ? '</ul>' : ''; ul = li; return pre + (li ? `<li>${h}</li>` : l[0] === '#' ? `<h2>${h}</h2>` : l[0] === '!' ? `<p class="callout">${h}</p>` : `<p>${h}</p>`); }).join('') + (ul ? '</ul>' : '');
      return `<article class="art"><header><div class="wrap"><a class="back" href="${href('guide')}">${t('n_guide')}</a><h1>${t('t_' + x.id)}</h1><p>${t('d_' + x.id)}</p></div></header><div class="wrap prose">${out}<small>${t('pg_d')}</small></div></article>
${links('pg_o', [1, 2, 3].map(k => ART[(n + k) % ART.length]).map(y => [href(y.id), 't_' + y.id, 'd_' + y.id]).concat([[href(x.to), 'n_' + x.to, {travel: 'ht_p', acc: 'd_acc', card: 'c1p', safe: 'mo2p'}[x.to]]]))}${call}`; }])),

    crowd: () => `${intro(fund())}
<section class="demo tools"><div class="wrap"><h2>${t('cu_h')}</h2></div></section>${trio(['cu1', 'cu2', 'cu3'])}<div class="gap"></div>
${flow('cs_h', 'cs')}${cmp('cd2_h', 'cd2_', 3, t('cd2_a'), t('l4'))}${when('cz_h', 'cz', 3, 'ink')}${faq([['gq1', 'gq1p'], ['gq2', 'gq2p'], ['gq3', 'gq3p'], ['gq4', 'gq4p']])}${links('mo_h', [[href('live'), 'n_live', 'hl_p'], [href('safe'), 'n_safe', 'mo2p'], [href('steps'), 'n_steps', 'mo1p']])}${call}`,

    proof: () => `${intro()}
<section class="demo tools"><div class="wrap">${pick([
  ['kp1', `<div class="slip cert">${tick}<span>${t('ki_ok')}</span><b>${eur(320)}</b><p><span>${t('ki_no')}</span><strong>0x7a3f…c91e</strong></p><small>${t('ki_sig')}</small></div>`],
  ['kp2', `<div class="slip cert">${tick}<span>${t('ki_bal')}</span><b>${eur(5000)}</b>${veil(['ki_h1', 'ki_h2'])}<small>${t('ki_7')}</small></div>`],
  ['kp3', `<div class="slip cert">${tick}<span>${t('ki_inc')}</span><b>${eur(1200)}</b>${veil(['ki_h1', 'ki_h3'])}<small>${t('ki_7')}</small></div>`]], 'flip')}<small>${t('sample')}</small></div></section>
${flow('pv_h', 'pv')}${cmp('pt_h', 'pt_', 3, t('pt_a'), t('pt_b'))}${when('ps_h', 'ps', 4)}${faq([['pq1', 'pq1p'], ['pq3', 'pq3p'], ['pq2', 'pq2p']])}${paths('km_o')}${call}`
  }[name]();

  const sub = SUBS.includes(name), title = sub ? `${t('m_' + name)} | ${t('t_crypto')}` : t('t_' + name), desc = t(sub ? HERO[name][1] : 'd_' + name);
  const url = l => SITE + '/' + FILES[name][l].replace(/index\.html$|\.html$/, '');
  const seo = SITE ? `<link rel="canonical" href="${url(i)}">${L.map((l, j) => `<link rel="alternate" hreflang="${l}" href="${url(j)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${url(0)}"><meta property="og:url" content="${url(i)}"><meta property="og:image" content="${SITE}/img/social.jpg">` : '';
  const ui = Object.fromEntries(Object.entries(UI).map(([k, v]) => { const x = v[i]; return [k, Array.isArray(x) ? x.map(s => tidy(s, i)) : tidy(x, i)]; }));
  return `<!DOCTYPE html>
<html lang="${L[i]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<meta name="theme-color" content="#0b0714">
${seo}<link rel="icon" href="${a('icon.png')}">
<link rel="preload" href="${a('fonts/montserrat-latin-wght-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${a('style.css')}">
</head>
<body class="p-${name}">
${top}
<main id="main">
${body}
</main>
<footer><div class="wrap">
  <img class="flogo" src="${a('logo-full.png')}" width="1272" height="398" alt="PensaPay" loading="lazy">
  <nav aria-label="${t('a_foot')}"><div><h4>${t('ft_p')}</h4><a href="${href('ai')}">${t('n_ai')}</a><a href="${href('acc')}">${t('n_acc')}</a><a href="${href('card')}">${t('n_card')}</a><a href="${href('travel')}">${t('n_travel')}</a><a href="${href('live')}">${t('n_live')}</a><a href="${href('firm')}">${t('n_firm')}</a><a href="${href('crowd')}">${t('l4')}</a><a href="${href('price')}">${t('n_price')}</a></div><div><h4><a href="${href('crypto')}">${t('n_crypto')}</a></h4>${SUBS.map(k => `<a href="${href(k)}">${t('m_' + k)}</a>`).join('')}</div><div><h4>${t('ft_c')}</h4><a href="${home('waitlist')}">${t('join')}</a><a href="${href('about')}">${t('n_about')}</a><a href="${href('safe')}">${t('n_safe')}</a><a href="${home('licences')}">${t('n_lic')}</a><a href="${href('steps')}">${t('n_steps')}</a><a href="${home('partners')}">${t('n_part')}</a><a href="${href('help')}">${t('n_help')}</a><a href="${href('guide')}">${t('n_guide')}</a><a href="${href('press')}">${t('n_press')}</a><a href="${home('film')}">${t('n_film')}</a></div></nav>
  <p>${t('ft1')}</p><p>${t('ft2')}</p><p>${t('ft3')}</p>
  <button id="still" type="button">${esc(ui.motion[0])}</button>
</div></footer>
<script type="application/json" id="ui">${JSON.stringify(ui).replace(/</g, '\\u003c')}</script>
<script src="${a('app.js')}"></script>
</body>
</html>
`;
}

for (const f of ['style.css', 'app.js']) copyFileSync(join(HERE, 'nowe', f), join(OUT, f));
for (const n in FILES) FILES[n].forEach((f, i) => { const p = join(OUT, f); mkdirSync(dirname(p), {recursive: true}); writeFileSync(p, page(n, i)); });
if (SITE) {
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(FILES).flat().map(f => `<url><loc>${SITE}/${f.replace(/index\.html$|\.html$/, '')}</loc></url>`).join('')}</urlset>\n`);
  writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
}
const idle = Object.keys(T).filter(k => !used.has(k));
console.log('Zbudowano', Object.values(FILES).flat().length, 'stron.', idle.length ? 'Nieużywane klucze: ' + idle.join(', ') : '', existsSync(join(OUT, 'img')) ? '' : 'Brak katalogu img!');
