/** Boca do triturador: barra de metal com a fenda, dois parafusos e os dentes. A fenda fica a `FENDA` px do alto. */
export const FENDA = 12

export function desenharBoca(l: number) {
  const tinta = 'stroke="var(--dv-tinta)" stroke-linejoin="round"'
  const passo = (l - 20) / Math.round((l - 20) / 14)
  let dentes = ''
  for (let x = 10; x < l - 11; x += passo) dentes += `M${x} 34L${x + passo / 2} 44L${x + passo} 34Z`
  const parafuso = (x: number) => `<circle cx="${x}" cy="26" r="7" fill="var(--dv-metal-sombra)" stroke-width="2.5" ${tinta}/>`
    + `<circle cx="${x - .6}" cy="25.2" r="4.4" fill="var(--dv-metal)"/><path d="M${x - 4} 23a5 5 0 0 1 6-2" fill="none" stroke="var(--dv-metal-luz)" stroke-width="1.8"/>`
    + `<path d="M${x - 3.6} 29L${x + 3.6} 23" stroke="var(--dv-tinta)" stroke-width="2.2"/>`
  return `<svg viewBox="0 0 ${l} 46" width="${l}" height="46">`
    + `<path d="${dentes}" fill="var(--dv-metal-sombra)" stroke-width="2" ${tinta}/>`
    + `<path d="M8 2H${l - 8}L${l - 2} 8V31L${l - 8} 36H8L2 31V8Z" fill="var(--dv-metal)" stroke-width="3.5" ${tinta}/>`
    + `<path d="M8 4H${l - 8}L${l - 4} 8H4Z" fill="var(--dv-metal-luz)"/>`
    + `<path d="M4 29H${l - 4}V31L${l - 9} 34H9L4 31Z" fill="var(--dv-metal-sombra)"/>`
    + `<path d="M15 ${FENDA - 5}H${l - 15}L${l - 11} ${FENDA}L${l - 15} ${FENDA + 5}H15L11 ${FENDA}Z" fill="var(--dv-chassi-fundo)" stroke-width="2" ${tinta}/>`
    + parafuso(19) + parafuso(l - 19) + '</svg>'
}
