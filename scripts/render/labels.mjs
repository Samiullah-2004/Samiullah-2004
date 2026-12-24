// Labels for the layers picture, drawn as outlines so they look the same everywhere. Writes frames/labels.png (wide) and frames/labels-mobile.png (phones).
import fs from 'node:fs'
import sharp from 'sharp'
import OT from 'opentype.js'
process.chdir(import.meta.dirname); fs.mkdirSync('frames', { recursive: true })
const F = (n) => { const b = fs.readFileSync(`fonts/${n}.ttf`); return OT.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
const big = F('archivo-exp-500'), txt = F('archivo-500'), T = (f, s, x, y, z, c) => `<path fill="${c}" d="${f.getPath(s, x, y, z).toPathData(2)}"/>`
const A = [[572, 160], [576, 243], [580, 318], [582, 388]] // where each layer meets its line, in picture pixels
const ROWS = [['Interface', 'React, Next.js, TypeScript, Tailwind CSS'], ['API', 'Node.js, Express, GraphQL, Socket.IO, Stripe'], ['Data and AI', 'PostgreSQL, MongoDB, pgvector, Gemini, Groq'], ['Infrastructure', 'Docker, GitHub Actions, AWS, Vercel, Railway']]
const draw = (x, ys, size, desc) => `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="620">` + ROWS.map(([t, d], i) => { const [ax, ay] = A[i], y = ys[i]; return `<path d="M${ax} ${ay}L${x - 62} ${y}H${x - 22}" fill="none" stroke="#d8865a" stroke-width="2" opacity=".75"/><circle cx="${ax}" cy="${ay}" r="4" fill="#d8865a"/>` + T(big, t, x, y + size * 0.36 - (desc ? 13 : 0), size, '#ece7dd') + (desc ? T(txt, d, x, y + 36, 23, '#a3adb8') : '') }).join('') + '</svg>'
await sharp(Buffer.from(draw(715, [122, 232, 342, 452], 38, true))).png().toFile('frames/labels.png')
await sharp(Buffer.from(draw(672, [128, 230, 332, 434], 52, false))).png().toFile('frames/labels-mobile.png')
