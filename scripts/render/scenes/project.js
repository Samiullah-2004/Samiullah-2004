// A product as an object: the real interface on a laminated block, with its own parts lifting off the glass.
import { THREE, mat, rig, slab, ease, mesh, floor, img } from '/kit.js'
// parts: [x, y, w, h, corner, height] measured on the 960×540 screenshot
const P = {
  smokescreen: { crop: [45, 0, 895], cam: [-4.6, 12.4, 12], look: [0, 0, 0.62], fov: 26, parts: [[485, 105, 373, 364, 14, 0.42], [103, 356, 151, 35, 9, 0.4], [470, 235, 126, 36, 10, 0.95, 131], [750, 187, 121, 36, 10, 1.05], [753, 466, 117, 37, 10, 0.85], [492, 374, 87, 55, 7, 0.75], [583, 374, 87, 55, 7, 0.7], [673, 374, 87, 55, 7, 0.7], [764, 374, 87, 55, 7, 0.75]] },
  chatspark: { crop: [130, 66, 710], side: 1, docs: true, parts: [[168, 146, 624, 140, 10, 0.4], [370, 392, 120, 38, 9, 0.8], [501, 391, 89, 39, 9, 0.6]] },
  codemeet: { crop: [155, 84, 650], side: -1, parts: [[351, 200, 259, 248, 6, 0.55], [367, 277, 111, 25, 4, 1.0], [367, 310, 227, 28, 4, 0.9], [367, 349, 227, 28, 4, 1.15], [376, 90, 208, 42, 4, 0.5]] },
  comptoir: { side: 1, parts: [[16, 46, 929, 211, 6, 0.3], [17, 342, 225, 196, 8, 0.55], [251, 342, 225, 196, 8, 0.85], [485, 342, 225, 196, 8, 1.1], [719, 342, 225, 196, 8, 0.8]] },
  resumeforge: { crop: [70, 52, 850], side: -1, parts: [[170, 132, 304, 146, 5, 0.35], [170, 333, 304, 146, 5, 0.5], [170, 505, 304, 26, 5, 0.75], [492, 115, 302, 287, 7, 1.05]] },
  billmate: { crop: [165, 46, 545], side: 1, dim: 0.74, darken: 4, parts: [[174, 128, 262, 76, 7, 0.75], [444, 128, 262, 76, 7, 1.05], [174, 224, 262, 122, 7, 0.5]] },
  stowe: { crop: [92, 52, 860], side: -1, parts: [[357, 81, 237, 216, 9, 0.6], [611, 81, 237, 216, 9, 0.95], [357, 312, 237, 216, 9, 0.4], [611, 312, 237, 216, 9, 0.7], [113, 250, 200, 30, 7, 0.5]] },
  onyxchess: { crop: [190, 62, 580], side: 1, parts: [[355, 94, 250, 250, 4, 0.7], [201, 175, 125, 42, 6, 0.5], [201, 226, 125, 48, 6, 0.8], [634, 152, 125, 42, 6, 0.6], [634, 203, 125, 94, 6, 0.95]] },
  livepin: { crop: [600, 100, 330], side: -1, parts: [], pins: [[-2.5, 0.5], [0.6, -1.0], [2.7, 1.1]] },
  moviebrowser: { crop: [68, 0, 694], side: 1, parts: [[84, 89, 123, 231, 6, 0.35], [218, 89, 123, 231, 6, 0.6], [352, 89, 123, 231, 6, 0.9], [486, 89, 123, 231, 6, 1.1], [621, 89, 123, 231, 6, 0.8]] },
  pasteapp: { crop: [225, 92, 510], side: -1, parts: [[285, 106, 389, 270, 8, 0.35], [302, 163, 243, 26, 5, 0.7], [552, 163, 106, 25, 5, 1.05], [302, 201, 356, 160, 5, 0.6]] },
  toolbox: { crop: [55, 0, 850], side: 1, parts: [[544, 99, 337, 302, 16, 0.6], [660, 321, 105, 28, 8, 1.3], [71, 359, 384, 42, 12, 0.8], [71, 99, 187, 23, 11, 0.6]] },
  currency: { crop: [210, 52, 540], side: 1, parts: [[321, 64, 316, 293, 12, 0.35], [345, 142, 268, 38, 7, 0.7], [345, 199, 110, 40, 7, 0.75], [464, 204, 30, 30, 15, 1.1], [503, 199, 110, 40, 7, 0.75], [345, 312, 268, 39, 6, 0.95]] },
  crypto: { crop: [300, 25, 360], side: -1, parts: [[388, 118, 187, 20, 5, 0.6], [428, 143, 57, 18, 4, 0.9, -14], [487, 144, 45, 16, 4, 0.8], [321, 184, 320, 16, 4, 0.5]] },
  skycast: { crop: [296, 72, 370], side: 1, parts: [[380, 119, 203, 156, 6, 0.35], [380, 81, 203, 22, 5, 0.7], [393, 221, 85, 43, 5, 0.75], [484, 221, 85, 43, 5, 0.95]] },
  portfolio: { crop: [16, 0, 928], side: -1, parts: [] },
}
const SMALL = ['onyxchess', 'livepin', 'moviebrowser', 'pasteapp', 'toolbox', 'currency', 'crypto', 'skycast', 'portfolio'] // the extra projects are single stills
export const size = (o) => (o.p === 'smokescreen' ? [1280, 680] : SMALL.includes(o.p) ? [640, 400] : [800, 500]), frames = 100
export const studio = () => ({ samples: 32, exposure: 0.95, bloom: 0.1, bloomAt: 1.4 })
const rr = (x, y, w, h, r) => { const s = new THREE.Shape(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s }
const K = 0.01, W = 960, H = 540
export async function setup(st, o) {
  const c = P[o.p], wide = o.p === 'smokescreen', side = c.side || -1
  rig(st, { span: 8, cone: 0.5, key: 2.6, sky: 0.3, rim: 0.7, keyPos: [side * -9, 13, -5] }); floor(st, { rx: 11, rz: 8, y: -0.75, op: 0.95 })
  const im = await img(`/repo/assets/screens/${o.p}.webp`), root = new THREE.Group(); st.scene.add(root)
  const cv = document.createElement('canvas'); const [cx, cy, cw] = c.crop || [0, 0, W], z = W / cw, e = im.width / W; cv.width = 1920; cv.height = 1080; const q = 2
  const paint = (g) => { g.imageSmoothingQuality = 'high'; g.filter = c.filter || 'none'; g.drawImage(im, cx * e, cy * e, cw * e, cw * e * H / W, 0, 0, 1920, 1080); g.filter = 'none'; if (c.darken) { g.globalCompositeOperation = 'multiply'; for (let i = 0; i < c.darken; i++) g.drawImage(im, cx * e, cy * e, cw * e, cw * e * H / W, 0, 0, 1920, 1080); g.globalCompositeOperation = 'source-over' } }; paint(cv.getContext('2d'))
  c.parts = c.parts.map(([x, y, w, h, r, up, dx]) => [(x - cx) * z, (y - cy) * z, w * z, Math.min(h * z, H - (y - cy) * z - 4), r * z, SMALL.includes(o.p) ? up * 0.55 : up, dx && dx * z])
  const T = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t }
  // a lit display: the picture mostly emits its own light, the glass on top takes the reflections
  const screen = (map) => new THREE.MeshPhysicalMaterial({ color: '#0a0a0a', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: (c.dim || 1) * 1.05, roughness: 0.6, metalness: 0, specularIntensity: 0.25, clearcoat: 0.12, clearcoatRoughness: 0.42, envMapIntensity: 0.55 })
  const face = (x, y, w, h, r, map) => { const s = new THREE.ShapeGeometry(rr((x - W / 2) * K, (H / 2 - y - h) * K, w * K, h * K, r * K), 8), p = s.attributes.position, uv = s.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / K / W + 0.5, p.getY(i) / K / H + 0.5); s.rotateX(-Math.PI / 2); const m = mesh(s, screen(map)); m.castShadow = false; return m }
  const parts = []
  const hole = document.createElement('canvas'); hole.width = cv.width; hole.height = cv.height; const hg = hole.getContext('2d'); paint(hg)
  const copy = () => { const s = document.createElement('canvas'); s.width = cv.width; s.height = cv.height; paint(s.getContext('2d')); return s }, leaf = T(copy())
  const cut = (g, [x, y, w, h, r, , dx]) => { const d = g.getImageData(Math.max(0, x * q + (dx || -5) * (dx ? q : 1)), (y + h / 2) * q, 1, 1).data; g.fillStyle = `rgb(${d[0] * 0.8 | 0},${d[1] * 0.8 | 0},${d[2] * 0.8 | 0})`; g.beginPath(); g.roundRect(x * q - 4, y * q - 4, w * q + 8, h * q + 8, r * q + 4); g.fill() }
  // a panel that carries smaller parts gets their places cut out, so nothing appears twice
  const mapFor = (i) => { const [x, y, w, h] = c.parts[i], on = c.parts.filter((p, j) => j > i && p[0] < x + w && p[0] + p[2] > x && p[1] < y + h && p[1] + p[3] > y); if (!on.length) return leaf; const s = copy(), g = s.getContext('2d'); on.forEach((p) => cut(g, p)); return T(s) }
  c.parts.forEach(([x, y, w, h, r, up], i) => { cut(hg, c.parts[i])
    const a = new THREE.Group(), th = 0.07; a.add(mesh(slab([rr((x - W / 2) * K, (H / 2 - y - h) * K, w * K, h * K, r * K)], th, 0.012), i % 3 === 1 && !wide ? mat.copper() : mat.titanium())); const f = face(x + 0.8, y + 0.8, w - 1.6, h - 1.6, r, mapFor(i)); f.position.y = th + 0.004; a.add(f); root.add(a); parts.push({ a, up, i }) })
  const L = [['titanium', 0.17], ['graphite', 0.14], ['copper', 0.13], ['black', 0.17]], body = rr(-W / 2 * K - 0.16, -H / 2 * K - 0.16, W * K + 0.32, H * K + 0.32, 0.3)
  let y = -0.61; for (const [m, h] of L) { root.add(mesh(slab([body], h - 0.014, 0.02), mat[m](), 0, y, 0)); y += h }
  const base = face(0, 0, W, H, 16, T(hole)); base.position.y = 0.006; root.add(base)
  const docs = []; if (c.docs) for (let i = 0; i < 3; i++) { const d = document.createElement('canvas'); d.width = 300; d.height = 390; const x = d.getContext('2d'); x.fillStyle = '#e9e4da'; x.fillRect(0, 0, 300, 390); x.fillStyle = '#2a2e35'; x.fillRect(30, 34, 130 + i * 30, 16); x.fillStyle = '#9a958b'; for (let k = 0; k < 13; k++) x.fillRect(30, 76 + k * 22, 240 - ((k * 53 + i * 31) % 90), 7); x.fillStyle = '#d8865a'; x.fillRect(30, 76 + (3 + i * 3) * 22 - 5, 170, 17)
    const m = new THREE.MeshPhysicalMaterial({ map: T(d), roughness: 0.7 }), e = new THREE.MeshPhysicalMaterial({ color: '#cfc9be', roughness: 0.7 }), s = mesh(new THREE.BoxGeometry(1.25, 0.03, 1.62), [e, e, m, e, e, e]); root.add(s); docs.push(s) }
  for (const [i, [x, z]] of (c.pins || []).entries()) { const a = 0.95, pt = [[0, 0]]; for (let k = 0; k <= 24; k++) { const v = -0.62 + k / 24 * (Math.PI / 2 + 0.62); pt.push([0.46 * Math.cos(v), a + 0.46 * Math.sin(v)]) }
    const pin = mesh(new THREE.LatheGeometry(pt.map((q) => new THREE.Vector2(Math.max(0, q[0]), q[1])), 64), i === 1 ? mat.copper() : mat.ceramic()), dot = mesh(new THREE.TorusGeometry(0.62, 0.035, 16, 80).rotateX(Math.PI / 2), mat.copper(), x, 0.05, z); pin.position.set(x, 0.02, z); pin.scale.setScalar(1.25); root.add(pin, dot) }
  const cam = st.camera; cam.fov = c.fov || 26.6; cam.position.set(...(c.cam || [side * 4.2, 13, 11.6])); cam.lookAt(...(c.look || [0, 0, 0.42])); st.shutter = 0.5 / 120
  return (t) => { t = ((t % 1) + 1) % 1
    parts.forEach(({ a, up, i }) => { const u = t - 0.04 - i * 0.035; a.position.y = 0.008 + up * (ease(u / 0.24) - ease((u - 0.5) / 0.22)) })
    docs.forEach((s, i) => { const u = (t - 0.02 - i * 0.12) / 0.42, k = ease(u); s.position.set(-6 + k * (2.7 + i * 1.5), 1.7 - k * 1.45, 0.4 + k * 1.05); s.rotation.set(0.1 * (1 - k), 0.2 - i * 0.16, 0.25 * (1 - k)); s.scale.setScalar(Math.max(0.001, 1 - ease((u - 0.8) / 0.25))) }) }
}
