const {chromium}=require('playwright');const fs=require('fs');const {execFileSync,spawn}=require('child_process');
(async()=>{const S=__dirname,OUT=require('path').resolve(process.argv[2]||S+'/../posts/2026-12-28-night');const b=await chromium.launch();
const set=(p,o)=>p.evaluate(o=>{const q=s=>document.querySelector(s);document.body.style.height=o.h+'px';q('#ph').style.height=o.ph+'px';
q('#g').style.background=`linear-gradient(180deg,rgba(5,9,20,.25) 0,rgba(5,9,20,0) ${o.ph*.2}px,rgba(5,9,20,0) ${o.ph*.5}px,#050914 ${o.ph}px)`;
q('.tag').style.top=o.tag+'px';Object.assign(q('h1').style,{top:o.h1+'px',fontSize:o.fs+'px'});
for(const i of ['a','c'])Object.assign(q('#'+i).style,{top:o.p+'px',fontSize:o.pf+'px',width:o.pw+'px'});
q('#a').textContent=o.a;q('#c').textContent=o.c||'';q('.br').style.top=o.br+'px';Object.assign(q('.cr').style,o.cr);return document.fonts.ready.then(()=>{const r=e=>{const x=q(e).getBoundingClientRect();return [e,x.top|0,x.bottom|0,x.right|0]};return ['h1','#a','#c','.br','.cr'].map(r)})},o);
let p=await b.newPage({viewport:{width:1080,height:1350}});await p.goto('file://'+S+'/card.html');
console.log(JSON.stringify(await set(p,{h:1350,ph:830,tag:56,h1:775,fs:132,p:1048,pf:36,pw:960,a:"President Trump says he won’t sign or veto the bill, so it is due to become law on January 1. It would bar sales of Nvidia’s Blackwell chips to China.",br:1240,cr:{right:'60px',top:'1256px'}})));
await p.waitForTimeout(300);await p.screenshot({path:OUT+'/card.jpg',type:'jpeg',quality:93});
p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+S+'/card.html');
console.log(JSON.stringify(await set(p,{h:1920,ph:1120,tag:230,h1:985,fs:131,p:1275,pf:42,pw:860,a:"President Trump says he won’t sign or veto the bill, so it is due to become law on January 1.",c:"It would bar sales of Nvidia’s Blackwell chips. Older H200 chips could still be licensed, with 15 days’ notice to Congress.",br:1480,cr:{left:'60px',top:'1532px'}})));
const FPS=30,T=9,ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',OUT+'/reel.mp4']);ff.stderr.pipe(process.stderr);
for(let i=0;i<FPS*T;i++){const t=i/FPS;await p.evaluate(t=>{const e=(a,d)=>{const x=Math.min(1,Math.max(0,(t-a)/d));return 1-Math.pow(1-x,3)};const q=s=>document.querySelector(s).style;
q('#ph img').transform=`scale(${1+.012*t})`;const h=e(0,.5);q('h1').transform=`translateY(${(1-h)*50}px)`;q('h1').opacity=.35+.65*h;
const a=e(.7,.5)*(1-e(4.5,.3)),c=e(4.8,.5);q('#a').opacity=a;q('#c').opacity=c;q('#c').transform=`translateY(${(1-c)*25}px)`},t);
const f=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(f))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})()
