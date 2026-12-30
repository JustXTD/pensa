// Mały klient SMTP: szyfrowane połączenie (port 465) z własnym serwerem poczty
import {connect} from 'cloudflare:sockets';

const enc = new TextEncoder();
const b64 = s => { let r = ''; for (const c of enc.encode(s)) r += String.fromCharCode(c); return btoa(r); };
// Nagłówek z polskimi i łotewskimi znakami, dzielony na krótkie części
const head = s => { const out = []; let part = ''; for (const ch of s) { if (enc.encode(part + ch).length > 42) { out.push(part); part = ''; } part += ch; } out.push(part); return out.map(p => `=?UTF-8?B?${b64(p)}?=`).join('\r\n '); };

export const mailReady = env => !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

export async function sendMail(env, {to, subject, text, replyTo}) {
  const from = env.SMTP_USER, domain = from.split('@')[1];
  const data = [
    `From: PensaPay <${from}>`, `To: <${to}>`, ...(replyTo ? [`Reply-To: <${replyTo}>`] : []),
    `Subject: ${head(subject)}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '',
    b64(text.replace(/\r?\n/g, '\r\n')).replace(/.{76}/g, '$&\r\n'), '.'
  ].join('\r\n');

  const socket = connect({hostname: env.SMTP_HOST, port: +(env.SMTP_PORT || 465)}, {secureTransport: 'on'});
  const talk = async () => {
    const reader = socket.readable.pipeThrough(new TextDecoderStream()).getReader(), writer = socket.writable.getWriter();
    let buf = '';
    const expect = async want => {
      for (;;) {
        const m = buf.match(/^(?:\d{3}-[^\n]*\n)*(\d{3})(?: [^\n]*)?\r?\n/);
        if (m) { buf = buf.slice(m[0].length); if (!m[1].startsWith(want)) throw new Error('SMTP ' + m[0].trim().slice(0, 200)); return; }
        const {value, done} = await reader.read();
        if (done) throw new Error('SMTP: połączenie przerwane');
        buf += value;
      }
    };
    const say = async (line, want) => { await writer.write(enc.encode(line + '\r\n')); await expect(want); };
    await expect('220');
    await say(`EHLO ${domain}`, '250');
    await say('AUTH PLAIN ' + b64(`\0${env.SMTP_USER}\0${env.SMTP_PASS}`), '235');
    await say(`MAIL FROM:<${from}>`, '250');
    await say(`RCPT TO:<${to}>`, '25');
    await say('DATA', '354');
    await say(data, '250');
    await writer.write(enc.encode('QUIT\r\n')).catch(() => {});
  };
  let timer;
  try {
    await Promise.race([talk(), new Promise((_, no) => { timer = setTimeout(() => no(new Error('SMTP: przekroczony czas')), 15000); })]);
  } finally { clearTimeout(timer); socket.close().catch(() => {}); }
}
