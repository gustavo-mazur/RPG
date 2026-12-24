import type { CSSProperties } from 'react'
import { Moldura } from '../moldura/Moldura'
import { espacos, type ItemCarregado, type Lugar } from './carga'
import { Rasgo, Trinco } from './Ferragens'
import { BLOCO, FOCO } from './formas'

export const naGrade = ({ coluna, linha, largura }: Lugar): CSSProperties =>
  ({ gridColumn: `${coluna + 1} / span ${largura}`, gridRow: linha + 1 })

export type PropsBloco = {
  item: ItemCarregado
  fora?: boolean
  rasgado?: boolean
  escolhido: boolean
  desligado: boolean
  aoApontar: (id: string | null) => void
  aoEscolher: (id: string) => void
}

/** Um item, um bloco. */
export function Bloco({ item, fora, rasgado, escolhido, desligado, aoApontar, aoEscolher }: PropsBloco) {
  const nome = `${item.nome}, ${espacos(item.espacos!)}, ${item.preparado ? 'preparado' : 'carregado'}${fora ? ', fora do estojo' : ''}`
  return <button type="button" className="dv-nativo dv-carga-bloco" aria-label={nome} aria-pressed={escolhido} title={nome} disabled={desligado}
    data-preparado={item.preparado || undefined} data-fora={fora || undefined} data-rasgado={rasgado || undefined}
    onPointerEnter={e => { if (e.pointerType === 'mouse') aoApontar(item.id) }} onPointerLeave={() => aoApontar(null)}
    onFocus={() => aoApontar(item.id)} onBlur={() => aoApontar(null)} onClick={() => aoEscolher(item.id)}>
    <Moldura desenho={BLOCO} />
    <Moldura desenho={FOCO} className="dv-foco" />
    {!fora && <><i className="dv-carga-cinta" /><Trinco /><Rasgo /></>}
  </button>
}
