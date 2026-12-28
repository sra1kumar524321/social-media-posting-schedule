// Makes card.jpg (1080x1350) and, if asked, reel.mp4 (1080x1920, silent) and reel-music.mp4.
// Usage: node tools/render.js <post folder> [--video]
// The folder needs post.json and the photo it names. See posts/2026-12-28-night/post.json.
// Style: "style" in post.json, or, if missing, a random one not used in the last three posts (then saved there).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { spawn, execFileSync } = require('child_process');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '../posts/2026-12-28-night'));
const video = process.argv.includes('--video');
const post = JSON.parse(fs.readFileSync(path.join(dir, 'post.json'), 'utf8'));
// A normal post is one slide; the weekly videos list several.
const slides = post.slides || [post];
const FPS = 30;
// Each look comes in a few colours: hot is the accent, bg the background.
const STYLES = {
  classic: [{}],
  poster: [{ hot: '#ffd400' }, { hot: '#5df2a0' }, { hot: '#ff9ecb' }],
  frame: [{ hot: '#4a22d4', bg: '#c9f24b' }, { hot: '#fff', bg: '#ff6a3d' }, { hot: '#3a1fd1', bg: '#8fd3ff' }],
  number: [{ hot: '#c9f24b' }, { hot: '#ffb21f' }, { hot: '#7fd6ff' }],
  split: [{ hot: '#ffe14d', bg: '#1f3df5' }, { hot: '#c8ff5a', bg: '#0c4a3e' }, { hot: '#ffd0e4', bg: '#a3123f' }],
  panel: [{ hot: '#e0342b' }, { hot: '#5b35e0' }, { hot: '#007a6c' }],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function recent() {
  const root = path.join(__dirname, '../posts'), at = ['morning', 'afternoon', 'evening', 'night'];
  const key = (d) => d.slice(0, 10) + at.findIndex((x) => d.includes(x));
  return fs.readdirSync(root).filter((d) => path.join(root, d) !== dir && fs.existsSync(path.join(root, d, 'post.json')))
    .sort((a, b) => key(a) < key(b) ? 1 : -1).slice(0, 3).map((d) => JSON.parse(fs.readFileSync(path.join(root, d, 'post.json'), 'utf8')).style);
}
if (!post.style) {
  const used = recent();
  post.style = pick(Object.keys(STYLES).filter((k) => !used.includes(k) && (k !== 'number' || slides.every((s) => s.stat))));
  post.color = Math.floor(Math.random() * STYLES[post.style].length);
  fs.writeFileSync(path.join(dir, 'post.json'), JSON.stringify(post, null, 1));
}
if (!STYLES[post.style]) { console.error('Unknown style: ' + post.style); process.exit(1); }
const classic = post.style === 'classic', color = STYLES[post.style][post.color || 0] || STYLES[post.style][0];

async function open(b, h, s) {
  const p = await b.newPage({ viewport: { width: 1080, height: h } });
  await p.goto('file://' + path.join(__dirname, classic ? 'card.html' : 'styles.html'));
  await p.evaluate(({ s, src }) => {
    document.querySelector('.tag').textContent = s.tag;
    // *Words between stars* are orange.
    document.querySelector('h1').replaceChildren(...s.headline.split('*').map((t, i) => { const e = document.createElement(i % 2 ? 'b' : 'span'); e.textContent = t; return e; }));
    document.querySelector('.cr').textContent = s.credit;
    const i = document.querySelector('#ph img'); i.src = src; return i.decode();
  }, { s, src: 'data:image/jpeg;base64,' + fs.readFileSync(path.join(dir, s.photo)).toString('base64') });
  return p;
}
// Places everything, shrinking the headline until it is at most two lines, and fails if any text collides.
async function layout(p, o) {
  if (!classic) return fit(p, o);
  const bad = await p.evaluate(async (o) => {
    const q = (s) => document.querySelector(s), r = (s) => q(s).getBoundingClientRect();
    await document.fonts.ready;
    document.body.style.height = o.h + 'px'; q('#ph').style.height = o.ph + 'px';
    q('#g').style.background = `linear-gradient(180deg,rgba(5,9,20,.25) 0,rgba(5,9,20,0) ${o.ph * .2}px,rgba(5,9,20,0) ${o.ph * .5}px,#050914 ${o.ph}px)`;
    q('.tag').style.top = o.tag + 'px'; q('.br').style.top = o.br + 'px'; Object.assign(q('.cr').style, o.cr);
    let fs = o.fs; const h = q('h1'); h.style.top = o.h1 + 'px';
    do { h.style.fontSize = fs + 'px'; fs -= 1; } while (fs > 70 && (r('h1').bottom > o.p - 15 || h.scrollWidth > h.clientWidth + 1));
    q('#a').textContent = o.a; q('#c').textContent = o.c || '';
    const out = [];
    for (const i of ['#a', '#c']) {
      Object.assign(q(i).style, { top: o.p + 'px', width: o.pw + 'px' });
      let f = o.pf; do { q(i).style.fontSize = f + 'px'; f -= 1; } while (f > 28 && r(i).bottom > o.br - 12);
      if (r(i).bottom > o.br - 5) out.push(i + ' text too long');
    }
    if (r('h1').bottom > o.p) out.push('headline too long');
    if (r('.cr').right > 1080 || r('.cr').bottom > o.h) out.push('credit too long');
    const c = r('.cr'), n = r('.br'); if (c.left < n.right && c.right > n.left && c.top < n.bottom - 12 && c.bottom > n.top + 12) out.push('credit touches the name');
    return out;
  }, o);
  if (bad.length) throw new Error('Layout problem: ' + bad.join(', '));
}
// The other styles flow by themselves: use the biggest headline that fits, and fail if anything is cut off.
async function fit(p, o) {
  const bad = await p.evaluate(async ({ o, style, color }) => {
    const q = (s) => document.querySelector(s), B = document.body, r = (e) => e.getBoundingClientRect();
    B.className = style + (o.h > 1400 ? ' v' : '');
    for (const k in color) B.style.setProperty('--' + k, color[k]);
    q('#a').textContent = o.a; q('#c').textContent = o.c || '';
    const st = q('.stat'); st.textContent = o.stat || '';
    await document.fonts.ready; await Promise.all([...document.fonts].map((f) => f.load()));
    const framed = ['frame', 'split'].includes(style), h = q('h1'), v = o.h > 1400;
    const ok = () => {
      const n = r(h).height / parseFloat(getComputedStyle(h).lineHeight), top = r(q('.tag')).top;
      return n < 3.3 && h.scrollWidth <= h.clientWidth + 1 && (framed ? r(q('#ph')).height >= (v ? 760 : 480) && B.scrollHeight <= o.h
        : style === 'panel' ? r(q('main')).top >= (v ? 700 : 520) : r(style === 'number' ? st : h).top >= (style === 'number' ? (v ? 560 : 330) : v ? 850 : 620));
    };
    if (style === 'number') { if (!o.stat) return ['the number style needs "stat" in post.json']; let z = 400; do st.style.fontSize = z + 'px'; while (r(st).width > 960 && --z > 120); }
    let size = style === 'number' ? 92 : 150; do h.style.fontSize = size + 'px'; while (!ok() && --size >= 60);
    const out = ok() ? [] : ['headline or text too long'];
    for (const e of document.querySelectorAll('.tag,.stat,h1,.tx p,.br,.cr')) { const b = r(e); if (e.textContent && (b.left < 0 || b.right > 1080 || b.top < 0 || b.bottom > o.h)) out.push(e.className || e.id || 'headline', 'is cut off'); }
    return out;
  }, { o, style: post.style, color });
  if (bad.length) throw new Error('Layout problem: ' + bad.join(' '));
}
(async () => {
  const b = await chromium.launch();
  let p = await open(b, 1350, slides[0]);
  await layout(p, { h: 1350, ph: 830, tag: 56, h1: 775, fs: 132, p: 1048, pf: 36, pw: 960, a: post.cardText || slides[0].text, stat: slides[0].stat, br: 1240, cr: { right: '60px', top: '1256px' } });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(dir, 'card.jpg'), type: 'jpeg', quality: 93 });
  if (video) {
    const pages = [];
    for (const s of slides) {
      p = await open(b, 1920, s);
      await layout(p, { h: 1920, ph: 1120, tag: 230, h1: 985, fs: 131, p: 1275, pf: 42, pw: 860, a: s.text, c: s.text2, stat: s.stat, br: 1480, cr: { left: '60px', top: '1532px' } });
      pages.push({ p, s, T: s.seconds || (s.text2 ? 9 : 6) });
    }
    // Draw slides at the same time, two at a time, then join them.
    const part = async ({ p, s, T }, n) => {
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(dir, `part${n}.mp4`)]);
      ff.stderr.pipe(process.stderr); const done = new Promise((ok, no) => ff.on('close', (c) => c ? no(new Error('ffmpeg ' + c)) : ok()));
      for (let i = 0; i < FPS * T; i++) {
        await p.evaluate(({ t, two, T }) => {
          const e = (a, d) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - a) / d)), 3), q = (s) => document.querySelector(s).style, m = T / 2;
          q('#ph img').transform = `scale(${1 + .012 * t})`;
          const h = e(0, .5); q('h1').transform = `translateY(${(1 - h) * 50}px)`; q('h1').opacity = .35 + .65 * h;
          const c = two ? e(m + .3, .5) : 0; q('#a').opacity = e(.7, .5) * (two ? 1 - e(m, .3) : 1);
          q('#c').opacity = c; q('#c').transform = `translateY(${(1 - c) * 25}px)`;
        }, { t: i / FPS, two: !!s.text2, T });
        const f = await p.screenshot({ type: 'jpeg', quality: 92 });
        if (!ff.stdin.write(f)) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await done;
    };
    for (let i = 0; i < pages.length; i += 2) await Promise.all(pages.slice(i, i + 2).map((x, k) => part(x, i + k)));
    const list = path.join(dir, 'parts.txt'), reel = path.join(dir, 'reel.mp4');
    fs.writeFileSync(list, pages.map((_, n) => `file 'part${n}.mp4'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', list, '-c', 'copy', '-movflags', '+faststart', reel]);
    pages.forEach((_, n) => fs.unlinkSync(path.join(dir, `part${n}.mp4`))); fs.unlinkSync(list);
    const total = pages.reduce((t, x) => t + x.T, 0), music = path.join(__dirname, 'music', post.music || 'machina.ogg');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', reel, '-ss', '' + (post.musicStart ?? 60), '-t', '' + total, '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
      '-af', `afade=t=in:d=0.3,afade=t=out:st=${total - 1}:d=1,loudnorm=I=-15:TP=-1.5`, '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-t', '' + total, '-movflags', '+faststart', path.join(dir, 'reel-music.mp4')]);
  }
  await b.close(); console.log(`Done (${post.style}): ${dir}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
