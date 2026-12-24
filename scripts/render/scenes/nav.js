// four wide keys, one per contact link; each file is one key, and they are pressed one after another
import { THREE, mat, rig, slab, ease, mesh, floor, lamp } from '/kit.js'
import { cap, logo, legend, text } from '/keycap.js'
const K = { email: ['Email me', 'copper', null], linkedin: ['LinkedIn', 'graphite', { icon: 'Logos/linkedin.svg' }], upwork: ['Upwork', 'graphite', { icon: 'Logos/upwork.svg' }], portfolio: ['Portfolio', 'graphite', null] }
export const size = () => [420, 200], frames = 80, studio = () => ({ samples: 40, exposure: 0.95, bloom: 0.14, bloomAt: 1.3, shadow: 1024 })
export async function setup(st, o) {
  rig(st, { span: 4, cone: 0.35, key: 3.8, sky: 0.4, rim: 1.1, keyPos: [-7, 12, -5] }); floor(st, { rx: 2.35, rz: 1.3, y: -0.32, op: 0.6 })
  const [label, m] = K[o.k], i = Object.keys(K).indexOf(o.k), g = new THREE.Group(), M = mat[m](), dark = m === 'graphite'; if (dark) { M.metalness = 0.25; M.roughness = 0.5; M.color.set('#2a3038') }
  g.add(mesh(cap(3.5, 1.16, 0.5, 0.1), M)); const L = legend(await text(label, { w: 1024, h: 256, size: 178, ink: '#fbf3e6' }), 2.75, 0.69, 0.45); L.position.y = 0.492; g.add(L); st.scene.add(g)
  const s = new THREE.Shape(), w = 1.86, h = 0.7, r = 0.2; s.moveTo(-w + r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5)
  st.scene.add(mesh(slab([s], 0.1, 0.02), mat.titanium(), 0, -0.3, 0), mesh(slab([s], 0.07, 0.02), mat.copper(), 0, -0.19, 0), mesh(slab([s], 0.09, 0.02), mat.graphite(), 0, -0.11, 0))
  const la = lamp(st, st.scene, 3, 3, 1.2)
  const cam = st.camera; cam.fov = 13.4; cam.position.set(0, 8.6, 6.4); cam.lookAt(0, 0.05, 0.05); st.shutter = 0.5 / 80
  return (t) => { t = ((t % 1) + 1) % 1; const u = t - 0.1 - i * 0.19, d = ease(u / 0.05) - ease((u - 0.09) / 0.1); g.position.y = 0.06 - 0.18 * d; la.set(0, 0.0, 0, 7 * d) }
}
