// Renders film.html frame by frame and pipes frames into ffmpeg.
// Usage: node render.js preview <t1,t2,...>   -> PNG stills in ./preview
//        node render.js video [fps]           -> frames.mp4 (silent)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(8765, r));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('page:', m.text()));
  page.on('pageerror', e => console.log('pageerror:', e.message));
  await page.goto('http://localhost:8765/film.html');
  await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
  const stage = await page.$('#stage');
  const mode = process.argv[2] || 'preview';
  if (mode === 'preview') {
    fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });
    const ts = (process.argv[3] || '1,7,13,18,25,33,40,46,52,56').split(',').map(Number);
    for (const t of ts) {
      await page.evaluate(t => window.renderAt(t), t);
      await stage.screenshot({ path: path.join(ROOT, 'preview', `t${String(t).padStart(5, '0')}.png`) });
    }
  } else {
    const fps = Number(process.argv[3] || 30);
    const total = await page.evaluate('window.TOTAL');
    const n = Math.ceil(total * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', path.join(ROOT, 'frames.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      await page.evaluate(t => window.renderAt(t), f / fps);
      const buf = await stage.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close();
  server.close();
})();
