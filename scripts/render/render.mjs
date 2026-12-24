// node render.mjs scene.js out_dir [key=val…]  scene exports: size, frames, setup(studio, opts) → update(t 0..1), and calm(t, opts) → true while nothing moves (that frame is rendered once)
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { launch } from './chrome.mjs'
process.chdir(import.meta.dirname)
const [scene, out, ...kv] = process.argv.slice(2), o = Object.fromEntries(kv.map((x) => x.split('=')))
fs.mkdirSync(out, { recursive: true })
const roots = { '/three/': 'node_modules/three/', '/opentype/': 'node_modules/opentype.js/dist/', '/repo/': '../../', '/': './' }, T = { js: 'text/javascript', mjs: 'text/javascript', html: 'text/html', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', ttf: 'font/ttf', json: 'application/json' }
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname)
  if (q.method === 'POST') { const c = []; q.on('data', (d) => c.push(d)); q.on('end', () => { fs.writeFileSync(path.join(out, path.basename(u)), Buffer.concat(c)); s.end('ok') }); return }
  if (u === '/page') { s.setHeader('content-type', 'text/html'); return s.end(`<!doctype html><body style="margin:0;background:#0d1117"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/+esm":"/opentype/opentype.module.js"}}</script>`) }
  const k = Object.keys(roots).find((k) => u.startsWith(k)), f = path.join(roots[k], u.slice(k.length)); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end() }
  s.setHeader('content-type', T[f.split('.').pop()] || 'application/octet-stream'); s.setHeader('cache-control', 'no-store'); s.end(fs.readFileSync(f)) })
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${srv.address().port}`
const b = await launch({ gpu: true, args: ['--use-angle=d3d11', '--disable-gpu-watchdog'] })
b.on((d) => { if (d.method === 'Runtime.exceptionThrown') console.log('EXC', d.params.exceptionDetails.exception?.description?.slice(0, 600)); if (d.method === 'Runtime.consoleAPICalled') console.log('·', d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 400)) })
try {
  const p = await b.newPage(400, 300); await p.goto(base + '/page'); const t0 = Date.now()
  const r = await p.S('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async()=>{const m=await import('/${scene}');const {Studio}=await import('/studio.js');const o=${JSON.stringify(o)};
    const [w,h]=m.size(o);const st=new Studio({width:w,height:h,...(m.studio?.(o)||{}),...(o.spp?{samples:+o.spp}:{})});const up=await m.setup(st,o);const N=+(o.frames||m.frames);const list=o.at?o.at.split(',').map(Number):[...Array(N).keys()].filter(i=>i%(+(o.mod||1))===+(o.rem||0));
    st.frame(0,up,2);let calm;for(const i of list){const c=m.calm?.(i/N,o);let u=c&&calm;if(!u){st.frame(i/N,up);u=new Uint8Array(await st.shot('image/png'));if(c)calm=u}await fetch('/f'+String(i).padStart(4,'0')+'.png',{method:'POST',body:u})}
    const g=st.renderer.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'?'})()` })
  if (r.exceptionDetails) { console.log('FAILED', r.exceptionDetails.exception?.description); process.exitCode = 1 } else console.log(r.result.value, ((Date.now() - t0) / 1000).toFixed(1) + 's')
} finally { await b.close(); srv.close() }
