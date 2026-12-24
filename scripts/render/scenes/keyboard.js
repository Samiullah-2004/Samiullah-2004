import { THREE, mat, rig, slab, ease, mesh, floor, lamp } from '/kit.js'
import { cap, logo, legend, text } from '/keycap.js'
import { skillCategories } from '/repo/scripts/content.mjs'
export const size = (o) => (o.big ? [1280, 620] : [960, 465]), frames = 120
export const studio = () => ({ samples: 32, exposure: 0.95, bloom: 0.14, bloomAt: 1.3 })
const rr = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); for (const [x, y, a] of [[w / 2 - r, -h / 2 + r, -0.5], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 0.5], [-w / 2 + r, -h / 2 + r, 1]]) s.absarc(x, y, r, a * Math.PI, (a + 0.5) * Math.PI); return s }
// a real 60% layout. Letters: l = logo key, c = ceramic key with a logo, E = Enter, S = space bar
const ROWS = [[...'l'.repeat(13).split('').map((k) => [k, 1]), ['c', 2]], [['c', 1.5], ...Array(12).fill(['l', 1]), ['l', 1.5]], [['c', 1.75], ...Array(11).fill(['l', 1]), ['E', 2.25]], [['c', 2.25], ...Array(10).fill(['l', 1]), ['c', 2.75]], [['c', 1.25], ['l', 1.25], ['c', 1.25], ['S', 6.25], ['c', 1.25], ['l', 1.25], ['c', 1.25], ['c', 1.25]]]
export async function setup(st, o) {
  rig(st, { span: 10, cone: 0.55, key: 3.6, sky: 0.35, rim: 1.1, keyPos: [-9, 13, -6] }); floor(st, { rx: 13, rz: 8, y: -1.0, op: 0.9 })
  const root = new THREE.Group(); st.scene.add(root); root.rotation.x = 0.07
  const all = Object.fromEntries(skillCategories.flatMap((c) => c.items).filter((i) => !i.icon.startsWith('lucide') && i.name !== 'Python').map((i) => [i.name, i]))
  // the tools used every day sit on the home rows
  const first = ['JavaScript', 'TypeScript', 'React.js', 'Next.js', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'MongoDB', 'Docker', 'GraphQL', 'Socket.IO', 'Stripe', 'Prisma ORM', 'Supabase', 'Express.js', 'Redux']
  const last = ['MiniMax Voice', 'Serverless', 'OpenShift', 'AWS ECS', 'AWS EC2'], names = [...first, ...Object.keys(all).filter((n) => !first.includes(n) && !last.includes(n)), ...last], order = [2, 1, 3, 0, 4], slots = []
  let z = -2; const rows = ROWS.map((r) => { let x = -7.5; const out = r.map(([k, w]) => { const s = { k, w, x: x + w / 2, z }; x += w; return s }); z++; return out })
  for (const i of order) for (const s of rows[i]) if ('lc'.includes(s.k)) slots.push(s)
  console.log('logo slots', slots.length, 'logos', names.length); // the light keys carry the one-colour logos, which stay crisp on ceramic
  const pale = ['Express.js', 'Prisma ORM', 'Vercel', 'GitHub', 'Socket.IO', 'Framer Motion', 'Render', 'Hostinger', 'OpenRouter', 'WebSockets'].filter((n) => all[n]), use = new Set(names.slice(0, slots.length)), light = slots.filter((s) => s.k === 'c'); light.forEach((s, i) => { s.item = all[pale[i]]; use.delete(pale[i]) }); const rest = [...use]; slots.filter((s) => s.k === 'l').forEach((s) => (s.item = all[rest.shift()])); console.log('left over', rest.join(', '))
  const M = { l: mat.graphite(), c: mat.ceramic(), E: mat.copper(), S: mat.ceramic() }; M.l.metalness = 0.25; M.l.roughness = 0.5; M.l.color.set('#262b32'); const caps = {}, keys = []
  for (const s of rows.flat()) { const g = new THREE.Group(); g.add(mesh((caps[s.w] ??= cap(s.w - 0.07, 0.93, 0.46, 0.1)), M[s.k])); g.position.set(s.x, 0.12, s.z)
    if (s.item) { const dark = s.k === 'c', L = legend(await logo(s.item, 256, dark ? '#1d2126' : '#ece7dd'), 0.52, 0.52, dark ? 0.05 : 0.42); L.position.y = 0.452; g.add(L) }
    if (s.k === 'E') { const L = legend(await text('Enter', { w: 768, h: 256, size: 150, ink: '#fbf3e6' }), 1.35, 0.45, 0.45); L.position.y = 0.452; g.add(L) }
    root.add(g); keys.push({ g, s }) }
  const plate = (w, d, h, y, m, r = 0.32) => root.add(mesh(slab([rr(w, d, r)], h, 0.03), m, 0, y, 0))
  plate(15.7, 5.7, 0.2, -0.86, mat.titanium()); plate(15.7, 5.7, 0.16, -0.65, mat.graphite()); plate(15.7, 5.7, 0.15, -0.48, mat.copper()); plate(15.7, 5.7, 0.2, -0.32, mat.graphite())
  const lamps = [...Array(5)].map(() => lamp(st, root, 2.4, 0.7, 0.7)), cam = st.camera; cam.fov = 24; cam.position.set(-3.4, 15.2, 15.6); cam.lookAt(0.05, -0.2, 0.3); st.shutter = 0.5 / 120
  // two hands of presses roll across the board, and the loop ends on Enter
  const seq = [[9, 0.06], [22, 0.11], [31, 0.16], [36, 0.21], [18, 0.25], [45, 0.3], [5, 0.35], [33, 0.4], [26, 0.45], [49, 0.5], [12, 0.55], [38, 0.6], [57, 0.65]], hit = new Map(seq); const E = keys.findIndex((k) => k.s.k === 'E'); hit.set(E, 0.75)
  return (t) => { t = ((t % 1) + 1) % 1; const on = []
    keys.forEach((k, i) => { const h = hit.get(i), len = i === E ? 1.6 : 1, d = h == null ? 0 : ease((t - h) / 0.025) - ease((t - h - 0.045 * len) / (0.05 * len)); k.g.position.y = 0.12 - 0.2 * d; if (d > 0.001) on.push([d, k, i]) })
    on.sort((a, b) => b[0] - a[0]); lamps.forEach((l, i) => { const q = on[i]; if (q) l.set(q[1].s.x, 0.08, q[1].s.z, 7 * q[0]); else l.set(0, -9, 0, 0) }) }
}
