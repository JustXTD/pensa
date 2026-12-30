{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, lang = root.lang, T = JSON.parse($('#ui').textContent);
const NB = '\u00a0', loc = {en: 'en-IE', pl: 'pl-PL', lv: 'lv-LV', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it-IT'}[lang];
// Kwoty: €1,840 po angielsku, 1 840 € po polsku, łotewsku i francusku, 1.840 € po niemiecku, hiszpańsku i włosku
const fmt = (n, o) => new Intl.NumberFormat(loc, {useGrouping: 'always', ...o}).format(n).replace(/\u202f/g, NB);
const num = n => fmt(n, {maximumFractionDigits: 0});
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
const folds = $$('.has').map(b => [b, b.querySelector('button')]), setMore = (one, on) => folds.forEach(([b, m]) => { const v = b === one && on; b.classList.toggle('open', v); m.setAttribute('aria-expanded', v); });
folds.forEach(([b, m]) => { m.addEventListener('click', () => setMore(b, !b.classList.contains('open'))); b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') setMore(); }); b.addEventListener('focusout', e => { if (!b.contains(e.relatedTarget)) setMore(); }); });
addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); setMore(); langBox.open = false; } });
addEventListener('click', e => { if (!langBox.contains(e.target)) langBox.open = false; if (!folds.some(([b]) => b.contains(e.target))) setMore(); });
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
  const f = (n, d) => fmt(n, {maximumFractionDigits: d, minimumFractionDigits: d === 2 ? 2 : 0});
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

// Kula Pensa AI: rysowana na żywo na karcie graficznej, umie rozlać się w panel. Bez WebGL albo na słabym sprzęcie zostaje obrazek
const ORB = `precision highp float;uniform vec2 s,m,h;uniform float t,e,c,u,d;vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453)*2.-1.;}float n3(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+1.),f-1.),u.x),u.y),u.z);}void main(){vec2 p=(gl_FragCoord.xy-.5*s)/u;float fl=clamp((1.-c)/.7,0.,1.);vec2 v=abs(p)-h+c;float sd=length(max(v,0.))+min(max(v.x,v.y),0.)-c;vec2 dr=p/max(length(p),.001);float w=n3(vec3(dr*1.15,t*.55))*(.042+.076*e)+n3(vec3(dr*2.2,t*.9+4.))*(.006+.04*e);sd-=w*(1.-.72*fl);float px=1.6/u;float a=1.-smoothstep(-px,px,sd);vec3 k0=vec3(0);if(a>0.){float q=clamp(1.+sd/c,0.,1.),z=sqrt(max(0.,1.-q*q));vec2 gr=max(v.x,v.y)>0.?sign(p)*normalize(max(v,0.)+1e-5):(v.x>v.y?vec2(sign(p.x),0.):vec2(0.,sign(p.y)));vec3 n=normalize(vec3(gr*q,z+.0001));vec3 k=vec3(p,z);k.xy+=m*.35;vec3 g=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*k*.66+vec3(t*.05+5.3,t*.12+2.1,t*.09);vec3 v=vec3(n3(g+3.),n3(g+7.7),n3(g+13.1));vec3 y=vec3(n3(g+v*1.7+1.7),n3(g+v*1.7+9.2),0.);float f=dot(k,normalize(vec3(.35,.85,.3)))*.55+v.x*1.5+y.x*1.25,b=dot(k,normalize(vec3(-.8,.25,.4)))*.45+v.y*1.4+y.y*1.2;vec3 vio=vec3(.26,.07,.93),mag=vec3(.86,.27,1.),sky=vec3(.08,.66,1.),dp=vec3(.055,.02,.30),pk=vec3(1.,.70,1.);k0=mix(dp,vio,smoothstep(-.62,.16,f));k0=mix(k0,mag,smoothstep(.02,.72,b)*.95);k0=mix(k0,sky,smoothstep(.0,.74,-b+.35*f)*.95);float fo=f*2.3+b*1.1+t*.10,u=fract(fo);float ss=smoothstep(0.,.62,u)*(1.-smoothstep(.90,1.,u));k0*=.62+.58*ss;float ln=exp(-pow((u-.84)*9.,2.));k0+=ln*mix(sky,pk,smoothstep(-.35,.35,b))*(.42+.4*e);k0=mix(k0,k0*k0*1.15,.18);k0=mix(k0,vec3(.045,.022,.13)+k0*.13,d*smoothstep(1.04,mix(.30,.62,fl),q));float fr=pow(1.-z,2.6);k0=mix(k0,k0*.55,smoothstep(.55,.95,q)*.55*(1.-fl));k0+=fr*mix(vec3(.45,.35,1.),vec3(.45,.9,1.),.5+.5*n.y)*1.15;vec3 l=normalize(vec3(-.45+m.x*.3,.62+m.y*.3,.65));k0+=pow(max(dot(reflect(-l,n),vec3(0,0,1)),0.),46.)*.6*(1.-.7*d);k0+=smoothstep(.62,.98,dot(n,normalize(vec3(-.42,.7,.52))))*vec3(.5,.42,.75)*.3;k0+=smoothstep(.72,1.,dot(n,normalize(vec3(.55,-.72,.35))))*vec3(.08,.66,1.)*.55;k0+=e*.05;}float o=max(0.,sd);vec3 gc=mix(vec3(.36,.11,.94),mix(vec3(.88,.3,1.),vec3(.1,.72,1.),.5+.5*sin(atan(p.y,p.x)+t*.4)),.45);float gl=exp(-o*4.2)*(.44+.28*e)*(1.-smoothstep(.12,.6,o))*(1.-a);k0=min(k0,1.);gl_FragColor=vec4(k0*a+gc*gl,a+gl);}`;
const core = (cv, shell) => {
  let gl, u, raf = 0, near = false, last = 0, phase = 2, e = 0, dim = 0, k = 1, slow = 0, frames = 0, dead = false; const m = [0, 0], aim = [0, 0];
  // Cel: połowa szerokości, połowa wysokości i promień rogu w pikselach. Kształt goni go sprężyście
  const o = {e: 0, dim: 0, r: 150, to: [150, 150, 150]}, now3 = [150, 150, 150], vel = [0, 0, 0];
  const init = () => {
    gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false}); if (!gl) return false;
    const pr = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, ORB]]) { const sh = gl.createShader(ty); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    u = Object.fromEntries([...'stemhcud'].map(n => [n, gl.getUniformLocation(pr, n)])); return true;
  };
  const off = () => { dead = true; cancelAnimationFrame(raf); raf = 0; cv.classList.remove('on'); };
  const draw = now => {
    raf = 0; const gap = now - last, dt = Math.min(.05, gap / 1000 || 0); last = now;
    if (calm()) { o.to.forEach((v, i) => { now3[i] = v; vel[i] = 0; }); dim = o.dim; e = 0; }
    else {
      for (let n = 0; n < 4; n++) o.to.forEach((v, i) => { vel[i] += ((v - now3[i]) * 46 - vel[i] * 10.5) * dt / 4; now3[i] += vel[i] * dt / 4; });
      e += (o.e - e) * Math.min(1, dt * 4); dim += (o.dim - dim) * Math.min(1, dt * 6); phase += dt * (.5 + 2.1 * e); m.forEach((v, i) => { m[i] += (aim[i] - v) * Math.min(1, dt * 3); });
    }
    const W = cv.clientWidth, H = cv.clientHeight, q = Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(1300000 / (W * H))) * k, w = Math.round(W * q), h = Math.round(H * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const hx = Math.max(30, now3[0]), hy = Math.max(30, now3[1]), c = Math.max(16, Math.min(now3[2], hx, hy));
    gl.viewport(0, 0, w, h); gl.uniform2f(u.s, w, h); gl.uniform2f(u.h, hx / o.r, hy / o.r); gl.uniform1f(u.c, c / o.r); gl.uniform1f(u.u, o.r * q); gl.uniform1f(u.d, dim); gl.uniform1f(u.t, phase); gl.uniform1f(u.e, e); gl.uniform2f(u.m, ...m); gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add('on');
    // Gdy klatki trwają za długo, najpierw maleje rozdzielczość, a w ostateczności zostaje obrazek
    if (++frames > 10 && gap < 1000) { slow += gap > 45 ? 1 : -.5; if (slow < 0) slow = 0; if (slow > 24) { slow = 0; k *= .62; if (k < .3) return off(); } }
    if (near && !calm()) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (dead || raf || !near || document.hidden) return; if (!gl && !init()) return off(); last = performance.now(); frames = 0; raf = requestAnimationFrame(draw); };
  o.set = (w, h, c, d) => { o.to = [w / 2, h / 2, c]; o.dim = d; shell.style.cssText = `width:${w}px;height:${h}px;border-radius:${c}px;--dim:${d}`; go(); };
  new IntersectionObserver(([x]) => { near = x.isIntersecting; if (near) go(); else { cancelAnimationFrame(raf); raf = 0; } }, {rootMargin: '10% 0px'}).observe(cv);
  cv.addEventListener('webglcontextlost', off); document.addEventListener('visibilitychange', go); still.addEventListener('click', go);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', p => { if (!near) return; const r = cv.getBoundingClientRect(); aim[0] = Math.max(-1, Math.min(1, (p.clientX - r.left - r.width / 2) / r.width)); aim[1] = Math.max(-1, Math.min(1, -(p.clientY - r.top - r.height / 2) / r.height)); }, {passive: true});
  return o;
};
$$('.mind').forEach(box => {
  const field = box.querySelector('.field'), orb = core(box.querySelector('.core'), box.querySelector('.shell')), asks = [...box.querySelectorAll('.asks button')], type = box.querySelector('.type'), line = type.querySelector('p');
  const flows = [...box.querySelectorAll('.talkflow')].map(f => ({el: f, faces: [...f.children], auto: f.dataset.auto.split(',').map(Number), sel: []}));
  let at = 0, face = 0, self = true, seen = false, hover = false, id = 0;
  const cash = n => box.dataset.eur.replace('0', n), wait = ms => new Promise(r => setTimeout(r, ms));
  // Czeka, ale nie przełącza niczego, gdy ktoś trzyma kursor na panelu i czyta
  const hold = async ms => { await wait(ms); while (hover && self) await wait(150); };
  const size = () => {
    const el = flows[at].faces[face]; if (el.offsetHeight + 14 > field.clientHeight) field.style.height = el.offsetHeight + 14 + 'px';
    const r = Math.min(field.clientHeight * .43, field.clientWidth * .46); orb.r = r;
    if (!face) orb.set(r * 2, r * 2, r, 0); else orb.set(el.offsetWidth, el.offsetHeight, matchMedia('(max-width:760px)').matches ? 34 : 48, 1);
  };
  // Pole ma od razu wysokość najwyższej planszy, żeby strona nie skakała
  const fit = () => { field.style.height = ''; const need = Math.max(...flows.flatMap(f => f.faces.map(x => x.offsetHeight))) + 14; if (need > field.clientHeight) field.style.height = need + 'px'; size(); };
  const show = n => { face = n; flows.forEach((f, i) => f.faces.forEach((x, k) => x.classList.toggle('on', i === at && k === n))); size(); };
  const fill = (f = flows[at]) => {
    const asked = f.faces[0].textContent, opts = f.faces.slice(1, -1).map(x => [...x.querySelectorAll('.answ button')]);
    f.faces.slice(1).forEach((x, n) => { x.querySelector('.trail').replaceChildren(...[asked, ...opts.slice(0, n).map((o, i) => o[f.sel[i] ?? f.auto[i]].querySelector('b').textContent)].map(v => { const s = document.createElement('span'); s.textContent = v; return s; })); });
    const end = f.faces.at(-1), val = i => f.sel[i] ?? f.auto[i]; let all = 0;
    end.querySelectorAll('[data-if]').forEach(x => { const [i, v] = x.dataset.if.split(':'); x.hidden = val(+i) !== +v; });
    end.querySelectorAll('[data-sum]').forEach(x => { const n = Object.entries(JSON.parse(x.dataset.sum)).reduce((a, [i, v]) => a + v[val(+i)], 0); all += n; x.textContent = cash(n); });
    end.querySelectorAll('[data-all]').forEach(x => { x.textContent = cash(all); }); end.querySelectorAll('[data-left]').forEach(x => { x.textContent = cash(x.dataset.left - all); });
  };
  const mark = (n, v) => { const b = [...flows[at].faces[n].querySelectorAll('.answ button')]; b.forEach((x, k) => x.classList.toggle('hit', k === v)); };
  const next = async (n, v, me, slow) => { flows[at].sel[n - 1] = v; mark(n, v); orb.e = .55; await wait(calm() ? 0 : slow ? 1100 : 480); if (me !== id) return false; fill(); show(n + 1); orb.e = .1; return true; };
  const run = async (n, from = 0) => {
    const me = ++id, f = flows[n], ok = () => me === id; at = n; asks.forEach((x, k) => x.setAttribute('aria-pressed', k === n));
    f.sel = []; f.faces.slice(1, -1).forEach(x => x.querySelectorAll('.hit').forEach(y => y.classList.remove('hit'))); fill();
    const text = f.faces[0].textContent; f.faces[0].classList.remove('fly'); type.classList.remove('busy', 'send');
    if (calm()) { line.textContent = text; show(1); return; }
    if (!from) {
      show(0); orb.e = .15; line.textContent = ''; type.classList.add('busy'); await wait(1000); if (!ok()) return;
      for (let i = 1; i <= text.length; i++) { line.textContent = text.slice(0, i); await wait(78); if (!ok()) return; }
      await wait(900); if (!ok()) return; type.classList.add('send'); await wait(320); if (!ok()) return;
      line.textContent = ''; type.classList.remove('busy', 'send'); f.faces[0].classList.add('fly'); await wait(1150); if (!ok()) return; orb.e = 1; await wait(1500); if (!ok()) return;
    }
    show(1); orb.e = .1;
    for (let i = 1; i < f.faces.length - 1; i++) { await hold(i === 1 ? 4600 : 4000); if (!ok() || !self) return; if (!await next(i, f.auto[i - 1], me, true)) return; }
    await hold(10000); if (!ok() || !self || !seen) return; run((n + 1) % flows.length);
  };
  flows.forEach((f, n) => {
    f.faces.slice(1, -1).forEach((x, i) => x.querySelectorAll('.answ button').forEach((b, v) => b.addEventListener('click', async () => { self = false; if (await next(i + 1, v, ++id)) f.faces[i + 2].querySelector('h3').focus({preventScroll: true}); })));
    f.el.querySelector('.redo').addEventListener('click', () => { self = false; run(n, 1); f.faces[1].querySelector('h3').focus({preventScroll: true}); });
  });
  asks.forEach((x, n) => x.addEventListener('click', () => { self = true; run(n); type.focus({preventScroll: true}); }));
  field.addEventListener('pointerover', e => { hover = e.pointerType === 'mouse' && !!e.target.closest('.face:not(.puts)'); }); field.addEventListener('pointerleave', () => { hover = false; });
  let w = 0; new ResizeObserver(() => { if (w !== field.clientWidth) { w = field.clientWidth; fit(); } }).observe(field); document.fonts?.ready.then(fit);
  flows.forEach(f => fill(f)); if (calm()) show(1); else show(0);
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was && self) run(at); }, {threshold: .35}).observe(field);
  still.addEventListener('click', () => { self = !calm(); run(at); });
});

// Pensa AI: przykładowa rozmowa z gotowych odpowiedzi
if ($('#ai')) {
  const talk = $('#talk'), chips = $$('#ai .chips button'); let busy = 0;
  const down = () => talk.scrollTo({top: talk.scrollHeight, behavior: calm() ? 'instant' : 'smooth'});
  const say = key => {
    const part = $(`#ai template[${key}]`).content.cloneNode(true), [me, it] = part.children, id = ++busy, dots = document.createElement('div');
    talk.querySelectorAll('.dots').forEach(e => { e.previousElementSibling?.remove(); e.remove(); }); while (talk.children.length > 6) talk.firstChild.remove();
    dots.className = 'it dots'; dots.innerHTML = '<i></i><i></i><i></i>'; me.classList.add('new'); talk.append(me, dots); down();
    setTimeout(() => { if (id !== busy) return; it.classList.add('new'); dots.replaceWith(it); down(); }, calm() ? 0 : 1100);
  };
  chips.forEach(b => b.addEventListener('click', () => say(`data-q="${b.dataset.q}"`)));
  talk.addEventListener('click', e => { const a = e.target.closest('.alt'), r = e.target.closest('[data-r]'); if (a) a.closest('.it').classList.toggle('cheap'); if (r) say(`data-r="${r.dataset.r}"`); });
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

// Globus przelewów: lądy z kropek, łuki między miastami i świecące komety. Rysowany na karcie graficznej, a bez niej zostaje obrazek
if ($('#globe')) {
  const LAND = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAHAEAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAOABAAAAAAAAACAAAAAAAAAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAwAEAAAAAAAAADwAAAAAAAAAAAAAAAAAAADAAAAAAAAAAgB8AAAAAAAAAAAAAAAAAAAgABgAAAAAAAADwAAAAAAAAAAAAAAAAAAAABgADAAAAAAAAAPADAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAH8AAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAP8DAAAAAAAAAAAAAAAAAAB8AIACAAAAAAAAAPA/AAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAADgfwAAAAAAAAAAAAAAAAAAAP8BgAAAAAAAAAAAAP8PAAAAAAA8AAAAAAAAgAfQfwAAAAAAAAAAAAAA/w8AAAAAAPwAAAAAAAAAfuD/AQAAAAAAAAAAAAD+PwAAAAAA8A8AAAAAAADg//8fAAAAAAAAAAAAAAD/PwAAAAAA+A8AAAAAAADw//8/AAAAAAAAAAAAAAD/fwAAAAAA8D8AAAAAAADA////AAAAAAAAAAAAAADg/w8AAAAAAP8PAAAAAAAA+P//PwAAAAAAAAAAAAAA8P8HAAAAAID/BwAAAAAAAPj//z8AAAAAAAAAAAAAAMD/PwAAAAAA/n/AAAAAAADA////AQAAAAAAAAAAAAAA/v8HAAAAAOD/DxwAAAAAAPj//z8AAAAAAAAAAAAAAAD+/x8AAAAA4P8PHgAAAAAA+P//PwAAAAAAAAAAAAAAAP7/PwAAAADg/x84CAAAAACA//9/AAAAAAAAAAAAAAAA4P//BwAAAAD+/wMHAAAAAAAA//8HAAAAAAAAAAAAAAAA/P//AQAAAMD//8ADAAAAAACA//8AAAAAAAAAAAAAAAAA/v//AQAAAID//4cDAAAAAAAA/88BAAABAAAAAAAAAAAA////BwAAAAD//x8MAAAAAAAA8B8HAAgAAAAAAAAAAAAA+P//PwAAAADg//+DAQAAAAAAAPZgAAAAAAAAAAAAAAAAgP///wcAAAAA/P8/AAAAAAAAAAA8DAAAAAAAAAAAAAAAAOD///8HAAAAAP7/HwAAAAAAAAAACgQAAAAAAAAAAAAAAAD4////AwAAAAD//x8AAAAAAAAAAACAAAEAAAAAAAAAAAAA+P///w8AAAAA/v8fAAAAAAAAACAAwAAAAAAAAAAAAAAAAPD///8/AAAAAPz/PwAAAAAAAHAAAL6BAAAAAAAAAAAAAADA/////wAAAADg//8BAAAAAAAwAADiDwAAAAAAAAAAAAAAAP////8HAAAAgP//HwAAAAAAQAAIAD8UAAAAAAAAAAAAAADw////HwAAAAD4//8BAAAAAAAOTAH9gQAAAAAAAAAAAAAAAP7//y8AAAAAwP//HwAAAAAA+PsEsAcEAAAAAAAAAAAAAADA//+/AQAAAAD4//8PAAAAAAAOPgcGAAAAAAAAAAAAAAAAAPj//wMAAAAAAP///wEAAAAA4PAHAAAAAAAAAAAAAAAAAAAA/v//AAAAAADg////AAAAAAAc/AEAAAAAAAAAAAAAAAAAAMD//wcAAAAAAPz//z8AAAAA0AIfIAAAAAAAAAAAAAAAAAAA8P//AAAAAACA////DwAAAABmxAMAAAAAAAAAAAAAAAAAAAD//wcAAABwgv////8AAAAAMAMwAAAAAAAAAAAAAAAAAAAA8P8HAAAAgP//////HwAAEAAQAEEAAAAAAAAAAAAAAAAAAOj/DwAAAID//////38AAEAAAADAgQAAAAAAAAAAAAAAAADQ/h8AAAAA/v//////AwBAAcAIAAgAAAAAAAAAAAAAAAAAGPg7AAAAAP7//////wMAwABACAAGAAAAAAAAAAAAAAAAABigAAAAAAD//////x8EAOAAQDwAAAAAAAAAAAAAAAAAAAAHAAAAAADg//////8LAAA8gNAPAAAAAAAAAAAAAAAAAAD4AwAAAAAA+P////8/DwCABwD/AQYAAAAAAAAAAAAAAADgDwAAAAAAwP///////AEAPgD4BxgAAAAAAAAAAAAAAADwDwAAAAAAAP7/////8w8A+APsD0AAAAAAAAAAAAAAAAD+D1AJAAAAAP7/////+T8A/AP+AzAAAAAAAAAABAAAAIAfBsAAAAAAgP////8//h8A/4H/BAAAAAAAAAAAAAAAAPjhgAEAAAAA+P/////5/wH4H/4nAAAAAAAAAAAAAAAAwAcAAwAAAADg/////+f/D/z/+f8DAAAAAAAAAAAAAADkBwAAAAAAAOD/////+f8D/////yMAAAAAAAAAAAAAgPwBAAAAAAAA+P///z//E+D/////BQAAAAAAAAAAAAD0D4AAAAAAAOD///9//sf//////wMAAAAAAAAAAAAA9h+AAQAAAADA////f//x//////8DAAAAAAAAAAAAAP8DEAAAAAAA8f/////P//////8/AAAAAAAAAAAAAP3/QwAAAAAAgP////+///////9/AAAAAAAAAAAAgP7/PwAAAAAA4P9/vv////////8PAAAAAAAAAAAA+P//BwAAAAAA/v9hwP///////z8QAAAAAAAAAADw//8fAAAAAAD8PwDA////////DzQAAAAAAAAAAP///w8AAAAAAP8HAPv//////3+QBwAAAAAAAAD+//8/AAAAAADgBwD7//////9/GA4AAAAAAACA////DwAAAADgA4T4//j/////i8EAAAAAAAAA/v//PwAAAADgB4D5//j/////w4AAAAAAAAAA////PwAAAADwQ+T+f/7/////HhAAAAAAAAD4////AwAAAOAPzGd8/P////8fCAAAAAAAAPz///8AAAAA+MP8gMf//////4MBAAAAAADw////EwAAAABf/sDn//////+HAAAAAAAA+P///w8AAADg7799/P////9/IgAAAAAA8P///wcAAADw//9+/v////8/AQAAAAAA/v//fxgAAID///////////8BAAAAAAD9//8fHAAAgP//////////vwAAAAAA4P///18AAAD5/////////38BAAAAAPj///0fAADo/v////////8PBAAAAOD///d/AADw+f////////8HAwAAAP7/f/8DAAAF+////////wEGABAA/v8f/gAAAMPx//////8/wAEAAvD/D/gBAAAD8///////H3AAAAP//wM/AAAwMv7//////4AAwIX//4ADAACAD////////xEA/v//Bw5gAADf////////ecD///9oAgMA+P7///////8h/v//AcMDAnj///////9f/v//34MDBzjv///////D////////fyAAAAAAAPj///////8PGBAAAADg////////B34CAAAA4GNfGv4BYED+//+B/////////////z8AeDv4AwCI/o8AADAE+AMABD4AAAD78A8ABB8MAADffwBAUAAA0PoPBgAAAIDuDwEQAADoHwAAAAD/AQAAAAYAAA==';
  const box = $('#globe'), cv = box.querySelector('canvas'), pins = [...box.querySelectorAll('.pin')], rows = [...document.querySelectorAll('.routes button')];
  const RAD = Math.PI / 180, vec = (la, lo) => [Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD), Math.cos(la * RAD) * Math.cos(lo * RAD)];
  const main = rows.map(b => { const n = b.dataset.r.split(',').map(Number); return {a: vec(n[0], n[1]), b: vec(n[2], n[3]), ll: n}; });
  // Pozostałe miasta tylko świecą w tle: Madryt, Rzym, Sztokholm, Stambuł, Dubaj, Bombaj, Sydney, São Paulo, Toronto, Meksyk, Nairobi, Kapsztad, San Francisco, Seul
  const more = [[40.4, -3.7], [41.9, 12.5], [59.3, 18.1], [41, 29], [25.2, 55.3], [19.1, 72.9], [-33.9, 151.2], [-23.5, -46.6], [43.7, -79.4], [19.4, -99.1], [-1.3, 36.8], [-33.9, 18.4], [37.8, -122.4], [37.6, 127]].map(c => vec(...c));
  const side = [[0, 8], [2, 3], [4, 10], [1, 7], [12, 9], [5, 6], [13, 12], [3, 5], [11, 1], [8, 2], [7, 11], [4, 13], [9, 0], [6, 13]].map(([a, b], n) => ({a: more[a], b: more[b], t: (n * .37) % 1.6, v: .16 + (n * 7 % 5) * .02}));
  const VS = {
    body: 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}',
    dot: `attribute vec3 p;uniform mat3 R;uniform vec2 s,c;uniform float u,z;uniform vec4 w;uniform vec3 h0,h1;varying vec3 n;varying float g;void main(){n=R*p;gl_Position=vec4((c+n.xy*u)/s*2.-1.,0,1);float d=acos(clamp(dot(p,w.xyz),-1.,1.));g=w.w>0.?exp(-pow((d-w.w)/.045,2.))*max(0.,1.-w.w/.75):0.;g+=.55*exp(-pow(acos(clamp(dot(p,h0),-1.,1.))/.1,2.))+.55*exp(-pow(acos(clamp(dot(p,h1),-1.,1.))/.1,2.));gl_PointSize=n.z<0.?0.:z*(1.+.5*min(g,1.));}`,
    arc: `attribute vec2 p;uniform mat3 R;uniform vec2 s,c;uniform float u,b,l;uniform vec3 A,B;varying vec2 k;varying vec3 q;vec3 at(float t){float o=acos(clamp(dot(A,B),-1.,1.));vec3 v=(sin((1.-t)*o)*A+sin(t*o)*B)/sin(o);return R*v*(1.+l*4.*t*(1.-t));}void main(){q=at(p.x);vec2 d=normalize(at(p.x+.004).xy-at(p.x-.004).xy+1e-6);gl_Position=vec4((c+q.xy*u+vec2(-d.y,d.x)*p.y*b)/s*2.-1.,0,1);k=p;}`
  };
  const FS = {
    body: `precision highp float;uniform vec2 s,c;uniform float u;void main(){vec2 p=(gl_FragCoord.xy-c)/u;float r=length(p);vec3 rim=mix(vec3(.88,.3,1.),vec3(.1,.73,1.),smoothstep(-.75,.75,p.x*.85-p.y*.5));if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p,z);float l=max(0.,dot(n,normalize(vec3(-.35,.62,.7))));vec3 k=mix(vec3(.045,.02,.12),vec3(.21,.07,.62),pow(l,1.5));float f=pow(1.-z,2.6);k+=rim*f*.95+rim*pow(1.-z,.9)*.12;float a=1.-smoothstep(1.-1.5/u,1.,r);float o=exp(-(r-1.)*7.)*.5;gl_FragColor=vec4(mix(rim*o,k,a),mix(o*.6,1.,a));}else{float d=r-1.,o=.42*exp(-d*13.)+.2*exp(-d*3.6);o*=smoothstep(.62,.1,d);gl_FragColor=vec4(rim*o,o*.5);}}`,
    dot: `precision highp float;uniform float m,e;varying vec3 n;varying float g;void main(){vec2 d=gl_PointCoord*2.-1.;d.y=-d.y;float r=length(n.xy);vec2 x=r>.001?n.xy/r:vec2(1,0);float a=dot(d,x)/max(n.z,.16),b=dot(d,vec2(-x.y,x.x)),l=length(vec2(a,b));if(m<.5){float o=smoothstep(1.,.72,l)*smoothstep(.02,.35,n.z);vec3 k=mix(vec3(.55,.42,1.),vec3(1.),min(g,1.));o*=.62+.38*min(g,1.);gl_FragColor=vec4(k*o,o);}else if(m<1.5){float o=(smoothstep(.36,.28,l)+.5*exp(-l*l*5.))*smoothstep(.0,.2,n.z)*e;o*=smoothstep(1.,.8,l);gl_FragColor=vec4(vec3(.95,.9,1.)*o,o*.6);}else{float f=fract(e),o=smoothstep(.09,.0,abs(l-f*.88))*(1.-f)*smoothstep(.0,.2,n.z);gl_FragColor=vec4(vec3(.55,.85,1.)*o,o*.4);}}`,
    arc: `precision highp float;uniform float f,o,y;varying vec2 k;varying vec3 q;void main(){float hid=q.z<0.?smoothstep(.985,1.01,length(q.xy)):1.;float a=abs(k.y),core=smoothstep(.2,.1,a),glow=exp(-a*a*9.);vec3 c=mix(vec3(.9,.36,1.),vec3(.2,.8,1.),k.x);float gone=smoothstep(f+.004,f-.004,k.x);float line=o*(core*.95+glow*.4)*gone*smoothstep(0.,.02,k.x);float d=f-k.x,tail=d>0.?exp(-d*y):0.;float head=tail*(core+glow*.75)*step(f,1.25)*(1.-smoothstep(1.,1.25,f));gl_FragColor=vec4((c*line+mix(c,vec3(1.),.65*tail)*head*1.25)*hid,(line+head)*.35*hid);}`
  };
  let gl, P = {}, B = {}, raf = 0, near = false, last = 0, dead = false, k = 1, slow = 0, frames = 0;
  let at = 0, clock = 0, yaw = 10, pitch = 14, vy = 0, vp = 0, free = 0, grip = null, wave = 0;
  // Widok na trasę: jej środek w poziomie, a w pionie trochę niżej, żeby łuk wznosił się ku górze
  const aim = r => { const [a, b, c, d] = r.ll; let dl = ((d - b + 540) % 360) - 180, m = r.a.map((v, i) => v + r.b[i]), n = Math.hypot(...m); const la = Math.asin(m[1] / n) / RAD, lo = Math.atan2(m[0], m[2]) / RAD; return [lo + (Math.abs(dl) > 60 ? 0 : 6), Math.max(-20, Math.min(34, la - 27))]; };
  const lift = r => .1 + .16 * Math.acos(Math.min(1, r.a[0] * r.b[0] + r.a[1] * r.b[1] + r.a[2] * r.b[2]));
  const rot = () => { const a = yaw * RAD, b = pitch * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return [ca, 0, -sa, -sa * sb, cb, -ca * sb, sa * cb, sb, ca * cb]; }; // wierszami
  const turn = (R, p) => [0, 3, 6].map(i => R[i] * p[0] + R[i + 1] * p[1] + R[i + 2] * p[2]);
  const init = () => {
    gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: true}); if (!gl) return false;
    for (const n in VS) { const pr = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, 'precision highp float;' + VS[n]], [gl.FRAGMENT_SHADER, FS[n]]]) { const sh = gl.createShader(ty); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh); } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; const u = {}; for (let i = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i--;) { const x = gl.getActiveUniform(pr, i).name; u[x] = gl.getUniformLocation(pr, x); } P[n] = {pr, u}; }
    const buf = (n, a, w) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); B[n] = {b, w, n: a.length / w}; };
    const bits = atob(LAND), dots = []; let j = 0;
    for (let la = -56, r = 0; la < 84; la += 1.3, r++) { const n = Math.round(360 / 1.3 * Math.cos(la * RAD)); for (let i = 0; i < n; i++, j++) if (bits.charCodeAt(j >> 3) >> (j & 7) & 1) dots.push(...vec(la, -180 + (i + (r % 2 ? .5 : 0)) * 360 / n)); }
    buf('tri', [-1, -1, 3, -1, -1, 3], 2); buf('land', dots, 3); buf('strip', Array.from({length: 97}, (_, i) => [i / 96, -1, i / 96, 1]).flat(), 2);
    buf('town', [...more, ...main.flatMap(r => [r.a, r.b])].flat(), 3); buf('ends', main.flatMap(r => [...r.a, ...r.b]), 3);
    gl.enableVertexAttribArray(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
  };
  const use = (n, b) => { gl.useProgram(P[n].pr); gl.bindBuffer(gl.ARRAY_BUFFER, B[b].b); gl.vertexAttribPointer(0, B[b].w, gl.FLOAT, false, 0, 0); return P[n].u; };
  const off = () => { dead = true; cancelAnimationFrame(raf); raf = 0; cv.classList.remove('on'); box.classList.add('flat'); };
  const pick = n => { at = (n + main.length) % main.length; clock = 0; wave = 0; rows.forEach((b, i) => b.setAttribute('aria-pressed', i === at)); [0, 1].forEach(i => { pins[i].firstElementChild.textContent = rows[at].dataset.c.split('|')[i]; pins[i].lastElementChild.textContent = (i ? '+' : '−') + rows[at].querySelector('b').textContent; pins[i].classList.remove('on'); }); };
  const FLY = 2.6, STAY = 3.4;
  const draw = now => {
    raf = 0; const gap = now - last, dt = Math.min(.05, gap / 1000 || 0), hush = calm(); last = now; const r = main[at], [ty, tp] = aim(r);
    if (hush) { yaw = ty; pitch = tp; clock = 1 + FLY; wave = 0; }
    else {
      if (grip) free = 2.6;
      else if (free > 0) { free -= dt; yaw += vy * dt; pitch = Math.max(-55, Math.min(55, pitch + vp * dt)); vy *= Math.exp(-dt * 2.6); vp *= Math.exp(-dt * 2.6); }
      else { clock += dt; const d = ((ty + (clock - 3) * 1.6 - yaw + 540) % 360 + 360) % 360 - 180, e = 1 - Math.exp(-dt * 1.7 * Math.min(1, .25 + clock)); yaw += d * e; pitch += (tp - pitch) * e; }
      side.forEach(x => { x.t += x.v * dt * 1.4; if (x.t > 1.7) x.t = -.15; });
      if (clock > 1 + FLY) wave += dt * .42;
      if (clock > 1 + FLY + STAY) return pick(at + 1), go();
    }
    const W = cv.clientWidth, H = cv.clientHeight, q = Math.min(Math.min(devicePixelRatio, 2), Math.sqrt(2600000 / (W * H))) * k, w = Math.round(W * q), h = Math.round(H * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const st = getComputedStyle(box), U = parseFloat(st.getPropertyValue('--r')) / 100 * W, X = parseFloat(st.getPropertyValue('--x')) / 100 * W, Y = parseFloat(st.getPropertyValue('--y')) / 100 * H, R = rot(), RT = [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
    const f = Math.max(0, Math.min(1, (clock - 1) / FLY)), fly = f * f * (3 - 2 * f), end = clock - 1 - FLY, fade = hush ? 1 : 1 - Math.max(0, Math.min(1, (end - STAY + .7) / .6));
    const std = u => { gl.uniform2f(u.s, w, h); gl.uniform2f(u.c, X * q, h - Y * q); gl.uniform1f(u.u, U * q); u.R && gl.uniformMatrix3fv(u.R, false, RT); };
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    std(use('body', 'tri')); gl.drawArrays(gl.TRIANGLES, 0, 3);
    let u = use('dot', 'land'); std(u); gl.uniform1f(u.z, U * q * .0165); gl.uniform1f(u.m, 0); gl.uniform4f(u.w, ...r.b, wave); gl.uniform3f(u.h0, ...r.a); gl.uniform3f(u.h1, ...(f >= 1 ? r.b : r.a)); gl.drawArrays(gl.POINTS, 0, B.land.n);
    u = use('arc', 'strip'); std(u); gl.uniform1f(u.b, Math.max(3.2, U * .0115) * q);
    for (const x of side) { gl.uniform3f(u.A, ...x.a); gl.uniform3f(u.B, ...x.b); gl.uniform1f(u.l, lift(x)); gl.uniform1f(u.f, hush ? 1 : Math.max(0, x.t)); gl.uniform1f(u.o, hush ? .22 : .2 * Math.min(1, Math.max(0, 1.7 - x.t) * 2.5)); gl.uniform1f(u.y, 7); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194); }
    gl.uniform1f(u.b, Math.max(6, U * .02) * q); gl.uniform3f(u.A, ...r.a); gl.uniform3f(u.B, ...r.b); gl.uniform1f(u.l, lift(r)); gl.uniform1f(u.f, f >= 1 && !hush ? 1 + Math.min(.3, end * .6) : Math.max(.0001, fly)); gl.uniform1f(u.o, clock > 1 ? fade : 0); gl.uniform1f(u.y, 5); if (clock > 1) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 194);
    u = use('dot', 'town'); std(u); gl.uniform4f(u.w, 0, 1, 0, 0); gl.uniform1f(u.m, 1); gl.uniform1f(u.z, U * q * .042); gl.uniform1f(u.e, .7); gl.drawArrays(gl.POINTS, 0, B.town.n);
    use('dot', 'ends'); gl.uniform1f(u.z, U * q * .07); gl.uniform1f(u.e, 1); gl.drawArrays(gl.POINTS, at * 2, f >= 1 ? 2 : 1);
    if (!hush) { gl.uniform1f(u.m, 2); gl.uniform1f(u.z, U * q * .2); gl.uniform1f(u.e, now / 1700); gl.drawArrays(gl.POINTS, at * 2 + (f >= 1 ? 1 : 0), 1); }
    // Podpisy przy miastach: każdy po zewnętrznej stronie trasy
    const s = [r.a, r.b].map(p => turn(R, p)), left = s[0][0] < s[1][0];
    pins.forEach((e, i) => { const wd = e.offsetWidth, L = i ? !left : left, x = X + s[i][0] * U + (L ? -wd - 14 : 14); e.classList.toggle('on', s[i][2] > .12 && (i ? f >= 1 : clock > .5) && fade > .5); e.style.transform = `translate(${Math.round(Math.max(8, Math.min(W - wd - 8, x)))}px,${Math.round(Y - s[i][1] * U + 8)}px)`; });
    cv.classList.add('on');
    if (++frames > 10 && gap < 1000) { slow += gap > 45 ? 1 : -.5; if (slow < 0) slow = 0; if (slow > 24) { slow = 0; k *= .7; if (k < .3) return off(); } }
    if (near && !hush) raf = requestAnimationFrame(draw);
  };
  const go = () => { if (dead || raf || !near || document.hidden) return; if (!gl && !init()) return off(); last = performance.now(); frames = 0; raf = requestAnimationFrame(draw); };
  rows.forEach((b, n) => b.addEventListener('click', () => { free = 0; pick(n); go(); }));
  cv.addEventListener('pointerdown', e => { if (calm() || e.button) return; grip = [e.clientX, e.clientY, performance.now()]; vy = vp = 0; cv.setPointerCapture(e.pointerId); cv.classList.add('grip'); });
  cv.addEventListener('pointermove', e => { if (!grip) return; const n = performance.now(), g = 57 / (parseFloat(getComputedStyle(box).getPropertyValue('--r')) / 100 * cv.clientWidth), dx = -(e.clientX - grip[0]) * g, dy = e.pointerType === 'touch' ? 0 : (e.clientY - grip[1]) * g, s = Math.max(.008, (n - grip[2]) / 1000); yaw += dx; pitch = Math.max(-55, Math.min(55, pitch + dy)); vy = vy * .5 + dx / s * .5; vp = vp * .5 + dy / s * .5; grip = [e.clientX, e.clientY, n]; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { grip = null; cv.classList.remove('grip'); });
  new IntersectionObserver(([x]) => { near = x.isIntersecting; if (near) go(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(box);
  cv.addEventListener('webglcontextlost', off); document.addEventListener('visibilitychange', go); addEventListener('resize', go); still.addEventListener('click', go);
  pick(0);
}

// Konto: telefon sam przechodzi przez pięć ekranów, a kliknięcie wybiera ekran
if ($('.acct')) {
  const tab = $$('.tabs button'), sc = $$('.sc'), box = $('.tabs'); let at = 0, seen = false, timer = 0;
  const show = n => { at = n; tab.forEach((b, k) => b.setAttribute('aria-pressed', k === n)); sc.forEach((e, k) => e.classList.toggle('on', k === n)); plan(); };
  const plan = () => { clearTimeout(timer); const go = seen && !calm() && !document.hidden; box.classList.toggle('run', go); if (go) timer = setTimeout(() => show((at + 1) % sc.length), 6500); };
  tab.forEach((b, n) => b.addEventListener('click', () => show(n)));
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; plan(); }, {threshold: .3}).observe($('.tel'));
  document.addEventListener('visibilitychange', plan); still.addEventListener('click', plan);
}

// Dla firm: podgląd linku do zapłaty
if ($('#linker')) {
  const what = $('#lwhat'), sum = $('#lsum'), pay = $('#lpay'), got = $('#lgot'), slip = $('.paper .slip');
  const val = () => { const n = parseFloat(sum.value.replace(/\s/g, '').replace(',', '.')); return n > 0 ? Math.min(99999, n) : 0; };
  const cash = n => fmt(n, {style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2});
  const back = () => { slip.classList.remove('paid'); pay.textContent = pay.dataset[0]; got.textContent = got.dataset[0]; got.classList.remove('is'); };
  const draw = () => { $('#lname').textContent = what.value.trim() || what.defaultValue; $('#lbig').textContent = cash(val()); pay.disabled = !val(); back(); };
  what.addEventListener('input', draw); sum.addEventListener('input', draw);
  pay.addEventListener('click', () => { if (slip.classList.contains('paid')) return back(); slip.classList.add('paid'); pay.textContent = pay.dataset[1]; got.textContent = '+' + cash(val()); got.classList.add('is'); });
}

// Pomoc: szuka w pytaniach i odpowiedziach, bez względu na wielkość liter i ogonki
if ($('#hq')) {
  const plain = s => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), q = $('#hq'), all = $$('#answers details').map(e => [e, plain(e.textContent)]), secs = $$('#answers section');
  const find = () => { const w = plain(q.value).split(/\s+/).filter(Boolean); let n = 0; all.forEach(([e, s]) => { const ok = w.every(x => s.includes(x)); e.hidden = !ok; n += ok; }); secs.forEach(e => { e.hidden = !e.querySelector('details:not([hidden])'); }); $('#h0').hidden = n > 0; $('#hn').textContent = w.length ? `${$('#hn').dataset.n} ${n}` : ''; $('#answers').classList.toggle('found', w.length > 0); };
  q.addEventListener('input', find); if (q.value) find();
}

// Media: kopiowanie opisu i kodów kolorów
$$('[data-copy]').forEach(b => { const was = b.textContent; let t = 0; b.addEventListener('click', async () => { const s = b.dataset.copy || b.previousElementSibling.textContent.replace(/\u00a0/g, ' ');
  try { await navigator.clipboard.writeText(s); } catch { const x = document.createElement('textarea'); x.value = s; x.style.cssText = 'position:fixed;opacity:0'; document.body.append(x); x.select(); document.execCommand('copy'); x.remove(); b.focus(); }
  b.textContent = b.dataset.done; clearTimeout(t); t = setTimeout(() => { b.textContent = was; }, 1600); }); });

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
