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
$$('.day').forEach(day => {
  const beats = [...day.querySelectorAll('.beat')], scr = [...day.querySelectorAll('.scr,.pane')], plate = day.querySelector('.plate'); day.classList.add('run');
  const pickBeat = n => { [beats, scr].forEach(l => l.forEach((e, k) => e.classList.toggle('on', k === n))); plate.dataset.n = n; };
  let io; const watch = () => { io?.disconnect(); const top = matchMedia('(max-width:760px)').matches ? 72 : 48; io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && pickBeat(beats.indexOf(e.target))), {rootMargin: `-${top}% 0px -${99 - top}% 0px`}); beats.forEach(b => io.observe(b)); };
  watch(); matchMedia('(max-width:760px)').addEventListener('change', watch);
});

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

// Kula Pensa AI: rysowana na żywo na karcie graficznej. Bez WebGL albo na słabym sprzęcie zostaje obrazek
const ORB = `precision highp float;uniform vec2 s;uniform float t,e;uniform vec2 m;vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453)*2.-1.;}float n3(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+1.),f-1.),u.x),u.y),u.z);}void main(){vec2 p=(gl_FragCoord.xy*2.-s)/min(s.x,s.y);float r=length(p);vec2 d=p/max(r,.001);float w=n3(vec3(d*1.15,t*.55))*(.028+.05*e)+n3(vec3(d*2.2,t*.9+4.))*(.004+.026*e);float R=.66+w;float q=r/R;float px=2.5/min(s.x,s.y);float a=1.-smoothstep(R-px,R+px,r);vec3 c=vec3(0);if(a>0.){float z=sqrt(max(0.,1.-q*q));vec3 n=normalize(vec3(p/R,z+.0001));vec3 k=n;k.xy+=m*.35;vec3 g=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*k*.66+vec3(t*.05+5.3,t*.12+2.1,t*.09);vec3 v=vec3(n3(g+3.),n3(g+7.7),n3(g+13.1));vec3 y=vec3(n3(g+v*1.7+1.7),n3(g+v*1.7+9.2),0.);float f=dot(k,normalize(vec3(.35,.85,.3)))*.55+v.x*1.5+y.x*1.25,b=dot(k,normalize(vec3(-.8,.25,.4)))*.45+v.y*1.4+y.y*1.2;vec3 vio=vec3(.26,.07,.93),mag=vec3(.86,.27,1.),sky=vec3(.08,.66,1.),dp=vec3(.055,.02,.30),pk=vec3(1.,.70,1.);c=mix(dp,vio,smoothstep(-.62,.16,f));c=mix(c,mag,smoothstep(.02,.72,b)*.95);c=mix(c,sky,smoothstep(.0,.74,-b+.35*f)*.95);float fo=f*2.3+b*1.1+t*.10,u=fract(fo);float ss=smoothstep(0.,.62,u)*(1.-smoothstep(.90,1.,u));c*=.62+.58*ss;float ln=exp(-pow((u-.84)*9.,2.));c+=ln*mix(sky,pk,smoothstep(-.35,.35,b))*(.42+.4*e);c=mix(c,c*c*1.15,.18);float fr=pow(1.-z,2.6);c=mix(c,c*.55,smoothstep(.55,.95,q)*.55);c+=fr*mix(vec3(.45,.35,1.),vec3(.45,.9,1.),.5+.5*n.y)*1.15;vec3 l=normalize(vec3(-.45+m.x*.3,.62+m.y*.3,.65));float sp=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),46.);c+=sp*.6;float sf=smoothstep(.62,.98,dot(n,normalize(vec3(-.42,.7,.52))));c+=sf*vec3(.5,.42,.75)*.30;float bl=smoothstep(.72,1.,dot(n,normalize(vec3(.55,-.72,.35))));c+=bl*sky*.55;c+=e*.06;}float o=max(0.,r-R);vec3 gc=mix(vec3(.36,.11,.94),mix(vec3(.88,.3,1.),vec3(.1,.72,1.),.5+.5*sin(atan(p.y,p.x)*1.+t*.4)),.45);float gl=exp(-o*5.2)*(.42+.28*e)*(1.-smoothstep(.72,1.,r))*(1.-a);c=min(c,1.);gl_FragColor=vec4(c*a+gc*gl,a+gl);}`;
const core = cv => {
  let gl, u, raf = 0, near = false, last = 0, phase = 2, e = 0, k = 1, slow = 0, frames = 0, dead = false; const m = [0, 0], aim = [0, 0], state = {e: 0};
  const init = () => {
    gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power'}); if (!gl) return false;
    const pr = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, ORB]]) { const sh = gl.createShader(ty); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    u = Object.fromEntries(['s', 't', 'e', 'm'].map(n => [n, gl.getUniformLocation(pr, n)])); return true;
  };
  const off = () => { dead = true; cancelAnimationFrame(raf); raf = 0; cv.classList.remove('on'); };
  const draw = now => {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0), gap = now - last; last = now;
    if (!calm()) { e += (state.e - e) * Math.min(1, dt * 3.2); phase += dt * (.55 + 2.3 * e); m.forEach((v, i) => { m[i] += (aim[i] - v) * Math.min(1, dt * 3); }); }
    const px = Math.round(Math.min(cv.clientWidth * Math.min(devicePixelRatio, 2), 1100) * k); if (cv.width !== px) cv.width = cv.height = px;
    gl.viewport(0, 0, px, px); gl.uniform2f(u.s, px, px); gl.uniform1f(u.t, phase); gl.uniform1f(u.e, e); gl.uniform2f(u.m, ...m); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on');
    // Gdy klatki trwają za długo, najpierw maleje rozdzielczość, a w ostateczności zostaje obrazek
    if (++frames > 10 && gap < 1000) { slow += gap > 45 ? 1 : -.5; if (slow < 0) slow = 0; if (slow > 24) { slow = 0; k *= .62; if (k < .3) return off(); } }
    if (near && !calm()) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (dead || raf || !near || document.hidden) return; if (!gl && !init()) return off(); last = performance.now(); frames = 0; raf = requestAnimationFrame(draw); };
  new IntersectionObserver(([x]) => { near = x.isIntersecting; if (near) go(); else { cancelAnimationFrame(raf); raf = 0; } }, {rootMargin: '10% 0px'}).observe(cv);
  cv.addEventListener('webglcontextlost', off); document.addEventListener('visibilitychange', go); still.addEventListener('click', go);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', p => { if (!near) return; const r = cv.getBoundingClientRect(); aim[0] = Math.max(-1, Math.min(1, (p.clientX - r.left - r.width / 2) / r.width)); aim[1] = Math.max(-1, Math.min(1, -(p.clientY - r.top - r.height / 2) / r.height)); }, {passive: true});
  return state;
};
$$('.mind').forEach(box => {
  const orb = core(box.querySelector('.core')), sets = [...box.querySelectorAll('.set')], b = [...box.querySelectorAll('.asks button')], line = box.querySelector('.prompt b'), words = b.map(x => x.textContent); let at = 0, auto = true, seen = false, id = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const show = n => { box.classList.toggle('open', n >= 0); sets.forEach((s, k) => s.classList.toggle('on', k === n)); };
  const run = async n => {
    const me = ++id, ok = () => me === id; at = n; b.forEach((x, k) => x.setAttribute('aria-pressed', k === n));
    if (calm()) { line.textContent = words[n]; show(n); return; }
    show(-1); orb.e = .25; box.classList.add('typing');
    for (let i = 0; i <= words[n].length; i++) { line.textContent = words[n].slice(0, i) || '\u00a0'; await wait(34); if (!ok()) return; }
    box.classList.remove('typing'); orb.e = 1; await wait(1250); if (!ok()) return;
    orb.e = .12; show(n); await wait(6200); if (!ok() || !auto || !seen) return; run((n + 1) % sets.length);
  };
  b.forEach((x, n) => x.addEventListener('click', () => { auto = false; run(n); }));
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was && auto) run(at); }, {threshold: .35}).observe(box.querySelector('.field'));
  still.addEventListener('click', () => { if (seen) run(at); else { id++; line.textContent = words[at]; show(at); } });
});

// Pensa AI: przykładowa rozmowa z gotowych odpowiedzi i trzy trasy przelewu
if ($('#ai')) {
  const talk = $('#talk'), chips = $$('#ai .chips button'); let busy = 0;
  const down = () => talk.scrollTo({top: talk.scrollHeight, behavior: calm() ? 'instant' : 'smooth'});
  chips.forEach(b => b.addEventListener('click', () => {
    const part = $(`#ai template[data-q="${b.dataset.q}"]`).content.cloneNode(true), [me, it] = part.children, id = ++busy, dots = document.createElement('div');
    talk.querySelectorAll('.dots').forEach(e => { e.previousElementSibling?.remove(); e.remove(); }); while (talk.children.length > 6) talk.firstChild.remove();
    dots.className = 'it dots'; dots.innerHTML = '<i></i><i></i><i></i>'; me.classList.add('new'); talk.append(me, dots); down();
    setTimeout(() => { if (id !== busy) return; it.classList.add('new'); dots.replaceWith(it); down(); }, calm() ? 0 : 1100);
  }));
  talk.addEventListener('click', e => { const a = e.target.closest('.alt'), r = e.target.closest('[data-r]'); if (a) a.closest('.it').classList.toggle('cheap'); if (r) $$('.pickr .seg button')[r.dataset.r - 1].click(); });
}
if ($('#route')) {
  const b = $$('.pickr .seg button'), cards = $$('.cards article'), ink = $$('.map .ink'), stops = $$('.map .stop'), cash = $('.map .cash'), to = $('.map .to'), TIME = [1000, 4200, 2600]; let at = 2, run = 0, seen = false;
  const put = p => { const e = ink[at], q = e.getPointAtLength(e.getTotalLength() * p); cash.setAttribute('transform', `translate(${q.x} ${q.y})`); e.style.strokeDashoffset = 1 - p; stops.forEach(s => s.classList.toggle('on', at === 1 && q.x >= +s.getAttribute('cx') - 6)); to.classList.toggle('on', p === 1); };
  const go = () => { const id = ++run; ink.forEach((e, n) => { e.classList.toggle('on', n === at); e.style.strokeDashoffset = 1; }); if (calm()) { put(1); return; } if (!seen) { put(0); return; } let t0 = 0; const f = t => { if (id !== run) return; t0 ||= t; const k = Math.min(1, (t - t0) / TIME[at]); put(k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); if (k < 1) requestAnimationFrame(f); else setTimeout(() => { if (id === run && seen) go(); }, 2200); }; requestAnimationFrame(f); };
  b.forEach((e, n) => e.addEventListener('click', () => { at = n; b.forEach((x, k) => x.setAttribute('aria-pressed', k === n)); cards.forEach((x, k) => x.classList.toggle('on', k === n)); go(); }));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else run++; }, {threshold: .3}).observe($('.map')); still.addEventListener('click', go); go();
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
