// يصوّر شاشات اللعبة للمتجرين ويركّب عليها عناوين، ويرسم الأيقونة بالاسم.
// يشتغل في GitHub Actions (فيه إنترنت للخطوط): node scripts/store-art.mjs
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const OUT = 'store-art';
mkdirSync(`${OUT}/raw`, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript' };
const srv = createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = join(process.cwd(), p);
  if (!existsSync(f)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(f)] || 'application/octet-stream' }); res.end(readFileSync(f));
}).listen(8899);
const BASE = 'http://127.0.0.1:8899/index.html?store=1';

const FONTS = `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Changa:wght@700;800&family=IBM+Plex+Sans+Arabic:wght@500;600&display=swap" rel="stylesheet">`;
const BG = 'linear-gradient(160deg,#0F3A36 0%,#061514 100%)';
function crates(px, gapR = .14) {
  const w = px, cell = w / (3 + 2 * gapR), gap = cell * gapR, r = cell * .24; let h = '';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const hot = i === 1 && j === 1;
    h += `<rect x="${j * (cell + gap)}" y="${i * (cell + gap)}" width="${cell}" height="${cell}" rx="${r}" fill="${hot ? 'url(#h)' : 'url(#c)'}"/>`;
  }
  return `<svg width="${w}" height="${w}" viewBox="0 0 ${w} ${w}"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC233"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6DC"/><stop offset="1" stop-color="#FFD978"/></linearGradient></defs>${h}</svg>`;
}

// الشاشات: [اسم، عنوان، دالة توصل للشاشة]
const SHOTS = [
  ['1-launch', 'جمعتكم صارت أحلى', async p => {}],
  ['2-pick', 'أكثر من 180 فئة تختارون منها', async p => { await p.click('[data-act=pickgame][data-g=taza]'); await p.waitForTimeout(400); await p.click('[data-act=go]'); await p.waitForTimeout(500); for (const c of ['om', 'foot', 'gulf']) { await p.click(`[data-act=pick][data-id=${c}]`).catch(() => {}); await p.waitForTimeout(60); } await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500); }],
  ['3-board', 'لوحة أسئلة وفريقين', async p => { for (const c of ['sci', 'geo', 'food']) { await p.click(`[data-act=pick][data-id=${c}]`).catch(() => {}); await p.waitForTimeout(60); } await p.click('[data-act=start]'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(2200); }],
  ['4-question', 'كل ما صعب السؤال، زادت النقاط', async p => { await p.click('[data-act=open][data-id=om][data-i="2"]'); await p.waitForTimeout(1600); }],
  ['5-end', 'مين الفايز الليلة؟', async p => { await p.click('[data-act=reveal]'); await p.waitForTimeout(500); await p.click('[data-act=award][data-t="0"]'); await p.waitForTimeout(1500); await p.click('[data-act=menu]'); await p.waitForTimeout(300); await p.click('[data-act=finish]'); await p.waitForTimeout(2600); }],
  ['6-feud', 'وش قالوا الناس؟ خمّنوا أكثر جواب', async p => { await p.click('[data-act=home]'); await p.waitForTimeout(400); await p.click('[data-act=tolaunch]'); await p.waitForTimeout(400); await p.click('[data-act=pickgame][data-g=feud]'); await p.waitForTimeout(400); await p.click('[data-act=fstart]'); await p.waitForTimeout(800); await p.keyboard.press('Escape'); await p.waitForTimeout(2200); }],
];
// الأجهزة: [اسم، عرض، طول، كثافة، حجم الصورة النهائي]
const DEVICES = [
  ['iphone-6.9', 440, 956, 3, [1320, 2868]],
  ['ipad-13', 1032, 1376, 2, [2064, 2752]],
  ['android', 360, 720, 3, [1080, 2160]],
];

const { chromium } = await import(process.env.PW_MODULE || 'playwright');
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
for (const [dev, w, h, dpr, [W, H]] of DEVICES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: dev !== 'ipad-13', locale: 'ar' });
  await ctx.addInitScript(() => { try { localStorage.setItem('taza-tour', '1'); localStorage.setItem('taza-tour-feud', '1'); } catch (e) {} });
  await ctx.route('https://dvquegdnwtwatfvvbtlj.supabase.co/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  const p = await ctx.newPage();
  await p.goto(BASE); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1200);
  for (const [name, , go] of SHOTS) {
    try { await go(p); } catch (e) { console.log('skip', dev, name, e.message); }
    await p.screenshot({ path: `${OUT}/raw/${dev}-${name}.png` });
  }
  await ctx.close();
  // تركيب: عنوان فوق، والشاشة في إطار تحت
  const comp = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const cp = await comp.newPage();
  for (const [name, title] of SHOTS) {
    const img = readFileSync(`${OUT}/raw/${dev}-${name}.png`).toString('base64');
    const pad = Math.round(W * .08), fs = Math.round(W * (dev === 'ipad-13' ? .052 : .078)), top = Math.round(H * .14);
    const ratio = (h / w), iw = W - pad * 2, ih = Math.round(iw * ratio), maxH = H - top - pad;
    const fw = ih > maxH ? Math.round(maxH / ratio) : iw, fh = Math.min(ih, maxH);
    await cp.setContent(`<!doctype html><html dir="rtl"><head>${FONTS}<style>
      *{box-sizing:border-box}body{margin:0;width:${W}px;height:${H}px;background:${BG};display:flex;flex-direction:column;align-items:center;font-family:Changa,sans-serif;overflow:hidden}
      h1{margin:0;height:${top}px;display:flex;align-items:center;justify-content:center;padding:0 ${pad}px;color:#EAF4F1;font-weight:800;font-size:${fs}px;line-height:1.2;text-align:center}
      .f{width:${fw}px;height:${fh}px;border-radius:${Math.round(W * .05)}px;overflow:hidden;box-shadow:0 ${Math.round(W * .02)}px ${Math.round(W * .06)}px rgba(0,0,0,.45),0 0 0 ${Math.max(4, Math.round(W * .008))}px rgba(255,194,51,.35)}
      .f img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
    </style></head><body><h1>${title}</h1><div class="f"><img src="data:image/png;base64,${img}"></div></body></html>`);
    await cp.waitForLoadState('networkidle'); await cp.evaluate(() => document.fonts.ready); await cp.waitForTimeout(300);
    await cp.screenshot({ path: `${OUT}/${dev}-${name}.png` });
  }
  await comp.close();
}

// الأيقونة بالاسم، وصورة Google Play الكبيرة
const art = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
await art.setContent(`<!doctype html><html><head>${FONTS}<style>body{margin:0;width:1024px;height:1024px;background:${BG};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px}b{font:800 250px/0.9 Changa,sans-serif;color:#FFC233;letter-spacing:-.01em}</style></head><body>${crates(330)}<b>طازة</b></body></html>`);
await art.waitForLoadState('networkidle'); await art.evaluate(() => document.fonts.ready); await art.waitForTimeout(300);
await art.screenshot({ path: `${OUT}/icon-named-1024.png` });
await art.setViewportSize({ width: 1024, height: 500 });
await art.setContent(`<!doctype html><html dir="rtl"><head>${FONTS}<style>body{margin:0;width:1024px;height:500px;background:${BG};display:flex;align-items:center;justify-content:center;gap:64px;font-family:Changa,sans-serif}div{display:flex;flex-direction:column;gap:6px}b{font:800 150px/1 Changa;color:#FFC233}span{font:600 40px/1.3 'IBM Plex Sans Arabic';color:#EAF4F1}</style></head><body><div><b>طازة</b><span>لعبة أسئلة لجمعات العائلة والربع</span></div>${crates(250)}</body></html>`);
await art.waitForLoadState('networkidle'); await art.evaluate(() => document.fonts.ready); await art.waitForTimeout(300);
await art.screenshot({ path: `${OUT}/google-feature-1024x500.png` });
await browser.close(); srv.close();
console.log('done');
