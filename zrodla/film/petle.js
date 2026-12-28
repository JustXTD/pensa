// node petle.js <wide|tall> <plik.mp4> [czas,czas…]  -> pętla z kartami (60 kl./s) albo pojedyncze klatki
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
(async()=>{const [f,dst,probe]=process.argv.slice(2),tall=f==='tall',b=await chromium.launch({args:['--allow-file-access-from-files']}),p=await b.newPage({viewport:tall?{width:1080,height:2160}:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+path.join(__dirname,'karty.html')+'#'+f);await p.evaluate(()=>window.ready);
if(probe){for(const t of probe.split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:`${dst}_${t}.jpg`,type:'jpeg',quality:85})}return b.close()}
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv,noise=alls=3:allf=t,format=yuv420p','-c:v','libx264','-preset','slow','-crf','20','-maxrate','6000k','-bufsize','12000k','-aq-mode','3','-an','-movflags','+faststart',dst],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<384;i++){await p.evaluate(t=>render(t),i/60);const s=await p.screenshot({type:'jpeg',quality:98});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('gotowe',dst)})()
