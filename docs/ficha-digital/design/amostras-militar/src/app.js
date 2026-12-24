import { S, MAN, DOSE, custo, render } from './tela.js'
import { lacre } from './lacre.js'
import { THREE, palco, dados, passou, texturaSvg } from './cena.js'
import fonte from '../fontes/alumni-sans-latin-wght-normal.woff2'

const VIVA = '#D9A6F0', LOUCA = '#EDEBE1', V = Math.PI * 2
render()

const essencia = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, cor: { value: new THREE.Color(VIVA) } },
  vertexShader: 'uniform float t;varying vec3 vp;void main(){vec3 p=position*(1.+.07*sin(t*1.6+position.y*4.));vec4 m=modelViewMatrix*vec4(p,1.);vp=m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader: 'uniform vec3 cor;varying vec3 vp;void main(){vec3 n=normalize(cross(dFdx(vp),dFdy(vp)));float f=pow(1.-abs(dot(n,normalize(-vp))),1.3);float l=.5+.5*dot(n,normalize(vec3(.4,.8,.6)));gl_FragColor=vec4(mix(cor*.34,cor,l)+cor*f*.7,1.);\n#include <colorspace_fragment>\n}',
})
const JEITO = { absorver: (a, t) => 1.05 + .4 * (1 - ((t * .3 + a) % 1)), peso: () => 1.15, bocejo: (a, t) => .75 + .65 * ((t * .22 + a) % 1) }

function nucleo() {
  const c = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 20); cam.position.z = 5.6
  const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(.8), essencia), lascas = Array.from({ length: 7 }, () => new THREE.Mesh(new THREE.TetrahedronGeometry(.14), essencia)); c.add(pedra, ...lascas)
  return { onde: '.man.sel .nucleo', cena: c, camera: cam, muda: t => {
    essencia.uniforms.t.value = t; pedra.rotation.set(.35, t * .5, .15); const pesa = S.man === 'peso'; pedra.scale.set(.75, pesa ? .62 : 1, .75)
    lascas.forEach((l, i) => { const a = (i / 7) * V + t * .4, r = JEITO[S.man](i / 7, t); l.position.set(Math.cos(a) * r, pesa ? .5 - 1.3 * ((t * .2 + i / 7) % 1) : Math.sin(a) * r, Math.sin(a) * .3); l.rotation.set(t + i, t * .7, 0) })
  } }
}
function mesa() {
  const c = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 2, .1, 40); cam.position.set(0, 9.3, 7.4); cam.lookAt(0, 0, .1)
  c.environmentIntensity = .28; const sol = new THREE.DirectionalLight('#fff', 2.1); sol.position.set(-6, 3.4, 3); c.add(sol)
  const planos = ['texto', 'inscr', 'estrutura', 'nucleo'].map((nome, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData = { nome, y: .02 + i * .07 }; c.add(m); return m })
  const mat = cor => new THREE.MeshStandardMaterial({ color: cor, roughness: .5 }), louca = mat(LOUCA), morta = mat('#40616A'), viva = new THREE.MeshBasicMaterial({ color: VIVA })
  const anel = new THREE.Group(); c.add(anel); const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(.3), essencia); c.add(pedra)
  let feito = '', q = 0
  const monta = () => {
    q = S.efeito?.custo ?? custo(); const k = S.man + q; if (k === feito) return; feito = k; const nome = MAN.find(m => m.id === S.man).nome
    planos.forEach(p => { p.material.map?.dispose(); p.material.map = texturaSvg(lacre({ man: S.man, nome, custo: q }, [p.userData.nome]), { '--t1': '#C3CED1', '--t2': VIVA, '--vao': '#0A171A' }, fonte); p.material.needsUpdate = true })
    anel.children.forEach(m => m.geometry.dispose()); anel.clear()
    for (let i = 0; i < q; i++) {
      const a = (i / q) * V + .05, b = ((i + 1) / q) * V - .05, s = new THREE.Shape(); s.absarc(0, 0, 3.12, a, b, false); s.absarc(0, 0, 2.66, b, a, true)
      const g = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .035, bevelThickness: .05, bevelSegments: 3, curveSegments: 40 }); g.rotateX(-Math.PI / 2)
      const m = new THREE.Mesh(g, louca); m.userData.meio = (a + b) / 2; anel.add(m)
    }
  }
  const role = dados(c, cam, { material: d => new THREE.MeshPhysicalMaterial({ color: d.f === 20 ? '#F3E4FA' : LOUCA, roughness: .38, clearcoat: .7, clearcoatRoughness: .25, flatShading: true }), tinta: d => (d.f === 20 ? '#6A2C8C' : '#12262B'), fonte: 'Alumni Sans', altura: 1.3, frente: .6, escala: 1.05, passo: 2.55 })
  return { onde: '.r-3d', cena: c, camera: cam, muda: t => {
    monta(); const e = S.efeito, ok = e?.res === 'Sucesso', meio = e?.res === 'Interrupção', k = e ? passou(e.t0, 900) : 0, abre = e ? Math.sin(Math.min(1, k) * Math.PI) : 0
    planos.forEach((p, i) => { p.position.y = p.userData.y + abre * i * .22; p.rotation.z = (i === 1 ? 1 : i === 2 ? -1 : 0) * (ok ? k * V / 7 : abre * .3); p.material.opacity = S.teste ? .16 : e && !ok ? 1 - k * (meio ? .4 : .82) : 1 })
    anel.children.forEach((m, i) => {
      const vive = ok || (meio && i < Math.ceil(q / 2)), pk = e ? passou(e.t0, 420, i * 110) : 0, a = m.userData.meio
      m.material = !e || pk < .5 ? louca : vive ? viva : morta; m.position.set(0, Math.sin(pk * Math.PI) * .55, 0); m.rotation.set(0, 0, 0)
      if (meio && !vive) { m.position.x = Math.cos(a) * .5 * k; m.position.z = -Math.sin(a) * .5 * k; m.rotation.y = .14 * k; m.rotation.x = .09 * k }
      m.visible = !S.teste
    })
    pedra.visible = !S.teste; pedra.rotation.y = t * .6; pedra.position.y = .62 + (ok ? k * .35 : e ? -k * .3 : 0); pedra.scale.setScalar(ok ? 1 + k * .7 : e ? 1 - k * (meio ? .35 : .85) : 1)
    role()
  } }
}
document.fonts.load('700 80px "Alumni Sans"').finally(() => palco([nucleo(), mesa()]))
