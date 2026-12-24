// O Lacre junta carimbo do ECEE, lacre de contenção e selo mágico em uma peça só.
// A escrita do jogo troca letra por letra: 13 traços, e a posição do nó separa cada par.
const TRACOS = [
  ['M6 20V10a6 6 0 0 1 12 0v4', [18, 19], [6, 5]], ['M4 7h16M12 7v7', [12, 18.5], [19, 12]], ['M5 5c0 8 14 6 14 14', [5, 19], [18, 5]],
  ['M8 21C1 14 15 11 10 3C19 7 22 15 16 21', [12, 18], [4, 7]], ['M3 20h18M6 20a6 8 0 0 1 12 0', [12, 6], [12, 17]], ['M5 4h14c0 7-3 10-7 10S5 11 5 4M7 21h10', [12, 8.5], [12, 17.5]],
  ['M6 4v11a5 5 0 0 0 10 0V10', [16, 6], [11, 9]], ['M4 5h9l7 7-7 7H4', [9, 12], [20, 4]], ['M15 3a9 9 0 1 0 0 18a12 12 0 0 1 0-18', [20, 12], [10, 12]],
  ['M2 12c5-8 15-8 20 0c-5 8-15 8-20 0', [12, 12], [12, 3]], ['M3 17c4-12 6 4 9-6s5 2 9-7', [19, 18], [5, 5]], ['M5 4v15h15M11 4v9h9', [17, 6], [8, 22]],
  ['M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4', [18, 6], [12, 12]],
]
const letra = (c, x, y, e, w = 2.4) => {
  const i = c.charCodeAt(0) - 97, [d, a, b] = TRACOS[(i >> 1) % 13], n = i % 2 ? b : a
  return `<g transform="translate(${x} ${y}) scale(${e})"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/><circle cx="${n[0]}" cy="${n[1]}" r="2.3" fill="currentColor"/></g>`
}
const limpa = t => t.normalize('NFD').toLowerCase().replace(/[^a-z ]/g, '')
export const inscricao = (texto, alto = 14, classe = '') => {
  let x = 0; const g = [...limpa(texto)].map(c => { if (c === ' ') { x += 14; return '' } const s = letra(c, x, 0, 1); x += 28; return s }).join('')
  return `<svg class="inscricao ${classe}" viewBox="-1 -1 ${x} 26" height="${alto}" aria-hidden="true">${g}</svg>`
}
export const sinal = (c, lado = 22) => `<svg class="sinal" viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true">${letra(c, 0, 0, 1, 2.3)}</svg>`

const V = Math.PI * 2, n2 = v => +v.toFixed(2)
const p = (r, a) => `${n2(r * Math.sin(a))} ${n2(-r * Math.cos(a))}`
export const setor = (r, R, a, b) => { const g = b - a > Math.PI ? 1 : 0; return `M${p(r, a)}L${p(R, a)}A${R} ${R} 0 ${g} 1 ${p(R, b)}L${p(r, b)}A${r} ${r} 0 ${g} 0 ${p(r, a)}Z` }
const cir = (r, w = 1, mais = '') => `<circle r="${r}" fill="none" stroke="currentColor" stroke-width="${w}" ${mais}/>`
const no = (r, a, t = 3) => { const [x, y] = p(r, a).split(' '); return `<circle cx="${x}" cy="${y}" r="${t}" fill="var(--vao,#0A171A)" stroke="currentColor" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="${t * .4}" fill="currentColor"/>` }
const fio = (d, w = 1.2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/>`
const poli = (r, n, k) => 'M' + Array.from({ length: n }, (_, i) => p(r, (i * k * V) / n)).join('L') + 'Z'

// A estrutura mostra a forma: conter em camadas, puxar o peso para um lado, abrir em ondas.
const ESTRUTURA = {
  absorver: () => fio(poli(61, 7, 2)) + fio(poli(61, 7, 3), .7) + cir(43, .8) + cir(39.5, .8, 'stroke-dasharray="9 3"') + Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * V; return fio(`M${p(61, a)}Q${p(46, a + .32)} ${p(25, a + .12)}`, .9) + no(61, a, 4.2) + no(43, a + V / 14, 2.4) }).join('') + cir(24, 1.4),
  peso: () => Array.from({ length: 6 }, (_, i) => { const r = 61 - i * 7.6, k = 61 - r; return `<circle cx="${n2(k * .5)}" cy="${n2(k * .86)}" r="${n2(r)}" fill="none" stroke="currentColor" stroke-width="${n2(.7 + i * .24)}"/>` }).join('') + Array.from({ length: 5 }, (_, i) => { const a = -.95 + i * .42; return fio(`M${p(61, a)}Q${p(16, a)} ${n2(17 + i)} ${n2(33 - i)}`, .8) + no(61, a, 3.4) }).join('') + '<circle cx="19" cy="33" r="7" fill="currentColor"/>' + cir(18, 1.4),
  bocejo: () => Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * V, [x, y] = p(30, a).split(' '); return `<circle cx="${x}" cy="${y}" r="31" fill="none" stroke="currentColor" stroke-width=".9"/>` + no(61, a, 3.4) + fio(`M${p(48, a - .16)}Q${p(55, a)} ${p(48, a + .16)}`, 1.5) }).join('') + cir(20, 1.4),
}
const NUCLEO = `<path d="M-15 0C-8-11 8-11 15 0C8 11-8 11-15 0Z" fill="var(--vao,#0A171A)" stroke="currentColor" stroke-width="1.6"/><path d="M-1 6C-7 1 3-2 0-8C6-5 7 2 3 6Z" fill="currentColor"/>`
let id = 0
export function partes({ man = 'absorver', nome = 'Nivaldo Epaminondas', custo = 2, estado = 'inteiro' } = {}) {
  const vao = custo > 1 ? .07 : .1, quebra = estado === 'rompido', k = 'lc' + ++id
  const fita = limpa(nome).replace(/ /g, ''), vagas = 30
  return {
    borda: Array.from({ length: custo }, (_, i) => `<path ${quebra && i % 2 ? `transform="translate(6 4) rotate(5)"` : ''} d="${setor(92, 99, (i / custo) * V + vao / 2, ((i + 1) / custo) * V - vao / 2)}" fill="currentColor"/>`).join(''),
    texto: `<defs><path id="${k}" d="M0 83.6A83.6 83.6 0 1 1 .1 83.6"/></defs>${cir(91, .8)}${cir(81.4, 1.2)}<text font-family="Alumni Sans,Arial" font-weight="700" font-size="9.6" fill="currentColor"><textPath href="#${k}" textLength="505">Esquadrão de Contenção de Eventos Especiais</textPath></text>`,
    inscr: Array.from({ length: vagas }, (_, i) => `<g transform="rotate(${n2((i / vagas) * 360)})">${letra(fita[i % fita.length], -5.4, -79, .45, 2.6)}</g>`).join('') + cir(65.5, .8),
    estrutura: ESTRUTURA[man](), nucleo: NUCLEO,
  }
}
const DE_T1 = ['borda', 'texto', 'inscr']
export const lacre = (o = {}, camadas = ['borda', 'texto', 'inscr', 'estrutura', 'nucleo'], classe = '') => {
  const t = partes(o)
  return `<svg class="lacre ${classe}" viewBox="-101 -101 202 202" aria-hidden="true">${camadas.map(c => `<g class="l-${c}" color="var(${DE_T1.includes(c) ? '--t1' : '--t2'})">${t[c]}</g>`).join('')}</svg>`
}
