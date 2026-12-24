// A very small Chrome DevTools client: starts a throwaway headless Chrome and talks to it over 127.0.0.1.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'

export async function launch({ args = [], gpu = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'profile3d-'))
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--hide-scrollbars', '--force-color-profile=srgb',
    ...(gpu ? ['--enable-gpu-rasterization', '--ignore-gpu-blocklist'] : ['--disable-gpu']), ...args, 'about:blank'], { stdio: 'ignore' })
  const pf = path.join(dir, 'DevToolsActivePort')
  for (let i = 0; i < 200 && !fs.existsSync(pf); i++) await sleep(50)
  await sleep(100)
  const [port, p] = fs.readFileSync(pf, 'utf8').trim().split('\n')
  const ws = new WebSocket(`ws://127.0.0.1:${port}${p}`)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0
  const pend = new Map(), subs = new Set()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id) { const q = pend.get(d.id); pend.delete(d.id); d.error ? q.j(new Error(q.method + ': ' + d.error.message)) : q.r(d.result) }
    else for (const s of subs) s(d)
  }
  const send = (method, params = {}, sessionId) => new Promise((r, j) => { pend.set(++id, { r, j, method }); ws.send(JSON.stringify({ id, method, params, sessionId })) })
  const once = (method, sessionId) => new Promise((r) => { const s = (d) => { if (d.method === method && (!sessionId || d.sessionId === sessionId)) { subs.delete(s); r(d.params) } }; subs.add(s) })
  const on = (f) => { subs.add(f); return () => subs.delete(f) }
  const newPage = async (w, h, dsf = 1) => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
    const S = (m, p) => send(m, p, sessionId)
    await S('Page.enable'); await S('Runtime.enable')
    await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dsf, mobile: false })
    return { S, sessionId, goto: async (url) => { const l = once('Page.loadEventFired', sessionId); await S('Page.navigate', { url }); await l }, close: () => send('Target.closeTarget', { targetId }) }
  }
  const close = async () => { try { await send('Browser.close') } catch {} ; await Promise.race([new Promise((r) => proc.on('exit', r)), sleep(3000)]); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }) } catch {} }
  return { send, once, on, newPage, close }
}
