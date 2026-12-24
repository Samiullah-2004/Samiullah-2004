// Shared set: one light rig, one material family, one typeface. Every picture on the page is shot with this.
import { THREE } from '/studio.js'
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js'
import { Font } from 'three/addons/loaders/FontLoader.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { THREE, RoundedBoxGeometry }
const P = (o) => new THREE.MeshPhysicalMaterial(o)
export const mat = {
  ceramic: () => P({ color: '#e9e4da', roughness: 0.42, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.25 }),
  copper: () => P({ color: '#d8865a', roughness: 0.24, metalness: 1 }),
  graphite: () => P({ color: '#22262c', roughness: 0.38, metalness: 0.75 }),
  black: () => P({ color: '#0c0e11', roughness: 0.2, metalness: 0.6, clearcoat: 1, clearcoatRoughness: 0.08 }),
  titanium: () => P({ color: '#9b9a98', roughness: 0.34, metalness: 1 }),
  glow: (k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a4d').multiplyScalar(k) }); return m },
}
export function rig(st, { key = 5, sky = 0.35, rim = 1.4, span = 8, cone = 0.5, look = [0, 0, 0], keyPos = [-9, 13, -4] } = {}) {
  st.environment([
    { pos: [-8, 8, -4], size: [7, 5], color: '#fff1e0', power: 4 },
    { pos: [9, 4, -6], size: [3, 9], color: '#bcd2ff', power: 5 },
    { pos: [-3, 1.6, 10], size: [12, 1.6], color: '#fff4e8', power: 4.5 },
    { pos: [-2, -5, 8], look: [0, 0, 0], size: [13, 3.4], color: '#ffe9d6', power: 2.6 },
    { pos: [8, 5, 7], size: [2, 6], color: '#ffd9b8', power: 2.2 },
  ], 0.03)
  st.areaLight({ pos: keyPos, look, size: 5, color: '#fff0de', power: key, span, cone })
  st.areaLight({ pos: [10, 6, -9], look, size: 3, color: '#a9c6ff', power: rim, span })
  st.sky({ power: sky, color: '#c9d6f0', span })
}
// a dark floor that only exists where light falls on it: it fades to the page colour before the picture ends
export function floor(st, { y = 0, rx = 8, rz = 5, x = 0, z = 0, color = '#1b2027', rough = 0.55, op = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), r = g.createRadialGradient(256, 256, 0, 256, 256, 256)
  for (let i = 0; i <= 20; i++) { const v = Math.round(255 * op * Math.pow(Math.cos(i / 20 * Math.PI / 2), 1.6)); r.addColorStop(i / 20, `rgb(${v},${v},${v})`) } g.fillStyle = r; g.fillRect(0, 0, 512, 512)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0.1, alphaMap: new THREE.CanvasTexture(c), transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; st.scene.add(m); return m
}
let fonts = {}
export async function font(n) { return (fonts[n] ??= new Font(new TTFLoader().parse(await (await fetch(`/fonts/${n}.ttf`)).arrayBuffer()))) }
// one entry per glyph: { ch, shapes, x (pen position), w (advance) }, unit = font size
export function glyphs(f, text, size, track = 0) {
  const k = size / f.data.resolution; let x = 0; const out = []
  for (const ch of text) { const g = f.data.glyphs[ch] || f.data.glyphs['?'], w = g.ha * k + track * size; if (ch !== ' ') { const s = f.generateShapes(ch, size); if (ch === 'i' || ch === 'j') lift(s, size * 0.085); out.push({ ch, shapes: s, x, w }) } x += w }
  out.width = x - track * size; return out
}
// seen from a low angle the dot of an i merges with its stem, so it sits a little higher than the type designer drew it
function lift(s, d) { const top = s.map((q) => Math.min(...q.getPoints(4).map((p) => p.y))), i = top.indexOf(Math.max(...top)); s[i] = new THREE.Shape(s[i].getPoints(16).map((p) => new THREE.Vector2(p.x, p.y + d))) }
export function slab(shapes, h, bevel = 0.012, curve = 10) { // flat plate of thickness h, lying on XZ with its top facing +Y
  const g = new THREE.ExtrudeGeometry(shapes, { depth: Math.max(h - 2 * bevel, 0.001), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: curve })
  g.translate(0, 0, bevel); g.rotateX(-Math.PI / 2); return g
}
export const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10) }
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o }
export const img = (u) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('image ' + u)); i.src = u })
export async function tex(u) { const t = new THREE.Texture(await img(u)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t }

// a warm lamp hidden between layers; spread over `w`×`d` so it never shows up as a dot in the metal
export function lamp(st, parent, reach = 2.4, w = 1, d = 1) { const l = new THREE.PointLight('#ff9d5c', 0, reach, 1.4); parent.add(l); return { set(x, y, z, k) { const j = st.jit || [0, 0, 0]; l.position.set(x + j[0] * w, y, z + j[1] * d); l.intensity = k } } }
