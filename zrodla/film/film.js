// Film produktowy: render(t) rysuje dokładnie jedną klatkę dla czasu t w sekundach.
const T = {
  en: {a1: 'Paid, €7', b2: 'Flight to Lisbon', b3: 'Paid, €148', c1: 'I want it!', a: 'One account. One card.', b: 'Pack once. Pay once.', b1: 'Booked, €312 held', c: 'See it live. Buy it live.', got: 'Bought!', vase: 'Luna vase, €48', d: 'Out of euros? Crypto steps in', e: 'Travel, live shopping and money in one place', e2: 'Join the waitlist', note: 'Sample data', law: 'In preparation. Services start only once licences are granted. Crypto-assets can lose all their value.'},
  pl: {a1: 'Zapłacono 7 €', b2: 'Lot do Lizbony', b3: 'Zapłacono 148 €', c1: 'Chcę to!', a: 'Jedno konto. Jedna karta.', b: 'Spakuj się i jedź', b1: 'Rezerwacja, blokada 312 €', c: 'Widzisz na\u00a0żywo, kupujesz na\u00a0żywo', got: 'Kupione!', vase: 'Wazon Luna, 48 €', d: 'Brakuje euro? Krypto dokłada resztę', e: 'Podróże, zakupy na żywo i pieniądze w jednym miejscu', e2: 'Zapisz się na listę', note: 'Dane przykładowe', law: 'W przygotowaniu. Usługi ruszą dopiero po uzyskaniu licencji. Kryptoaktywa mogą stracić całą wartość.'},
  lv: {a1: 'Samaksāts 7 €', b2: 'Lidojums uz Lisabonu', b3: 'Samaksāts 148 €', c1: 'Gribu to!', a: 'Viens konts. Viena karte.', b: 'Sakravājies un brauc', b1: 'Rezervēts, bloķēti 312 €', c: 'Redzi tiešraidē, pērc tiešraidē', got: 'Nopirkts!', vase: 'Vāze Luna, 48 €', d: 'Pietrūkst eiro? Palīdz kripto', e: 'Ceļojumi, pirkumi tiešraidē un nauda vienuviet', e2: 'Pieteikties rindā', note: 'Datu paraugi', law: 'Sagatavošanā. Pakalpojumi sāksies tikai pēc licenču saņemšanas. Kriptoaktīvi var zaudēt visu vērtību.'}
};
const Q = new URLSearchParams(location.search), LG = T[Q.get('l')] ? Q.get('l') : 'en', L = T[LG], tall = Q.get('f') === 'tall', IMG = Q.get('img') || '../3d/gotowe/';
const HERO = Q.get('k') === 'hero'; // wersja na sam początek strony: miejsce na menu u góry i przycisk na dole
document.documentElement.classList.toggle('tall', tall); document.documentElement.classList.toggle('hero', HERO); document.documentElement.dataset.l = LG;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const eur = n => LG === 'en' ? '€' + n : n + '\u00a0€';
$$('[data-k]').forEach(e => { e.textContent = L[e.dataset.k].replace(/(^| )([aiouwzAIOUWZ]) /g, LG === 'pl' ? '$1$2\u00a0' : '$1$2 '); });
$$('h2').forEach(h => { h.innerHTML = h.textContent.split(' ').map(w => `<span><i>${w}</i></span>`).join(' ').replace(/([?.])<\/i><\/span> /g, '$1</i></span><br>'); });
$$('.bg').forEach(i => { i.src = IMG + i.dataset.p + (tall ? '_m' : '') + '.png'; });
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, seg = (t, a, d) => cl((t - a) / d);
const out = k => 1 - (1 - k) ** 4, inn = k => k * k * k, io = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
const W = tall ? 1080 : 1920, H = tall ? 1920 : 1080, css = (e, o) => Object.assign((typeof e === 'string' ? $(e) : e).style, o);
const N = 58, spin = Array.from({length: N}, (_, i) => { const m = new Image(); m.src = `${IMG}karta_g/${String(38 + i).padStart(3, '0')}.png`; return m; });
// Animacje 3D: klatki 30 kl./s rysowane na płótnie, na końcu przejście w kadr o pełnej rozdzielczości
const RUCH = {walizka: 56, studio: 58, monety: 154}, seq = {};
$$('.bg').forEach(b => { const n = b.dataset.p, k = n + (tall ? '_m' : ''), c = document.createElement('canvas'); c.className = 'bg'; c.width = tall ? 1080 : 1920; c.height = tall ? 2160 : 1080; b.after(c); seq[n] = {c, x: c.getContext('2d'), f: -1, im: Array.from({length: RUCH[n]}, (_, i) => { const m = new Image(); m.src = `${IMG}ruch/${k}/${String(i).padStart(3, '0')}.jpg`; return m; })}; });
const ruch = (n, s) => { const q = seq[n], f = cl(Math.floor(s * 30 + 1e-6), 0, RUCH[n] - 1), m = q.im[f]; if (f !== q.f && m.naturalWidth) { q.x.drawImage(m, 0, 0, q.c.width, q.c.height); q.f = f; } q.c.style.opacity = 1 - seg(s, RUCH[n] / 30, .3); };
const spark = Array.from({length: 26}, (_, i) => { const d = document.createElement('i'); d.className = 'sp'; $('#s4').append(d); return d; });
const hearts = Array.from({length: 12}, (_, i) => { const d = document.createElement('i'); d.className = 'h'; d.innerHTML = `<svg viewBox="0 0 24 24" width="${54 + i % 3 * 18}"><path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z" fill="${['#5b1cf0', '#fff', '#e14dff'][i % 3]}"/></svg>`; $('#hs').append(d); return d; });
const cv = $('#c'), gl = cv.getContext('webgl', {alpha: false, preserveDrawingBuffer: true}); cv.width = W / 2; cv.height = H / 2; gl.viewport(0, 0, W / 2, H / 2);
const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t,g;
vec3 ramp(float k){vec3 a=vec3(.80,.18,.97),b=vec3(.46,.15,1.),c=vec3(.20,.20,1.),d=vec3(.10,.82,1.);return k<.34?mix(a,b,k/.34):k<.66?mix(b,c,(k-.34)/.32):mix(c,d,(k-.66)/.34);}
void main(){vec2 u=gl_FragCoord.xy/r;float x=u.x;float mid=.42+(x-.5)*.42+.11*sin(x*3.1+t*.42)+.045*sin(x*6.7-t*.5);float fan=.03+.24*pow(abs(sin(x*2.3+t*.3+.5)),1.5);
vec3 col=vec3(.027,.012,.122);col+=vec3(.20,.02,.62)*exp(-3.2*length((u-vec2(1.,1.))*vec2(1.5,1.)));col+=vec3(.20,.02,.60)*exp(-3.6*length(u*vec2(1.7,1.)));
vec3 s=vec3(0.);for(int i=0;i<24;i++){float f=float(i)/23.,y=mid+(f-.5)*fan*1.7+.016*sin(x*8.+f*6.+t*.8);float d=abs(u.y-y)*r.y;s+=ramp(clamp(x*.85+f*.4-.12,0.,1.))*(.30/(d*d*.55+1.)+.030/(d*.07+1.));}
s+=ramp(clamp(x,0.,1.))*.13*smoothstep(1.,.0,abs(u.y-mid)/(fan*.9));col+=s*g;col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(col,1.);}`));
gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = n => gl.getUniformLocation(pr, n); gl.uniform2f(U('r'), W / 2, H / 2);


const CUT = [0, 2.4, 7.2, 12, 16.8, 21.6, 26.4];
const words = (h, t, a) => [...h.querySelectorAll('i')].forEach((w, i) => { const k = out(seg(t, a + i * .09, .9)); w.style.transform = `translateY(${(1 - k) * 155}%) rotate(${(1 - k) * 6}deg)`; });
window.render = t => {
  ruch('walizka', t - 7.0); ruch('studio', t - 11.8); ruch('monety', t - 16.6);
  { const g = t < 3 ? seg(t, .75, 1.1) : seg(t, 22.5, 1.3); $$('.shine').forEach(e => { e.style.backgroundPosition = `${130 - 160 * io(g)}% 0`; }); }
  gl.uniform1f(U('t'), 14 + t * 1.3); gl.uniform1f(U('g'), t < 3 ? lerp(.1, 1.1, out(seg(t, .2, 1.4))) : 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
  // Kolejna scena wjeżdża od dołu jako zaokrąglony panel, tak jak sekcje na stronie
  $$('.sc').forEach((s, i) => {
    const a = CUT[i] - (i ? .35 : 0), k = i && i < 5 ? io(seg(t, a, .85)) : 1;
    s.style.visibility = t >= a && t < (CUT[i + 1] + .6) ? 'visible' : 'hidden'; s.style.zIndex = i;
    s.style.clipPath = k < 1 ? `inset(${(1 - k) * 100}% ${(1 - k) * 9}% 0 round ${(1 - k) * 90}px)` : 'none';
    if (i === 5) s.style.opacity = seg(t, a, .3);
    s.querySelectorAll('.bg').forEach(b => { b.style.transform = `translateY(${(1 - k) * 8}%) scale(${1.055 - .05 * io(seg(t, a, 5.6))})`; });
  });
  if (t > 21.25) $('#s4').style.opacity = 1 - seg(t, 21.3, .5); else $('#s4').style.opacity = 1;
  { const k = out(seg(t, .15, 1)); css('#l0', {opacity: k, transform: `scale(${lerp(.72, 1, k) + t * .02 + inn(seg(t, 1.95, .5)) * .12})`}); }
  { const s = t - 2.05; words($('#s1 h2'), t, 2.3); const n = Math.min(N - 1, Math.max(0, Math.floor(s * 30))), m = spin[n]; if (m.naturalWidth && $('#spin').dataset.n != n) { $('#spin').src = m.src; $('#spin').dataset.n = n; }
    const k = out(seg(s, 0, 1.6)); css('#spin', {transform: `translateY(${(1 - k) * 260 + Math.sin(s * 1.4) * 12}px) scale(${lerp(.55, 1, k) + s * .012}) rotate(${Math.sin(s * 1.1) * 1.4}deg)`});
    const q = back(seg(s, 2.75, .6)); css('#t0', {left: (tall ? (HERO ? 118 : 90) : 1090) + 'px', top: (tall ? 1380 : HERO ? 700 : 800) + 'px', opacity: seg(s, 2.75, .12), transform: `translateY(${(1 - q) * 80 + Math.sin(t * 1.6) * 5}px) scale(${lerp(.8, 1, q)})`});
    $$('#s1 .ring').forEach((e, i) => { const g = seg(s, 2.2 + i * .22, 1.15); css(e, {left: (tall ? 880 : 1690) + 'px', top: (tall ? 1010 : 330) + 'px', opacity: g > 0 && g < 1 ? .75 * (1 - g) : 0, transform: `translate(-50%,-50%) scale(${.15 + out(g) * 1.5})`}); }); }
  { const s = t - 7.2; words($('#s2 h2'), t, 7.35); const k = back(seg(s, 1.7, .7)); css('#t1', {left: (tall ? 90 : 1010) + 'px', top: (tall ? 760 : HERO ? 262 : 170) + 'px', opacity: seg(s, 1.7, .15), transform: `translateY(${(1 - k) * 90 + Math.sin(t * 1.5) * 6}px) scale(${lerp(.8, 1, k)})`}); const k3 = back(seg(s, 2.7, .7)); css('#t3', {left: (tall ? (HERO ? 380 : 420) : 1230) + 'px', top: (tall ? 960 : HERO ? 566 : 600) + 'px', opacity: seg(s, 2.7, .15), transform: `translateY(${(1 - k3) * 90 + Math.sin(t * 1.5 + 2) * 6}px) scale(${lerp(.8, 1, k3)})`});
    const g = io(seg(s, .5, 2.6)), P = $('#path'), n = P.getTotalLength(), o = P.getPointAtLength(g * n), o2 = P.getPointAtLength(Math.min(n, g * n + 2)); $('#cut').setAttribute('width', o.x); css('#air', {opacity: seg(s, .5, .3) * (1 - seg(s, 3.6, .7))}); $('#jet').setAttribute('transform', `translate(${o.x} ${o.y}) rotate(${Math.atan2(o2.y - o.y, o2.x - o.x) * 57.3 + 90}) scale(3.1)`); }
  { const s = t - 12; words($('#s3 h2'), t, 12.15); $$('.say').forEach((e, i) => { const q = back(seg(s, 1.5 + i * .5, .5)); css(e, {left: (tall ? 118 : 1020) + 'px', top: (tall ? 1130 : 520) + i * (tall ? 96 : 92) + 'px', opacity: seg(s, 1.5 + i * .5, .12), transform: `translateY(${(1 - q) * 50}px) scale(${lerp(.7, 1, q)})`, transformOrigin: '0 100%'}); });
    { const g = seg(s, 1.75, .7); css('#tap', {left: (tall ? 757 : 1645) + 'px', top: (tall ? (HERO ? 1512 : 1582) : 775) + 'px', opacity: g > 0 && g < 1 ? 1 - g : 0, transform: `translate(-50%,-50%) scale(${.3 + out(g) * 1.6})`}); } const k = back(seg(s, 2.1, .6)); css('#t2', {left: (tall ? 90 : HERO ? 1210 : 116) + 'px', top: (tall ? 800 : HERO ? 690 : 862) + 'px', opacity: seg(s, 2.1, .12), transform: `translateY(${(1 - k) * 90}px) scale(${lerp(.8, 1, k)})`, transformOrigin: '0 100%'});
    hearts.forEach((h, i) => { const q = (s - .9 - i * .24) / 1.9, on = q > 0 && q < 1; css(h, {left: (tall ? 760 : 1560) + 'px', top: (tall ? 1560 : 860) + 'px', opacity: on ? Math.sin(q * Math.PI) : 0, transform: `translate(${Math.sin(q * 6 + i * 2) * 60 + (i % 5 - 2) * 34}px,${-q * (tall ? 760 : 700)}px) rotate(${Math.sin(i + q * 4) * 18}deg) scale(${.5 + q * .7})`}); }); }
  { const s = t - 16.8; words($('#s4 h2'), t, 16.95); spark.forEach((e, i) => { const R = n => (Math.sin(i * 127.1 + n * 311.7) * 43758.5453 % 1 + 1) % 1, q = (s * (.16 + R(1) * .14) + R(2)) % 1; css(e, {left: R(3) * W + Math.sin(s + i) * 20 + 'px', top: H * (1 - q * .85) + 'px', width: 4 + R(4) * 7 + 'px', height: 4 + R(4) * 7 + 'px', opacity: Math.sin(q * Math.PI) * (.25 + .6 * Math.abs(Math.sin(s * 2 + i))) * seg(s, .3, .8)}); }); const v = Math.round(240 * io(seg(s, HERO ? 1.75 : 1, HERO ? 1.5 : 2))); css('#am', {opacity: HERO ? seg(s, 1.75, .3) : seg(s, .8, .3)}); if (HERO) css('#s4 h2', {opacity: 1 - seg(s, 1.5, .3)}); $('#am').textContent = eur(v); const e = Math.min(150, v), u = v - e; $('#q1').textContent = 'Euro ' + eur(e); $('#q2').textContent = 'USDC ' + eur(u); css('#q1', {opacity: seg(s, HERO ? 1.85 : .9, .3)}); css('#q2', {opacity: seg(v, 150, 12), transform: `scale(${lerp(.8, 1, seg(v, 150, 30))})`}); }
  { const s = t - 21.6, k = out(seg(s, 0, 1)); css('#l5', {opacity: k, transform: `scale(${lerp(.82, 1, k) + s * .006})`}); const a = out(seg(s, .5, .9)); css('#p5', {opacity: a, transform: `translateY(${(1 - a) * 50}px)`}); css('#e5', {opacity: seg(s, 1.1, .2), transform: `scale(${back(seg(s, 1.1, .6))})`}); css('.law', {opacity: seg(s, .8, .6)});
    if (HERO) { const g = io(seg(t, 24.7, 1.05)), y = (54 + $('#p5').offsetHeight) / 2; css('#l5', {transform: `translateY(${g * y}px) scale(${lerp(lerp(.82, 1, k) + s * .006, 1.005, g)})`}); if (t > 24.4) css('#p5', {opacity: 1 - seg(t, 24.4, .4)}); } }
  css('.note', {opacity: t > 7.6 && t < 21 ? .8 : 0, zIndex: 9, color: t > 16.7 ? '#fff' : '#0b0714'});
};
const okImg = m => m.decode().catch(() => {});
window.ready = Promise.all([document.fonts.load('800 90px M', 'aą'), document.fonts.load('600 30px S', 'aą'), ...$$('img[src]').map(okImg), ...spin.map(okImg), ...Object.values(seq).flatMap(q => q.im.map(m => m.complete ? 0 : new Promise(r => { m.onload = m.onerror = r; })))]).then(() => { render(0); return true; });
