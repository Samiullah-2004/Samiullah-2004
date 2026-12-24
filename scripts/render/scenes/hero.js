import { THREE, mat, rig, font, glyphs, slab, ease, mesh, floor } from '/kit.js'
export const size = (o) => (o.big ? [1280, 600] : [960, 450]), frames = 120
export const studio = () => ({ samples: 32, exposure: 0.95, bloom: 0.16, bloomAt: 1.3 })
const LAYERS = [['titanium', 0.17], ['graphite', 0.15], ['glow', 0.025], ['copper', 0.15], ['ceramic', 0.17]], GAP = [0, 0.26, 0.48, 0.54, 0.84]
export async function setup(st, o) {
  rig(st, { span: 8, cone: 0.5, look: [0, 0, 0.6], key: 4.6 })
  floor(st, { rx: 10.5, rz: 5.6, z: 0.9 })
  const f = await font('archivo-exp-800'), f2 = await font('archivo-exp-500'), root = new THREE.Group(); st.scene.add(root); root.rotation.y = 0.07
  const M = Object.fromEntries(LAYERS.map(([m]) => [m, mat[m]()])), L = [], S = 1.62
  const W = [['Samiullah', -0.5], ['Akram', 2.12]].map(([w, z]) => [glyphs(f, w, S, 0.012), z]), half = W[0][0].width / 2
  for (const [G, z] of W) for (const g of G) { let y = 0.01; const glow = new THREE.MeshBasicMaterial(), parts = LAYERS.map(([n, h]) => { const p = mesh(slab(g.shapes, h - (n === 'glow' ? 0 : 0.014), n === 'glow' ? 0.004 : 0.016, 8), n === 'glow' ? glow : M[n], g.x - half, y, z); if (n === 'glow') p.castShadow = false; y += h; p.userData.y = p.position.y; root.add(p); return p }); L.push({ parts, glow, x: g.x + g.w / 2 - half, z: z - S * 0.3, c: (g.x + g.w / 2) / W[0][0].width + (z > 0 ? 0.14 : 0), k: 0 }) }
  // the role, inlaid flat on the floor beside the surname
  const role = mat.ceramic(); role.color.set('#cfc9be')
  for (const g of glyphs(f2, 'Full-stack developer', 0.62, 0.012)) root.add(mesh(slab(g.shapes, 0.05, 0.008, 6), role, g.x - half + 0.12, 0.01, 3.25))
  const lamps = [...Array(6)].map(() => { const l = new THREE.PointLight('#ff9d5c', 0, 2.2, 1.6); root.add(l); return l })
  const cam = st.camera; cam.fov = 25; cam.position.set(0.8, 14.4, 12.9); cam.lookAt(0, 0, 0.72); st.shutter = 0.5 / 120
  const A = new THREE.Color('#ffa869')
  return (t) => { t = ((t % 1) + 1) % 1
    for (const l of L) { const u = t - 0.04 - l.c * 0.38, k = (l.k = ease(u / 0.17) - ease((u - 0.25) / 0.22)); l.parts.forEach((p, i) => { p.position.y = p.userData.y + k * GAP[i] }); l.glow.color.copy(A).multiplyScalar(0.3 + 2.4 * k) }
    const on = [...L].sort((a, b) => b.k - a.k); lamps.forEach((p, i) => { const l = on[i]; p.position.set(l.x, l.parts[2].position.y + 0.02, l.z); p.intensity = 2.4 * Math.max(0, l.k - on[6].k) }) }
}
