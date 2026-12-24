// One category of tools as a tray of keycaps with their names. c = category number, m=1 for the phone version
import { THREE, mat, rig, ease, mesh, floor, lamp } from '/kit.js'
import { cap, logo, legend, text } from '/keycap.js'
import { skillCategories } from '/repo/scripts/content.mjs'
const CELL = 1.52, ROW = 1.92, PITCH = 1.0, layout = (o) => { const n = skillCategories[+o.c].items.length, cols = o.m ? 3 : 6, rows = Math.ceil(n / cols), head = o.m ? 0.95 : 0, wide = o.m ? 3 * 1.62 + 0.2 : 12.55, deep = rows * ROW + head; return { cols, rows, head, wide, deep, tall: deep * Math.sin(PITCH) + 0.42 } }
export const size = (o) => { const { wide, tall } = layout(o), w = o.m ? 680 : 1280; return [w, Math.round(w * tall / wide / 2) * 2] }, frames = 100, studio = () => ({ samples: 32, exposure: 0.95, bloom: 0.14, bloomAt: 1.3 })
const flat = async (str, h, o) => { const lines = str.split('\n'), c = document.createElement('canvas'), k = 150, one = await Promise.all(lines.map((l) => text(l, { w: 1400, h: 190, size: k, ...o }))); c.width = 1400; c.height = 190 * lines.length; one.forEach((q, i) => c.getContext('2d').drawImage(q, 0, i * 190)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; const u = h / k, m = new THREE.Mesh(new THREE.PlaneGeometry(1400 * u, 190 * lines.length * u / Math.sin(PITCH)).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.renderOrder = 3; m.userData = { w: 1400 * u, d: 190 * lines.length * u / Math.sin(PITCH) }; return m }
// break a name over two lines where the halves come out most even
const wrap = (s, max) => { if (s.length <= max || !s.includes(' ')) return s; const w = s.split(' '); let best = s, b = 99; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), c = w.slice(i).join(' '), l = Math.max(a.length, c.length); if (l < b) { b = l; best = a + '\n' + c } } return best }
// two keys are pressed per loop, at a different moment in every tray
const when = (o) => [0.12 + +o.c * 0.23 % 0.3, 0.5 + +o.c * 0.17 % 0.3]
export const calm = (t, o) => when(o).every((h) => t < h - 0.01 || t > h + 0.15)
export async function setup(st, o) {
  const { cols, head, wide, deep } = layout(o), { label, items } = skillCategories[+o.c], cell = o.m ? 1.62 : CELL, x0 = o.m ? -cell : wide / 2 - 0.12 - (cols - 0.5) * cell, z0 = -deep / 2 + head + 0.68
  rig(st, { span: 8, key: 2.9, sky: 0.4, rim: 1, cone: 0, keyPos: [-7, 12, -6] }); floor(st, { rx: wide * 0.56, rz: deep * 0.62, y: -0.02, op: 0.5 })
  const name = await flat(wrap(label.replace(' / ', ' and ').replace(' & ', ' and '), 12), o.m ? 0.42 : 0.4, { align: 'left', ink: '#f1ece2', font: 'archivo-exp-500' }); name.position.set(-wide / 2 + (o.m ? 0.22 : 0.15) + name.userData.w / 2, 0, -deep / 2 + (o.m ? 0.12 : 0.3) + name.userData.d / 2); st.scene.add(name)
  const G = mat.graphite(); G.metalness = 0.25; G.roughness = 0.5; G.color.set('#2a3038'); const C = cap(0.98, 0.98, 0.46, 0.1), keys = []
  for (const [i, it] of items.entries()) { const g = new THREE.Group(), x = x0 + (i % cols) * cell, z = z0 + Math.floor(i / cols) * ROW; g.add(mesh(C, G)); const l = legend(await logo(it, 256), 0.54, 0.54, 0.52); l.material.color.set('#8c8c8c'); l.position.y = 0.452; g.add(l); g.position.set(x, 0.05, z); st.scene.add(g); keys.push({ g, x, z })
    const n = await flat(wrap(it.name, 12), 0.185, { ink: '#d3cec4', font: 'archivo-500' }); n.position.set(x, 0, z + 0.6 + n.userData.d / 2); st.scene.add(n) }
  const lamps = [0, 1].map(() => lamp(st, st.scene, 2.4, 0.7, 0.7)), cam = st.camera, [pw, ph] = size(o), dist = 60; cam.near = 20; cam.fov = 2 * Math.atan(wide * ph / pw / 2 / dist) * 180 / Math.PI; cam.position.set(0, Math.sin(PITCH) * dist, Math.cos(PITCH) * dist); cam.lookAt(0, 0.1, 0); st.shutter = 0.5 / 100
  const s = +o.c, [a, b] = when(o), hits = [[s * 5 % items.length, a], [(s * 5 + Math.ceil(items.length / 2)) % items.length, b]]
  return (t) => { t = ((t % 1) + 1) % 1; keys.forEach((k) => (k.g.position.y = 0.05)); hits.forEach(([i, h], j) => { const d = ease((t - h) / 0.03) - ease((t - h - 0.07) / 0.07); keys[i].g.position.y -= 0.17 * d; lamps[j].set(keys[i].x, 0.06, keys[i].z, 7 * d) }) }
}
