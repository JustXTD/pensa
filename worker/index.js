// Formularze pensapay.com: kolejka do bety (/api/waitlist) i kontakt (/api/contact). Reszta to zwykłe pliki strony.
import {mailReady, sendMail} from './smtp.js';

const HOUR = 3600e3;
const LANGS = ['en', 'pl', 'lv', 'de', 'fr', 'es', 'it'], TOPICS = ['travel', 'live', 'payments', 'media', 'investor', 'other'];
const json = (o, status = 200) => Response.json(o, {status, headers: {'cache-control': 'no-store'}});
class Stop extends Error { constructor(code, status = 400) { super(code); this.code = code; this.status = status; } }

const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
const text = (f, k, max) => { const v = f.get(k); return typeof v === 'string' ? v.trim().slice(0, max) : ''; };
const mail = f => { const m = text(f, 'email', 300).toLowerCase(); if (m.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z0-9-]{2,}$/.test(m)) throw new Stop('badMail'); return m; };
const home = (env, lang) => env.SITE + (lang === 'en' ? '/' : `/${lang}/`);

// Limit prób na godzinę. Zamiast adresu IP albo e-maila zapisujemy skrót, który znika przy najbliższym sprzątaniu
async function limit(env, what, who, max) {
  const now = Date.now(), slot = Math.floor(now / HOUR);
  const sum = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${what}|${who}|${slot}`));
  const key = btoa(String.fromCharCode(...new Uint8Array(sum)));
  const {n} = await env.DB.prepare('INSERT INTO hits (key, n, until) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET n = n + 1 RETURNING n').bind(key, now + HOUR).first();
  if (n > max) throw new Stop('many', 429);
}

// Jeden list, wysyłany od razu po zapisie. Kto kliknie pierwszy link, potwierdza, że e-mail jest jego
const MAILS = {
  en: ['You are on the Pensa waitlist', (me, ref, out) => `Hi,\n\nyou are on the Pensa waitlist. We will keep you posted and email you as soon as the app launches.\n\nConfirm your email and see your place:\n${me}\n\nInvite friends with your link. Each one who joins and confirms their email moves you up to 10 places forward:\n${ref}\n\nIf you did not sign up or want to leave the list, delete your email here:\n${out}\n\nThe first and last links are only for you, so do not forward this message.\n\nPensa`],
  pl: ['Jesteś na liście oczekujących Pensy', (me, ref, out) => `Cześć,\n\njesteś na liście oczekujących Pensy. Będziemy informować Cię na bieżąco i napiszemy, gdy tylko aplikacja wyjdzie.\n\nPotwierdź e-mail i zobacz swoje miejsce:\n${me}\n\nZapraszaj znajomych swoim linkiem. Każdy, kto się zapisze i potwierdzi e-mail, przesuwa Cię o maksymalnie 10 miejsc do przodu:\n${ref}\n\nJeśli to nie Ty albo chcesz się wypisać, tutaj usuniesz swój e-mail:\n${out}\n\nPierwszy i ostatni link są tylko dla Ciebie, więc nie przesyłaj tej wiadomości dalej.\n\nPensa`],
  lv: ['Tu esi Pensas gaidīšanas sarakstā', (me, ref, out) => `Sveiki!\n\nTu esi Pensas gaidīšanas sarakstā. Mēs tevi regulāri informēsim un uzrakstīsim, tiklīdz lietotne iznāks.\n\nApstiprini e-pastu un apskati savu vietu:\n${me}\n\nUzaicini draugus ar savu saiti. Katrs, kurš pieteiksies un apstiprinās e-pastu, pavirzīs tevi līdz 10 vietām uz priekšu:\n${ref}\n\nJa tu nepieteicies vai vēlies izrakstīties, šeit vari izdzēst savu e-pastu:\n${out}\n\nPirmā un pēdējā saite ir tikai tev, tāpēc nepārsūti šo ziņu.\n\nPensa`],
  de: ['Du stehst auf der Pensa-Warteliste', (me, ref, out) => `Hallo,\n\ndu stehst auf der Pensa-Warteliste. Wir halten dich auf dem Laufenden und schreiben dir, sobald die App erscheint.\n\nBestätige deine E-Mail und sieh dir deinen Platz an:\n${me}\n\nLade Freunde mit deinem Link ein. Für jede Person, die sich einträgt und ihre E-Mail bestätigt, rückst du bis zu 10 Plätze vor:\n${ref}\n\nDu hast dich nicht eingetragen oder möchtest die Liste verlassen? Hier löschst du deine E-Mail:\n${out}\n\nDer erste und der letzte Link sind nur für dich. Leite diese Nachricht deshalb nicht weiter.\n\nPensa`],
  fr: ['Vous êtes sur la liste d’attente de Pensa', (me, ref, out) => `Bonjour,\n\nVous êtes sur la liste d’attente de Pensa. Nous vous tiendrons au courant et vous écrirons dès la sortie de l’appli.\n\nConfirmez votre e-mail et consultez votre place :\n${me}\n\nInvitez vos amis avec votre lien. Chaque personne qui s’inscrit et confirme son e-mail vous fait avancer de 10 places au maximum :\n${ref}\n\nSi cette inscription ne vient pas de vous ou si vous voulez quitter la liste, supprimez votre e-mail ici :\n${out}\n\nLe premier et le dernier lien vous sont personnels. Ne transférez donc pas ce message.\n\nPensa`],
  es: ['Ya estás en la lista de espera de Pensa', (me, ref, out) => `Hola:\n\nYa estás en la lista de espera de Pensa. Te mantendremos al día y te escribiremos en cuanto salga la app.\n\nConfirma tu correo y consulta tu puesto:\n${me}\n\nInvita a tus amigos con tu enlace. Cada persona que se apunte y confirme su correo te hace avanzar hasta 10 puestos:\n${ref}\n\nSi no te has apuntado o quieres salir de la lista, borra tu correo aquí:\n${out}\n\nEl primer enlace y el último son solo para ti, así que no reenvíes este mensaje.\n\nPensa`],
  it: ['Sei nella lista d’attesa di Pensa', (me, ref, out) => `Ciao,\n\nsei nella lista d’attesa di Pensa. Ti terremo al corrente e ti scriveremo appena esce l’app.\n\nConferma la tua email e guarda il tuo posto:\n${me}\n\nInvita i tuoi amici con il tuo link. Ogni persona che si iscrive e conferma la propria email ti fa avanzare di massimo 10 posti:\n${ref}\n\nSe non hai fatto tu l’iscrizione o vuoi uscire dalla lista, cancella qui la tua email:\n${out}\n\nIl primo e l’ultimo link sono solo per te, quindi non inoltrare questo messaggio.\n\nPensa`]
};
const welcome = (env, r) => { const h = home(env, r.lang), [subject, body] = MAILS[r.lang]; return sendMail(env, {to: r.email, subject, text: body(`${h}?me=${r.token}`, `${h}?ref=${r.code}`, `${h}?leave=${r.token}`)}); };

async function view(env, token, lang) {
  const r = token && await env.DB.prepare('SELECT code, place, token, (SELECT COUNT(*) FROM waitlist f WHERE f.ref = w.code AND f.confirmed_at IS NOT NULL) AS friends FROM waitlist w WHERE token = ? AND place IS NOT NULL').bind(token).first();
  if (!r) throw new Stop('bad');
  return json({place: r.place, friends: r.friends, code: r.code, token: r.token, link: `${home(env, lang)}?ref=${r.code}`});
}

async function waitlist(f, env, ctx, ip, lang) {
  const what = text(f, 'do', 20), token = text(f, 'token', 64), now = Date.now();

  if (what === 'join') {
    if (text(f, 'website', 200)) return json({ok: true}); // pułapka na boty
    const email = mail(f);
    if (!mailReady(env)) throw new Stop('setup', 503);
    await limit(env, 'join-ip', ip, 10); await limit(env, 'join-mail', email, 3);
    const ref = /^[a-z0-9]{8}$/.test(text(f, 'ref', 20)) ? text(f, 'ref', 20) : null;
    // Od razu miejsce na końcu kolejki. Kto już na niej jest, zostaje na swoim miejscu i dostaje przypomnienie.
    // Odpowiedź na stronie jest zawsze taka sama, więc nie zdradza, czyj e-mail jest na liście
    const row = await env.DB.prepare(`INSERT INTO waitlist (email, lang, code, ref, token, place, created_at)
      VALUES (?1, ?2, ?3, ?4, ?5, (SELECT COALESCE(MAX(place), 0) + 1 FROM waitlist), ?6)
      ON CONFLICT(email) DO UPDATE SET lang = ?2, token = COALESCE(token, ?5), place = COALESCE(place, excluded.place), confirm = NULL, confirm_until = NULL
      RETURNING *`).bind(email, lang, hex(4), ref, hex(24), now).first();
    await welcome(env, row);
    return json({ok: true});
  }

  if (what === 'status') {
    // Pierwsze wejście z listu potwierdza e-mail i przesuwa zapraszającego o najwyżej 10 miejsc do przodu, w jednej transakcji
    const R = '(SELECT ref FROM waitlist WHERE token = ?1 AND confirmed_at IS NULL)', P = `(SELECT place FROM waitlist WHERE code = ${R})`;
    if (token) await env.DB.batch([
      env.DB.prepare(`UPDATE waitlist SET place = place + 1 WHERE place < ${P} AND place >= ${P} - 10`).bind(token),
      env.DB.prepare(`UPDATE waitlist SET place = MAX(1, place - 10) WHERE place IS NOT NULL AND code = ${R}`).bind(token),
      env.DB.prepare('UPDATE waitlist SET confirmed_at = ?2 WHERE token = ?1 AND confirmed_at IS NULL').bind(token, now)
    ]);
    return view(env, token, lang);
  }

  if (what === 'leave') {
    if (!token) throw new Stop('bad');
    const [, gone] = await env.DB.batch([
      env.DB.prepare('UPDATE waitlist SET place = place - 1 WHERE place > (SELECT place FROM waitlist WHERE token = ?)').bind(token),
      env.DB.prepare('DELETE FROM waitlist WHERE token = ?').bind(token)
    ]);
    if (!gone.meta.changes) throw new Stop('bad');
    return json({ok: true});
  }
  throw new Stop('fail');
}

async function contact(f, env, ctx, ip, lang) {
  if (text(f, 'website', 200)) return json({ok: true});
  const email = mail(f), msg = text(f, 'msg', 5000), topic = TOPICS.includes(f.get('topic')) ? f.get('topic') : 'other';
  if (!msg) throw new Stop('noMsg');
  if (f.get('ok') !== '1') throw new Stop('noOk');
  await limit(env, 'contact', ip, 5);
  await env.DB.prepare('INSERT INTO messages (email, topic, msg, lang, created_at) VALUES (?, ?, ?, ?, ?)').bind(email, topic, msg, lang, Date.now()).run();
  if (env.CONTACT_TO && mailReady(env)) ctx.waitUntil(sendMail(env, {to: env.CONTACT_TO, replyTo: email, subject: `Formularz pensapay.com: ${topic}`, text: `Od: ${email}\nTemat: ${topic}\nJęzyk: ${lang}\n\n${msg}`}).catch(e => console.error('contact', e.message)));
  return json({ok: true});
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), run = {'/api/waitlist': waitlist, '/api/contact': contact}[url.pathname];
    if (!run) return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return json({error: 'fail'}, 405);
    try {
      const origin = req.headers.get('origin');
      if (origin && origin !== url.origin) throw new Stop('fail', 403);
      if (+req.headers.get('content-length') > 50000) throw new Stop('fail', 413);
      let f; try { f = await req.formData(); } catch { throw new Stop('fail'); }
      const lang = LANGS.includes(f.get('lang')) ? f.get('lang') : 'en';
      return await run(f, env, ctx, req.headers.get('cf-connecting-ip') || 'local', lang);
    } catch (e) {
      if (e instanceof Stop) return json({error: e.code}, e.status);
      console.error(url.pathname, e.message);
      return json({error: 'fail'}, 500);
    }
  },
  // Raz dziennie znikają stare liczniki prób
  async scheduled(_, env) {
    await env.DB.prepare('DELETE FROM hits WHERE until < ?').bind(Date.now()).run();
  }
};
