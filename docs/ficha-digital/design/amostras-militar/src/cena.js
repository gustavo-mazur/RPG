// Um único canvas para a página. Cada vista é desenhada no lugar do seu elemento.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { S } from './tela.js'

export { THREE }
const suave = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3)
export const passou = (t0, dur, atraso = 0) => (S.parado ? 1 : suave((performance.now() - t0 - atraso) / dur))

export function palco(vistas) {
  let r
  try { r = new THREE.WebGLRenderer({ alpha: true, antialias: true }) } catch { return null }
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setScissorTest(true)
  r.domElement.className = 'palco'; r.domElement.setAttribute('aria-hidden', 'true'); document.body.append(r.domElement)
  const luz = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture
  vistas.forEach(v => { v.cena.environment = luz })
  const mede = () => r.setSize(innerWidth, innerHeight); mede(); addEventListener('resize', mede)
  r.domElement.addEventListener('webglcontextlost', () => document.body.classList.remove('com3d'))
  r.domElement.addEventListener('webglcontextrestored', () => document.body.classList.add('com3d'))
  let antes = performance.now(), tempo = 0
  r.setAnimationLoop(agora => {
    const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; if (!S.parado) tempo += dt
    r.setScissor(0, 0, innerWidth, innerHeight); r.setViewport(0, 0, innerWidth, innerHeight); r.clear()
    for (const v of vistas) {
      const el = document.querySelector(v.onde); if (!el) continue
      const b = el.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight) continue
      const y = innerHeight - b.bottom
      r.setViewport(b.left, y, b.width, b.height); r.setScissor(b.left, y, b.width, b.height)
      v.camera.aspect = b.width / b.height; v.camera.updateProjectionMatrix(); v.muda(tempo, dt); r.render(v.cena, v.camera)
    }
  })
  document.body.classList.add('com3d')
  return r
}

// A textura sai do mesmo SVG usado sem 3D. A fonte vai embutida, porque imagem SVG não enxerga as da página.
export function texturaSvg(svg, vars, fonte) {
  const c = document.createElement('canvas'); c.width = c.height = 1024
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  const estilo = Object.entries(vars).map(([k, v]) => k + ':' + v).join(';')
  const im = new Image(); im.onload = () => { c.getContext('2d')?.drawImage(im, 0, 0, 1024, 1024); t.needsUpdate = true }
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" style="${estilo}" `).replace('>', `><style>@font-face{font-family:"Alumni Sans";src:url(${fonte});font-weight:100 900}</style>`))
  return t
}

const numeros = {}
function texturaNumero(n, cor, fonte) {
  const k = n + cor; if (numeros[k]) return numeros[k]
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')
  x.fillStyle = cor; x.font = `700 ${n > 9 ? 84 : 100}px ${fonte}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 64, 70)
  if (n === 6 || n === 9) x.fillRect(42, 116, 44, 7)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (numeros[k] = t)
}
const GEO = { 4: () => new THREE.TetrahedronGeometry(1), 6: () => new THREE.BoxGeometry(1.15, 1.15, 1.15), 20: () => new THREE.IcosahedronGeometry(1) }
function faces(geo) {
  const p = (geo.index ? geo.toNonIndexed() : geo).attributes.position, lista = []
  for (let i = 0; i < p.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map(j => new THREE.Vector3().fromBufferAttribute(p, i + j))
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); let f = lista.find(x => x.n.dot(n) > 0.99)
    if (!f) lista.push((f = { n, v: [] })); f.v.push(a, b, c)
  }
  return lista.map(f => { const u = f.v.filter((v, i) => f.v.findIndex(w => w.distanceTo(v) < 1e-4) === i); return { n: f.n, c: u.reduce((s, v) => s.add(v), new THREE.Vector3()).divideScalar(u.length), topo: u.length === 4 ? u.slice(1).reduce((a, b) => (b.distanceTo(u[0]) < a.distanceTo(u[0]) ? b : a)).clone().add(u[0]).multiplyScalar(0.5) : u[0] } })
}
const base = f => { const z = f.n.clone(), y = f.topo.clone().sub(f.c); y.addScaledVector(z, -y.dot(z)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)) }

// O resultado já está decidido. A animação só leva o dado até a face certa.
export function dados(cena, camera, { material, tinta, fonte, bordas, escala = 0.62, altura = 0.9, frente = 1.6, passo = 2.2 }) {
  const grupo = new THREE.Group(); cena.add(grupo); let atual = null, pecas = []
  const monta = t => {
    grupo.traverse(o => { if (o.isMesh || o.isLineSegments) { o.geometry.dispose(); if (o.userData.num) o.material.dispose() } }); grupo.clear()
    camera.updateMatrixWorld()
    pecas = t.dados.map((d, i) => {
      const geo = GEO[d.f](), corpo = new THREE.Mesh(geo, material(d)), fs = faces(geo), outros = Array.from({ length: d.f }, (_, k) => k + 1).filter(k => k !== d.v)
      fs.forEach((f, k) => {
        const lado = { 4: 0.8, 6: 0.8, 20: 0.52 }[d.f]
        const m = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), new THREE.MeshBasicMaterial({ map: texturaNumero(k ? outros[k - 1] : d.v, tinta(d), fonte), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
        m.userData.num = true; m.quaternion.copy(base(f)); m.position.copy(f.c).addScaledVector(f.n, 0.012); corpo.add(m)
      })
      if (bordas) corpo.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), bordas))
      const e = escala * (d.f === 20 ? 1.35 : 1) * (d.f === 6 ? 0.85 : 1); corpo.scale.setScalar(e)
      const x = (i - (t.dados.length - 1) / 2) * passo, fim = camera.quaternion.clone().multiply(base(fs[0]).invert())
      grupo.add(corpo)
      return { corpo, d, fim, x, eixo: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), giro: 14 + Math.random() * 8, i }
    })
  }
  return () => {
    if (S.teste !== atual) { atual = S.teste; if (atual) monta(atual) }
    grupo.visible = !!atual; if (!atual) return
    for (const p of pecas) {
      const k = passou(atual.t0, 1100, p.i * 110), pulo = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) * 2.4
      p.corpo.position.set(p.x + (1 - k) * 3, altura + pulo, frente)
      p.corpo.quaternion.copy(p.fim).multiply(new THREE.Quaternion().setFromAxisAngle(p.eixo, (1 - k) * p.giro))
    }
  }
}
