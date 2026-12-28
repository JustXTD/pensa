{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, lang = root.lang, T = JSON.parse($('#ui').textContent);
const NB = '\u00a0', loc = {en: 'en-IE', pl: 'pl-PL', lv: 'lv-LV'}[lang];
// Kwoty: €1,840 po angielsku, 1 840 € po polsku i łotewsku
const num = n => n.toLocaleString(loc, {maximumFractionDigits: 0, useGrouping: 'always'});
const eur = n => lang === 'en' ? '€' + num(n) : num(n) + NB + '€';
const store = {get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} }};
const calm = () => root.classList.contains('still') || matchMedia('(prefers-reduced-motion:reduce)').matches;

// Licznik, który płynnie dochodzi do nowej wartości
const roll = (el, to, show = eur) => {
  const from = +(el.dataset.n ?? to), t0 = performance.now(); el.dataset.n = to; const id = el.dataset.id = Math.random();
  if (from === to || calm()) { el.textContent = show(to); return; }
  const f = t => { if (el.dataset.id != id) return; const k = Math.min(1, (t - t0) / 600); el.textContent = show(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};

// Menu, język, animacje
const menu = $('#menu'), burger = $('#burger'), langBox = $('.lang');
const setMenu = on => { menu.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
const has = $('.has'), more = $('#more'), setMore = on => { has.classList.toggle('open', on); more.setAttribute('aria-expanded', on); };
more.addEventListener('click', () => setMore(!has.classList.contains('open')));
has.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') setMore(false); });
has.addEventListener('focusout', e => { if (!has.contains(e.relatedTarget)) setMore(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); setMore(false); langBox.open = false; } });
addEventListener('click', e => { if (!langBox.contains(e.target)) langBox.open = false; if (!has.contains(e.target)) setMore(false); });
const still = $('#still'), setStill = on => { root.classList.toggle('still', on); still.textContent = T.motion[+on]; };
setStill(store.get('pensa-still') === '1');
still.addEventListener('click', () => { const on = !root.classList.contains('still'); setStill(on); store.set('pensa-still', on ? '1' : null); });

// Film na początku rusza sam (bez dźwięku, tego wymagają przeglądarki), leci w pętli i staje poza ekranem. Przy zatrzymanych animacjach czeka na przycisk
const film = $('#video');
if (film) {
  const sound = $('#sound'), go = $('#roll'), tall = matchMedia('(max-width:600px) and (max-aspect-ratio:4/5)'), quiet = matchMedia('(prefers-reduced-motion:reduce)');
  let seen = false, asked = null, av1 = false;
  const run = () => {
    const want = seen && (asked ?? !calm());
    if (!want) { film.pause(); return; }
    const src = (tall.matches ? film.dataset.m : film.dataset.src).replace('.mp4', av1 ? '-av1.mp4' : '.mp4');
    if (film.getAttribute('src') !== src) film.src = src;
    film.play().catch(e => { if (e.name !== 'NotAllowedError') return; if (film.muted) go.hidden = false; else { film.muted = true; film.play().catch(() => { go.hidden = false; }); } });
  };
  const mode = () => { asked = null; go.hidden = !calm(); run(); };
  film.muted = true;
  film.addEventListener('playing', () => { film.parentNode.classList.add('on'); go.setAttribute('aria-pressed', true); });
  film.addEventListener('pause', () => go.setAttribute('aria-pressed', false));
  film.addEventListener('volumechange', () => sound.setAttribute('aria-pressed', !film.muted));
  sound.addEventListener('click', () => { film.muted = !film.muted; if (!film.muted) asked = true; run(); });
  go.addEventListener('click', () => { asked = film.paused; run(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, {threshold: .2}).observe(film);
  tall.addEventListener('change', run); quiet.addEventListener('change', mode); still.addEventListener('click', mode);
  // Ostrzejszy plik AV1 tylko tam, gdzie urządzenie odtwarza go sprzętowo; inaczej film mógłby się zacinać
  const ask = navigator.mediaCapabilities?.decodingInfo({type: 'file', video: {contentType: 'video/mp4; codecs="av01.0.13M.10"', width: tall.matches ? 1080 : 2560, height: tall.matches ? 1920 : 1440, bitrate: 6e6, framerate: 60}});
  Promise.race([ask, new Promise(r => setTimeout(r, 400))]).then(i => { av1 = !!(i?.supported && i.smooth && i.powerEfficient); }, () => {}).then(mode);
}

// Animacje 3D w sekcjach. Bez nich (albo gdy przeglądarka odmówi) zostaje zdjęcie
$$('.mo').forEach(v => {
  // zero = pierwsza klatka animacji, zakrywa gotowy kadr do chwili startu
  const narrow = matchMedia('(max-width:480px)'), zero = v.parentNode.querySelector('.zero'); let near = false, live = false;
  const drop = () => { v.classList.remove('on'); zero?.remove(); };
  const go = () => {
    if (!near || calm()) { v.pause(); v.classList.remove('on'); return; }
    const src = narrow.matches ? v.dataset.m : v.dataset.src;
    if (!src) { v.classList.remove('on'); return; }
    if (v.getAttribute('src') !== src) { v.src = src; v.preload = 'auto'; v.load(); }
    if (live) v.play().catch(e => e.name === 'AbortError' || drop()); else v.pause();
  };
  v.addEventListener('playing', () => { v.classList.add('on'); setTimeout(() => zero?.remove(), 200); });
  v.addEventListener('error', drop);
  if (!v.loop) { v.addEventListener('loadeddata', () => { if (!near || calm()) return; if (live && !zero && v.dataset.from) v.currentTime = +v.dataset.from; v.classList.add('on'); }); v.addEventListener('ended', () => { if (v.dataset.from) { v.currentTime = +v.dataset.from; v.play().catch(drop); } else v.classList.remove('on'); }); }
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (!near && !v.loop && v.src && v.currentTime) { v.currentTime = 0; } go(); if (near && !v.loop && v.readyState > 1 && !v.ended && !calm()) v.classList.add('on'); }, {rootMargin: '150% 0px'}).observe(v);
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !v.loop && v.ended) return; go(); }, {threshold: .3}).observe(v);
  still.addEventListener('click', go); narrow.addEventListener('change', go);
});

// Portfel: symulacja wymiany na zmyślonych kursach
if ($('#swap')) {
  const BTC = 60000, USD = 1.1, b = $$('#swap .seg button'), w = $('#worth'); let m = 0;
  const f = (n, d) => new Intl.NumberFormat(loc, {maximumFractionDigits: d, minimumFractionDigits: d === 2 ? 2 : 0}).format(n);
  const draw = () => { const v = +w.value, btc = f(v / BTC, 6) + NB + 'BTC', usd = f(v * USD, 2) + NB + 'USDC'; $('#worthv').textContent = eur(v); $('#give').textContent = m === 2 ? btc : eur(v); $('#get').textContent = m ? usd : btc; $('#rate').textContent = m === 1 ? '1' + NB + 'USDC = ' + (lang === 'en' ? '€' : '') + f(1 / USD, 4) + (lang === 'en' ? '' : NB + '€') : '1' + NB + 'BTC = ' + (m ? f(BTC * USD, 0) + NB + 'USDC' : eur(BTC)); };
  b.forEach((e, n) => e.addEventListener('click', () => { m = n; b.forEach((x, k) => x.setAttribute('aria-pressed', k === n)); draw(); })); w.addEventListener('input', draw); draw();
}

// Jeden dzień: ekran telefonu odpowiada opisowi, który jest na środku okna
if ($('#day')) {
  const beats = $$('.beat'), scr = $$('.scr'), plate = $('.plate'); $('#day').classList.add('run');
  const pickBeat = n => { [beats, scr].forEach(l => l.forEach((e, k) => e.classList.toggle('on', k === n))); plate.dataset.n = n; };
  let io; const watch = () => { io?.disconnect(); const top = matchMedia('(max-width:760px)').matches ? 72 : 48; io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && pickBeat(beats.indexOf(e.target))), {rootMargin: `-${top}% 0px -${99 - top}% 0px`}); beats.forEach(b => io.observe(b)); };
  watch(); matchMedia('(max-width:760px)').addEventListener('change', watch);
}

// Podróż: samolot, bilety i suma idą za przewijaniem
if ($('#trip')) {
  const box = $('.route'), path = box.querySelector('.ink'), plane = $('.plane'), li = [...box.querySelectorAll('li')], len = path.getTotalLength(); let last = '';
  const at = x => { let a = 0, b = len; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; path.getPointAtLength(m).x < x ? a = m : b = m; } return path.getPointAtLength(a); };
  const step = () => {
    const r = box.getBoundingClientRect(), wide = matchMedia('(min-width:1001px)').matches, p = calm() ? 1 : Math.max(0, Math.min(1, (innerHeight * .82 - r.top) / (innerHeight * .55)));
    box.classList.add('run'); box.style.setProperty('--p', p);
    if (wide) { const w = r.width / 1200, h = path.ownerSVGElement.clientHeight / 220, a = at(1200 * p), b = at(Math.min(1200, 1200 * p + 12)), c = at(Math.max(0, 1200 * p - 12)); plane.style.cssText = `left:${a.x * w}px;top:${a.y * h}px;rotate:${Math.atan2((b.y - c.y) * h, (b.x - c.x) * w)}rad`; }
    let v = 0, h = 0; li.forEach((e, n) => { const on = wide ? p >= .125 + .25 * n - .01 : calm() || e.getBoundingClientRect().top < innerHeight * .8; e.classList.toggle('on', on); if (on) { v += +e.dataset.v * !+e.dataset.h; h += +e.dataset.v * +e.dataset.h; } });
    if (last !== v + '-' + h) { last = v + '-' + h; roll($('#tsp'), v); roll($('#tho'), h); }
  };
  let due = 0; const ask = () => { due ||= requestAnimationFrame(() => { due = 0; step(); }); };
  $('#tsp').dataset.n = $('#tho').dataset.n = 0; step(); addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask); still.addEventListener('click', ask);
}

// Kalkulator podróży: słupek na każdy dzień, od rezerwacji do powrotu
if ($('#plan')) {
  const k = [0, 1, 2, 3].map(n => $('#k' + n)), cols = $('#cols');
  const draw = () => {
    const [n, night, fly, dep] = k.map(e => +e.value), hotel = n * night, peak = fly + hotel + dep, top = .4 + .6 * (peak / 4400) ** .6;
    k.forEach((e, i) => { $('#kv' + i).textContent = i ? eur(+e.value) : e.value; e.style.setProperty('--f', (e.value - e.min) / (e.max - e.min)); });
    while (cols.children.length < n + 3) cols.insertAdjacentHTML('beforeend', '<div class="new"><i class="h"></i><i class="w"></i><i class="s"></i></div>'); while (cols.children.length > n + 3) cols.lastChild.remove();
    [...cols.children].forEach((c, d) => { const out = d > n, end = d === n + 2, v = [d && !end ? dep : 0, out ? 0 : hotel, fly + (out ? hotel : 0)]; c.style.setProperty('--d', d); v.forEach((x, j) => { c.children[j].style.height = x / (peak || 1) * top * 100 + '%'; }); });
    roll($('#kneed'), peak); roll($('#kspent'), fly + hotel); roll($('#kback'), dep);
  };
  k.forEach(e => e.addEventListener('input', draw)); draw();
  cols.classList.add('wait'); new IntersectionObserver(([e], o) => { if (e.isIntersecting) { cols.classList.remove('wait'); o.disconnect(); } }, {threshold: .35}).observe(cols);
}

// Przykładowa zbiórka: kafelek to jedna wpłata, komplet kafelków odsłania cały obraz
if ($('#fund')) {
  const box = $('#fund'), tiles = $$('.tiles i').sort((x, y) => x.dataset.n - y.dataset.n), put = $('#fput'), end = $('#fend'), again = $('#fnew'), START = 28; let got = START, mine = 0, over = false, timers = [];
  const show = (m = 0) => { tiles.forEach((e, n) => e.classList.toggle('on', n < got)); $('#fbar').style.setProperty('--p', got / tiles.length); roll($('#fgot'), got * 250); roll($('#fmine'), mine * 250); if ($('#ftell').textContent !== box.dataset['m' + m]) $('#ftell').textContent = box.dataset['m' + m]; box.classList.toggle('won', m === 1); };
  const close = m => { over = true; timers.forEach(clearTimeout); timers = []; put.hidden = end.hidden = true; again.hidden = false; show(m); };
  const add = own => { if (over || got >= tiles.length) return; tiles[got].classList.toggle('me', own); got++; mine += own; got === tiles.length ? close(1) : show(); };
  put.addEventListener('click', () => { add(true); [260, 480, 700].forEach(ms => timers.push(setTimeout(() => add(false), calm() ? 0 : ms))); });
  end.addEventListener('click', () => { got = 0; mine = 0; close(2); again.focus(); });
  again.addEventListener('click', () => { got = START; mine = 0; over = false; tiles.forEach(e => e.classList.remove('me')); put.hidden = end.hidden = false; again.hidden = true; show(); put.focus(); });
  $('#fgot').dataset.n = START * 250; $('#fmine').dataset.n = 0;
  if (!calm()) { got = 0; $('#fgot').dataset.n = 0; tiles.forEach(e => e.classList.remove('on')); new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); if (!over && !got) { got = START; show(); } }, {threshold: .2}).observe(box); }
}

// Karty lekko odchylają się za myszką
if (matchMedia('(hover:hover) and (pointer:fine)').matches) $$('.trio article,.lic li,.tile,.stairs li').forEach(e => {
  e.classList.add('lean');
  e.addEventListener('pointermove', m => { if (calm()) return; const r = e.getBoundingClientRect(), x = (m.clientX - r.left) / r.width - .5, y = (m.clientY - r.top) / r.height - .5; e.style.rotate = `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${(Math.hypot(x, y) * 11).toFixed(2)}deg`; });
  e.addEventListener('pointerleave', () => { e.style.rotate = ''; });
});

// Lista z ilustracją: otwarta jest zawsze dokładnie jedna pozycja
$$('.pick').forEach(p => { const o = [...p.querySelectorAll('.opt')], v = [...p.querySelectorAll('.view')]; o.forEach((e, n) => e.querySelector('button').addEventListener('click', () => { o.forEach((x, k) => { x.classList.toggle('on', k === n); x.querySelector('button').setAttribute('aria-expanded', k === n); v[k].classList.toggle('on', k === n); }); })); });

// Pasek dostępne / zablokowane / wydane, wspólny dla karty i podróży
const purse = (a, h, s) => { [['#pa', a], ['#ph', h], ['#ps', s]].forEach(([q, n]) => roll($(q), n)); ['a', 'h', 's'].forEach((c, i) => { const n = [a, h, s][i], el = $('.split .' + c); el.style.flex = `${n} 0 0`; el.style.display = n ? '' : 'none'; }); };

if ($('#tapdemo')) {
  purse(1840, 0, 0);
  const card = $('#tcard'), lcd = $('.lcd'); let timers = [];
  $$('.ctrl .seg button').forEach(b => b.addEventListener('click', () => {
    const hold = +b.dataset.hold || 0, pay = +b.dataset.pay || 0;
    $$('.ctrl .seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
    timers.forEach(clearTimeout); lcd.className = 'lcd'; $('#tsum').textContent = eur(hold + pay); $('#tmsg').textContent = hold ? 'Hotel Miramar' : 'Metro Lisboa'; card.classList.add('go');
    timers = [setTimeout(() => { lcd.classList.add(hold ? 'held' : 'paid'); $('#tmsg').textContent = hold ? T.hold : T.ok; purse(1840 - hold - pay, hold, pay); }, 620), setTimeout(() => card.classList.remove('go'), 1500)];
  }));
}

if ($('#stay')) {
  const S = [[1528, 312, 0], [1528, 312, 0], [1528, 0, 312], [1840, 0, 0]], btns = $$('.steps button');
  const go = n => { btns.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); $('#how').textContent = T.how[n]; purse(...S[n]); };
  btns.forEach((b, i) => b.addEventListener('click', () => go(i))); go(0);
}

if ($('#shop')) {
  let n = 0; $$('.eur').forEach(e => { e.textContent = eur(+e.dataset.v); }); roll($('#sold'), 0);
  $('#buy').addEventListener('click', () => {
    n++; $('#buy').textContent = T.again;
    $('#chat').insertAdjacentHTML('beforeend', `<p class="pop"><b>${T.you}</b> ${T.bought}</p>`); while ($('#chat').children.length > 3) $('#chat').firstChild.remove();
    $('.none')?.remove(); $('#orders').insertAdjacentHTML('afterbegin', `<li><b>${T.order} ${n}</b><span>${eur(48)}, ${T.paid}</span></li>`); while ($('#orders').children.length > 4) $('#orders').lastChild.remove();
    roll($('#sold'), n * 48);
    if (!calm()) for (let i = 0; i < 8; i++) { const h = document.createElement('i'); h.textContent = '💜'; h.style.cssText = `--x:${Math.random() * 120 - 80}px;--r:${Math.random() * 60 - 30}deg;animation-delay:${i * 70}ms`; h.addEventListener('animationend', () => h.remove()); $('#fly').append(h); }
  });
}

// Podgląd (GitHub Pages albo własny komputer): formularze pokazują wynik, ale niczego nie wysyłają
const preview = !location.hostname || /github\.io$|localhost|^127\./.test(location.hostname);
const post = async (url, data) => { const r = await fetch(url, {method: 'POST', body: data}); let j = {}; try { j = await r.json(); } catch {} if (!r.ok) throw j.error || 'fail'; return j; };

if ($('#join')) {
  // Przykład kolejki: rząd to 10 osób, zaproszony znajomy przesuwa o jeden rząd
  const dots = $('#dots'), spot = (el, n) => { el.style.left = (n % 10) * 10.3 + '%'; el.style.top = Math.floor(n / 10) * 17 + '%'; };
  let line = Array.from({length: 60}, (_, i) => { const d = document.createElement('i'); if (i === 57) d.className = 'me'; dots.append(d); spot(d, i); return d; });
  $('#invite').addEventListener('click', () => { const me = $('#dots .me'), at = line.indexOf(me), to = at < 10 ? 57 : at - 10; line.splice(at, 1); line.splice(to, 0, me); line.forEach(spot); roll($('#qnum'), to + 1, String); });
  $('#qnum').dataset.n = 58;

  const form = $('#join'), out = $('#wout'), api = form.dataset.api, q = new URLSearchParams(location.search);
  const say = (s, extra = '') => { out.textContent = s; if (extra) out.append(extra); };
  const err = k => say(T[k] || T.fail);
  const ref = /^[a-z0-9]{8}$/.test(q.get('ref') || '') ? q.get('ref') : null; if (ref) { store.set('pensa-ref', ref); say(T.invited); }
  const mine = d => {
    form.hidden = true; $('#mine').hidden = false; roll($('#mplace'), d.place, num); $('#mfriends').textContent = `${T.friends} ${d.friends}`;
    const link = d.link || location.origin + location.pathname + '?ref=' + d.code, u = encodeURIComponent(link), s = encodeURIComponent(T.share); $('#mlink').value = link;
    $('#mshare').innerHTML = [['WhatsApp', `https://wa.me/?text=${s}%20${u}`], ['Telegram', `https://t.me/share/url?url=${u}&text=${s}`], ['X', `https://x.com/intent/post?url=${u}&text=${s}`], ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`]].map(([n, h]) => `<a href="${h}" target="_blank" rel="noopener">${n}</a>`).join('');
  };
  $('#mcopy').addEventListener('click', async () => { const i = $('#mlink'); i.select(); try { await navigator.clipboard.writeText(i.value); } catch { document.execCommand('copy'); } say(T.copied); });
  const body = o => { const f = new FormData(); for (const k in o) f.append(k, o[k]); f.append('lang', lang); return f; };
  form.addEventListener('submit', async e => {
    e.preventDefault(); const m = $('#wmail');
    if (!m.value || !m.checkValidity()) { err('badMail'); m.focus(); return; }
    if (!$('#wok').checked) { err('noOk'); $('#wok').focus(); return; }
    if (preview) { mine({place: 248, friends: 0, link: 'https://example.com/?ref=ab12cd34'}); return say(T.demoWait); }
    const b = form.querySelector('.btn'); b.disabled = true;
    try { await post(api, body({do: 'join', email: m.value, website: form.website.value, ref: store.get('pensa-ref') || ''})); form.hidden = true; say(T.check); } catch (x) { err(x); }
    b.disabled = false;
  });
  // Linki z e-maila: ?confirm=, ?me= i ?leave=. Zmiana dopiero po kliknięciu, bo programy pocztowe same otwierają linki.
  const ask = (text, label, run) => { form.hidden = true; $('#mine').hidden = true; const box = document.createElement('span'), b = document.createElement('button'); box.className = 'ask'; b.className = 'btn ink'; b.textContent = label; b.type = 'button'; box.append(text, b); out.replaceChildren(box); b.addEventListener('click', async () => { b.disabled = true; try { await run(); } catch (x) { err(x); } }); };
  const status = async t => { const d = await post(api, body({do: 'status', token: t})); mine(d); store.set('pensa-me', t); };
  const c = q.get('confirm'), l = q.get('leave'), me = q.get('me') || store.get('pensa-me');
  if (!preview) {
    if (c || l || q.get('me')) history.replaceState(null, '', location.pathname + '#waitlist');
    if (c) ask(T.confirmQ, T.confirmB, async () => { const d = await post(api, body({do: 'confirm', token: c})); store.set('pensa-me', d.token); mine(d); say(T.in); });
    else if (l) ask(T.leaveQ, T.leaveB, async () => { await post(api, body({do: 'leave', token: l})); store.set('pensa-me', null); say(T.gone); });
    else if (me) status(me).catch(x => { if (x === 'bad') store.set('pensa-me', null); });
    if (c || l || q.get('me')) $('#waitlist').scrollIntoView();
  }
}

if ($('#contact')) {
  const f = $('#contact'), out = $('#cout');
  f.addEventListener('submit', async e => {
    e.preventDefault(); const say = k => { out.textContent = T[k] || T.fail; };
    if (!$('#email').value || !$('#email').checkValidity()) { say('badMail'); $('#email').focus(); return; }
    if (!$('#msg').value.trim()) { say('noMsg'); $('#msg').focus(); return; }
    if (!$('#cok').checked) { say('noOk'); $('#cok').focus(); return; }
    if (preview) return say('demo');
    const d = new FormData(f); d.append('lang', lang);
    try { await post(f.dataset.api, d); f.reset(); say('sent'); } catch (x) { say(x); }
  });
}
}
