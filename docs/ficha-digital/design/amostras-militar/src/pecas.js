import { lacre, inscricao, partes } from './lacre.js'

// Recruta fardado: máscara de porcelana com visor, capuz técnico, arnês, fita refletiva e vaga do esquadrão no ombro.
export const retrato = () => `<svg class="foto-svg" viewBox="0 0 292 350" preserveAspectRatio="xMidYMin slice" role="img" aria-label="Retrato de exemplo">
<defs><linearGradient id="vd" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
<radialGradient id="hl" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="var(--ess)" stop-opacity=".42"/><stop offset="1" stop-color="var(--ess)" stop-opacity="0"/></radialGradient>
<pattern id="tr" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#C3CED1"/><path d="M0 0V6" stroke="#8FA2A6" stroke-width="2"/></pattern></defs>
<rect width="292" height="350" fill="#0A171A"/><rect width="292" height="350" fill="url(#hl)"/>
<g transform="translate(146 134) scale(1.36)" style="--t1:#B5C7C4;--t2:var(--ess);--vao:#0A171A"><g color="var(--t2)">${partes().inscr}${partes().estrutura}</g></g>
<path d="M146 44C104 46 86 84 84 128C82 156 78 176 66 190L226 190C214 176 210 156 208 128C206 84 188 46 146 44Z" fill="#1C363C"/><path d="M146 44C104 46 86 84 84 128C82 156 78 176 66 190H146Z" fill="#284850"/>
<path d="M146 44V74M112 58L122 82M180 58L170 82" stroke="#7E9A99" stroke-width="2" fill="none"/>
<path d="M146 74C118 76 108 104 108 132C108 168 124 194 146 208C168 194 184 168 184 132C184 104 174 76 146 74Z" fill="#050D0F"/>
<path d="M146 88C125 89 117 110 117 132C117 146 120 158 126 168L146 178L166 168C172 158 175 146 175 132C175 110 167 89 146 88Z" fill="#EDEBE1"/><path d="M146 88C167 89 175 110 175 132C175 146 172 158 166 168L146 178Z" fill="#C5CFC9"/>
<path d="M119 122H173L171 138H151L146 144L141 138H121Z" fill="#050D0F"/><path d="M126 130H140" stroke="var(--ess)" stroke-width="4"/><circle cx="161" cy="130" r="6" fill="none" stroke="var(--ess)" stroke-width="2.5"/><circle cx="161" cy="130" r="1.8" fill="var(--ess)"/>
<path d="M158 88L153 100L160 108L155 120M150 146L156 156L150 166L153 175" fill="none" stroke="var(--ess)" stroke-width="2.4"/>
<path d="M126 168L146 178L166 168L170 190L146 208L122 190Z" fill="#284850"/><path d="M134 184h24M136 191h20" stroke="#0A171A" stroke-width="3"/><circle cx="117" cy="180" r="11" fill="#7E9A99"/><circle cx="117" cy="180" r="6.5" fill="#12262B"/><circle cx="175" cy="180" r="11" fill="#7E9A99"/><circle cx="175" cy="180" r="6.5" fill="#12262B"/>
<path d="M90 186C62 196 26 208 10 238L0 350H292L282 238C266 208 230 196 202 186L186 214L146 226L106 214Z" fill="#1C363C"/><path d="M90 186C62 196 26 208 10 238L0 350H146V226L106 214Z" fill="#284850"/>
<path d="M90 186L106 214L146 226L186 214L202 186L214 204L190 240L146 250L102 240L78 204Z" fill="#12262B"/><path d="M146 250V350" stroke="#0A171A" stroke-width="5"/><path d="M140 262h12M140 284h12M140 306h12" stroke="#7E9A99" stroke-width="4"/>
<path d="M62 200L98 350H118L80 194ZM230 200L194 350H174L212 194Z" fill="#0A171A"/><path d="M88 296h34v16H88ZM170 296h34v16h-34Z" fill="#7E9A99"/>
<path d="M7 268L58 262L62 280L5 287ZM285 268L234 262L230 280L287 287Z" fill="url(#tr)"/>
<path d="M22 222l28-10 6 34-32 6Z" fill="none" stroke="#C3CED1" stroke-width="1.8" stroke-dasharray="4 3"/>
<rect x="206" y="302" width="60" height="22" fill="#EDEBE1"/><text x="236" y="318" text-anchor="middle" font-family="Estencil" font-weight="800" font-size="17" fill="#12262B" letter-spacing="1">ECEE</text>
<rect class="reflexo" width="292" height="350" fill="url(#vd)"/><path d="M12 32V12H32M260 12H280V32M12 318V338H32M260 338H280V318" fill="none" stroke="#EDEBE1" stroke-width="2.5"/></svg>`

export const defesa = () => `<svg viewBox="0 0 90 84" aria-hidden="true"><path d="M20 2H70L76 10H86V26L80 32V58L62 82H28L10 58V32L4 26V10H14Z" class="placa"/><path d="M24 9H66L73 17V55L58 74H32L17 55V17Z" class="placa2"/><g class="paraf"><circle cx="10" cy="17" r="2.6"/><circle cx="80" cy="17" r="2.6"/><circle cx="32" cy="77.500" r="2"/><circle cx="58" cy="77.500" r="2"/></g></svg>`.replaceAll('.500', '.5')

// Vaga com o contorno final da insígnia, dez entalhes de posição e a barra de patente vazia do recruta.
export const insignia = () => `<svg class="insignia" viewBox="0 0 60 70" aria-hidden="true"><path d="M12 2H48L58 12V44L48 54H12L2 44V12Z" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 3.500"/><g fill="none" stroke="currentColor" stroke-width="1.500">${Array.from({ length: 10 }, (_, i) => `<path d="M${9 + i * 4.67} 46v5"/>`).join('')}</g><path d="M30 17v18M21 26h18" stroke="currentColor" stroke-width="2"/><g fill="currentColor"><circle cx="12" cy="12" r="1.800"/><circle cx="48" cy="12" r="1.800"/></g><rect x="6" y="60" width="48" height="8" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>`.replaceAll('.500', '.5').replaceAll('.800', '.8')

export function recurso(k, v, m) {
  if (k === 'pv') return `<div class="tubo"><i style="width:${(v / m) * 100}%"></i>${Array.from({ length: m - 1 }, (_, i) => `<u style="left:${((i + 1) / m) * 100}%"></u>`).join('')}</div>`
  if (k === 'pe') return `<svg viewBox="0 0 260 24">${Array.from({ length: m }, (_, i) => `<g transform="translate(${i * 44} 0)" class="${i < v ? 'vivo' : 'morto'}"><path d="M0 3h8v18H0ZM32 3h8v18h-8Z" class="cap"/><rect x="8" y="5" width="24" height="14" class="vidro"/><path d="${i < v ? 'M8 12q6-7 12 0t12 0' : 'M8 12q4-5 7-1M25 14q3 3 7-2'}" class="fio"/></g>`).join('')}</svg>`
  // Fita de lacre: um segmento por ponto. Passou do limite, a fita rasga e o excesso fica do lado de fora.
  const quebra = v > m, larg = quebra ? 176 / m : 260 / m, ex = v - m
  return `<svg viewBox="0 0 260 24">${Array.from({ length: m }, (_, i) => `<path d="M${i * larg + 1} 4H${(i + 1) * larg - 3}V20H${i * larg + 1}Z" class="seg-so ${i < v ? 'on' : ''}"/>`).join('')}${quebra ? `<path d="M179-1l-5 13 6 13" class="rasgo"/><g transform="rotate(4 220 12)">${Array.from({ length: ex }, (_, i) => `<path d="M${190 + i * (68 / ex)} 5h${68 / ex - 4}v15h-${68 / ex - 4}Z" class="seg-so fora"/>`).join('')}</g>` : ''}</svg>`
}

export const manArte = (m, sel) => `<span class="poco">${sel ? '<span class="nucleo"></span>' : ''}${lacre({ man: m.id, nome: m.nome, custo: m.pe, estado: 'inteiro' }, ['borda', 'inscr', 'estrutura', 'nucleo'], sel ? 'aberto' : '')}</span>`
export const manFita = m => inscricao(m.nome, 13)
export const cartaArte = nome => `<svg class="puncao" viewBox="-101 -101 202 202" aria-hidden="true"><g color="currentColor">${partes({ nome, custo: 1 }).inscr}</g><circle r="97" fill="none" stroke="currentColor" stroke-width="1.6"/><circle r="84" fill="none" stroke="currentColor" stroke-width="1.6"/>${Array.from({ length: 36 }, (_, i) => `<circle r="1.7" cy="-90.5" transform="rotate(${i * 10})" fill="currentColor"/>`).join('')}</svg>`
export const carimbo = (texto, classe = '') => `<span class="carimbo ${classe}">${texto}</span>`
