// Offline "film" renderer on top of three.js: every frame is the average of many passes with the camera (AA + lens),
// shutter time (motion blur) and light positions (area lights + sky, i.e. soft shadows and ambient occlusion) jittered.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
export { THREE }
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b) } return r }
const VS = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
export class Studio {
  constructor({ width, height, background = 0x0d1117, exposure = 1, samples = 32, shadow = 1536, bloom = 0.12, bloomAt = 1.0, vignette = 0.0, grain = 0.0 }) {
    Object.assign(this, { width, height, samples, bloom, bloomAt, exposure, vignette, grain })
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }))
    r.setPixelRatio(1); r.setSize(width, height); r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap; r.toneMapping = THREE.NoToneMapping
    document.body.append(r.domElement)
    this.scene = new THREE.Scene(); this.bg = new THREE.Color(background)
    this.camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 200)
    this.focus = null; this.aperture = 0; this.shutter = 0
    this.lights = []; this.shadow = shadow
    const o = { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }
    this.one = new THREE.WebGLRenderTarget(width, height, { ...o, type: THREE.HalfFloatType, depthBuffer: true }); this.acc = new THREE.WebGLRenderTarget(width, height, { ...o, depthBuffer: false })
    this.b = [0, 1].map(() => new THREE.WebGLRenderTarget(width >> 2, height >> 2, { ...o, type: THREE.HalfFloatType, depthBuffer: false }))
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera()
    const m = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra })
    this.add = m(`uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(min(c.rgb,vec3(24.)),c.a)*k;}`, { t: { value: null }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, transparent: true })
    this.blur = m(`uniform sampler2D t;uniform vec2 d;uniform float th;varying vec2 v;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-14;i<=14;i++){float g=exp(-float(i*i)/70.);vec3 c=texture2D(t,v+d*float(i)).rgb;s+=max(c-th,vec3(0.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`, { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } })
    this.out = m(`uniform sampler2D t,bl;uniform float ex,kb,vg,gr,seed;uniform vec3 bg;varying vec2 v;
      vec3 aces(vec3 x){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081);return clamp(b*x,0.,1.);}
      vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453);}
      void main(){vec4 c=texture2D(t,v);vec3 g=texture2D(bl,v).rgb*kb;vec2 q=v-.5;float vi=1.-vg*dot(q,q)*2.;
      vec3 o=srgb(aces((c.rgb+g)*ex*vi/.6));float a=clamp(c.a,0.,1.);
      // composited in display space over the exact page colour, so the edges of the picture vanish into the page
      vec3 col=bg*(1.-a)+o; col+=(h(v*vec2(913.,517.))-.5)*gr; gl_FragColor=vec4(col,1.);}`, { t: { value: null }, bl: { value: null }, ex: { value: 1 }, kb: { value: 0 }, vg: { value: 0 }, gr: { value: 0 }, seed: { value: 0 }, bg: { value: new THREE.Color() } })
  }
  // softbox panels reflected by the metal/glass; `boxes`: [{pos, look, size:[w,h], color, power}]
  environment(boxes, ambient = 0.02) {
    const s = new THREE.Scene(); s.background = new THREE.Color(ambient, ambient, ambient * 1.15)
    for (const b of boxes) { const m = new THREE.Mesh(new THREE.PlaneGeometry(...b.size), new THREE.MeshBasicMaterial({ color: new THREE.Color(b.color).multiplyScalar(b.power), side: THREE.DoubleSide })); m.position.set(...b.pos); m.lookAt(...(b.look || [0, 0, 0])); s.add(m) }
    const p = new THREE.PMREMGenerator(this.renderer); this.scene.environment = p.fromScene(s, 0.01, 0.1, 100).texture
  }
  areaLight({ pos, look = [0, 0, 0], size = 3, color = 0xffffff, power = 3, span = 6, shadow = true, cone = 0, soft = 1 }) {
    const l = cone ? new THREE.SpotLight(color, power, 0, cone, soft, 0) : new THREE.DirectionalLight(color, power); l.castShadow = shadow; l.shadow.mapSize.set(this.shadow, this.shadow); if (cone) Object.assign(l.shadow.camera, { near: 1, far: 60 }); else Object.assign(l.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 60 }); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.015
    l.target.position.set(...look); this.scene.add(l, l.target); this.lights.push({ l, pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), size }); return l
  }
  sky({ power = 0.6, color = 0xffffff, span = 7, tilt = 0.15 }) { const l = this.areaLight({ pos: [0, 20, 0], power, color, span }); this.lights.at(-1).dome = true; this.lights.at(-1).tilt = tilt; return l }
  pass(mat, target, u) { for (const k in u) mat.uniforms[k].value = u[k]; this.quad.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.qs, this.qc) }
  frame(t, update, samples = this.samples) {
    const r = this.renderer, cam = this.camera, X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3()
    r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(this.acc); r.clear()
    for (let i = 0; i < samples; i++) {
      const h = (b) => halton(i + 1, b); this.jit = [h(19) - 0.5, h(23) - 0.5, h(29) - 0.5] // for lamps inside a scene that should glow like tubes, not points
      update(t + this.shutter * (h(2) - 0.5)); cam.updateMatrixWorld()
      const P = cam.position.clone(), Q = cam.quaternion.clone(); cam.matrixWorld.extractBasis(X, Y, Z)
      if (this.aperture && this.focus) { const a = h(5) * 6.2832, d = Math.sqrt(h(3)) * this.aperture, dist = this.focus.clone().sub(P).dot(Z.clone().negate()); cam.position.addScaledVector(X, Math.cos(a) * d).addScaledVector(Y, Math.sin(a) * d); this.shift = [Math.cos(a) * d / dist, Math.sin(a) * d / dist] } else this.shift = [0, 0]
      cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements // off-axis shift keeps the focal plane still
      e[8] += -this.shift[0] * e[0] + ((h(7) - 0.5) * 2) / this.width; e[9] += -this.shift[1] * e[5] + ((h(11) - 0.5) * 2) / this.height; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld()
      for (const L of this.lights) {
        if (L.dome) { const z = L.tilt + (1 - L.tilt) * h(13), a = h(17) * 6.2832, q = Math.sqrt(1 - z * z); L.l.position.set(q * Math.cos(a) * 20, z * 20, q * Math.sin(a) * 20).add(L.look) }
        else { const d = L.look.clone().sub(L.pos).normalize(), u = new THREE.Vector3(0, 1, 0).cross(d).normalize(), w = d.clone().cross(u); L.l.position.copy(L.pos).addScaledVector(u, (h(3) - 0.5) * L.size).addScaledVector(w, (h(2) - 0.5) * L.size) }
      }
      r.setRenderTarget(this.one); r.clear(); r.render(this.scene, cam); cam.position.copy(P); cam.quaternion.copy(Q)
      r.autoClear = false; this.pass(this.add, this.acc, { t: this.one.texture, k: 1 / samples }); r.autoClear = true
    }
    const [a, b] = this.b
    this.pass(this.blur, a, { t: this.acc.texture, d: new THREE.Vector2(4 / this.width, 0), th: this.bloomAt }); this.pass(this.blur, b, { t: a.texture, d: new THREE.Vector2(0, 4 / this.height), th: 0 })
    const c = this.bg.clone().convertLinearToSRGB()
    this.pass(this.out, null, { t: this.acc.texture, bl: b.texture, ex: this.exposure, kb: this.bloom, vg: this.vignette, gr: this.grain, seed: 1, bg: c })
  }
  async shot(type = 'image/png', q) { return await new Promise((r) => this.renderer.domElement.toBlob(async (b) => r(Array.from(new Uint8Array(await b.arrayBuffer()))), type, q)) }
}
