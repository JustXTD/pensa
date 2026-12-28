// node render.js <en|pl|lv> <wide|tall> <plik.mp4> [--probe]
const {chromium} = require('playwright'), {spawn} = require('child_process'), path = require('path');
(async () => {
  const [l, f, dst, probe, img] = process.argv.slice(2), tall = f === 'tall', FPS = 60, vp = tall ? {width: 1080, height: 1920} : {width: 1920, height: 1080};
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files']});
  const p = await b.newPage({viewport: vp, deviceScaleFactor: process.env.KIND === 'hero' && !tall ? 4 / 3 : 1}); p.on('pageerror', e => { console.log('ERR', e.message); });
  await p.goto('file://' + path.join(__dirname, 'film.html') + `?l=${l}&f=${f}` + (img ? '&img=' + img : '') + (process.env.KIND === 'hero' ? '&k=hero' : '')); await p.evaluate(() => window.ready);
  if (probe) { for (const t of [1, 2.35, 4.4, 7.05, 8.4, 10.5, 12.1, 15.2, 18.6, 20.6, 21.7, 25]) { await p.evaluate(t => render(t), t); await p.screenshot({path: `${dst}_${String(t).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 80}); } return b.close(); }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-i', path.join(__dirname, 'muzyka.wav'), '-c:v', 'libx264', '-preset', process.env.KIND === 'hero' ? 'veryfast' : 'slow', '-crf', process.env.KIND === 'hero' ? '8' : '18', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-vf', 'scale=in_range=pc:out_range=tv', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', dst], {stdio: ['pipe', 'inherit', 'inherit']});
  const n = Math.round(26.4 * FPS);
  for (let i = 0; i < n; i++) { await p.evaluate(t => render(t), i / FPS); const s = await p.screenshot({type: 'jpeg', quality: 98}); if (!ff.stdin.write(s)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('gotowe', dst);
})();
