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
// Each look comes in a few colours.
const STYLES = {
  classic: [{}],
  behind: [{ c: '#7ee000' }, { c: '#ff5a1f' }, { c: '#19b8ff' }, { c: '#ffc21a' }],
  cinema: [{ c: '#1557ff', k: '#8fb4ff' }, { c: '#ff2a1f', k: '#ff9a8a' }, { c: '#00a884', k: '#6ff0cf' }],
  crop: [{ c: '#ff3d12', k2: '#0a0a0a' }, { c: '#2437ff', k2: '#ffffff' }, { c: '#d7ff3e', k2: '#0a0a0a' }],
  sticker: [{ c: '#ffc400', k2: '#ff7a00', l: '#e4002b' }, { c: '#7cc8ff', k2: '#2a7bff', l: '#2a2aff' }, { c: '#ff9ec7', k2: '#ff4f93', l: '#d1005b' }],
  quiet: [{}],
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
  post.style = pick(Object.keys(STYLES).filter((k) => !used.includes(k)));
  post.color = Math.floor(Math.random() * STYLES[post.style].length);
  fs.writeFileSync(path.join(dir, 'post.json'), JSON.stringify(post, null, 1));
}
if (!STYLES[post.style]) { console.error('Unknown style: ' + post.style); process.exit(1); }
// Most looks need the subject cut out of the photo. If that fails, the quiet look needs only the photo.
if (!['classic', 'quiet'].includes(post.style)) for (const s of slides) {
  s.cut = s.photo.replace(/\.\w+$/, '-cut.png');
  try { if (!fs.existsSync(path.join(dir, s.cut))) execFileSync(path.join(__dirname, 'cutout.sh'), [path.join(dir, s.photo), path.join(dir, s.cut)], { stdio: ['ignore', 'inherit', 'inherit'] }); }
  catch (e) { console.error('Cut-out failed, using the quiet look instead.'); post.style = 'quiet'; post.color = 0; fs.writeFileSync(path.join(dir, 'post.json'), JSON.stringify(post, null, 1)); break; }
}
const classic = post.style === 'classic', color = STYLES[post.style][post.color || 0] || STYLES[post.style][0];

async function open(b, h, s) {
  const p = await b.newPage({ viewport: { width: 1080, height: h } });
  await p.goto('file://' + path.join(__dirname, classic ? 'card.html' : 'styles.html'));
  if (!classic) { await compose(p, h, s); return p; }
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
  if (!classic) return;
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
// The modern looks. "big" is one or two very short lines of giant type; "headline" is the sentence.
async function compose(p, H, s) {
  const url = (f) => `data:image/${/png$/.test(f) ? 'png' : 'jpeg'};base64,` + fs.readFileSync(path.join(dir, f)).toString('base64');
  const bad = await p.evaluate(async ({ s, H, style, color, photo, cut }) => {
    const q = (x) => document.querySelector(x), B = document.body, V = H > 1400, big = [].concat(s.big || []), out = [];
    const el = (c, t, par) => { const e = document.createElement('div'); e.className = c; e.textContent = t; e.style.position = 'absolute'; par.append(e); return e; };
    B.className = style; for (const k in color) B.style.setProperty('--' + k, color[k]);
    B.style.setProperty('--b', V ? '300px' : '0px'); B.style.setProperty('--f', V ? '46%' : '28%');
    q('#photo').src = photo; await q('#photo').decode(); q('.cr').textContent = s.credit;
    await Promise.all([...document.fonts].map((f) => f.load()));
    const mark = (e, t) => e.replaceChildren(...t.split('*').map((x, i) => { const n = document.createElement(i % 2 ? 'b' : 'span'); n.textContent = x; return n; }));
    const top = V ? 190 : style === 'crop' ? -30 : 50, wordsH = style === 'crop' ? (V ? 1150 : 990) : V ? 720 : 690;
    if (['behind', 'cinema', 'crop'].includes(style)) {
      if (!big.length || big.length > 2 || big.some((x) => x.length > 9)) return ['"big" must be one or two lines of up to 9 letters'];
      const gap = 30, h = big.length > 1 ? (wordsH - gap) / 2 : Math.min(wordsH, style === 'crop' ? 620 : 480), x = style === 'crop' ? -44 : 36, w = 1080 - 2 * x;
      big.forEach((t, i) => {
        const e = el('w', t, q('#words')); t = t.toUpperCase();
        const c = document.createElement('canvas').getContext('2d'); c.font = '900 300px Any'; const m = c.measureText(t);
        const up = m.actualBoundingBoxAscent, dn = Math.max(0, m.actualBoundingBoxDescent), box = e.getBoundingClientRect();
        const base = box.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, sy = h / (up + dn), sx = Math.min(w / box.width, sy * 1.6);
        e.style.transform = `translate(${x + (w - sx * box.width) / 2}px,${top + i * (h + gap) - (base - up) * sy}px) scale(${sx},${sy})`;
      });
    }
    let face = H;
    if (cut) {
      // Find the subject in the cut-out, then stand people on the bottom edge and float products in the middle.
      const im = q('#sub'); im.src = cut; await im.decode();
      const n = 200, m = Math.round(n * im.naturalHeight / im.naturalWidth), c = document.createElement('canvas'); c.width = n; c.height = m;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, n, m); const d = g.getImageData(0, 0, n, m).data;
      let x0 = n, x1 = 0, y0 = m, y1 = 0; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
      if (x1 - x0 < n * .1 || y1 - y0 < m * .1) return ['no clear subject in the photo: use the quiet style or another photo'];
      const bw = (x1 - x0) / n, bh = (y1 - y0) / m, r = im.naturalHeight / im.naturalWidth, stands = y1 > m * .97;
      const head = style === 'sticker' ? (V ? 330 : 200) : V ? 640 : 455, floor = stands ? H : style === 'sticker' ? (V ? 1080 : 800) : V ? 1350 : 1030;
      let W = Math.min((stands ? 1090 : 960) / bw, stands ? 9999 : (floor - head - (stands ? 0 : 15)) / (bh * r));
      if (stands) W = Math.max(W, (H - head) / (bh * r));
      const y = stands ? head - (y0 / m) * W * r : floor - (y1 / m) * W * r;
      const cx = style === 'crop' && stands ? 600 : 540;
      im.style.width = W + 'px'; im.style.left = cx - (x0 + x1) / 2 / n * W + 'px'; im.style.top = y - (stands ? 0 : s.lift || 0) + 'px';
      face = head;
    } else q('#sub').remove();
    if (style === 'sticker') {
      if (!s.labels || s.labels.length < 2 || s.labels.length > 3) return ['the sticker style needs "labels": two or three short lines'];
      const cs = [['#0a0a0a', '#fff', -4], ['#fff', '#0a0a0a', 2], [color.l, '#fff', -2]]; q('.hl').remove();
      let y = H - (V ? 300 : 0) - 130;
      [...s.labels.keys()].reverse().forEach((i) => {
        const e = el('s', s.labels[i], q('#labels')); let f = 150; do e.style.fontSize = f + 'px'; while (e.offsetWidth > 940 && --f > 60);
        y -= e.offsetHeight + 14; Object.assign(e.style, { top: y + 'px', background: cs[i][0], color: cs[i][1], transform: `rotate(${cs[i][2]}deg)`, left: (i % 2 ? 1036 - e.offsetWidth : 44) + 'px' });
      });
      q('#labels').style.inset = 0;
    } else {
      const h = q('.hl'), max = { quiet: 104, crop: 48 }[style] || 74, room = style === 'quiet' ? 330 : 250;
      const texts = [s.headline, V && s.text].filter(Boolean); let f = max;
      for (const t of texts) { mark(h, t); do h.style.fontSize = f + 'px'; while ((h.offsetHeight > room || h.scrollWidth > h.clientWidth) && --f > 36); if (h.offsetHeight > room) out.push('headline too long'); }
      mark(h, s.headline);
      if (V && s.text) { const h2 = h.cloneNode(); h2.id = 'h2'; h2.style.fontSize = Math.min(f, 58) + 'px'; mark(h2, s.text); h.after(h2); }
    }
    // For video, draw the heavy photo effects once instead of on every frame.
    if (V) for (const im of [q('#sub'), q('#photo')]) {
      const st = im && getComputedStyle(im); if (!st || st.display === 'none' || st.filter === 'none') continue;
      const pad = im.id === 'sub' ? 120 : 0, w = im.offsetWidth, h = im.offsetHeight, c = document.createElement('canvas'); c.width = w + 2 * pad; c.height = h + 2 * pad;
      const g = c.getContext('2d'); g.filter = st.filter;
      if (pad) g.drawImage(im, pad, pad, w, h);
      else { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * 1.1, W = im.naturalWidth * k, Y = im.naturalHeight * k; g.drawImage(im, (w - W) / 2, (h - Y) * .15, W, Y); }
      c.id = im.id; const t = c.style; t.cssText = `position:absolute;display:block;filter:none;width:${c.width}px;height:${c.height}px;left:${im.offsetLeft - pad}px;top:${im.offsetTop - pad}px`; im.replaceWith(c);
    }
    if (q('.nm').getBoundingClientRect().right + 20 > q('.cr').getBoundingClientRect().left) out.push('credit too long');
    return out;
  }, { s, H, style: post.style, color, photo: url(s.photo), cut: s.cut && post.style !== 'quiet' ? url(s.cut) : null });
  if (bad.length) throw new Error('Layout problem: ' + bad.join(', '));
}
(async () => {
  const b = await chromium.launch();
  let p = await open(b, 1350, slides[0]);
  await layout(p, { h: 1350, ph: 830, tag: 56, h1: 775, fs: 132, p: 1048, pf: 36, pw: 960, a: post.cardText || slides[0].text, br: 1240, cr: { right: '60px', top: '1256px' } });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(dir, 'card.jpg'), type: 'jpeg', quality: 93 });
  if (video) {
    // Cut the video into two-second pieces and draw three at a time, then join them.
    const pages = [], jobs = [];
    for (const s of slides) {
      const T = s.seconds || (s.text2 || (!classic && slides.length === 1) ? 9 : 6); pages.push({ T });
      for (let f = 0; f < T * FPS; f += 60) jobs.push({ s, T, from: f, to: Math.min(f + 60, T * FPS), n: jobs.length });
    }
    const part = async ({ s, T, from, to, n }) => {
      const p = await open(b, 1920, s);
      await layout(p, { h: 1920, ph: 1120, tag: 230, h1: 985, fs: 131, p: 1275, pf: 42, pw: 860, a: s.text, c: s.text2, br: 1480, cr: { left: '60px', top: '1532px' } });
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(dir, `part${n}.mp4`)]);
      ff.stderr.pipe(process.stderr); const done = new Promise((ok, no) => ff.on('close', (c) => c ? no(new Error('ffmpeg ' + c)) : ok()));
      for (let i = from; i < to; i++) {
        await p.evaluate(({ t, two, T, modern }) => {
          const e = (a, d) => 1 - Math.pow(1 - Math.min(1, Math.max(0, (t - a) / d)), 3), q = (s) => document.querySelector(s).style, m = T / 2;
          if (modern) {
            const id = (s) => document.querySelector(s), w = e(0, .7), z = 1 + .01 * t;
            if (id('#sub')) { q('#sub').transformOrigin = '50% 60%'; q('#sub').transform = `translateY(${(1 - e(.1, .8)) * 60}px) scale(${z})`; }
            else q('#photo').transform = `scale(${z})`;
            q('#words').transform = `translateY(${(1 - w) * 160}px)`;
            [...id('#labels').children].reverse().forEach((x, i) => { const k = e(.35 + i * .22, .35); x.style.opacity = k; x.style.translate = `${(1 - k) * (i % 2 ? 200 : -200)}px`; });
            const h2 = id('#h2'), out = h2 ? 1 - e(m, .3) : 1;
            if (id('.hl')) { id('.hl').style.opacity = e(.5, .5) * out; id('.hl').style.translate = `0 ${(1 - e(.5, .5)) * 40}px`; }
            if (h2) { h2.style.opacity = e(m + .3, .5); h2.style.translate = `0 ${(1 - e(m + .3, .5)) * 30}px`; }
            return;
          }
          q('#ph img').transform = `scale(${1 + .012 * t})`;
          const h = e(0, .5); q('h1').transform = `translateY(${(1 - h) * 50}px)`; q('h1').opacity = .35 + .65 * h;
          const c = two ? e(m + .3, .5) : 0; q('#a').opacity = e(.7, .5) * (two ? 1 - e(m, .3) : 1);
          q('#c').opacity = c; q('#c').transform = `translateY(${(1 - c) * 25}px)`;
        }, { t: i / FPS, two: !!s.text2, T, modern: !classic });
        const f = await p.screenshot({ type: 'jpeg', quality: 92 });
        if (!ff.stdin.write(f)) await new Promise((r) => ff.stdin.once('drain', r));
      }
      ff.stdin.end(); await done; await p.close();
    };
    const todo = [...jobs]; await Promise.all([0, 1, 2].map(async () => { while (todo.length) await part(todo.shift()); }));
    const list = path.join(dir, 'parts.txt'), reel = path.join(dir, 'reel.mp4');
    fs.writeFileSync(list, jobs.map((_, n) => `file 'part${n}.mp4'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', list, '-c', 'copy', '-movflags', '+faststart', reel]);
    jobs.forEach((_, n) => fs.unlinkSync(path.join(dir, `part${n}.mp4`))); fs.unlinkSync(list);
    const total = pages.reduce((t, x) => t + x.T, 0), music = path.join(__dirname, 'music', post.music || 'machina.ogg');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', reel, '-ss', '' + (post.musicStart ?? 60), '-t', '' + total, '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
      '-af', `afade=t=in:d=0.3,afade=t=out:st=${total - 1}:d=1,loudnorm=I=-15:TP=-1.5`, '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-t', '' + total, '-movflags', '+faststart', path.join(dir, 'reel-music.mp4')]);
  }
  await b.close(); console.log(`Done (${post.style}): ${dir}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
