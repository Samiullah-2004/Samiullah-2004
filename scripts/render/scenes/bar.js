// A space bar that opens a section. b = projects | tools, m=1 for the phone version
import { THREE, mat, rig, slab, ease, mesh, floor, lamp } from '/kit.js'
import { cap, legend, text } from '/keycap.js'
const B = { projects: ['See 9 more projects', 'See 9 more'], tools: ['See all 94 tools', 'See all 94'] }
export const size = (o) => (o.m ? [680, 230] : [1280, 230]), frames = 80, studio = () => ({ samples: 32, exposure: 0.95, bloom: 0.16, bloomAt: 1.2 })
const rr = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); return s }
export const calm = (t) => t < 0.07 || t > 0.73
export async function setup(st, o) {
  const W = o.m ? 5.7 : 11.4, D = 1.5, g = new THREE.Group(); rig(st, { span: 8, key: 2.5, sky: 0.45, rim: 0.9, cone: 0, keyPos: [-7, 12, -5] }); floor(st, { rx: W * 0.62, rz: 1.9, y: -0.34, op: 0.75 })
  g.add(mesh(cap(W, D, 0.5, 0.1), mat.ceramic())); st.scene.add(g)
  const L = legend(await text(B[o.b][o.m ? 1 : 0], { w: o.m ? 1600 : 2560, h: 256, size: 168, ink: '#15181c', align: 'left', font: 'archivo-exp-800' }), o.m ? 4.5 : 7.2, 0.72); L.position.set(o.m ? -W / 2 + 2.55 : -W / 2 + 4.0, 0.492, 0); g.add(L)
  // the copper key on the right carries the arrow
  const key = new THREE.Group(), cu = mat.copper(); cu.roughness = 0.32; key.add(mesh(cap(1.02, 0.9, 0.2, 0.07), cu)); key.scale.setScalar(o.m ? 0.88 : 1); key.position.set(W / 2 - (o.m ? 0.74 : 0.86), 0.47, 0); g.add(key)
  const a = 0.2, c = 0.075, v = new THREE.Shape([[-a - c, c], [-a, c * 2], [0, -a + c * 2], [a, c * 2], [a + c, c], [0, -a - c * 0]].map(([x, y]) => new THREE.Vector2(x, y))), arrow = mesh(slab([v], 0.05, 0.01), mat.ceramic(), 0, 0.2, 0); key.add(arrow)
  let y = -0.32; for (const [m, h] of [['titanium', 0.1], ['copper', 0.08], ['graphite', 0.11]]) { st.scene.add(mesh(slab([rr(W / 2 + 0.13, D / 2 + 0.13, 0.24)], h - 0.01, 0.02), mat[m](), 0, y, 0)); y += h }
  const ls = [-1, 0, 1].map((i) => ({ x: i * W / 3, l: lamp(st, st.scene, 3.4, W / 3, 1.3) })), cam = st.camera, [pw, ph] = size(o), dist = 40, wide = W + 0.75
  cam.near = 10; cam.fov = 2 * Math.atan(wide * ph / pw / 2 / dist) * 180 / Math.PI; const p = 0.93; cam.position.set(0, Math.sin(p) * dist, Math.cos(p) * dist); cam.lookAt(0, 0.02, 0.05); st.shutter = 0.5 / 80
  return (t) => { t = ((t % 1) + 1) % 1; const d = ease((t - 0.4) / 0.05) - ease((t - 0.5) / 0.1), glow = 2.5 + 14 * (ease((t - 0.38) / 0.08) - ease((t - 0.52) / 0.2)), n = ease((t - 0.08) / 0.06) - ease((t - 0.14) / 0.08) + ease((t - 0.22) / 0.06) - ease((t - 0.28) / 0.08)
    g.position.y = 0.06 - 0.15 * d; arrow.position.z = -0.03 + 0.1 * n; ls.forEach(({ x, l }) => l.set(x, 0.0, 0, glow)) }
}
