// B. Vitral de silício: o chumbo do vitral também é trilha de circuito.
import { S, custo, inicia } from './tela.js'
import { GLIFOS } from './escrita.js'
import { THREE, palco, dados, passou } from './cena.js'

const COR = ['#9E1F3C', '#1F4C9C', '#1C6650', '#E3A32B', '#5B3A8E', '#7FA9CF', '#C9DCE4']
const setor = (r, R, a, b) => { const p = (q, t) => `${(q * Math.sin(t)).toFixed(2)} ${(-q * Math.cos(t)).toFixed(2)}`, g = b - a > Math.PI ? 1 : 0; return `M${p(r, a)}L${p(R, a)}A${R} ${R} 0 ${g} 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 ${g} 0 ${p(r, a)}Z` }
const volta = Math.PI * 2
function rosacea(cores, n, dentro = '') {
  return `<svg class="rosacea" viewBox="-100 -100 200 200" aria-hidden="true"><g stroke="#1B2033" stroke-width="5">${Array.from({ length: n }, (_, i) => `<path d="${setor(66, 95, (i / n) * volta, ((i + 1) / n) * volta)}" fill="${cores[i % cores.length]}"/>`).join('')}${Array.from({ length: n / 2 }, (_, i) => `<path d="${setor(1, 66, ((i + .5) / (n / 2)) * volta, ((i + 1.5) / (n / 2)) * volta)}" fill="${i % 2 ? '#F3F7F7' : '#C9DCE4'}"/>`).join('')}<circle r="50" fill="#F3F7F7"/></g>${dentro}</svg>`
}
function retrato() {
  const p = (d, c) => `<path d="${d}" fill="${c}"/>`
  return `<svg viewBox="0 0 292 372" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Retrato de exemplo"><defs><clipPath id="jn"><path d="M10 372V170C10 90 70 40 146 6C222 40 282 90 282 170V372Z"/></clipPath></defs>
  <g clip-path="url(#jn)"><g stroke="#1B2033" stroke-width="4.5" stroke-linejoin="round">${p('M0 0h292v372H0Z', '#7FA9CF')}
  ${Array.from({ length: 16 }, (_, i) => `<path transform="translate(146 146)" d="${setor(98, 300, (i / 16) * volta, ((i + 1) / 16) * volta)}" fill="${['#1F4C9C', '#5B3A8E', '#7FA9CF', '#C9DCE4'][i % 4]}"/>`).join('')}
  ${Array.from({ length: 14 }, (_, i) => `<path transform="translate(146 146)" d="${setor(80, 104, (i / 14) * volta, ((i + 1) / 14) * volta)}" fill="${i % 2 ? '#E3A32B' : '#F6DDA2'}"/>`).join('')}
  <circle cx="146" cy="146" r="80" fill="#F3F7F7"/>
  ${p('M146 58L104 82L84 130L88 180L146 150Z', '#5B3A8E')}${p('M146 58L188 82L208 130L204 180L146 150Z', '#7A58AF')}
  ${p('M88 180L60 226L14 262V372H92L104 262Z', '#3B2466')}${p('M204 180L232 226L278 262V372H200L188 262Z', '#4B2F7C')}
  ${p('M88 180L104 262L146 300L188 262L204 180L146 232Z', '#5B3A8E')}${p('M104 262L92 372H146V300Z', '#7A58AF')}${p('M188 262L200 372H146V300Z', '#5B3A8E')}
  ${p('M146 96L114 118L112 160L146 178Z', '#F3F7F7')}${p('M146 96L178 118L180 160L146 178Z', '#C9DCE4')}${p('M112 160L122 198L146 220V178Z', '#C9DCE4')}${p('M180 160L170 198L146 220V178Z', '#A9C3D2')}
  ${p('M118 142L138 150L134 158L120 154Z', '#1B2033')}${p('M174 142L154 150L158 158L172 154Z', '#1B2033')}${p('M146 270l22 30-22 30-22-30Z', '#E3A32B')}</g>
  <g fill="none" stroke="#1B2033" stroke-width="2"><path d="M34 372V300L52 282V250M52 330H76L84 322V300M258 372V310L240 292V256M220 350V322L212 314V290"/></g><g fill="#1B2033"><circle cx="52" cy="248" r="4.500"/><circle cx="84" cy="298" r="4.500"/><circle cx="240" cy="254" r="4.500"/><circle cx="212" cy="288" r="4.500"/></g></g>
  <path d="M10 372V170C10 90 70 40 146 6C222 40 282 90 282 170V372" fill="none" stroke="#1B2033" stroke-width="9"/></svg>`.replaceAll('.500', '.5')
}
const defesa = () => `<svg viewBox="0 0 92 96" aria-hidden="true"><g stroke="#1B2033" stroke-width="4" stroke-linejoin="round"><path d="M4 94V46C4 24 24 10 46 2V94Z" fill="#1F4C9C"/><path d="M88 94V46C88 24 68 10 46 2V94Z" fill="#7FA9CF"/><path d="M14 86V48C14 32 30 22 46 15C62 22 78 32 78 48V86Z" fill="#F3F7F7"/></g></svg>`
function recurso(k, v, m) {
  const cor = { pv: '#9E1F3C', pe: '#1F4C9C', so: '#E3A32B' }[k], n = Math.max(m, v), w = 260 / n
  return `<svg viewBox="0 0 260 24"><g stroke="#1B2033" stroke-width="2.5">${Array.from({ length: n }, (_, i) => { const d = i % 2 ? 5 : -5, a = i * w + (i ? d * .5 : 1.5), b = (i + 1) * w - (i < n - 1 ? d * .5 : 1.5); return `<path d="M${a} 1.500L${b} 1.500L${b + (i < n - 1 ? d : 0)} 22.500L${a - (i ? d : 0)} 22.500Z" fill="${i < v ? (i >= m ? '#9E1F3C' : cor) : '#F3F7F7'}"/>` }).join('')}</g></svg>`.replaceAll('1.500', '1.5').replaceAll('22.500', '22.5')
}
const CORES = { absorver: ['#5B3A8E', '#C9DCE4', '#7FA9CF'], peso: ['#9E1F3C', '#E3A32B', '#C9DCE4'], bocejo: ['#1C6650', '#7FA9CF', '#C9DCE4'] }
const manArte = m => rosacea(CORES[m.id], 12, `<svg x="-36" y="-36" width="72" height="72" viewBox="0 0 100 100" color="#1B2033"><g fill="none" stroke="currentColor" stroke-width="6">${GLIFOS[m.id].linhas.map(d => `<path d="${d}"/>`).join('')}</g>${GLIFOS[m.id].nos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`).join('')}</svg>`)
const RAIO = { espadas: ['#E9C3CB', '#F3DFE3'], copas: ['#C4D2EA', '#E1E8F4'], paus: ['#BEDCD2', '#DFEDE8'], ouros: ['#F1D9A6', '#F8ECCF'] }
const cartaArte = np => `<svg class="raios" viewBox="-70 -46 140 92" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#1B2033" stroke-width="2.4">${Array.from({ length: 12 }, (_, i) => `<path d="${setor(36, 130, (i / 12) * volta, ((i + 1) / 12) * volta)}" fill="${RAIO[np][i % 2]}"/>`).join('')}<circle r="38" fill="#F3F7F7"/></g></svg>`
const rito = n => `<div class="r-3d"></div><div class="alt">${rosacea(COR, 12)}</div><p>${n} ${n === 1 ? 'vidro acende' : 'vidros acendem'}, um por PE</p>`

function cena() {
  const c = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 2, .1, 40); cam.position.set(0, 0, 12)
  c.add(new THREE.AmbientLight('#fff', .45)); const sol = new THREE.DirectionalLight('#fff', .85); sol.position.set(3, 4, 6); c.add(sol)
  const janela = new THREE.Group(); c.add(janela)
  const vidro = cor => new THREE.MeshPhysicalMaterial({ color: cor, roughness: .25, envMapIntensity: .22, transparent: true, opacity: .86, iridescence: .3, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 520, emissive: cor, emissiveIntensity: 0 })
  const chumbo = new THREE.MeshStandardMaterial({ color: '#1B2033', roughness: .6, metalness: .3 })
  const forma = (r, R, a, b) => { const s = new THREE.Shape(); s.absarc(0, 0, R, a, b, false); s.absarc(0, 0, r, b, a, true); return new THREE.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelSize: .03, bevelThickness: .04, bevelSegments: 1, curveSegments: 14 }) }
  const aro = (r, g = .06) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, g, 8, 72), chumbo); m.position.z = .08; janela.add(m) }
  ;[2.72, 1.98, 1.12, .52].forEach(r => aro(r))
  const fixas = []
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(forma(1.18, 1.92, (i / 14) * volta + .035, ((i + 1) / 14) * volta - .035), vidro(COR[(i * 3) % 6])); janela.add(m); fixas.push(m) }
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(forma(.58, 1.06, (i / 7) * volta + .05, ((i + 1) / 7) * volta - .05), vidro(['#C9DCE4', '#E3A32B', '#5B3A8E'][i % 3])); janela.add(m); fixas.push(m)
    const no = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 8), chumbo), a = (i / 7) * volta; no.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, .14); janela.add(no) }
  const olho = new THREE.Mesh(new THREE.IcosahedronGeometry(.42), vidro('#7A58AF')); olho.material.flatShading = true; janela.add(olho)
  const anel = new THREE.Group(); janela.add(anel); let quantos = 0
  const cores = {}, role = dados(c, cam, { material: d => (cores[d.f] ??= Object.assign(vidro({ 4: '#E3A32B', 6: '#7FA9CF', 20: '#A98BD6' }[d.f]), { flatShading: true, opacity: .96 })), tinta: () => '#1B2033', fonte: 'Saira', bordas: new THREE.LineBasicMaterial({ color: '#1B2033' }), altura: 0, frente: 2.4, escala: .8, passo: 2.1 })
  const vista = { onde: '.r-3d', cena: c, camera: cam, muda: t => {
    const q = S.efeito?.custo ?? custo(), e = S.efeito, k = e ? passou(e.t0, 1400) : 0, ok = e?.res === 'Sucesso', meio = e?.res === 'Interrupção'
    if (q !== quantos) { quantos = q; anel.children.forEach(m => m.geometry.dispose()); anel.clear(); for (let i = 0; i < q; i++) anel.add(new THREE.Mesh(forma(2.04, 2.66, (i / q) * volta + .07, ((i + 1) / q) * volta - .07), vidro('#5B3A8E'))) }
    janela.rotation.set(Math.sin(t * .35) * .12 - .1, Math.sin(t * .28) * .42, 0); olho.rotation.set(t * .3, t * .5, 0)
    janela.position.z = S.teste ? -3 : 0
    anel.children.forEach((m, i) => { const vive = ok || (meio && i < Math.ceil(q / 2)); m.material.emissiveIntensity = vive ? .55 * passou(e.t0, 260, i * 150) : .12; m.material.opacity = e && !vive ? .86 - k * .6 : .9 })
    fixas.forEach((m, i) => { m.material.emissiveIntensity = ok ? .22 * passou(e.t0, 400, 400 + i * 30) : 0; m.material.opacity = e && !ok ? .86 - k * (meio && i % 2 ? .1 : .6) : .86 })
    role()
  } }
  document.fonts.load('700 80px "Saira"').finally(() => palco([vista]))
}
inicia({ letra: 'b', retrato, defesa, recurso, manArte, cartaArte, rito, cena })
