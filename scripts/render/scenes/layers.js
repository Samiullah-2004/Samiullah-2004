// One letter of the name, opened up: what each layer of the product is, from the screen down to the servers.
import { THREE, mat, rig, font, glyphs, slab, ease, mesh, floor, lamp } from '/kit.js'
export const size = () => [1280, 620], frames = 120, studio = () => ({ samples: 32, exposure: 0.95, bloom: 0.18, bloomAt: 1.3 })
export async function setup(st) {
  rig(st, { span: 7, cone: 0.45, key: 4.2, sky: 0.35, keyPos: [-8, 12, -3], look: [-2.4, 0, 0] }); floor(st, { rx: 6.6, rz: 5, x: -2, y: -1.62 })
  const S = glyphs(await font('archivo-exp-800'), 'S', 4.1)[0], root = new THREE.Group(); st.scene.add(root); root.position.set(-3.15, 0, 0); root.rotation.y = 0.34
  const L = [['ceramic', 1.72], ['copper', 0.66], ['graphite', -0.4], ['titanium', -1.46]].map(([m, y]) => { const p = mesh(slab(S.shapes, 0.3, 0.03, 20), mat[m](), -S.w / 2, y, 1.45); root.add(p); return { p, y } })
  // a request goes down through the layers as a lit seam, and the answer comes back up
  const halo = L.map(({ y }) => { const m = new THREE.MeshBasicMaterial({ color: 0 }), q = mesh(slab(S.shapes, 0.03, 0.006, 20), m, -S.w / 2, y - 0.036, 1.45); q.castShadow = false; root.add(q); const l = lamp(st, root, 4, 3.4, 2.8); return { m, q, l } })
  const cam = st.camera; cam.fov = 25; cam.position.set(0, 7.9, 13.4); cam.lookAt(0, 0.02, 0); st.shutter = 0.5 / 120
  const A = new THREE.Color('#ffa869'), f = await font('archivo-exp-500'), cer = new THREE.MeshBasicMaterial({ color: '#d9d3c7' })
  st.anchors = L.map(({ y }) => new THREE.Vector3(1.75, y + 0.15, 0.3).applyEuler(root.rotation).add(root.position))
  cam.updateMatrixWorld(); console.log(JSON.stringify(st.anchors.map((v) => { const p = v.clone().project(cam); return [Math.round((p.x + 1) * 640), Math.round((1 - p.y) * 310)] })))
  return (t) => { t = ((t % 1) + 1) % 1; const bump = (c) => { const d = Math.abs(((t - c + 1.5) % 1) - 0.5); return Math.max(0, 1 - (d / 0.085) ** 2) ** 2 }
    halo.forEach(({ m, l, q }, i) => { const k = Math.max(bump(0.1 + i * 0.11), bump(0.86 - i * 0.11)); m.color.copy(A).multiplyScalar(0.12 + 3 * k); const y = L[i].y + 0.05 * k; L[i].p.position.y = y; q.position.y = y - 0.036; l.set(0, y - 0.16, 0, 9 * k) }) }
}
