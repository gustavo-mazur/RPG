// A. Relicário de alta tensão: porcelana, esmalte e vidro prendem a Essência.
import { S, custo, inicia } from './tela.js'
import { glifo, circulo, camada } from './escrita.js'
import { THREE, palco, texturaCirculo, dados, passou } from './cena.js'

const ESSENCIA = '#D9A6F0'
function retrato() {
  return `<svg viewBox="0 0 292 372" preserveAspectRatio="xMidYMin slice" aria-label="Retrato de exemplo" role="img">
  <defs><linearGradient id="vd" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".13" stop-color="#fff" stop-opacity=".03"/><stop offset=".84" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>
  <radialGradient id="hl" cx=".5" cy=".42" r=".55"><stop offset="0" stop-color="${ESSENCIA}" stop-opacity=".5"/><stop offset="1" stop-color="${ESSENCIA}" stop-opacity="0"/></radialGradient>
  <clipPath id="cp"><path d="M22 372V146a124 124 0 0 1 248 0v226Z"/></clipPath></defs>
  <g clip-path="url(#cp)"><path d="M0 0h292v372H0Z" fill="#0B1A1E"/><rect width="292" height="372" fill="url(#hl)"/>
  <g class="selo-r" transform="translate(146 148) scale(1.14)" color="${ESSENCIA}" style="--vao:#0B1A1E"><g class="gira">${camada('fora', 1)}</g>${camada('meio', .9)}</g>
  <path d="M146 62C98 66 84 112 82 160C78 206 44 222 18 262V372H274V262C248 222 214 206 210 160C208 112 194 66 146 62Z" fill="#17323A"/>
  <path d="M146 62C98 66 84 112 82 160C78 206 44 222 18 262V372H146Z" fill="#214651"/>
  <path d="M146 92C116 94 106 124 106 160C106 200 126 226 146 238C166 226 186 200 186 160C186 124 176 94 146 92Z" fill="#081417"/>
  <path d="M146 112C126 113 119 134 119 160C119 190 133 208 146 218C159 208 173 190 173 160C173 134 166 113 146 112Z" fill="#EDEBE1"/><path d="M146 112C166 113 173 134 173 160C173 190 159 208 146 218Z" fill="#C5CFC9"/>
  <path d="M124 156L141 163L139 168C133 170 127 166 124 156ZM168 156L151 163L153 168C159 170 165 166 168 156Z" fill="#081417"/>
  <path d="M150 112L143 132L152 143L146 160L155 178L147 196L149 217M152 143L166 148M146 160L132 178L134 196" fill="none" stroke="${ESSENCIA}" stroke-width="2.6"/>
  <path d="M82 250L146 292L210 250M146 292V372" fill="none" stroke="#EDEBE1" stroke-width="5"/><circle cx="146" cy="292" r="17" fill="#EDEBE1"/><g transform="translate(146 292) scale(.42)" color="#12262B">${camada('dentro', 3)}</g>
  <rect width="292" height="372" fill="url(#vd)"/></g>
  <path d="M22 372V146a124 124 0 0 1 248 0v226" fill="none" stroke="#EDEBE1" stroke-width="9"/><path d="M31 372V146a115 115 0 0 1 230 0v226" fill="none" stroke="#7E9A99" stroke-width="1.5"/>
  <path d="M120 4h52l-6 18h-40Z" fill="#EDEBE1"/><path d="M112 22h68" stroke="#7E9A99" stroke-width="3"/></svg>`
}
const defesa = () => `<svg viewBox="0 0 92 96" aria-hidden="true"><path d="M34 0h24v7H34ZM14 9h64c8 0 12 4 12 9H2c0-5 4-9 12-9ZM10 20h72v54H10ZM2 76h88c0 5-4 9-12 9H14C6 85 2 81 2 76ZM28 88h36v8H28Z" fill="#12262B"/></svg>`
function recurso(k, v, m) {
  if (k === 'pv') return `<div class="tubo ${v ? '' : 'quebrado'}"><i style="width:${(v / m) * 100}%"></i>${Array.from({ length: m - 1 }, (_, i) => `<u style="left:${((i + 1) / m) * 100}%"></u>`).join('')}</div>`
  if (k === 'pe') return `<svg viewBox="0 0 260 24">${Array.from({ length: m }, (_, i) => `<g transform="translate(${i * 44} 0)" class="${i < v ? 'vivo' : 'morto'}"><path d="M0 3h8v18H0ZM32 3h8v18h-8Z" fill="#EDEBE1"/><rect x="8" y="5" width="24" height="14" class="vidro"/><path d="${i < v ? 'M8 12q6-7 12 0t12 0' : 'M8 12q4-5 7-1M25 14q3 3 7-2'}" class="fio"/></g>`).join('')}</svg>`
  const arco = (i, cor, x = 0) => { const p = a => `${(130 - 118 * Math.cos(a)).toFixed(1)} ${(33 - 27 * Math.sin(a) + x).toFixed(1)}`, a = (i / m) * Math.PI + .05, b = ((i + 1) / m) * Math.PI - .05; return `<path d="M${p(a)}A118 27 0 0 1 ${p(b)}" fill="none" stroke="${cor}" stroke-width="8"/>` }
  const g = Math.min(1.04, v / m) * Math.PI
  return `<svg viewBox="0 0 260 38">${Array.from({ length: m }, (_, i) => arco(i, i < v ? '#FFB84D' : '#40616A')).join('')}<path d="M130 36L${(130 - 96 * Math.cos(g)).toFixed(1)} ${(35 - 20 * Math.sin(g)).toFixed(1)}" stroke="#EDEBE1" stroke-width="3"/><circle cx="130" cy="35" r="6" fill="#EDEBE1"/>${v > m ? '<path d="M200 2l-9 12 13 5-8 17M191 14l-16 3M204 19l20 5" fill="none" stroke="#EDEBE1" stroke-width="1.8"/>' : ''}</svg>`
}
const manArte = (m, sel) => `<span class="porta">${sel ? `<span class="nucleo"></span>` : ''}${glifo(m.id, { lado: 62, w: 6, classe: sel ? 'alt' : '' })}</span>`
const cartaArte = () => circulo(['fora'], 1.4)
const rito = n => `<div class="r-3d"></div><div class="alt">${circulo()}</div><p>${n} ${n === 1 ? 'segmento' : 'segmentos'} no anel, um por PE</p>`

function cena() {
  // Núcleo da manifestação escolhida
  const n = new THREE.Scene(), cn = new THREE.PerspectiveCamera(32, 1, .1, 20); cn.position.set(0, 0, 5.4)
  const brilho = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, cor: { value: new THREE.Color(ESSENCIA) } },
    vertexShader: 'uniform float t;varying vec3 vn;varying vec3 vp;void main(){vec3 p=position*(1.+.07*sin(t*1.6+position.y*4.));vec4 m=modelViewMatrix*vec4(p,1.);vp=m.xyz;vn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float t;uniform vec3 cor;varying vec3 vn;varying vec3 vp;void main(){vec3 n=normalize(cross(dFdx(vp),dFdy(vp)));float f=pow(1.-abs(dot(n,normalize(-vp))),1.3);float l=.5+.5*dot(n,normalize(vec3(.4,.8,.6)));vec3 c=mix(cor*.34,cor,l)+cor*f*.7;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}',
  })
  const pedra = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), brilho); n.add(pedra)
  const lascas = Array.from({ length: 7 }, (_, i) => { const l = new THREE.Mesh(new THREE.TetrahedronGeometry(.17), brilho); l.userData.a = (i / 7) * Math.PI * 2; n.add(l); return l })
  const vistaN = { onde: '.man.sel .nucleo', cena: n, camera: cn, muda: t => {
    brilho.uniforms.t.value = t; pedra.rotation.set(.35, t * .5, .15)
    const jeito = { absorver: a => 1.05 + .35 * (1 - ((t * .3 + a) % 1)), peso: () => 1.2, bocejo: a => .8 + .6 * ((t * .22 + a) % 1) }[S.man]
    pedra.scale.set(.72, S.man === 'peso' ? .62 : .98, .72)
    lascas.forEach((l, i) => { const a = l.userData.a + t * .4, r = jeito(i / 7); l.position.set(Math.cos(a) * r, S.man === 'peso' ? -.55 - .5 * ((t * .25 + i / 7) % 1) + .4 : Math.sin(a) * r, Math.sin(a) * .3); l.rotation.set(t + i, t * .7, 0) })
  } }
  // Círculo da conjuração, com um segmento por PE
  const c = new THREE.Scene(), cc = new THREE.PerspectiveCamera(34, 2, .1, 40); cc.position.set(0, 6.6, 8.4); cc.lookAt(0, .35, 0)
  c.add(new THREE.AmbientLight('#fff', .3)); const sol = new THREE.DirectionalLight('#fff', 1.05); sol.position.set(-3, 6, 4); c.add(sol)
  const planos = [['fora', 0, '#B5C7C4'], ['meio', .1, ESSENCIA], ['dentro', .22, '#EDEBE1']].map(([nome, y, cor]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ map: texturaCirculo([nome], cor, 1.5), transparent: true, depthWrite: false }))
    m.rotation.x = -Math.PI / 2; m.position.y = y; c.add(m); return m
  })
  const louca = new THREE.MeshStandardMaterial({ color: '#EDEBE1', roughness: .32, envMapIntensity: .12 }), viva = new THREE.MeshBasicMaterial({ color: ESSENCIA }), apagada = new THREE.MeshStandardMaterial({ color: '#40616A', roughness: .8 })
  const anel = new THREE.Group(); c.add(anel); let quantos = 0
  const pedraC = new THREE.Mesh(new THREE.OctahedronGeometry(.42), brilho); c.add(pedraC)
  const role = dados(c, cc, { material: d => new THREE.MeshStandardMaterial({ color: d.f === 20 ? ESSENCIA : '#EDEBE1', roughness: .5, envMapIntensity: .16, flatShading: true }), tinta: () => '#12262B', fonte: 'Alumni Sans', altura: 1.2, frente: .9, escala: 1.05, passo: 2.5 })
  const vistaC = { onde: '.r-3d', cena: c, camera: cc, muda: t => {
    const q = S.efeito?.custo ?? custo()
    if (q !== quantos) { quantos = q; anel.children.forEach(m => m.geometry.dispose()); anel.clear(); for (let i = 0; i < q; i++) { const vao = .14, g = new THREE.TorusGeometry(3.2, .13, 10, 48, (Math.PI * 2) / q - vao); g.rotateZ((i / q) * Math.PI * 2 + vao / 2); g.rotateX(-Math.PI / 2); anel.add(new THREE.Mesh(g, louca)) } }
    const e = S.efeito, k = e ? passou(e.t0, 1200) : 0, ok = e?.res === 'Sucesso', meio = e?.res === 'Interrupção'
    planos[0].rotation.z = t * .06; planos[1].rotation.z = -t * .09 - (ok ? k * 1.2 : 0)
    planos.forEach((p, i) => { p.material.opacity = (S.teste ? .3 : 1) * (e && !ok ? 1 - k * (meio ? .45 : .8) : 1); p.position.y = i * .1 + (ok ? i * k * .45 : 0) })
    anel.children.forEach((m, i) => { const vive = ok || (meio && i < Math.ceil(q / 2)); m.material = !e ? louca : vive ? viva : apagada; m.position.y = !e ? .06 : vive ? .06 + Math.sin(k * Math.PI) * .5 : .06 - k * .12 })
    pedraC.visible = !S.teste; pedraC.position.y = .75 + Math.sin(t * 1.2) * .06 + (ok ? k * .5 : e ? -k * .5 : 0); pedraC.rotation.y = t * .6; pedraC.scale.setScalar(ok ? 1 + k * .6 : e ? 1 - k * (meio ? .4 : .75) : 1)
    role()
  } }
  document.fonts.load('700 80px "Alumni Sans"').finally(() => palco([vistaN, vistaC]))
}
inicia({ letra: 'a', retrato, defesa, recurso, manArte, cartaArte, rito, cena })
