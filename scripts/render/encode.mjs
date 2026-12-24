// node encode.mjs frames_dir out.webp [ms=50] [q=70] [crop=l,t,w,h] [w=720] [ov=labels.png] [fade=top,right,bottom,left %] [step=1]
import sharp from 'sharp'
import fs from 'node:fs'
process.chdir(import.meta.dirname)
const [dir, out, ...kv] = process.argv.slice(2), o = Object.fromEntries(kv.map((x) => x.split('='))), t0 = Date.now(), step = +(o.step || 1)
sharp.cache(false); sharp.concurrency(4)
// the light on the floor fades to the page colour before the frame ends, so no edge shows on GitHub's dark page
const pad = (o.fade || '6,6,18,6').split(',').map((v) => +v / 100), ramp = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
const fader = async (w, h) => { const d = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = Math.min(ramp(y / (pad[0] * h)), ramp((h - 1 - y) / (pad[2] * h))) * Math.min(ramp(x / (pad[3] * w)), ramp((w - 1 - x) / (pad[1] * w))), i = (y * w + x) * 4; d[i] = 13; d[i + 1] = 17; d[i + 2] = 23; d[i + 3] = Math.round((1 - k) * 255) } return sharp(d, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer() }
let fade
const files = fs.readdirSync(dir).filter((f) => /^f\d{4}\.png$/.test(f)).sort().filter((_, i) => i % step === 0), B = []
for (let i = 0; i < files.length; i += 8) B.push(...await Promise.all(files.slice(i, i + 8).map(async (f) => {
  let s = sharp(`${dir}/${f}`); if (o.ov) s = sharp(await s.composite([{ input: o.ov }]).png({ compressionLevel: 1 }).toBuffer()); if (o.crop) { const [left, top, width, height] = o.crop.split(',').map(Number); s = s.extract({ left, top, width, height }) }
  if (o.w) s = s.resize(+o.w, null, { kernel: 'lanczos3' }); const b = await s.png({ compressionLevel: 1 }).toBuffer(); fade ??= sharp(b).metadata().then((m) => fader(m.width, m.height)); return sharp(b).composite([{ input: await fade }]).removeAlpha().png({ compressionLevel: 1 }).toBuffer() })))

// libwebp's own animation encoder keeps "nearly equal" pixels from earlier frames, which shows up as blocks in dark shadows.
// So the file is put together here: every frame redraws the whole rectangle that changed, as an ordinary still.
const raw = (b) => sharp(b).raw().toBuffer(), q = +(o.q || 70), ms = +(o.ms || 50) * step, { width: W, height: H } = await sharp(B[0]).metadata()
const u24 = (n) => Buffer.from([n & 255, (n >> 8) & 255, (n >> 16) & 255]), chunk = (id, d) => { const h = Buffer.alloc(8); h.write(id, 0, 'latin1'); h.writeUInt32LE(d.length, 4); return Buffer.concat([h, d, Buffer.alloc(d.length & 1)]) }
const vp8 = (f) => { let p = 12; while (p < f.length) { const id = f.toString('latin1', p, p + 4), n = f.readUInt32LE(p + 4); if (id === 'VP8 ') return f.subarray(p, p + 8 + n + (n & 1)); p += 8 + n + (n & 1) } throw new Error('no VP8 chunk') }
const F = []; let prev = null
for (const b of B) { const c = await raw(b); let x0 = W, y0 = H, x1 = -1, y1 = -1
  if (!prev) { x0 = y0 = 0; x1 = W - 1; y1 = H - 1 } else for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) if (Math.abs(c[i] - prev[i]) > 1 || Math.abs(c[i + 1] - prev[i + 1]) > 1 || Math.abs(c[i + 2] - prev[i + 2]) > 1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < 0) { F.at(-1).ms += ms; continue }
  x0 &= ~1; y0 &= ~1; F.push({ b, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ms }); prev = c }
for (let i = 0; i < F.length; i += 6) await Promise.all(F.slice(i, i + 6).map(async (f) => { f.d = vp8(await sharp(f.b).extract({ left: f.x, top: f.y, width: f.w, height: f.h }).webp({ quality: q, effort: +(o.e || 5), smartSubsample: true }).toBuffer()) }))
const body = Buffer.concat([chunk('VP8X', Buffer.concat([Buffer.from([2, 0, 0, 0]), u24(W - 1), u24(H - 1)])), chunk('ANIM', Buffer.from([23, 17, 13, 255, 0, 0])), ...F.map((f) => chunk('ANMF', Buffer.concat([u24(f.x / 2), u24(f.y / 2), u24(f.w - 1), u24(f.h - 1), u24(f.ms), Buffer.from([2]), f.d])))])
const head = Buffer.alloc(12); head.write('RIFF', 0); head.writeUInt32LE(body.length + 4, 4); head.write('WEBP', 8); fs.writeFileSync(out, Buffer.concat([head, body]))
const m = await sharp(out, { animated: true }).metadata(); console.log(out.split('/').pop(), (fs.statSync(out).size / 1024 | 0) + ' KB', m.width + 'x' + m.pageHeight, m.pages, 'frames', m.delay.reduce((a, b) => a + b) + ' ms', ((Date.now() - t0) / 1000).toFixed(0) + 's')
