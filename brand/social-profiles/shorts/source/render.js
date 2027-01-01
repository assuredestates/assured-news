const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
const CFG=require('./cfg.js');
(async()=>{const name=process.argv[2];const mode=process.argv[3]||'video';const cfg=CFG[name];
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 await p.goto('file://'+path.resolve('film.html'));await p.evaluate(c=>window.build(c),cfg);
 if(mode==='stills'){const ts=process.argv.slice(4).map(Number);for(const t of ts){await p.evaluate(t=>window.setT(t),t);await p.screenshot({path:`still_${name}_${t}.jpg`,type:'jpeg',quality:85})}await b.close();return}
 const fps=30,N=Math.round(cfg.T*fps);
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-','-f','lavfi','-t',''+cfg.T,'-i','anullsrc=r=44100:cl=stereo','-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-r',''+fps,'-c:a','aac','-shortest','-movflags','+faststart',`/tmp/shorts/v2_${name}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=0;i<N;i++){await p.evaluate(t=>window.setT(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log(name,'frames',N);
})();
