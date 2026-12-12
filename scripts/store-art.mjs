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

const FONTS = `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Changa:wght@700;800&family=Righteous&family=IBM+Plex+Sans+Arabic:wght@500;600&display=swap" rel="stylesheet">`;
const BG = 'radial-gradient(60% 45% at 100% 0,rgba(255,63,164,.22),transparent 70%),radial-gradient(60% 45% at 0 100%,rgba(41,227,255,.18),transparent 70%),linear-gradient(180deg,#0E0B1F 0%,#17123A 100%)';
// لوجو QAtch: مربع كحلي، إطار وردي مضيء، وQA زرقاء مضيئة (مقاس px)
function qicon(px, { bg = true } = {}) {
  const k = px / 300;
  return `<div style="position:relative;width:${px}px;height:${px}px;${bg ? 'background:#17123A;' : ''}"><div style="position:absolute;left:${30 * k}px;top:${30 * k}px;width:${240 * k}px;height:${240 * k}px;box-sizing:border-box;border:${6 * k}px solid #FF3FA4;border-radius:${46 * k}px;box-shadow:0 0 ${18 * k}px #FF3FA4,inset 0 0 ${18 * k}px rgba(255,63,164,.45)"></div><div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 ${128 * k}px/1 'Righteous',sans-serif;letter-spacing:${-2 * k}px;color:#29E3FF;text-shadow:0 0 ${22 * k}px #29E3FF">QA</div></div>`;
}
const WM = (px) => `<b dir="ltr" style="font:400 ${px}px/1 'Righteous',sans-serif;letter-spacing:-.01em"><span style="color:#29E3FF;text-shadow:0 0 ${px * .25}px rgba(41,227,255,.75)">QA</span><span style="color:#fff;text-shadow:0 0 ${px * .2}px rgba(255,255,255,.3)">tch</span></b>`;

// الشاشات: [اسم، عنوان، دالة توصل للشاشة]
const SHOTS = [
  ['1-launch', 'أربع ألعاب لجمعتكم', async p => {}],
  ['2-pick', '231 فئة تختارون منها', async p => { await p.click('[data-act=pickgame][data-g=taza]'); await p.waitForTimeout(400); await p.click('[data-act=go]'); await p.waitForTimeout(500); for (const c of ['om', 'foot', 'gulf']) { await p.click(`[data-act=pick][data-id=${c}]`).catch(() => {}); await p.waitForTimeout(60); } await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(2500); }],
  ['3-board', 'لوحة أسئلة وفريقين', async p => { for (const c of ['sci', 'geo', 'food']) { await p.click(`[data-act=pick][data-id=${c}]`).catch(() => {}); await p.waitForTimeout(60); } await p.click('[data-act=start]'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); await p.waitForTimeout(4000); }],
  ['4-question', 'كل ما صعب السؤال، زادت النقاط', async p => { await p.click('[data-act=open][data-id=om][data-i="2"]'); await p.waitForTimeout(1600); if (await p.locator('[data-act=spgo]').count()) { await p.click('[data-act=spgo]'); await p.waitForTimeout(1400); } }],
  ['5-end', 'مين الفايز الليلة؟', async p => { await p.click('[data-act=reveal]'); await p.waitForTimeout(500); await p.click('[data-act=award][data-t="0"]'); await p.waitForTimeout(1500); await p.click('[data-act=menu]'); await p.waitForTimeout(300); await p.click('[data-act=endq]').catch(() => {}); await p.waitForTimeout(300); await p.click('[data-act=finish]'); await p.waitForTimeout(2600); }],
  ['6-feud', 'وش قالوا الناس؟ خمّنوا أكثر جواب', async p => { await p.click('[data-act=home]'); await p.waitForTimeout(400); await p.click('[data-act=tolaunch] >> visible=true'); await p.waitForTimeout(400); await p.click('[data-act=pickgame][data-g=feud]'); await p.waitForTimeout(400); await p.click('[data-act=fstart]'); await p.waitForTimeout(800); await p.keyboard.press('Escape'); await p.waitForTimeout(3000); if (await p.locator('[data-act=hostqrx]').count()) { await p.click('[data-act=hostqrx]'); await p.waitForTimeout(300); } }],
  ['7-hrf', 'حروف: خذوا الحروف ووصّلوا طريقكم', async p => { await p.evaluate(() => { localStorage.removeItem('qatch-hrf'); }); await p.goto(BASE); await p.waitForTimeout(1200); await p.click('[data-act=pickgame][data-g=hrf]'); await p.waitForTimeout(400); await p.click('#hform button[type=submit]'); await p.waitForTimeout(800); if (await p.locator('[data-act=hostqrx]').count()) { await p.click('[data-act=hostqrx]'); await p.waitForTimeout(300); } for (const i of [6, 7, 12]) { await p.click(`.hx[data-i="${i}"]`).catch(() => {}); await p.waitForTimeout(400); await p.click('[data-act=hwin][data-t="' + (i % 2) + '"]').catch(() => {}); await p.waitForTimeout(700); } }],
  ['8-top10', 'توب 10: اكشفوا القائمة المخفية', async p => { await p.goto(BASE); await p.waitForTimeout(1200); await p.click('[data-act=pickgame][data-g=top]'); await p.waitForTimeout(400); await p.check('input[name=tpg][value=geo]').catch(() => {}); await p.click('#tpform0 button[type=submit]'); await p.waitForTimeout(800); if (await p.locator('[data-act=hostqrx]').count()) { await p.click('[data-act=hostqrx]'); await p.waitForTimeout(300); } const ans = await p.evaluate(() => { const l = topLists().find(x => x.id === TP.ids[0]); return [...new Set([l.a[0][0], l.a[3][0], l.a[l.a.length - 2][0]])]; }); for (const a of ans) { await p.fill('#tpin', a); await p.press('#tpin', 'Enter'); await p.waitForTimeout(700); } await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600); }],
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
  await ctx.addInitScript(() => { try { localStorage.setItem('taza-tour', '1'); localStorage.setItem('qatch-auth-seen', '1'); localStorage.setItem('qatch-pass', '{"until":9999999999999}'); localStorage.setItem('taza-tour-feud', '1'); } catch (e) {} });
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
      .f{width:${fw}px;height:${fh}px;border-radius:${Math.round(W * .05)}px;overflow:hidden;box-shadow:0 ${Math.round(W * .02)}px ${Math.round(W * .06)}px rgba(0,0,0,.5),0 0 0 ${Math.max(4, Math.round(W * .008))}px rgba(255,63,164,.55),0 0 ${Math.round(W * .03)}px rgba(255,63,164,.35)}
      .f img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
    </style></head><body><h1>${title}</h1><div class="f"><img src="data:image/png;base64,${img}"></div></body></html>`);
    await cp.waitForLoadState('networkidle'); await cp.evaluate(() => document.fonts.ready); await cp.waitForTimeout(300);
    await cp.screenshot({ path: `${OUT}/${dev}-${name}.png` });
  }
  await comp.close();
}

// الأيقونة، وملفات أيقونة أندرويد، وشاشة البداية، وصورة Google Play الكبيرة
const art = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
async function draw(w, h, html, path, transparent = false) {
  await art.setViewportSize({ width: w, height: h });
  await art.setContent(`<!doctype html><html><head>${FONTS}<style>html,body{margin:0;width:${w}px;height:${h}px;${transparent ? 'background:transparent' : ''}}</style></head><body>${html}</body></html>`);
  await art.waitForLoadState('networkidle'); await art.evaluate(() => document.fonts.ready); await art.waitForTimeout(300);
  await art.screenshot({ path, omitBackground: transparent });
}
await draw(1024, 1024, qicon(1024), `${OUT}/icon-1024.png`);
await draw(1024, 1024, `<div style="width:1024px;height:1024px;display:flex;align-items:center;justify-content:center">${qicon(680, { bg: false })}</div>`, `${OUT}/icon-foreground.png`, true);
await draw(1024, 1024, `<div style="width:1024px;height:1024px;background:#17123A"></div>`, `${OUT}/icon-background.png`);
await draw(2732, 2732, `<div style="width:2732px;height:2732px;background:${BG};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:90px"><div style="border-radius:150px;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.5)">${qicon(640)}</div>${WM(300)}</div>`, `${OUT}/splash.png`);
await draw(1024, 500, `<div dir="rtl" style="width:1024px;height:500px;background:${BG};display:flex;align-items:center;justify-content:center;gap:64px;font-family:Changa,sans-serif"><div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start">${WM(140)}<span style="font:600 38px/1.3 'IBM Plex Sans Arabic';color:#EAE7FF">أربع ألعاب أسئلة لجمعات العائلة والربع</span></div><div style="border-radius:56px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.5)">${qicon(260)}</div></div>`, `${OUT}/google-feature-1024x500.png`);
await browser.close(); srv.close();
console.log('done');
