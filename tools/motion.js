// Turns a 3D motion graphics page into a video, frame by frame. Free tools only: three.js (MIT), Chromium, ffmpeg.
// Usage: node tools/motion.js <folder with scene.html> [--frames 0.5,2,...] [--fps 30]
// scene.html sets window.DURATION, window.ready (a promise) and window.seek(seconds). ?cover shows the cover image.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const dir = path.resolve(process.argv[2]), root = path.resolve(__dirname, '..');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const FPS = +arg('fps', 30), stills = arg('frames', ''), js = path.join(os.homedir(), '.cache/arcbyte/js');
if (!fs.existsSync(js + '/node_modules/three')) { fs.mkdirSync(js, { recursive: true }); execFileSync('npm', ['i', '--silent', '--prefix', js, 'three@0.170.0']); }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png' };
// Serves only this repository and three.js, only to this machine.
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), base = u.startsWith('/three/') ? js + '/node_modules/three' : root;
  const f = path.join(base, u.startsWith('/three/') ? u.slice(6) : u);
  if (!f.startsWith(base + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${server.address().port}/${path.relative(root, dir)}/scene.html`;
  const open = async (q = '') => {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
    p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
    await p.goto(url + q); await p.waitForFunction(() => window.ready, null, { timeout: 60000 }); await p.evaluate(() => window.ready); return { b, p };
  };
  const shot = async (p, t, quality = 96) => { await p.evaluate((t) => window.seek(t), t); return p.screenshot({ type: 'jpeg', quality }); };
  if (stills) {
    const { b, p } = await open(), t0 = Date.now(), list = stills.split(',').map(Number);
    fs.mkdirSync(path.join(dir, 'frames'), { recursive: true });
    for (const t of list) fs.writeFileSync(path.join(dir, 'frames', t.toFixed(2).padStart(5, '0') + '.jpg'), await shot(p, t));
    console.log(`${list.length} stills, ${((Date.now() - t0) / list.length / 1000).toFixed(2)} s each`); await b.close(); return server.close();
  }
  const c = await open('?cover'); if (process.argv.includes('--cover')) { fs.writeFileSync(path.join(dir, 'cover.jpg'), await shot(c.p, 0)); await c.b.close(); return server.close(); }
  fs.writeFileSync(path.join(dir, 'cover.jpg'), await shot(c.p, 0)); const D = await c.p.evaluate(() => window.DURATION); await c.b.close();
  const N = Math.round(D * FPS), W = 4, parts = [];
  await Promise.all([...Array(W)].map(async (_, w) => {
    const from = Math.floor(N * w / W), to = Math.floor(N * (w + 1) / W), out = path.join(dir, `part${w}.mp4`); parts[w] = out;
    const { b, p } = await open();
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '' + FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', out]);
    ff.stderr.pipe(process.stderr); const done = new Promise((ok, no) => ff.on('close', (c) => c ? no(new Error('ffmpeg ' + c)) : ok()));
    for (let i = from; i < to; i++) { if (!ff.stdin.write(await shot(p, i / FPS))) await new Promise((ok) => ff.stdin.once('drain', ok)); if (!w && !(i % 60)) console.log(`${Math.round(i / to * 100)}%`); }
    ff.stdin.end(); await done; await b.close();
  }));
  const list = path.join(dir, 'parts.txt'); fs.writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', path.join(dir, 'reel.mp4')]);
  [...parts, list].forEach((f) => fs.unlinkSync(f)); server.close(); console.log('Done: ' + path.join(dir, 'reel.mp4'));
})().catch((e) => { console.error(e); process.exit(1); });
