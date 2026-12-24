// Renders every scene and packs it into assets/3d.  node build.mjs [name…]   e.g. node build.mjs hero layers
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { skillCategories } from '../content.mjs'
process.chdir(import.meta.dirname)
const OUT = '../../assets/3d/', run = (f, ...a) => execFileSync(process.execPath, [f, ...a], { stdio: 'inherit' })
const PROJECTS = ['chatspark', 'codemeet', 'comptoir', 'resumeforge', 'billmate', 'stowe'], SMALL = ['onyxchess', 'livepin', 'moviebrowser', 'pasteapp', 'toolbox', 'currency', 'crypto', 'skycast', 'portfolio'], KEYS = ['email', 'linkedin', 'upwork', 'portfolio']
// name: [scene, render options, { output: encode options }]
const JOBS = {
  hero: ['hero', ['big=1', 'spp=40'], { hero: ['q=60', 'fade=6,5,16,3'], 'hero-mobile': ['q=62', 'crop=30,20,1170,520', 'w=740', 'fade=10,12,20,5', 'step=2'] }],
  layers: ['layers', [], { layers: ['q=52', 'ov=frames/labels.png'], 'layers-mobile': ['q=60', 'ov=frames/labels-mobile.png', 'crop=70,0,1030,580', 'w=680', 'fade=8,3,20,6', 'step=2'] }],
  keyboard: ['keyboard', ['big=1'], { keyboard: ['q=72', 'fade=6,4,8,4'], 'keyboard-mobile': ['q=66', 'crop=70,60,800,500', 'w=680', 'fade=8,10,4,3', 'step=2'] }],
  smokescreen: ['project', ['p=smokescreen'], { smokescreen: ['q=56', 'fade=5,5,12,5'], 'smokescreen-mobile': ['q=60', 'crop=110,40,1060,620', 'w=700', 'fade=5,4,10,4', 'step=2'] }],
  contact: ['contact', [], { contact: ['q=64', 'fade=6,6,14,6'] }],
  ...Object.fromEntries(PROJECTS.map((p) => [p, ['project', ['p=' + p], { [p]: ['q=44', 'fade=5,5,10,5'] }]])),
  ...Object.fromEntries(SMALL.map((p) => [p, ['project', ['p=' + p, 'at=45'], { [p]: ['q=78', 'fade=5,5,10,5'] }]])),
  ...Object.fromEntries(['projects', 'tools'].flatMap((k) => ['', '-mobile'].map((m) => ['open-' + k + m, ['bar', ['b=' + k, ...(m ? ['m=1'] : [])], { ['open-' + k + m]: ['q=72', 'fade=3,2,9,2'] }]]))),
  ...Object.fromEntries(skillCategories.flatMap(({ label }, c) => ['', '-mobile'].map((m) => { const n = 'tools-' + label.toLowerCase().replace(/[^a-z]+/g, '-') + m; return [n, ['tools', ['c=' + c, ...(m ? ['m=1'] : [])], { [n]: ['q=74', 'fade=3,1,3,1'] }]] }))),
  ...Object.fromEntries(KEYS.map((k) => ['key-' + k, ['nav', ['k=' + k], { ['key-' + k]: ['q=74', 'crop=34,6,352,186', 'fade=8,5,8,5'] }]])),
}
const args = process.argv.slice(2), packOnly = args.includes('--pack'), names = args.filter((a) => a !== '--pack')
fs.mkdirSync(OUT, { recursive: true }); run('labels.mjs')
for (const n of names.length ? names : Object.keys(JOBS)) { const [scene, opts, outs] = JOBS[n]; if (!packOnly) run('render.mjs', `scenes/${scene}.js`, 'frames/' + n, 'spp=32', ...opts); for (const [f, e] of Object.entries(outs)) run('encode.mjs', 'frames/' + n, OUT + f + '.webp', ...e) }
