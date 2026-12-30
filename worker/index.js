// Formularze pensapay.com: kolejka do bety (/api/waitlist) i kontakt (/api/contact). Reszta to zwykłe pliki strony.
import {mailReady, sendMail} from './smtp.js';

const HOUR = 3600e3, DAY = 24 * HOUR;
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

const MAILS = {
  confirm: {
    en: ['Confirm your place in the PensaPay queue', l => `Hi,\n\nto get your place in the queue for the PensaPay closed beta, open this link and press “Confirm”:\n\n${l}\n\nThe link works for 48 hours. If you did not sign up, ignore this message and we will delete your address.\n\nPensaPay`],
    pl: ['Potwierdź miejsce w kolejce do PensaPay', l => `Cześć,\n\nżeby dostać miejsce w kolejce do zamkniętej bety PensaPay, otwórz ten link i kliknij „Potwierdzam”:\n\n${l}\n\nLink działa 48 godzin. Jeśli to nie Ty, zignoruj tę wiadomość, a my usuniemy Twój adres.\n\nPensaPay`],
    lv: ['Apstiprini savu vietu PensaPay rindā', l => `Sveiki!\n\nLai saņemtu vietu rindā uz PensaPay slēgto beta versiju, atver šo saiti un nospied “Apstiprināt”:\n\n${l}\n\nSaite darbojas 48 stundas. Ja tu nepieteicies, ignorē šo ziņu, un mēs izdzēsīsim tavu adresi.\n\nPensaPay`],
    de: ['Bestätige deinen Platz auf der PensaPay-Warteliste', l => `Hallo,\n\num deinen Platz auf der Warteliste für die geschlossene PensaPay-Beta zu bekommen, öffne diesen Link und klicke auf „Bestätigen“:\n\n${l}\n\nDer Link gilt 48 Stunden. Wenn du dich nicht angemeldet hast, ignoriere diese Nachricht. Wir löschen dann deine Adresse.\n\nPensaPay`],
    fr: ['Confirmez votre place dans la file d’attente PensaPay', l => `Bonjour,\n\nPour obtenir votre place dans la file d’attente de la bêta fermée PensaPay, ouvrez ce lien et cliquez sur « Confirmer » :\n\n${l}\n\nLe lien est valable 48 heures. Si cette inscription ne vient pas de vous, ignorez ce message et nous supprimerons votre adresse.\n\nPensaPay`],
    es: ['Confirma tu puesto en la cola de PensaPay', l => `Hola:\n\nPara conseguir tu puesto en la cola de la beta cerrada de PensaPay, abre este enlace y pulsa «Confirmar»:\n\n${l}\n\nEl enlace funciona durante 48 horas. Si no te has apuntado, ignora este mensaje y borraremos tu dirección.\n\nPensaPay`],
    it: ['Conferma il tuo posto in coda per PensaPay', l => `Ciao,\n\nper avere un posto in coda per la beta chiusa di PensaPay, apri questo link e premi «Conferma»:\n\n${l}\n\nIl link funziona per 48 ore. Se non hai fatto tu l’iscrizione, ignora questo messaggio e cancelleremo il tuo indirizzo.\n\nPensaPay`]
  },
  welcome: {
    en: ['You are in the PensaPay queue', (me, ref, out) => `Hi,\n\nyou are in the queue. Check your place here:\n${me}\n\nInvite friends with your link. Each one who confirms their email moves you up to 10 places forward:\n${ref}\n\nTo leave the queue and delete your email:\n${out}\n\nThe first and last links are only for you, so do not forward this message.\n\nPensaPay`],
    pl: ['Jesteś w kolejce do PensaPay', (me, ref, out) => `Cześć,\n\njesteś w kolejce. Swoje miejsce sprawdzisz tutaj:\n${me}\n\nZapraszaj znajomych swoim linkiem. Każdy, kto potwierdzi e-mail, przesuwa Cię o maksymalnie 10 miejsc do przodu:\n${ref}\n\nŻeby opuścić kolejkę i usunąć swój e-mail:\n${out}\n\nPierwszy i ostatni link są tylko dla Ciebie, więc nie przesyłaj tej wiadomości dalej.\n\nPensaPay`],
    lv: ['Tu esi PensaPay rindā', (me, ref, out) => `Sveiki!\n\nTu esi rindā. Savu vietu vari pārbaudīt šeit:\n${me}\n\nUzaicini draugus ar savu saiti. Katrs, kurš apstiprinās e-pastu, pavirzīs tevi līdz 10 vietām uz priekšu:\n${ref}\n\nLai pamestu rindu un izdzēstu savu e-pastu:\n${out}\n\nPirmā un pēdējā saite ir tikai tev, tāpēc nepārsūti šo ziņu.\n\nPensaPay`],
    de: ['Du stehst auf der PensaPay-Warteliste', (me, ref, out) => `Hallo,\n\ndu stehst auf der Warteliste. Deinen Platz siehst du hier:\n${me}\n\nLade Freunde mit deinem Link ein. Für jede Person, die ihre E-Mail bestätigt, rückst du bis zu 10 Plätze vor:\n${ref}\n\nWarteliste verlassen und E-Mail löschen:\n${out}\n\nDer erste und der letzte Link sind nur für dich. Leite diese Nachricht deshalb nicht weiter.\n\nPensaPay`],
    fr: ['Vous êtes dans la file d’attente PensaPay', (me, ref, out) => `Bonjour,\n\nVous êtes dans la file d’attente. Consultez votre place ici :\n${me}\n\nInvitez vos amis avec votre lien. Chaque personne qui confirme son e-mail vous fait avancer de 10 places au maximum :\n${ref}\n\nPour quitter la file et supprimer votre e-mail :\n${out}\n\nLe premier et le dernier lien vous sont personnels. Ne transférez donc pas ce message.\n\nPensaPay`],
    es: ['Ya estás en la cola de PensaPay', (me, ref, out) => `Hola:\n\nYa estás en la cola. Consulta tu puesto aquí:\n${me}\n\nInvita a tus amigos con tu enlace. Cada persona que confirme su correo te hace avanzar hasta 10 puestos:\n${ref}\n\nPara salir de la cola y borrar tu correo:\n${out}\n\nEl primer enlace y el último son solo para ti, así que no reenvíes este mensaje.\n\nPensaPay`],
    it: ['Sei in coda per PensaPay', (me, ref, out) => `Ciao,\n\nsei in coda. Controlla il tuo posto qui:\n${me}\n\nInvita i tuoi amici con il tuo link. Ogni persona che conferma la propria email ti fa avanzare di massimo 10 posti:\n${ref}\n\nPer uscire dalla coda e cancellare la tua email:\n${out}\n\nIl primo e l’ultimo link sono solo per te, quindi non inoltrare questo messaggio.\n\nPensaPay`]
  }
};
const welcome = (env, r) => { const h = home(env, r.lang), [subject, body] = MAILS.welcome[r.lang]; return sendMail(env, {to: r.email, subject, text: body(`${h}?me=${r.token}`, `${h}?ref=${r.code}`, `${h}?leave=${r.token}`)}); };

async function view(env, token, lang) {
  const r = token && await env.DB.prepare('SELECT code, place, token, (SELECT COUNT(*) FROM waitlist f WHERE f.ref = w.code AND f.place IS NOT NULL) AS friends FROM waitlist w WHERE token = ? AND place IS NOT NULL').bind(token).first();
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
    const row = await env.DB.prepare(`INSERT INTO waitlist (email, lang, code, ref, confirm, confirm_until, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
      ON CONFLICT(email) DO UPDATE SET lang = ?2, ref = CASE WHEN place IS NULL THEN COALESCE(?4, ref) ELSE ref END,
        confirm = CASE WHEN place IS NULL THEN ?5 END, confirm_until = CASE WHEN place IS NULL THEN ?6 END
      RETURNING *`).bind(email, lang, hex(4), ref, hex(24), now + 2 * DAY, now).first();
    // Kto już jest w kolejce, dostaje przypomnienie. Odpowiedź na stronie jest zawsze taka sama, więc nie zdradza, czyj e-mail jest na liście
    if (row.place) await welcome(env, row);
    else { const [subject, body] = MAILS.confirm[lang]; await sendMail(env, {to: email, subject, text: body(`${home(env, lang)}?confirm=${row.confirm}`)}); }
    return json({ok: true});
  }

  if (what === 'confirm') {
    if (!token) throw new Stop('bad');
    const mine = hex(24), R = '(SELECT ref FROM waitlist WHERE token = ?1)', P = `(SELECT place FROM waitlist WHERE code = ${R})`;
    // Wszystko w jednej transakcji: nowe miejsce na końcu, a zapraszający o najwyżej 10 miejsc do przodu
    const [done] = await env.DB.batch([
      env.DB.prepare('UPDATE waitlist SET token = ?1, place = (SELECT COALESCE(MAX(place), 0) + 1 FROM waitlist), confirmed_at = ?2, confirm = NULL, confirm_until = NULL WHERE confirm = ?3 AND confirm_until > ?2 AND place IS NULL').bind(mine, now, token),
      env.DB.prepare(`UPDATE waitlist SET place = place + 1 WHERE place < ${P} AND place >= ${P} - 10`).bind(mine),
      env.DB.prepare(`UPDATE waitlist SET place = MAX(1, place - 10) WHERE place IS NOT NULL AND code = ${R}`).bind(mine)
    ]);
    if (!done.meta.changes) throw new Stop('bad');
    const row = await env.DB.prepare('SELECT * FROM waitlist WHERE token = ?').bind(mine).first();
    ctx.waitUntil(welcome(env, row).catch(e => console.error('welcome', e.message)));
    return view(env, mine, lang);
  }

  if (what === 'status') return view(env, token, lang);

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
  // Raz dziennie: niepotwierdzone zapisy po 48 godzinach i stare liczniki prób znikają
  async scheduled(_, env) {
    const now = Date.now();
    await env.DB.batch([env.DB.prepare('DELETE FROM waitlist WHERE place IS NULL AND confirm_until < ?').bind(now), env.DB.prepare('DELETE FROM hits WHERE until < ?').bind(now)]);
  }
};
