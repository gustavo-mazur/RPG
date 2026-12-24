// C. Risco de rua: cartaz colado e magia riscada no muro.
import { S, inicia } from './tela.js'
import { glifo, circulo, camada } from './escrita.js'
import { THREE, palco, dados } from './cena.js'

function retrato() {
  return `<svg viewBox="0 0 292 372" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Retrato de exemplo"><defs><pattern id="rt" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><circle cx="3.500" cy="3.500" r="2.100" fill="#151417"/></pattern></defs>
  <path d="M10 14L282 6L286 372H6Z" fill="#F2C832"/><path d="M10 14L282 6L284 120L8 210Z" fill="#E6E7E3"/>
  <g transform="translate(150 150) scale(1.24)" color="#D9472B" style="--vao:#E6E7E3">${camada('fora', 2.4)}</g>
  <path d="M148 48C96 54 76 100 78 156C72 206 42 224 6 254V372H286V250C256 222 224 206 216 156C218 98 196 50 148 48Z" fill="#151417"/>
  <path d="M148 48C196 50 218 98 216 156C224 206 256 222 286 250V372H232C236 300 214 250 196 214C208 150 196 84 148 48Z" fill="url(#rt)"/><path d="M216 156C224 206 256 222 286 250V372H262C262 300 240 240 206 206Z" fill="#E6E7E3" opacity=".35"/>
  <path d="M148 88C118 92 108 126 110 160C114 196 130 214 148 226C166 214 182 196 186 160C188 126 178 92 148 88Z" fill="#E6E7E3"/><path d="M148 88C178 92 188 126 186 160C182 196 166 214 148 226L156 190L146 168L160 140Z" fill="url(#rt)"/>
  <path d="M116 146L142 158L138 168C126 170 118 162 116 146ZM180 146L154 158L158 168C170 170 178 162 180 146ZM126 192C138 202 158 202 170 190C162 212 136 212 126 192Z" fill="#151417"/>
  <g fill="none" stroke="#D9472B" stroke-width="8" stroke-linecap="round"><path d="M128 128V186M128 186V206M44 300C90 270 200 330 250 286"/></g><circle cx="128" cy="118" r="6" fill="#D9472B"/></svg>`.replaceAll('.500', '.5').replaceAll('.100', '.1')
}
const defesa = () => `<svg viewBox="0 0 92 96" aria-hidden="true"><path d="M46 1l12 9 15-3 5 14 13 8-4 15 6 13-11 10-2 15-15 2-10 11-14-6-14 5-9-12-15-3-1-15L1 53l6-14-3-15 14-6 6-14 15 4Z" fill="#E6E7E3"/><path d="M46 9l10 8 12-2 4 11 11 7-3 12 5 11-9 9-2 12-12 2-9 9-12-5-11 4-7-10-13-3 0-12-9-9 5-11-3-12 11-5 5-11 13 3Z" fill="#151417"/></svg>`
function recurso(k, v, m) {
  if (k === 'pv') return `<svg viewBox="0 0 260 24">${Array.from({ length: m }, (_, i) => `<path d="M${6 + i * 15 + (i % 5 === 4 ? -2 : 0)} ${3 + (i % 3)}L${4 + i * 15 + (i % 2) * 3} ${21 - (i % 2)}" class="${i < v ? 'tem' : 'foi'}"/>`).join('')}</svg>`
  if (k === 'pe') return `<svg viewBox="0 0 260 24">${Array.from({ length: m }, (_, i) => `<g transform="translate(${20 + i * 44} 12) rotate(${i * 23})" class="${i < v ? 'tem' : 'foi'}"><path d="M8-4A9 9 0 1 0 5 7"/><circle r="${i < v ? 5 : 1.6}" class="p"/></g>`).join('')}</svg>`
  return `<svg viewBox="0 0 260 24"><path d="M0 2H260L257 8L260 14L256 22H0L3 14Z" fill="#E6E7E3"/>${Array.from({ length: Math.max(m, v) }, (_, i) => { const w = 250 / Math.max(m, v); return i < v ? `<path d="M${6 + i * w} 5h${w - 6}v14h-${w - 6}Z" fill="${i >= m ? '#D9472B' : '#F28A25'}"/>` : `<path d="M${6 + i * w} 5h${w - 6}v14h-${w - 6}Z" fill="none" stroke="#151417" stroke-width="1.6" stroke-dasharray="5 4"/>` }).join('')}${v > m ? '<path d="M162-2l-12 28" stroke="#47484D" stroke-width="5" fill="none"/>' : ''}</svg>`
}
const manArte = m => glifo(m.id, { lado: 112, w: 8 })
const cartaArte = () => `<svg class="trama" viewBox="0 0 120 90" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<path d="M${-30 + i * 15} 92L${10 + i * 15}-2" stroke="currentColor" stroke-width="2.500" opacity=".28"/>`).join('')}</svg>`.replaceAll('.500', '.5')
const rito = n => `<div class="r-3d"></div><div class="risco ${S.teste ? 'some' : ''}">${circulo(['fora', 'meio'], 2.2)}${glifo(S.man, { lado: 112, w: 8, classe: 'traca' })}</div><p>${n} ${n === 1 ? 'risco' : 'riscos'}, um por PE ${Array.from({ length: n }, () => '<i></i>').join('')}</p>`

function cena() {
  const c = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 2, .1, 40); cam.position.set(0, 0, 11)
  const cor = { 4: '#F29AB0', 6: '#9CC9E3', 20: '#F2C832' }, role = dados(c, cam, { material: d => new THREE.MeshBasicMaterial({ color: cor[d.f] }), tinta: () => '#151417', fonte: 'Big Shoulders', bordas: new THREE.LineBasicMaterial({ color: '#151417' }), altura: 0, frente: 0, escala: 1, passo: 2.4 })
  document.fonts.load('700 80px "Big Shoulders"').finally(() => palco([{ onde: '.r-3d', cena: c, camera: cam, muda: role }]))
}
inicia({ letra: 'c', retrato, defesa, recurso, manArte, cartaArte, rito, cena })
