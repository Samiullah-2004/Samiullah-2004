import { THREE, mat, mesh, img } from '/kit.js'
// a sculpted keycap: rounded-rectangle rings lofted from skirt to top, with a soft shoulder and a shallow dish
export function cap(w = 0.94, d = 0.94, h = 0.42, inset = 0.1) {
  const N = 9, ring = (iw, r, y) => { const a = w / 2 - iw, b = d / 2 - iw, o = []; for (let q = 0; q < 4; q++) for (let i = 0; i < N; i++) { const t = (q + i / (N - 1)) * Math.PI / 2, cx = (q === 0 || q === 3 ? 1 : -1) * (a - r), cz = (q < 2 ? 1 : -1) * (b - r); o.push([cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]) } return o }
  const R = [ring(0, 0.09, 0), ring(0.004, 0.09, 0.02)], s = 0.06; R.push(ring(inset - 0.012, 0.13, h - s)); for (let i = 1; i <= 6; i++) { const t = i / 6 * Math.PI / 2; R.push(ring(inset - 0.012 + (1 - Math.cos(t)) * s, 0.13, h - s + Math.sin(t) * s)) }
  for (let i = 1; i <= 5; i++) R.push(ring(inset + 0.05 + i * 0.045 * Math.min(1, d), 0.12 - i * 0.012, h - 0.004 * i))
  const P = R.flat(2), I = [], M = N * 4; for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < M; i++) { const a = k * M + i, b = k * M + (i + 1) % M; I.push(a, a + M, b, b, a + M, b + M) }
  const c = P.length / 3; P.push(0, h - 0.022, 0); for (let i = 0; i < M; i++) I.push((R.length - 1) * M + i, c, (R.length - 1) * M + (i + 1) % M)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
let lines
const STILL = { 'Logos/gemini.svg': 'Still/gemini.svg', 'Animated/vscode-original.svg': 'Still/vscode.svg', 'Animated/logos--zod.svg': 'Still/zod.svg' }
export async function logo({ icon, mono, recolor }, px = 256, ink = '#ece7dd') {
  if (icon.startsWith('lucide:')) { // no brand mark exists, so it gets a line icon in copper
    lines ??= await (await fetch('/repo/scripts/lucide.json')).json(); const n = lines[icon.slice(7)]; if (!n) throw new Error('no icon ' + icon)
    const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(await img(URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="#f0a273" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${n.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('')}</svg>`], { type: 'image/svg+xml' }))), 0, 0); return c }
  const u = '/repo/Icons/' + (STILL[icon] || icon), c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'); let src = u
  if (u.endsWith('.svg')) { let s = (await (await fetch(u)).text()).replace(/<style>[\s\S]*?<\/style>/g, ''); for (const [a, b] of Object.entries(recolor || {})) s = s.replaceAll(new RegExp(a, 'gi'), b); const e = new DOMParser().parseFromString(s, 'image/svg+xml').documentElement, vb = (e.getAttribute('viewBox') || `0 0 ${parseFloat(e.getAttribute('width'))} ${parseFloat(e.getAttribute('height'))}`).split(/[\s,]+/).map(Number), k = px / Math.max(vb[2], vb[3]); e.setAttribute('viewBox', vb.join(' ')); e.setAttribute('width', vb[2] * k); e.setAttribute('height', vb[3] * k); src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(e)], { type: 'image/svg+xml' })) }
  const i = await img(src), k = px / Math.max(i.width, i.height); g.drawImage(i, (px - i.width * k) / 2, (px - i.height * k) / 2, i.width * k, i.height * k)
  if (mono) { g.globalCompositeOperation = 'source-in'; g.fillStyle = ink; g.fillRect(0, 0, px, px) } return c
}
let ff
export async function text(str, { w = 1024, h = 256, size = 130, ink = '#1a1d22', align = 'center', font = 'archivo-semi-600' } = {}) {
  ff ??= {}; if (!ff[font]) { const f = new FontFace(font, `url(/fonts/${font}.ttf)`); await f.load(); document.fonts.add(f); ff[font] = 1 }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.font = `${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = ink; g.fillText(str, align === 'center' ? w / 2 : 8, h / 2 + size * 0.03); return c
}
// printed or shine-through legend lying on top of a cap
export function legend(canvas, w, h, lit = 0) {
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.5, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: lit, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; m.renderOrder = 2; return m
}
