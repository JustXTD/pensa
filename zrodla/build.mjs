// node build.mjs  ->  składa gotową stronę do ../pensa (48 stron: 16 podstron x 3 języki)
import {T, UI} from './tresc.mjs';
import {M} from './tresc-wiecej.mjs';
import {N} from './tresc-nowe.mjs';
import {A} from './tresc-ai.mjs';
import {writeFileSync, mkdirSync, existsSync, copyFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

// Wpisz domenę (np. 'https://pensapay.com'), a powstaną sitemap.xml i odnośniki językowe dla Google.
const SITE = '';

for (const X of [M, N, A]) for (const k in X) { if (T[k]) throw new Error('Klucz jest w dwóch plikach: ' + k); T[k] = X[k]; }

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, existsSync(join(HERE, '../pensa')) ? '../pensa' : '..'); // w repozytorium strona leży piętro wyżej
const L = ['en', 'pl', 'lv'], NAMES = ['English', 'Polski', 'Latviešu'];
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
  safe: ['security.html', 'pl/bezpieczenstwo.html', 'lv/drosiba.html']
};
const LOOP = ['metal', 'krypto', 'razem']; // sceny zapętlone bez cięcia
const PIC = {home: 'hero', card: 'metal', travel: 'walizka', live: 'studio', crypto: 'monety', wallet: 'hero', pay: 'krypto', about: 'razem'};
// Podstrony działu krypto, w kolejności z menu
const SUBS = ['wallet', 'xch', 'pay', 'biz', 'send', 'proof'];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// Polska typografia: bez wiszących spójników
const tidy = (s, i) => i === 1 ? s.replace(/(^|[\s\u00a0(])([aiouwzAIOUWZ]) /g, '$1$2\u00a0').replace(/(\d) (?=\d{3}|€|zł|USDC|EURC|dni)/g, '$1\u00a0') : i ? s.replace(/(\d) (?=\d{3}|€|zł|USDC|EURC)/g, '$1\u00a0') : s;

for (const [k, v] of Object.entries(T)) if (v.length !== 3 || v.some(x => !x)) throw new Error('Brak tłumaczenia: ' + k);
const used = new Set();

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

  const nav = `<a class="nai" href="${href('ai')}"${name === 'ai' ? ' aria-current="page"' : ''}>${t('n_ai')}</a><a href="${href('card')}"${name === 'card' ? ' aria-current="page"' : ''}>${t('n_card')}</a><a href="${href('travel')}"${name === 'travel' ? ' aria-current="page"' : ''}>${t('n_travel')}</a><a href="${href('live')}"${name === 'live' ? ' aria-current="page"' : ''}>${t('n_live')}</a><div class="has"><a href="${href('crypto')}"${name === 'crypto' ? ' aria-current="page"' : SUBS.includes(name) ? ' class="cur"' : ''}>${t('n_crypto')}</a><button type="button" id="more" aria-expanded="false" aria-controls="drop" aria-label="${t('a_sub')}"></button><div class="drop" id="drop">${SUBS.map(k => `<a href="${href(k)}"${name === k ? ' aria-current="page"' : ''}>${t('m_' + k)}</a>`).join('')}</div></div><a href="${href('steps')}"${name === 'steps' ? ' aria-current="page"' : ''}>${t('n_steps')}</a><a href="${href('about')}"${name === 'about' ? ' aria-current="page"' : ''}>${t('n_about')}</a>`;
  const top = `<a class="skip" href="#main">${t('skip')}</a>
<!-- Gdy będą linki do App Store i Google Play, podmień tu href i usuń etykietę. -->
<a class="getapp" href="${home('waitlist')}"><b>${t('app_h')}</b><span>${t('app_s')}</span></a>
<header class="top"><div class="bar">
  <a class="logo" href="${name === 'home' ? '#main' : href('home')}" aria-label="${t('a_home')}"><img src="${a('logo.png')}" width="1227" height="295" alt=""></a>
  <nav id="menu" aria-label="${t('a_nav')}">${nav}</nav>
  <details class="lang"><summary aria-label="${t('a_lang')}: ${NAMES[i]}">${L[i].toUpperCase()}</summary><div>${L.map((l, j) => `<a href="${other(j)}" lang="${l}" hreflang="${l}"${j === i ? ' aria-current="true"' : ''}>${NAMES[j]}</a>`).join('')}</div></details>
  <a class="btn white small" href="${home('waitlist')}">${t('join')}</a>
  <button class="burger" id="burger" aria-expanded="false" aria-controls="menu" aria-label="${t('a_menu')}"><i></i><i></i></button>
</div></header>`;

  const faq = (pairs, h = 'fa_h') => `<section class="faq" id="faq"><div class="wrap"><h2>${t(h)}</h2><div>${pairs.map(([q, p], n) => `<details${n ? '' : ' open'}><summary>${t(q)}</summary><p>${t(p)}</p></details>`).join('')}</div></div></section>`;
  // Lista do wyboru z ilustracją (firmy, potwierdzenia)
  const pick = (list, c = '') => `<div class="pick ${c}"><div class="show" aria-hidden="true">${list.map(([, v], n) => `<div class="view${n ? '' : ' on'}">${v}</div>`).join('')}</div><div class="opts">${list.map(([k, , p = k + 'p'], n) => `<div class="opt${n ? '' : ' on'}"><h3><button type="button" aria-expanded="${!n}">${t(k)}</button></h3><div class="fold"><p>${t(p)}</p></div></div>`).join('')}</div></div>`;
  const eur = n => { const s = String(n).replace('.', i ? ',' : '.').replace(/(\d)(?=\d{3}(?:[.,]\d\d)?$)/, i ? '$1\u00a0' : '$1,'); return i ? s + '\u00a0€' : '€' + s; }, num = n => eur(n).replace(/[€]|\u00a0€/g, '').trim();
  const qr = () => { let r = 7, o = ''; const eye = (x, y) => [[0, 0], [14, 0], [0, 14]].some(([a, b]) => x >= a - 1 && x <= a + 7 && y >= b - 1 && y <= b + 7), mid = (x, y) => Math.abs(x - 10) < 4 && Math.abs(y - 10) < 4; for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { r = r * 1103515245 + 12345 & 0x7fffffff; if (!eye(x, y) && !mid(x, y) && r >> 16 & 1) o += `M${x} ${y}h1v1h-1z`; } return `<svg class="qr" viewBox="0 0 21 21"><path d="${o}"/>${[[0, 0], [14, 0], [0, 14]].map(([a, b]) => `<rect x="${a + .5}" y="${b + .5}" width="6" height="6" rx="1.6" fill="none" stroke="currentColor"/><rect x="${a + 2}" y="${b + 2}" width="3" height="3" rx=".8"/>`).join('')}</svg>`; };
  const tick = '<svg class="tick" viewBox="0 0 40 40"><path d="m11 21 6.5 6.5L30 14"/></svg>', veil = ks => `<ul>${ks.map(k => `<li><span>${t(k)}</span><i></i></li>`).join('')}</ul>`;
  const trio = ks => `<section class="trio"><div class="wrap">${ks.map((k, n) => `<article class="rise c${n}"><h3>${t(k)}</h3><p>${t(k + 'p')}</p></article>`).join('')}</div></section>`;
  // Kolejne kroki, zestawienie w dwóch kolumnach i lista sytuacji (dłuższe opisy na stronach krypto)
  const flow = (h, k, n = 4, c = '', x = '') => `<section class="demo flow ${c}"><div class="wrap"><h2>${t(h)}</h2>${x}<ol>${Array.from({length: n}, (_, j) => `<li class="rise"><b aria-hidden="true">${j + 1}</b><h3>${t(k + (j + 1))}</h3><p>${t(k + (j + 1) + 'p')}</p></li>`).join('')}</ol></div></section>`;
  const cmp = (h, k, n, a1, b1) => `<section class="demo cmp"><div class="wrap"><h2>${t(h)}</h2><table><thead><tr><td></td><th scope="col">${a1}</th><th scope="col">${b1}</th></tr></thead><tbody>${Array.from({length: n}, (_, j) => `<tr><th scope="row">${t(k + (j + 1))}</th><td data-h="${a1}">${t(k + (j + 1) + 'a')}</td><td data-h="${b1}">${t(k + (j + 1) + 'b')}</td></tr>`).join('')}</tbody></table></div></section>`;
  const when = (h, k, n = 3, c = '') => `<section class="when ${c}"><div class="wrap"><h2>${t(h)}</h2><dl>${Array.from({length: n}, (_, j) => `<div class="rise"><dt>${t(k + (j + 1))}</dt><dd>${t(k + (j + 1) + 'p')}</dd></div>`).join('')}</dl></div></section>`;
  const HERO = {
    card: ['c_h', 'c_p', 'mid dark'], travel: ['t_h', 't_p', 'side light'], live: ['v_h', 'v_p', 'side light'], crypto: ['kw_h', 'kw_p', 'mid dark'],
    wallet: ['ww_h', 'ww_p', 'side dark'], pay: ['k_h', 'k_p', 'mid dark'], xch: ['x_h', 'x_p', 'vio'], biz: ['kb_h', 'kb_p', 'vio'], send: ['kr_h', 'kr_p', 'night'], proof: ['kp_h', 'kp_p', 'pale'], steps: ['e_h', 'e_p', 'night'], about: ['ab_h', 'ab_p', 'side dark'], safe: ['bz_h', 'bz_p', 'night'], crowd: ['cr_h', 'cr_p', 'vio'], ai: ['au_h', 'au_p', '']
  };
  const TILE = {card: ['n_card', 'c1p'], travel: ['n_travel', 'ht_p'], live: ['n_live', 'hl_p'], crypto: ['n_crypto', 'hk_p']};
  const call = `<section class="call"><div class="wrap"><h2>${t('wa_h')}</h2>${btn(home('waitlist'), 'join', 'white')}</div></section>`;
  const next = `<section class="next"><div class="wrap">${Object.keys(TILE).filter(k => k !== name).slice(-3).map(k => `<a class="tile ${k}" href="${href(k)}">${pic(PIC[k], 'loading="lazy"').replace(/<source[^>]*>/, `<source srcset="${a(`img/${PIC[k]}-m.webp`)}">`)}<h3>${t(TILE[k][0])}</h3></a>`).join('')}</div></section>
${call}`;
  // Wiersze z odnośnikami do podstron krypto i krótki nagłówek podstrony bez zdjęcia
  const paths = h => `<section class="demo paths"><div class="wrap"><h2>${t(h)}</h2><nav aria-label="${t('a_sub')}">${SUBS.filter(k => k !== name).map(k => `<a class="rise" href="${href(k)}"><b>${t('m_' + k)}</b><span>${t('m_' + k + '_p')}</span><i aria-hidden="true"></i></a>`).join('')}</nav></div></section>`;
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
    4: () => `<p>${t('ai_a4')}</p><div class="trey">${[1, 2, 3].map(k => `<a href="${name === 'ai' ? '' : href('ai')}#route" data-r="${k}">${t('ro_' + k)}</a>`).join('')}</div>`
  })[n]();
  const orb = '<i class="orb" aria-hidden="true"></i>', said = (n, act = '') => `<p class="me">${t('ai_q' + n)}</p><div class="it">${reply(n)}${act}</div>`;
  const chat = live => `<div class="chatbox"${live ? ' id="ai"' : ''}><header>${orb}<b>Pensa AI</b><span>${t('ai_x')}</span></header><div class="talk"${live ? ' id="talk" role="log" tabindex="0" aria-label="' + t('ai_x') + '"' : ''}>${said(1, live ? `<button type="button" class="alt"><span class="v1">${t('ai_b1')}</span><span class="v2">${t('ai_b2')}</span></button>` : '')}</div>${live ? `<div class="chips" role="group" aria-label="${t('ai_t')}">${[2, 3, 4, 1].map(n => `<button type="button" data-q="${n}">${t('ai_q' + n)}</button>`).join('')}</div>${[1, 2, 3, 4].map(n => `<template data-q="${n}">${said(n, n === 1 ? `<button type="button" class="alt"><span class="v1">${t('ai_b1')}</span><span class="v2">${t('ai_b2')}</span></button>` : '')}</template>`).join('')}` : ''}</div>`;
  const WAY = ['M90 230C250 40 750 40 910 230', 'M90 230C130 420 250 410 330 350S480 300 560 360 760 430 910 230', 'M90 230H910'];
  const routes = () => `<section class="demo routes" id="route"><div class="wrap"><div class="head"><h2>${t('ro_h')}</h2><p>${t('ro_p')}</p></div>
  <div class="rbox"><div class="map" aria-hidden="true"><svg viewBox="0 0 1000 440">${WAY.map((d, n) => `<path class="bed" d="${d}"/><path class="ink" data-k="${n}" d="${d}" pathLength="1"/>`).join('')}${[[330, 350], [560, 360], [745, 385]].map(([x, y]) => `<circle class="stop" cx="${x}" cy="${y}" r="11"/>`).join('')}<circle class="end" cx="90" cy="230" r="46"/><circle class="end to" cx="910" cy="230" r="46"/><path class="who" d="M90 222a11 11 0 1 0-.1 0zM70 250c2-22 38-22 40 0zM910 222a11 11 0 1 0-.1 0zM890 250c2-22 38-22 40 0z"/><g class="cash"><circle r="27"/><text y="10" text-anchor="middle">€</text></g></svg><p><span>${t('ro_a')}</span><span>${t('ro_b')}</span></p></div>
  <div class="pickr"><div class="seg" role="group" aria-label="${t('ai_a4')}">${[1, 2, 3].map(n => `<button type="button" aria-pressed="${n === 3}">${t('ro_' + n)}</button>`).join('')}</div>
  <div class="cards" aria-live="polite">${[[5, 2], [2, 5], [3, 4]].map(([a1, b1], n) => `<article class="${n === 2 ? 'on' : ''}"><h3>${t(`ro_${n + 1}h`)}</h3><p>${t(`ro_${n + 1}p`)}</p><dl>${[['ro_t', a1], ['ro_c', b1]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd aria-label="${v} / 5">${'<i></i>'.repeat(v)}${'<s></s>'.repeat(5 - v)}</dd></div>`).join('')}</dl></article>`).join('')}</div></div></div><small>${t('ro_n')}</small></div></section>`;
  // Kula Pensa AI z odpowiedziami dookoła: trzy pytania, każde układa cztery karty
  const mind = () => { const S = [['ai_q1', [['au_1a', eur(148), 'au_1an'], ['au_1b', eur(312), 'au_1bn', 'h'], ['au_1c', eur(7), 'au_1cn'], ['au_1d', eur(33), 'au_1dn', 'win']]], ['ai_q2', [['au_2a', t('au_2av'), 'au_2an'], ['au_2b', t('au_2bv'), 'au_2bn'], ['au_2c', t('au_2cv'), 'au_2cn'], ['au_2d', t('au_2dv'), 'au_2dn', 'win']]], ['ai_q4', [['au_3a', t('ro_1'), 'au_3an'], ['au_3b', t('ro_2'), 'au_3bn'], ['au_3c', t('ro_3'), 'au_3cn'], ['au_3d', t('au_3dv'), 'au_3dn', 'win']]]];
    return `<div class="mind"><div class="field" aria-hidden="true"><div class="orbwrap"><img src="${a('img/kula.webp')}" width="900" height="900" alt=""><canvas class="core"></canvas></div><svg class="threads" viewBox="0 0 100 100" preserveAspectRatio="none">${['M50 50C38 42 32 26 20 22', 'M50 50C40 58 34 74 22 77', 'M50 50C62 44 68 28 80 25', 'M50 50C60 60 66 76 78 80'].map(d => `<path d="${d}"/>`).join('')}</svg>${S.map(([, c], n) => `<div class="set${n ? '' : ' on'}">${c.map(([k, v, p, x = '']) => `<div class="sat ${x}"><span>${t(k)}</span><b>${v}</b><small>${t(p)}</small></div>`).join('')}</div>`).join('')}</div>
  <p class="prompt" aria-hidden="true"><i class="orb"></i><b>${t('ai_q1')}</b><s></s></p>
  <div class="asks" role="group" aria-label="${t('ai_t')}">${S.map(([k], n) => `<button type="button" aria-pressed="${!n}">${t(k)}</button>`).join('')}</div></div>`; };
  // Jak powstaje odpowiedź: cztery plansze zmieniają się razem z opisem
  const think = () => { const F = [['as_a', t('as_av')], ['as_b', t('as_bv')], ['as_c', eur(500)], ['as_d', t('as_dv')]], P = [
    `<p class="ask1">${t('as_1').replace(/\{(.*?)\}/g, '<mark>$1</mark>')}</p><dl class="facts">${F.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
    `<p class="lead1"><span>${t('as_2')}</span><b>${eur(345)}</b></p><ul class="opts1">${[['Hotel Baixa', 398, 0], ['Hotel Alfama', 356, 0], ['Hotel Miramar', 312, 1]].map(([n, v, ok]) => `<li class="${ok ? 'ok' : ''}"><i></i><div><b>${n}</b><span>${t(ok ? 'as_y' : 'as_z')}</span></div><strong>${eur(v)}</strong></li>`).join('')}</ul>`,
    `<p class="lead1"><span>${t('as_g')}</span><b>${eur(33)}</b></p><div class="slab"><i style="flex:155"></i><i style="flex:312"></i><i style="flex:33"></i></div><ul class="legend">${[['as_e', 155], ['as_f', 312], ['as_g', 33]].map(([k, v]) => `<li><span>${t(k)}</span><b>${eur(v)}</b></li>`).join('')}</ul>`,
    `<p class="lead1"><span>${t('as_4')}</span><b>${eur(467)}</b></p><ul class="legend plain">${[['au_1a', 148], ['au_1b', 312], ['au_1c', 7]].map(([k, v]) => `<li><span>${t(k)}</span><b>${eur(v)}</b></li>`).join('')}</ul><div class="yes"><span>${t('as_ok')}<u></u></span><em>${t('as_no')}</em></div>`];
    return `<section class="day think"><div class="wrap"><div class="tale"><header><h2>${t('at_h')}</h2><p>${t('at_p')}</p></header>${[1, 2, 3, 4].map(n => `<article class="beat${n > 1 ? '' : ' on'}"><b class="num" aria-hidden="true">${n}</b><h3>${t('at' + n)}</h3><p>${t('at' + n + 'p')}</p></article>`).join('')}<small>${t('sample')}</small></div><div class="plate" aria-hidden="true">${P.map((x, n) => `<div class="pane${n ? '' : ' on'}">${x}</div>`).join('')}</div></div></section>`; };
  const bento = () => `<section class="demo bento"><div class="wrap"><h2>${t('av_h')}</h2><div class="cells">
  <article class="b1 rise"><div class="art" aria-hidden="true"><p><i>✈</i><span>${t('au_1a')}</span><b>${eur(148)}</b></p><p><i>☾</i><span>${t('au_1b')}</span><b>${eur(312)}</b></p><p><i>➜</i><span>${t('au_1c')}</span><b>${eur(7)}</b></p><p class="sum"><span>${t('ai_s')}</span><b>${eur(467)}</b></p></div><h3>${t('ab1')}</h3><p>${t('ab1p')}</p></article>
  <article class="b2 rise"><div class="art" aria-hidden="true"><p><span>Hotel Miramar</span><b>${eur(312)}</b></p><div class="split"><i class="h" style="flex:1"></i></div><em>${t('au_1bn')}</em></div><h3>${t('ab2')}</h3><p>${t('ab2p')}</p></article>
  <article class="b3 rise"><div class="art" aria-hidden="true"><p><s>${t('as_av')}, 9:40</s><b>${t('au_off')}</b></p><div><span>${t('au_2av')}</span><span>${t('au_2bv')}</span></div></div><h3>${t('ab3')}</h3><p>${t('ab3p')}</p></article><article class="b4 rise"><div class="art" aria-hidden="true">${[1, 2, 3].map(n => `<span${n === 2 ? ' class="on"' : ''}>${t('ro_' + n)}</span>`).join('')}</div><h3>${t('ab4')}</h3><p>${t('ab4p')}</p></article><article class="b5 rise"><div class="art" aria-hidden="true">${orb}<u></u><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="38" fill="#0b0714"/><circle cx="38" cy="29" r="11" fill="#fff"/><path d="M18 58c2-24 38-24 40 0z" fill="#fff"/></svg></div><h3>${t('ab5')}</h3><p>${t('ab5p')}</p></article></div><small>${t('sample')}</small></div></section>`;
  const intro = (more = '') => { const [h, p, c] = HERO[name]; return `<section class="intro ${c}"><div class="wrap"><h1>${t(h)}</h1><div><p>${t(p)}</p><div class="acts">${btn(home('waitlist'), 'join', c === 'pale' ? 'ink' : 'white')}</div></div>${more}<small>${t('prep')}${name === 'crowd' ? ' ' + t('cr_n') : ['steps', 'safe'].includes(name) ? '' : ' ' + t('risk')}</small></div></section>`; };
  const opener = () => { const [h, p, c] = HERO[name]; return `<section class="hero p-${PIC[name]} ${c}">${live3d(PIC[name], 'fetchpriority="high"', true)}<div class="wrap"><div class="say"><h1>${t(h)}</h1><p>${t(p)}</p><div class="acts">${btn(home('waitlist'), 'join', c.includes('dark') ? 'white' : 'ink')}</div>${name === 'crypto' || SUBS.includes(name) ? `<small>${t('risk')}</small>` : `<small>${t('prep')}</small>`}</div></div></section>`; };
  const scene = (n, h, p, c, extra = '') => `<section class="scene ${c}" id="${n}"><div class="clip p-${PIC[n]}">${live3d(PIC[n], 'loading="lazy"')}<div class="wrap"><div class="say"><h2>${t(h)}</h2><p>${t(p)}</p>${btn(href(n), 'more', c.includes('dark') ? 'white' : 'ink')}${extra}</div></div></div></section>`;

  const body = {
    home: () => `<section class="reel dark" id="film"><picture><source media="(max-width:600px) and (max-aspect-ratio:4/5)" srcset="${a(`film/start-${L[i]}-m.webp`)}"><img src="${a(`film/start-${L[i]}.webp`)}" alt="" width="1920" height="1080" fetchpriority="high"></picture><video id="video" muted loop playsinline preload="none" aria-label="${t('n_film')}" data-src="${a(`film/start-${L[i]}.mp4`)}" data-m="${a(`film/start-${L[i]}-m.mp4`)}" data-av1></video>
<div class="wrap">${btn('#waitlist', 'join', 'white')}<small>${t('prep')} ${t('risk')} ${t('sample')}.</small><button id="roll" class="rnd" aria-label="${t('n_film')}" title="${t('n_film')}" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="off" d="M8 5.5v13l11-6.5z" fill="currentColor"/><path class="onn" d="M8.5 6v12m7-12v12"/></svg></button><button id="sound" class="rnd" aria-pressed="false" aria-label="${t('fi_snd')}" title="${t('fi_snd')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/><path class="onn" d="M15.5 9a4.2 4.2 0 0 1 0 6m2.6-8.6a8 8 0 0 1 0 11.2"/></svg></button></div></section>
<section class="hero side dark p-hero">${pic('hero', 'loading="lazy"')}<div class="wrap"><div class="say"><h1>${t('h1')}</h1><p>${t('lead')}</p><div class="acts">${btn('#waitlist', 'join', 'white')}</div><small>${t('prep')}</small></div></div></section>
<section class="state"><div class="wrap"><h2>${words(t('st_h'))}</h2><p class="rise">${t('st_p')}</p></div></section>
<section class="minds home dark"><div class="wrap"><h2>${t('au_h')}</h2><p>${t('au_p')}</p>${mind()}<div class="acts">${btn(href('ai'), 'more', 'white')}</div><small>${t('au_n')}</small></div></section>
${day()}
${scene('card', 'hc_h', 'hc_p', 'mid dark')}
${scene('travel', 'ht_h', 'ht_p', 'side light')}
${scene('live', 'hl_h', 'hl_p', 'side light')}
${scene('crypto', 'hk_h', 'hk_p', 'mid dark', `<small>${t('risk')}</small>`)}
${when('wh_h', 'wh', 5)}
${scene('about', 'ho_h', 'ho_p', 'side dark')}
<section class="lic" id="licences"><div class="wrap"><h2>${t('li_h')}</h2><p>${t('li_p')}</p><ul>${[['EMI', 'l1', 'card'], ['CASP', 'l2', 'crypto'], ['', 'l4', 'crowd']].map(([ab, k, to]) => `<li class="rise"><em>${t('li_s')}</em><h3>${t(k)}${ab ? ` <abbr>${ab}</abbr>` : ''}</h3><p>${t(k + 'p')}</p><a href="${href(to)}" aria-label="${t('more')}: ${t(k)}">${t('more')}<i aria-hidden="true"></i></a></li>`).join('')}</ul>${btn(href('steps'), 'li_go', 'ink')}<small>${t('li_n')}</small></div></section>
<section class="wait" id="waitlist"><div class="wrap">
  <div class="left"><h2>${t('wa_h')}</h2><p>${t('wa_p')}</p>
    <form id="join" data-api="${a('api/waitlist.php')}" novalidate>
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
  <form id="contact" data-api="${a('api/contact.php')}" novalidate>
    <label for="email">${t('wa_mail')}</label><input id="email" name="email" type="email" autocomplete="email" placeholder="name@company.com" required>
    <label for="topic">${t('l_topic')}</label><select id="topic" name="topic"><option value="travel">${t('o_travel')}</option><option value="live">${t('o_live')}</option><option value="payments">${t('o_pay')}</option><option value="other">${t('o_other')}</option></select>
    <label for="msg">${t('l_msg')}</label><textarea id="msg" name="msg" rows="4" required></textarea>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="ok"><input type="checkbox" name="ok" value="1" id="cok" required><span>${t('l_ok')}</span></label>
    <button class="btn">${t('send')}</button><p id="cout" role="status"></p>
  </form></div></section>`,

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
${scene('pay', 'kc_h', 'kc_p', 'mid dark', `<small>${t('risk')}</small>`)}${paths('km_h')}${cmp('kc_c', 'kc_', 3, 'Stablecoin', 'Bitcoin').replace('Stablecoin</th>', ['Stablecoin', 'Stablecoin', 'Stabilā monēta'][i] + '</th>').replaceAll('data-h="Stablecoin"', `data-h="${['Stablecoin', 'Stablecoin', 'Stabilā monēta'][i]}"`)}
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
<section class="state"><div class="wrap"><h2>${words(t('as_h'))}</h2><p class="rise">${t('as_p')}</p></div></section>
${think()}
<section class="talkhero dark"><i class="glow" aria-hidden="true"></i><div class="wrap"><div class="say"><h2>${t('ac_h')}</h2><p>${t('ac_p')}</p></div>${chat(true)}</div></section>
${routes()}${bento()}
${cmp('ad_h', 'ad_', 3, 'Pensa AI', t('ad_b'))}${when('an_h', 'an', 3, 'ink')}${faq([['aq1', 'aq1p'], ['aq3', 'aq3p'], ['aq2', 'aq2p'], ['aq4', 'aq4p']])}${links('mo_h', [[href('travel'), 'n_travel', 'ht_p'], [href('safe'), 'n_safe', 'mo2p'], [href('about'), 'n_about', 'ho_p']])}${call}`,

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
  const url = l => SITE + '/' + FILES[name][l].replace(/index\.html$/, '');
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
  <img class="flogo" src="${a('logo-full.png')}" width="1227" height="295" alt="PensaPay" loading="lazy">
  <nav aria-label="${t('a_foot')}"><div><h4>${t('ft_p')}</h4><a href="${href('ai')}">${t('n_ai')}</a><a href="${href('card')}">${t('n_card')}</a><a href="${href('travel')}">${t('n_travel')}</a><a href="${href('live')}">${t('n_live')}</a><a href="${href('crowd')}">${t('l4')}</a></div><div><h4><a href="${href('crypto')}">${t('n_crypto')}</a></h4>${SUBS.map(k => `<a href="${href(k)}">${t('m_' + k)}</a>`).join('')}</div><div><h4>${t('ft_c')}</h4><a href="${home('waitlist')}">${t('join')}</a><a href="${href('about')}">${t('n_about')}</a><a href="${href('safe')}">${t('n_safe')}</a><a href="${home('licences')}">${t('n_lic')}</a><a href="${href('steps')}">${t('n_steps')}</a><a href="${home('partners')}">${t('n_part')}</a><a href="${home('faq')}">${t('n_faq')}</a><a href="${home('film')}">${t('n_film')}</a></div></nav>
  <p>${t('ft1')}</p><p>${t('ft2')}</p>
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
  writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.values(FILES).flat().map(f => `<url><loc>${SITE}/${f.replace(/index\.html$/, '')}</loc></url>`).join('')}</urlset>\n`);
  writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`);
}
const idle = Object.keys(T).filter(k => !used.has(k));
console.log('Zbudowano', Object.values(FILES).flat().length, 'stron.', idle.length ? 'Nieużywane klucze: ' + idle.join(', ') : '', existsSync(join(OUT, 'img')) ? '' : 'Brak katalogu img!');
