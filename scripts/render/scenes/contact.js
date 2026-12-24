// the last key on the page
import { THREE, mat, rig, slab, ease, mesh, floor, lamp } from '/kit.js'
import { cap, legend, text } from '/keycap.js'
export const size = () => [1280, 520], frames = 100, studio = () => ({ samples: 40, exposure: 0.95, bloom: 0.2, bloomAt: 1.2 })
export async function setup(st) {
  rig(st, { span: 7, cone: 0.42, key: 3.4, sky: 0.35, rim: 1.2, keyPos: [-8, 12, -6] }); floor(st, { rx: 9, rz: 5, y: -0.62, op: 0.95 })
  const g = new THREE.Group(), root = new THREE.Group(); root.rotation.y = 0.13; st.scene.add(root); root.add(g); const cu = mat.copper(); cu.roughness = 0.34; g.add(mesh(cap(7, 2.3, 0.72, 0.17), cu))
  const L = legend(await text("Let's build it", { w: 2048, h: 512, size: 262, ink: '#fff2e2', font: 'archivo-exp-800' }), 5.9, 1.475, 0.5); L.position.y = 0.716; g.add(L)
  const s = new THREE.Shape(), w = 3.72, h = 1.38, r = 0.42; s.moveTo(-w + r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5)
  let y = -0.6; for (const [m, t] of [['titanium', 0.2], ['graphite', 0.17], ['graphite', 0.15]]) { root.add(mesh(slab([s], t - 0.012, 0.03), mat[m](), 0, y, 0)); y += t }
  const lamps = [-1.7, 1.7].map((x) => ({ x, l: lamp(st, root, 6, 3.4, 0.5) }))
  const cam = st.camera; cam.fov = 19; cam.position.set(-0.8, 12.2, 9.4); cam.lookAt(0, 0.1, 0.05); st.shutter = 0.5 / 100
  return (t) => { t = ((t % 1) + 1) % 1; const u = t - 0.3, d = ease(u / 0.05) - ease((u - 0.13) / 0.12); g.position.y = 0.22 - 0.36 * d; lamps.forEach(({ l, x }) => l.set(x, -0.02, 0, 14 * d)) }
}
