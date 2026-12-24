// Escrita ritual própria do jogo: sinais, glifos das manifestações, círculo e ícones.
// Nada aqui vem do Futhark. Cada sinal junta traço curvo, vão e nó, como uma trilha de circuito.
export const SINAIS = [
  ['M6 20V10a6 6 0 0 1 12 0v4', 18, 18], ['M4 7h16M12 7v8', 12, 18.5], ['M5 5c0 8 14 6 14 14', 5, 19],
  ['M8 21C1 14 15 11 10 3C19 7 22 15 16 21', 12, 18], ['M3 20h18M6 20a6 8 0 0 1 12 0', 12, 6], ['M5 4h14c0 7-3 10-7 10S5 11 5 4M12 14v6M7 21h10', 12, 8.5],
  ['M6 4v11a5 5 0 0 0 10 0V10', 16, 6], ['M4 5h9l7 7-7 7H4', 9, 12], ['M15 3a9 9 0 1 0 0 18a12 12 0 0 1 0-18', 19, 12],
  ['M2 12c5-8 15-8 20 0c-5 8-15 8-20 0', 12, 12], ['M6 4h12L6 20h12Z', 20, 12], ['M3 17c4-12 6 4 9-6s5 2 9-7', 19, 18],
  ['M12 13a5 5 0 1 1 .1 0V21M12 18h5', 12, 8], ['M5 4v15h15M11 4v9h9', 17, 6], ['M12 3a9 9 0 1 0 9 9M12 8a4 4 0 1 0 4 4', 18, 6],
  ['M9 3a9.5 9.5 0 0 0 0 18M15 3a9.5 9.5 0 0 1 0 18', 12, 12],
]
export const sinal = (i, lado = 24, w = 2) => {
  const [d, x, y] = SINAIS[i % SINAIS.length]
  return `<svg class="sinal" viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="${w}" fill="currentColor"/></svg>`
}

// O desenho mostra o que a manifestação faz: puxar para dentro, pesar para baixo, espalhar em ondas.
export const GLIFOS = {
  absorver: {
    linhas: ['M50 8A42 42 0 1 1 20 21', 'M50 22A28 28 0 1 1 30 30', 'M8 8C24 14 34 26 42 42', 'M92 92C76 86 66 74 58 58', 'M92 8C84 24 74 34 60 41', 'M8 92C16 76 26 66 40 59'],
    nos: [[50, 50, 8], [8, 8, 4], [92, 92, 4], [92, 8, 4], [8, 92, 4]],
  },
  peso: {
    linhas: ['M12 14H88', 'M24 14C24 40 36 44 50 60', 'M76 14C76 40 64 44 50 60', 'M50 14V44', 'M30 72H70', 'M38 82H62', 'M46 92H54', 'M14 28V52M86 28V52'],
    nos: [[50, 60, 8], [14, 60, 4], [86, 60, 4], [50, 14, 4]],
  },
  bocejo: {
    linhas: ['M6 50C24 24 44 24 58 50C44 76 24 76 6 50Z', 'M62 26A34 34 0 0 1 62 74', 'M73 17A46 46 0 0 1 73 83', 'M84 9A58 58 0 0 1 84 91'],
    nos: [[32, 50, 9], [66, 50, 3], [79, 50, 3], [92, 50, 3]],
  },
}
export const glifo = (id, { lado = 64, w = 5, classe = '' } = {}) => {
  const g = GLIFOS[id]
  return `<svg class="glifo ${classe}" viewBox="0 0 100 100" width="${lado}" height="${lado}" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="${w}">${g.linhas.map((d, i) => `<path d="${d}" pathLength="1" style="--i:${i}"/>`).join('')}</g><g fill="currentColor">${g.nos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></svg>`
}

const polar = (r, a) => [r * Math.sin(a), -r * Math.cos(a)].map(n => +n.toFixed(2))
// Três camadas: fora a inscrição, no meio a estrela de sete pontas, dentro as luas e o olho.
export function camada(nome, w = 1.2) {
  const t = `fill="none" stroke="currentColor" stroke-width="${w}"`
  if (nome === 'fora') {
    const n = 22
    return `<circle r="97" ${t}/><circle r="79" ${t}/><circle r="76" ${t} stroke-dasharray="1 4"/>` + Array.from({ length: n }, (_, i) => {
      const [d, x, y] = SINAIS[(i * 5) % SINAIS.length]
      return `<g transform="rotate(${(360 / n) * i}) translate(-6.5 -94.5) scale(.54)"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w * 1.7}"/><circle cx="${x}" cy="${y}" r="2" fill="currentColor"/></g>`
    }).join('')
  }
  if (nome === 'meio') {
    const p = Array.from({ length: 7 }, (_, i) => polar(66, (i * 3 * 2 * Math.PI) / 7))
    return `<path d="M${p.map(q => q.join(' ')).join('L')}Z" ${t}/><circle r="71" ${t} stroke-dasharray="40 6"/>` +
      p.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6.5" fill="var(--vao,#0000)" stroke="currentColor" stroke-width="${w}"/><circle cx="${x}" cy="${y}" r="${i % 2 ? 2 : 3.4}" fill="currentColor"/>`).join('')
  }
  return `<circle r="29" ${t}/><circle r="25" ${t} stroke-dasharray="14 4"/><path d="M-19 0C-10-14 10-14 19 0C10 14-10 14-19 0Z" ${t}/><circle r="6" ${t}/><circle r="2.4" fill="currentColor"/><path d="M-4-21a5 5 0 1 0 8 0a6 6 0 0 1-8 0ZM-4 21a5 5 0 1 1 8 0a6 6 0 0 0-8 0Z" fill="currentColor"/>`
}
export const circulo = (camadas = ['fora', 'meio', 'dentro'], w, classe = '') =>
  `<svg class="circulo ${classe}" viewBox="-100 -100 200 200" aria-hidden="true">${camadas.map(c => `<g class="c-${c}">${camada(c, w)}</g>`).join('')}</svg>`

// Ícones em três partes: m é massa, l é corte na massa, t é traço solto. Cada direção pinta do seu jeito.
const IC = {
  jogar: { m: 'M12 1l10 5.5v11L12 23 2 17.5v-11Z', l: 'M12 7l5 8H7Z' },
  personagem: { m: 'M12 2a5 5 0 0 1 .1 10.5A5 5 0 0 1 12 2ZM3 22c0-6 4-8 9-8s9 2 9 8Z', l: 'M12 16.5v3' },
  essencia: { m: 'M12 1C13 8 16 11 23 12C16 13 13 16 12 23C11 16 8 13 1 12C8 11 11 8 12 1Z', l: 'M12 9.5a2.5 2.5 0 1 0 .1 0' },
  mochila: { m: 'M4 10a8 8 0 0 1 16 0v12H4Z', l: 'M7 14h10M12 14v3M9 7a3 3 0 0 1 6 0' },
  perfil: { m: 'M3 3h18v18H3Z', l: 'M8 17c0-5 8-5 8 0M12 7a2 2 0 1 0 .1 0' },
  anotacoes: { m: 'M5 2h14v20H5Z', l: 'M9 7h6M9 11h6M9 15h3' },
  voltar: { t: 'M21 12H4M10 6l-6 6 6 6' }, salvo: { t: 'M4 13l5 5L20 6' },
  desfazer: { t: 'M8 4L3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4' },
  historico: { m: 'M12 2a10 10 0 1 0 .1 0Z', l: 'M12 7v5l4 2' },
  compartilhar: { m: 'M18 2a3.5 3.5 0 1 0 .1 0ZM5 8.5a3.5 3.5 0 1 0 .1 0ZM18 15a3.5 3.5 0 1 0 .1 0Z', t: 'M8 10.5L15 7M8 13.5L15 17' },
  mais: { t: 'M12 5v14M5 12h14' }, menos: { t: 'M5 12h14' },
  pv: { m: 'M12 1c5 7 8.5 10 8.5 14A8.5 8 0 0 1 3.5 15C3.5 11 7 8 12 1Z', l: 'M7.5 15a4.5 4.5 0 0 0 4.5 4.5' },
  pe: { m: 'M6 1h12v5H6ZM6 18h12v5H6ZM7.5 7h9v10h-9Z', l: 'M12 8c-4 3 4 5 0 8' },
  so: { m: 'M1.5 17a10.5 10.5 0 0 1 21 0v4h-21Z', l: 'M12 17l5-6M6 16h1.5M12 10v1.5' },
  punho: { m: 'M3 9h4V6h12v2h2v7l-4 7H8l-5-6Z', l: 'M8 10v3M12 9v4M16 9v4' },
  machadinha: { m: 'M7 1h4v3c4 0 6-1 8-3 4 4 4 11 0 15-2-2-4-3-8-3v10H7Z', l: 'M17.5 5c1.5 2 1.5 5 0 7' },
  esquivar: { m: 'M12 3h4l7 9-7 9h-4l5-9Z', t: 'M3 7h6M1 12h10M3 17h6' },
  bloquear: { m: 'M8 1h12v22H8Z', l: 'M14 5v14', t: 'M1 12h4' },
  defesa: { m: 'M3 2h18v9c0 6-4 9-9 12-5-3-9-6-9-12Z', l: 'M12 6v11' },
  combate: { m: 'M12 0l4 6v10H8V6ZM5 17h14v2.5H5ZM10 20h4v4h-4Z', l: 'M12 6v7' },
  introspeccao: { m: 'M1 12C6 4 18 4 23 12C18 20 6 20 1 12Z', l: 'M12 8.5a3.5 3.5 0 1 0 .1 0' },
}
export const icone = (n, lado = 18) => {
  const i = IC[n]
  return `<svg class="ic" viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true">${i.m ? `<path class="m" d="${i.m}"/>` : ''}${i.l ? `<path class="l" d="${i.l}"/>` : ''}${i.t ? `<path class="t" d="${i.t}"/>` : ''}</svg>`
}

// Os naipes são os atuais do projeto, sem mudança.
const NAIPES = {
  espadas: 'M12 1C10 5 2 8 2 13C2 18 7 20 11 16L10 20L7 22H17L14 20L13 16C17 20 22 18 22 13C22 8 14 5 12 1Z',
  copas: 'M12 22C10 18 2 14 2 8C2 2 9 1 12 6C15 1 22 2 22 8C22 14 14 18 12 22Z',
  paus: 'M8 10C4 6 8 2 12 2C16 2 20 6 16 10C23 8 25 18 18 19Q15 19 13 16L14 20L17 22H7L10 20L11 16Q9 19 6 19C-1 18 1 8 8 10Z',
  ouros: 'M12 1Q16 8 21 12Q16 16 12 23Q8 16 3 12Q8 8 12 1Z',
}
export const naipe = (n, lado) => `<svg class="naipe" viewBox="0 0 24 24" width="${lado}" height="${lado}" aria-hidden="true"><path fill="currentColor" d="${NAIPES[n]}"/></svg>`

const DADOS = {
  4: ['M12 3L22 20H2Z', 'M12 3v11L2 20M12 14l10 6'], 6: ['M12 2l9 5v10l-9 5-9-5V7Z', 'M3 7l9 5 9-5M12 12v10'],
  20: ['M12 1.5l9.5 5.5v10L12 22.5 2.5 17V7Z', 'M12 7l5.5 9h-11ZM12 1.5V7M2.5 7L6.5 16M21.5 7l-4 9'],
}
export const dado = (f, lado = 22) => `<svg class="dado d${f}" viewBox="0 0 24 24" width="${lado}" height="${lado}" role="img" aria-label="d${f}"><path class="m" d="${DADOS[f][0]}"/><path class="l" d="${DADOS[f][1]}"/></svg>`
